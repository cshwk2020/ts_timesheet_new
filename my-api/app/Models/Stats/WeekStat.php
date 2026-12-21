<?php
 
namespace App\Models\Stats;
 
class WeekStat
{
    public function __construct(
        public int $week_number,
        public int $days_active,
        public float $total_hours,
        public float $done_hours,
        public float $planned_hours,
        public float $completion_rate,
        public float $avg_difficulty = 0.0
    ) {}
}