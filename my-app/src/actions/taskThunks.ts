 
import { apiUpdateTask, apiDeleteTask, apiToggleTask, apiCreateTask, apiFetchTasks, apiFetchTaskTypes } from '../api/tasks';
import type { TaskType, Task } from '../types';
import { apiClient } from '../api/client';
 
import { UiMessages } from '../constants/uiMessages';
import { setTasks } from './taskActions';
import { setIsFetching } from './calendarActions';
import { apiDeleteTaskType, apiRestoreTaskType } from '../api/tasks';
import { hideGlobalOverlay, showGlobalOverlay } from './uiActions';
import { setError } from './errorActions';
import { getErrorMessage } from '../utils/errorHandler';
import { ErrorMessages } from '../constants/errorMessages';
 

/*
export const fetchTasksForRangeAsync = (start: number, end: number) => async (dispatch: any) => {
  
  dispatch(setIsFetching(true));
  
  try {
    const tasks = await apiFetchTasks(start, end);
    
    // Replace the tasks in Redux. We only clear and replace for this range.
    // (If you have tasks from other dates, you might want to merge them instead of replacing).
    dispatch({ type: SET_TASKS, payload: tasks });
  } catch (error) {
    console.error("Failed to fetch tasks", error);
    // Optionally dispatch error
  } finally {
    dispatch(setIsFetching(false));
  }
};
*/


export const fetchTasksForRangeAsync = (start: number, end: number) => async (dispatch: any) => {
  
  dispatch(setIsFetching(true));
  
  try {
    const tasks = await apiFetchTasks(start, end);
    dispatch(setTasks(tasks, start, end)); // 👈 Passing the range
  } catch (error) {
    console.error("Failed to fetch tasks", error);
    dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
  } finally {
    dispatch(setIsFetching(false));
  }
};


export const loadTaskTypesAsync = () => async (dispatch: any) => {
  try {
    const taskTypes = await apiFetchTaskTypes();
    dispatch({ type: 'SET_TASK_TYPES', payload: taskTypes });
  } catch (error) {
    console.error("Failed to load task types", error);
    dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
  }
};


export const loadTasksAsync = () => async (dispatch: any) => {
  
  try {
    console.log(`loadTasksAsync...0...`);
    const [tasks, taskTypes] = await Promise.all([
      apiFetchTasks(),
      apiFetchTaskTypes()
    ]);
    
    console.log(`loadTasksAsync...10...tasks==`, tasks);
    console.log(`loadTasksAsync...20...taskTypes==`, taskTypes);

    // Assuming you have a HYDRATE_TASKS action or you can just dispatch SET_TASK_TYPES
    dispatch({ type: 'SET_TASKS', payload: tasks });
    dispatch({ type: 'SET_TASK_TYPES', payload: taskTypes });
    
    // If you don't have a HYDRATE action, you can dispatch ADD_TASK for each:
    // tasks.forEach((t: any) => dispatch({ type: 'ADD_TASK', payload: t }));
    
  } catch (error) {
    //console.error("Failed to load initial data", error);
    throw error;
  }
};
 

// 1. Update Task
export const updateTaskAsync = (task: Task) => async (dispatch: any) =>  {

  //console.log(`DEBUG updateTaskAsync,,,,,task==`,task);

  try {
    
    dispatch( showGlobalOverlay('task-save', UiMessages.SAVING));

    // 1. Call Laravel
    const savedTask = await apiUpdateTask(task.id, task);
    
    // 2. Only if success, update local Redux state
    dispatch({ type: 'UPDATE_TASK', payload: savedTask });
  } catch (error) {
    // Handle error (e.g., show toast)
    //console.error("Failed to update task", error);
    throw error;
  }
  finally {
     dispatch(hideGlobalOverlay());
  }
};

 
// 2. Toggle Status
// src/actions/taskThunks.ts
/*
export const toggleTaskAsync = (taskId: string, currentStatus: 'planned' | 'done') => async (dispatch: any) => {
  
  const newStatus = currentStatus === 'done' ? 'planned' : 'done';

  // 1. Instantly update Redux
  dispatch(optimisticToggle(taskId, newStatus, 'saving'));

  try {
    // 2. Call Laravel
    await apiToggleTask(taskId);
    
    // 3. Success: Green Tick
    dispatch(syncSuccess(taskId));
    
    // Clear the green tick after 3 seconds
    setTimeout(() => {
      dispatch(clearSyncStatus(taskId));
    }, 3000);

  } catch (error) {
    // 4. Failure: Red Cross
    dispatch(syncError(taskId));
  }
};
*/

