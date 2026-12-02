<?php

namespace App\Models\Stats; // 👈 Updated namespace

class WeekStat
{
    public function __construct(
        public int $week_number,
        public int $days_active,
        public float $total_hours,
        public float $avg_difficulty
    ) {}
}