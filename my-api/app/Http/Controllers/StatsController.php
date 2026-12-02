<?php

namespace App\Http\Controllers;

use App\Models\Stats\MonthStat;
use App\Models\Stats\WeekStat;
use App\Models\Task;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StatsController extends Controller
{
    public function index()
    {
        return response()->json(['status' => 'ok']);
    }

    public function yearStats(Request $request)
    {
        $year = (int) $request->query('year', date('Y'));
        $userId = $request->header('X-User-Id');

        Log::info("Stats Debug - Year: $year, UserID: $userId");

        $startOfYear = Carbon::create($year, 1, 1, 0, 0, 0)->startOfWeek(Carbon::MONDAY);
        $endOfYear = Carbon::create($year, 12, 31, 23, 59, 59)->endOfWeek(Carbon::SUNDAY);

        $startMs = $startOfYear->timestamp * 1000;
        $endMs = $endOfYear->timestamp * 1000;

        $query = Task::where('user_id', $userId)
            ->where('from_timestamp', '>=', $startMs)
            ->where('to_timestamp', '<=', $endMs);

        Log::info('DEBUG STATS SQL', [
            'sql' => $query->toSql(),
            'bindings' => $query->getBindings(),
            'raw_sql' => $query->toRawSql(),
        ]);

        $tasks = $query->get();

        Log::info('Stats Debug - Tasks found: ' . $tasks->count());
        Log::info('Stats Debug - Task Data: ' . json_encode($tasks->first()));

        $toSeconds = fn ($ts) => (int) floor(((int) $ts) / 1000);

        $calcHours = function ($task) use ($toSeconds) {
            $fromSec = $toSeconds($task->from_timestamp);
            $toSec = $toSeconds($task->to_timestamp);

            return ($toSec - $fromSec) / 3600;
        };
 

        $allWeeks = $tasks->groupBy(function ($task) use ($toSeconds) {
            return Carbon::createFromTimestamp($toSeconds($task->from_timestamp))->isoWeek();
        })
            ->sortKeys()
            ->map(function ($weekTasks, $weekNumber) use ($calcHours, $toSeconds) {
                $daysActive = $weekTasks->pluck('from_timestamp')
                    ->map(fn ($ts) => Carbon::createFromTimestamp($toSeconds($ts))->toDateString())
                    ->unique()
                    ->count();

                $totalHours = $weekTasks->sum(fn ($t) => $calcHours($t));

                Log::info('Stats Debug - totalHours : ' . $totalHours);

                return new WeekStat(
                    week_number: (int) $weekNumber,
                    days_active: $daysActive,
                    total_hours: round($totalHours, 1),
                    avg_difficulty: round((float) ($weekTasks->avg('difficulty_level') ?? 0), 1)
                );
            });

        Log::info('Stats Debug - allWeeks: ' . $allWeeks);

        $monthlyStats = collect();

        for ($month = 1; $month <= 12; $month++) {
            $startOfMonth = Carbon::create($year, $month, 1)->startOfDay();
            $endOfMonth = Carbon::create($year, $month, 1)->endOfMonth();

            $weeksInMonth = $allWeeks->filter(function (WeekStat $week) use ($year, $startOfMonth, $endOfMonth) {
                $weekStart = Carbon::create($year, 1, 1)->setISODate($year, $week->week_number)->startOfWeek(Carbon::MONDAY);
                $weekEnd = Carbon::create($year, 1, 1)->setISODate($year, $week->week_number)->endOfWeek(Carbon::SUNDAY);

                return $weekStart->lte($endOfMonth) && $weekEnd->gte($startOfMonth);
            })->sortBy('week_number')->values();

            Log::info('Stats Debug - weeksInMonth : ' . $weeksInMonth);

            $monthTasks = $tasks->filter(function ($task) use ($startOfMonth, $endOfMonth, $toSeconds) {
                $taskDate = Carbon::createFromTimestamp($toSeconds($task->from_timestamp));

                return $taskDate->between($startOfMonth, $endOfMonth, true);
            });

            Log::info('Stats Debug - monthTasks : ' . $monthTasks);

            $monthTotalHours = $monthTasks->sum(fn ($t) => $calcHours($t));

             

            $workingDays = $monthTasks->pluck('from_timestamp')
                ->map(fn ($ts) => Carbon::createFromTimestamp($toSeconds($ts))->toDateString())
                ->unique()
                ->count();

            $avgHoursPerDay = $workingDays > 0 ? round($monthTotalHours / $workingDays, 1) : 0;

            $monthTotalDifficultyLevel = $monthTasks->sum(fn ($t) => $t->difficulty_level);

            $tasksByWorkingDay = $monthTasks->groupBy(function ($task) use ($toSeconds) {
                return Carbon::createFromTimestamp($toSeconds($task->from_timestamp))->toDateString();
            });

            $workingDays = $tasksByWorkingDay->count();

            $avgHoursPerDay = $workingDays > 0 ? round($monthTotalHours / $workingDays, 1) : 0;

            $dailyDifficultyAvgs = $tasksByWorkingDay->map(function ($dayTasks) {
                return (float) ($dayTasks->avg('difficulty_level') ?? 0);
            });

            $avgDifficulty = $workingDays > 0
                ? round((float) $dailyDifficultyAvgs->avg(), 1)
                : 0;

            $monthlyStats->push(new MonthStat(
                month_name: $startOfMonth->format('F'),
                month_number: $month,
                total_hours: round($monthTotalHours, 1),
                avg_hours_per_day: $avgHoursPerDay,
                avg_difficulty: $avgDifficulty,
                weeks: $weeksInMonth
            ));
        }

        return response()->json($monthlyStats);
    }
}