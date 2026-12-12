<?php
 
namespace App\Http\Controllers;

use App\Models\TaskType;
use Illuminate\Http\Request;
 
class TaskTypeController extends Controller
{
    private function getSortedTaskTypes($userId)
    {
        return TaskType::withTrashed()
            ->where('user_id', $userId)
            ->orderByRaw('deleted_at IS NOT NULL ASC')
            ->orderByRaw('BINARY name ASC')
            ->get();
    }

    public function index(Request $request)
    {
        $userId = $request->header('X-User-Id');
        return response()->json($this->getSortedTaskTypes($userId));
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

        //return response()->json($type, 201);
        return response()->json([
            'created_type' => $type, // 👈 Return the new item
            'task_types' => $this->getSortedTaskTypes($userId) // 👈 Return the full list
        ], 201);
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
        return response()->json([
            'updated_type' => $type, // 👈 Return the specific updated item
            'task_types' => $this->getSortedTaskTypes($userId) // 👈 Return the whole sorted list
        ]);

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
        $type = TaskType::withTrashed()->where('id', $id)->where('user_id', $userId)->firstOrFail();
        
        $isUsed = \App\Models\Task::withTrashed()->where('task_type_id', $type->id)->exists();

        $action = '';
        if ($isUsed) {
            $type->delete();
            $action = 'soft_deleted';
        } else {
            $type->forceDelete(); 
            $action = 'hard_deleted';
        }

        // 👈 Return action, id, AND the full updated list
        return response()->json([
            'action' => $action,
            'id' => $type->id,
            'task_types' => $this->getSortedTaskTypes($userId) 
        ]);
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

        //return response()->json($type);
        return response()->json([
            'action' => 'restored',
            'id' => $type->id,
            'task_types' => $this->getSortedTaskTypes($userId)
        ]);
    }

     
    
}