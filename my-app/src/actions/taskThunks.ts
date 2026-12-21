import {
  apiUpdateTask,
  apiDeleteTask,
  apiToggleTask,
  apiCreateTask,
  apiFetchTasks,
  apiFetchTaskTypes,
  apiDeleteTaskType,
  apiRestoreTaskType,
} from '../api/tasks';
import type { TaskType, Task } from '../types';
import { apiClient, ApiError } from '../api/client';
import { UiMessages } from '../constants/uiMessages';
import { setTasks } from './taskActions';
import { setIsFetching } from './calendarActions';
import { hideGlobalOverlay, showGlobalOverlay } from './uiActions';
import { setError } from './errorActions';
import { getErrorMessage } from '../utils/errorHandler';
import { ErrorMessages } from '../constants/errorMessages';

export const fetchTasksForRangeAsync = (start: number, end: number) => async (dispatch: any) => {
  dispatch(setIsFetching(true));
  try {
    const tasks = await apiFetchTasks(start, end);
    dispatch(setTasks(tasks, start, end));
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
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
    if (error instanceof ApiError && error.stale) return;
    dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
  }
};

export const loadTasksAsync = () => async (dispatch: any) => {
  try {
    const [tasks, taskTypes] = await Promise.all([
      apiFetchTasks(),
      apiFetchTaskTypes(),
    ]);
    dispatch({ type: 'SET_TASKS', payload: tasks });
    dispatch({ type: 'SET_TASK_TYPES', payload: taskTypes });
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  }
};

export const updateTaskAsync = (task: Task) => async (dispatch: any) => {
  try {
    dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));
    const savedTask = await apiUpdateTask(task.id, task);
    dispatch({ type: 'UPDATE_TASK', payload: savedTask });
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  } finally {
    dispatch(hideGlobalOverlay());
  }
};

export const toggleTaskAsync = (taskId: string, currentStatus: 'planned' | 'done') => async (dispatch: any) => {
  const newStatus = currentStatus === 'done' ? 'planned' : 'done';

  dispatch({
    type: 'OPTIMISTIC_TOGGLE',
    payload: { id: taskId, status: newStatus, syncStatus: 'saving' },
  });

  try {
    await apiToggleTask(taskId);
    dispatch({
      type: 'SYNC_SUCCESS',
      payload: { id: taskId, syncStatus: 'success' },
    });
    setTimeout(() => {
      dispatch({ type: 'CLEAR_SYNC_STATUS', payload: taskId });
    }, 2000);
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    dispatch({
      type: 'SYNC_ERROR',
      payload: { id: taskId, syncStatus: 'error' },
    });
  }
};

export const deleteTaskAsync = (taskId: string) => async (dispatch: any) => {
  try {
    dispatch(showGlobalOverlay('task-delete', UiMessages.DELETING));
    await apiDeleteTask(taskId);
    dispatch({ type: 'DELETE_TASK', payload: taskId });
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  } finally {
    dispatch(hideGlobalOverlay());
  }
};

export const createTaskAsync = (newTaskData: Partial<Task>) => async (dispatch: any) => {
  try {
    dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));
    const newTask = await apiCreateTask(newTaskData);
    dispatch({ type: 'ADD_TASK', payload: newTask });
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  } finally {
    dispatch(hideGlobalOverlay());
  }
};

export const addTaskTypeAsync = (name: string, color: string) => async (dispatch: any) => {
  try {
    dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));
    const res = await apiClient('/task-types', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
    dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });
    return res.created_type;
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  } finally {
    dispatch(hideGlobalOverlay());
  }
};

export const updateTaskTypeAsync = (taskType: TaskType) => async (dispatch: any) => {
  try {
    dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));
    const res = await apiClient(`/task-types/${taskType.id}`, {
      method: 'PUT',
      body: JSON.stringify({ name: taskType.name, color: taskType.color }),
    });
    dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });
    return res.updated_type;
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  } finally {
    dispatch(hideGlobalOverlay());
  }
};

export const toggleTaskTypeVisibilityAsync = (taskType: TaskType, isVisible: boolean) => async (dispatch: any) => {
  try {
    let res;
    if (isVisible) {
      res = await apiRestoreTaskType(taskType.id);
    } else {
      res = await apiDeleteTaskType(taskType.id);
    }

    dispatch({ type: 'SET_TASK_TYPES', payload: res.task_types });

    const updatedItem = res.task_types.find((t: TaskType) => t.id === taskType.id);
    return updatedItem;
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    throw error;
  }
};