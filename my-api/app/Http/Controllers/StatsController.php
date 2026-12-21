<?php

namespace App\Http\Controllers;

use App\Models\Stats\MonthStat;
use App\Models\Stats\WeekStat;
use App\Models\Task;
use Carbon\Carbon;
use Illuminate\Http\Request;

class StatsController extends Controller
{
    public function index()
    {
        return response()->json(['status' => 'ok']);
    }

    public function yearStats(Request $request)
    {
        $year = (int) $request->input('year', date('Y'));
            $userId = $request->header('X-User-Id');

            $includeZeroDifficulty = filter_var(
                $request->input('include_zero_difficulty', true),
                FILTER_VALIDATE_BOOLEAN
            );

            $allTaskTypes = filter_var(
                $request->input('all_task_types', true),
                FILTER_VALIDATE_BOOLEAN
            );

            $taskTypeIds = $request->input('task_type_ids', []);
            if (!is_array($taskTypeIds)) {
                $taskTypeIds = $taskTypeIds ? [$taskTypeIds] : [];
            }
            $taskTypeIds = array_values(array_filter($taskTypeIds, fn ($id) => is_string($id) && $id !== ''));
            
        /////////////////////

        $startOfYear = Carbon::create($year, 1, 1, 0, 0, 0)->startOfWeek(Carbon::MONDAY);
        $endOfYear = Carbon::create($year, 12, 31, 23, 59, 59)->endOfWeek(Carbon::SUNDAY);

        $startMs = $startOfYear->timestamp * 1000;
        $endMs = $endOfYear->timestamp * 1000;

        $query = Task::where('user_id', $userId)
            ->where('from_timestamp', '>=', $startMs)
            ->where('to_timestamp', '<=', $endMs);

        if (!$includeZeroDifficulty) {
            $query->where('difficulty_level', '>', 0);
        }

        if (!empty($taskTypeIds)) {
            $query->whereIn('task_type_id', $taskTypeIds);
        }

        $tasks = $query->get();
        

        //////////////////

        $toSeconds = fn ($ts) => (int) floor(((int) $ts) / 1000);

        $calcHours = function ($task) use ($toSeconds) {
            $fromSec = $toSeconds($task->from_timestamp);
            $toSec = $toSeconds($task->to_timestamp);
            return max(0, ($toSec - $fromSec) / 3600);
        };

        $metricsForTasks = function ($taskCollection) use ($calcHours) {
            $totalHours = $taskCollection->sum(fn ($t) => $calcHours($t));
            $doneHours = $taskCollection->where('status', 'done')->sum(fn ($t) => $calcHours($t));
            $plannedHours = $taskCollection->where('status', 'planned')->sum(fn ($t) => $calcHours($t));
            $completion = $totalHours > 0 ? $doneHours / $totalHours : 0.0;

            return [
                'total_hours' => round($totalHours, 1),
                'done_hours' => round($doneHours, 1),
                'planned_hours' => round($plannedHours, 1),
                'completion_rate' => round($completion, 2),
            ];
        };

        $allWeeks = $tasks->groupBy(function ($task) use ($toSeconds) {
            return Carbon::createFromTimestamp($toSeconds($task->from_timestamp))->isoWeek();
        })
            ->sortKeys()
            ->map(function ($weekTasks, $weekNumber) use ($calcHours, $toSeconds, $metricsForTasks) {
                $daysActive = $weekTasks->pluck('from_timestamp')
                    ->map(fn ($ts) => Carbon::createFromTimestamp($toSeconds($ts))->toDateString())
                    ->unique()
                    ->count();

                $m = $metricsForTasks($weekTasks);

                return new WeekStat(
                    week_number: (int) $weekNumber,
                    days_active: $daysActive,
                    total_hours: $m['total_hours'],
                    done_hours: $m['done_hours'],
                    planned_hours: $m['planned_hours'],
                    completion_rate: $m['completion_rate'],
                    avg_difficulty: round((float) ($weekTasks->avg('difficulty_level') ?? 0), 1)
                );
            });

        $monthlyStats = collect();

        for ($month = 1; $month <= 12; $month++) {
            $startOfMonth = Carbon::create($year, $month, 1)->startOfDay();
            $endOfMonth = Carbon::create($year, $month, 1)->endOfMonth();

            $weeksInMonth = $allWeeks->filter(function (WeekStat $week) use ($year, $startOfMonth, $endOfMonth) {
                $weekStart = Carbon::create($year, 1, 1)->setISODate($year, $week->week_number)->startOfWeek(Carbon::MONDAY);
                $weekEnd = Carbon::create($year, 1, 1)->setISODate($year, $week->week_number)->endOfWeek(Carbon::SUNDAY);
                return $weekStart->lte($endOfMonth) && $weekEnd->gte($startOfMonth);
            })->sortBy('week_number')->values();

            $monthTasks = $tasks->filter(function ($task) use ($startOfMonth, $endOfMonth, $toSeconds) {
                $taskDate = Carbon::createFromTimestamp($toSeconds($task->from_timestamp));
                return $taskDate->between($startOfMonth, $endOfMonth, true);
            });

            $m = $metricsForTasks($monthTasks);

            $workingDays = $monthTasks->pluck('from_timestamp')
                ->map(fn ($ts) => Carbon::createFromTimestamp($toSeconds($ts))->toDateString())
                ->unique()
                ->count();

            $avgHoursPerDay = $workingDays > 0 ? round($m['total_hours'] / $workingDays, 1) : 0;

            $avgDifficulty = round((float) ($monthTasks->avg('difficulty_level') ?? 0), 1);

            $monthlyStats->push(new MonthStat(
                month_name: $startOfMonth->format('F'),
                month_number: $month,
                total_hours: $m['total_hours'],
                done_hours: $m['done_hours'],
                planned_hours: $m['planned_hours'],
                completion_rate: $m['completion_rate'],
                avg_hours_per_day: $avgHoursPerDay,
                avg_difficulty: $avgDifficulty,
                weeks: $weeksInMonth
            ));
        }

        return response()->json($monthlyStats);
    }
}