export const toggleTaskAsync = (taskId: string, currentStatus: 'planned' | 'done') => async (dispatch: any) => {
  const newStatus = currentStatus === 'done' ? 'planned' : 'done';

  // 1. Optimistic update (Turns icon + starts spinner)
  dispatch({ 
    type: 'OPTIMISTIC_TOGGLE', 
    payload: { id: taskId, status: newStatus, syncStatus: 'saving' } 
  });

  try {
    await apiToggleTask(taskId);
    
    // 2. Success
    dispatch({ 
      type: 'SYNC_SUCCESS', 
      payload: { id: taskId, syncStatus: 'success' } 
    });
    
    // Optional: Remove the green check after 2 seconds
    setTimeout(() => {
      dispatch({ type: 'CLEAR_SYNC_STATUS', payload: taskId });
    }, 2000);

  } catch (error) {
    // 3. Failure
    dispatch({ 
      type: 'SYNC_ERROR', 
      payload: { id: taskId, syncStatus: 'error' } 
    });
  }
};

/*
export const toggleTaskAsync = (taskId: string) => async (dispatch: any) => {

  try {
    
    dispatch({ type: SHOW_GLOBAL_OVERLAY , payload: UiMessages.SAVING});

    const updatedTask = await apiToggleTask(taskId);
    // Dispatch the full updated task returned by Laravel
    dispatch({ type: 'UPDATE_TASK', payload: updatedTask }); 
  } catch (error) {
    console.error("Failed to toggle task", error);
    throw error;
  }
  finally {

     dispatch({ type: HIDE_GLOBAL_OVERLAY });
  }
};
*/


 
 
// 3. Delete Task
 export const deleteTaskAsync = (taskId: string) => async (dispatch: any) => {
  
  try {

    dispatch( showGlobalOverlay('task-delete', UiMessages.DELETING));

    await apiDeleteTask(taskId);
    dispatch({ type: 'DELETE_TASK', payload: taskId });

  } catch (error) {
    //console.error("Failed to delete task", error);
    throw error;

  } 
  finally {
      dispatch(hideGlobalOverlay());
  }
};

 
// 4. Create Task (Save)
export const createTaskAsync = (newTaskData: Partial<Task>) => async (dispatch: any) => {
  
  try {

    dispatch( showGlobalOverlay('task-save', UiMessages.SAVING));

    const newTask = await apiCreateTask(newTaskData);
    // Add to state using the DB-generated ID
    dispatch({ type: 'ADD_TASK', payload: newTask });
    
  } 
  catch (error) {
    //console.error("Failed to create task", error);
    throw error; 
    // Re-throw so the form can catch it and show a spinner error
  }
  finally {
     dispatch((hideGlobalOverlay()));
  }
};




 

// ... existing task thunks ...

// 1. Create Task Type
export const addTaskTypeAsync = (name: string, color: string) => async (dispatch: any) => {
  
  try {
    dispatch( showGlobalOverlay('task-save', UiMessages.SAVING));

    const res = await apiClient('/task-types', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
    
    // Dispatch the exact server payload to update the local store
    //dispatch({ type: 'ADD_TASK_TYPE', payload: newType });
    dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });
    
    // 👈 Return the new item so the component can animate it
    return res.created_type;

  } 
  catch (error) {
    //console.error("Failed to add task type", error);
    throw error;
  }
  finally {
     dispatch(hideGlobalOverlay());
  }
  
};

// 2. Update Task Type
export const updateTaskTypeAsync = (taskType: TaskType) => async (dispatch: any) => {

  try {

    dispatch( showGlobalOverlay('task-save', UiMessages.SAVING));

    const res = await apiClient(`/task-types/${taskType.id}`, {
      method: 'PUT',
      body: JSON.stringify({ name: taskType.name, color: taskType.color }),
    });
    
    //dispatch({ type: 'UPDATE_TASK_TYPE', payload: updatedType });
    dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });
    
    // 👈 Return the specific item so the component can animate it
    return res.updated_type; 

  } 
  catch (error) {
    //console.error("Failed to update task type", error);
    throw error;
  }
  finally {
     dispatch(hideGlobalOverlay());
  }
};
 

////////////////////////

export const toggleTaskTypeVisibilityAsync = (taskType: TaskType, isVisible: boolean) => async (dispatch: any) => {
  
  try {
      let res;
      if (isVisible) {
        res = await apiRestoreTaskType(taskType.id);
      } else {
        res = await apiDeleteTaskType(taskType.id);
      }

      // Update the whole list in Redux
      dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });
      
      // 👈 Return the specific item so the component can animate it
      // (If Laravel doesn't return 'updated_type', you can find it in the new list)
      const updatedItem = res.task_types.find((t: TaskType) => t.id === taskType.id);
      return updatedItem; 

    } catch (error) {
      throw error;
    }
  };



 
 

