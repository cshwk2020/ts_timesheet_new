<?php

namespace App\Http\Controllers;

use App\Models\TaskType;
use Illuminate\Http\Request;
 
class TaskTypeController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->header('X-User-Id');
        
        // Returns all types, including hidden (soft-deleted) ones
        return response()->json(
            TaskType::withTrashed()
                ->where('user_id', $userId)
                ->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'color' => 'nullable|string',
        ]);

        $userId = $request->header('X-User-Id');

        $type = TaskType::create([
            ...$validated,
            'user_id' => $userId
        ]);

        return response()->json($type, 201);
    }

    public function update(Request $request, $id)
    {
        $userId = $request->header('X-User-Id');
        
        // 👈 FIX: Added withTrashed() so you can edit a hidden Task Type
        $type = TaskType::withTrashed()
            ->where('id', $id)
            ->where('user_id', $userId)
            ->firstOrFail();

        $validated = $request->validate([
            'name' => 'sometimes|string',
            'color' => 'sometimes|nullable|string',
        ]);

        $type->update($validated);
        return response()->json($type);
    }

    /*
    public function destroy(Request $request, $id)
    {
        $userId = $request->header('X-User-Id');
        $type = TaskType::where('id', $id)->where('user_id', $userId)->firstOrFail();
        
        $type->delete(); // Soft deletes

        return response()->json(['message' => 'Task type hidden']);
    }
    */

        public function destroy(Request $request, $id)
    {
        $userId = $request->header('X-User-Id');
        
        // Find the task type (allow finding it even if it was previously soft-deleted)
        $type = TaskType::withTrashed()->where('id', $id)->where('user_id', $userId)->firstOrFail();
        
        // 👈 Check if ANY tasks are using this task type
        // We use Task::withTrashed() to ensure we don't delete a type that is used by a soft-deleted task.
        $isUsed = \App\Models\Task::withTrashed()->where('task_type_id', $type->id)->exists();

        if ($isUsed) {
            $type->delete();
            return response()->json(['action' => 'soft_deleted', 'id' => $type->id]);
        } else {
            $type->forceDelete(); 
            return response()->json(['action' => 'hard_deleted', 'id' => $type->id]);
        }
    }


    public function restore(Request $request, $id)
    {
        $userId = $request->header('X-User-Id');
        
        // Find the soft-deleted type to restore it
        $type = TaskType::withTrashed()
            ->where('id', $id)
            ->where('user_id', $userId)
            ->firstOrFail();
            
        $type->restore(); // Sets deleted_at to null

        return response()->json($type);
    }
}