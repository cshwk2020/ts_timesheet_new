<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            // Best for: WHERE user_id = ? AND deleted_at IS NULL AND from_timestamp >= ?
            $table->index(['user_id', 'deleted_at', 'from_timestamp'], 'tasks_user_deleted_from_ts_idx');

            // Helpful when filtering on to_timestamp as well
            $table->index(['user_id', 'from_timestamp', 'to_timestamp'], 'tasks_user_from_to_ts_idx');
        });
    }

    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropIndex('tasks_user_deleted_from_ts_idx');
            $table->dropIndex('tasks_user_from_to_ts_idx');
        });
    }
};