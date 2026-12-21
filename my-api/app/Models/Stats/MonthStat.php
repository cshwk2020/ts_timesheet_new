<?php
  
namespace App\Models\Stats;

use Illuminate\Support\Collection;

class MonthStat
{
    public function __construct(
        public string $month_name,
        public int $month_number,
        public float $total_hours,
        public float $done_hours,
        public float $planned_hours,
        public float $completion_rate,
        public float $avg_hours_per_day,
        public float $avg_difficulty,
        public Collection $weeks
    ) {}
}