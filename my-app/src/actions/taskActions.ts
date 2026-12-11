import { ADD_TASK_TYPE, UPDATE_TASK_TYPE, DELETE_TASK_TYPE, ADD_TASK, DELETE_TASK, SET_TASK_TYPES, UPDATE_TASK, TOGGLE_TASK_STATUS, type Task, type TaskType, SET_TASKS } from '../types';
import { OPTIMISTIC_TOGGLE, SYNC_SUCCESS, SYNC_ERROR, CLEAR_SYNC_STATUS } from '../types';
import type { SyncStatus } from '../types';
import { generateId } from '../utils/dateUtils';


export const optimisticToggle = (id: string, status: 'planned' | 'done', syncStatus: SyncStatus) => {
  return {
    type: OPTIMISTIC_TOGGLE,
    payload: { id, status, syncStatus },
  };
};

export const syncSuccess = (id: string, syncStatus: SyncStatus = 'success') => {
  return {
    type: SYNC_SUCCESS,
    payload: { id, syncStatus },
  };
};

export const syncError = (id: string, syncStatus: SyncStatus = 'error') => {
  return {
    type: SYNC_ERROR,
    payload: { id, syncStatus },
  };
};

export const clearSyncStatus = (id: string) => {
  return {
    type: CLEAR_SYNC_STATUS,
    payload: id,
  };
};



/**
 * Add a single task with a start and end time
 */
export const addTask = (
  from_datetime: string,
  to_datetime: string,
  task_details: string,
  task_type_id: string,
  status: 'planned' | 'done',
  difficulty_level: number
) => {
  const newTask: Task = {
    id: generateId(),
    from_datetime,
    to_datetime,
    from_timestamp: new Date(from_datetime).getTime(),  
    to_timestamp: new Date(to_datetime).getTime(),   
    task_details,
    task_type_id,
    status,
    difficulty_level
  };

  return {
    type: ADD_TASK,
    payload: newTask,
  };
};

export const updateTask = (updatedTask: Task) => {

  console.log(`DEBUG updateTask==`, updatedTask);

  return {
    type: UPDATE_TASK,
    payload: updatedTask,
  };
};

export const deleteTask = (id: string) => ({
  type: DELETE_TASK,
  payload: id,
});

/**
 * Hydrate the task types into Redux (usually called once in App.tsx)
 */
export const setTaskTypes = (taskTypes: TaskType[]) => {
  return {
    type: SET_TASK_TYPES,
    payload: taskTypes,
  };
};

/*
export const setTasks = (tasks: Task[]) => {
  return {
    type: SET_TASKS,
    payload: tasks,
  };
};
*/

export const setTasks = (tasks: Task[], start: number, end: number) => ({
  type: SET_TASKS,
  payload: { tasks, start, end },
});

export const addTaskType = (name: string, color: string) => {
  const newType: TaskType = { id: generateId(), name, color };
  return { type: ADD_TASK_TYPE, payload: newType };
};

export const updateTaskType = (type: TaskType) => {
  return { type: UPDATE_TASK_TYPE, payload: type };
};

export const deleteTaskType = (id: string) => ({
  type: DELETE_TASK_TYPE,
  payload: id,
});

export const toggleTaskStatus = (id: string) => ({
  type: TOGGLE_TASK_STATUS,
  payload: id,
});

