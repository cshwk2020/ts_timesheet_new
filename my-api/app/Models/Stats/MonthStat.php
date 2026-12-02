<?php

namespace App\Models\Stats; // 👈 Updated namespace

use Illuminate\Support\Collection;

class MonthStat
{
    public function __construct(
        public string $month_name,
        public int $month_number,
        public float $total_hours,
        public float $avg_hours_per_day,
        public float $avg_difficulty,
        /** @var Collection<int, WeekStat> */
        public Collection $weeks
    ) {}
}