// src/types/index.ts

export const SET_STATS_FILTERS = 'SET_STATS_FILTERS';
export const SET_YEAR_STATS = 'SET_YEAR_STATS';
export const SET_STATS_LOADING = 'SET_STATS_LOADING';
 
export interface StatsState {
  yearData: any[];
  isLoading: boolean;
  filters: {
    includeZeroDifficulty: boolean;
    taskTypeIds: string[];
  };
}

export interface SetYearStatsAction {
  type: typeof SET_YEAR_STATS;
  payload: any[]; // You can replace 'any' with the MonthStat[] interface
}

export interface SetStatsLoadingAction {
  type: typeof SET_STATS_LOADING;
  payload: boolean;
}


// --- AUTH TYPES ---
export interface User {
  user_id: string;
  username: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}


export type AuthAction =
  | { type: 'AUTH_START' } // e.g., when logging in or checking storage
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_INITIALIZED'; payload: { user: User; token: string } | null };


export type CalendarAllMode = 'day' | 'week' | 'month' | 'year';

// Action Types
export interface CalendarState {
  currentDate: string;  
  viewMode: CalendarAllMode;  
  isTaskTypeManagerOpen: boolean;  
  isFetching: boolean;
}

export const SET_CURRENT_DATE = 'SET_CURRENT_DATE';
export const SET_VIEW_MODE = 'SET_VIEW_MODE';
export const TOGGLE_TASK_TYPE_MANAGER = 'TOGGLE_TASK_TYPE_MANAGER';
export const SET_IS_FETCHING = 'SET_IS_FETCHING';

export interface SetIsFetchingAction {
  type: typeof SET_IS_FETCHING;
  payload: boolean;
}
 

interface SetCurrentDateAction {
  type: typeof SET_CURRENT_DATE;
  payload: string; // ISO string
}

interface SetViewModeAction {
  type: typeof SET_VIEW_MODE;
  payload: CalendarAllMode;
}

interface ToggleTaskTypeManagerAction {
  type: typeof TOGGLE_TASK_TYPE_MANAGER;
  payload: boolean;
}
 



 

 
// Action Types
export const ADD_TASK = 'ADD_TASK';
export const SET_TASK_TYPES = 'SET_TASK_TYPES';
export const SET_TASKS = 'SET_TASKS';
export const UPDATE_TASK = 'UPDATE_TASK';
export const DELETE_TASK = 'DELETE_TASK';
export const ADD_TASK_TYPE = 'ADD_TASK_TYPE';
export const UPDATE_TASK_TYPE = 'UPDATE_TASK_TYPE';
export const DELETE_TASK_TYPE = 'DELETE_TASK_TYPE';
export const TOGGLE_TASK_STATUS = 'TOGGLE_TASK_STATUS';
 
// src/types/index.ts
export type SyncStatus = 'idle' | 'saving' | 'success' | 'error';

// --- Action Constants ---
export const OPTIMISTIC_TOGGLE = 'OPTIMISTIC_TOGGLE';
export const SYNC_SUCCESS = 'SYNC_SUCCESS';
export const SYNC_ERROR = 'SYNC_ERROR';
export const CLEAR_SYNC_STATUS = 'CLEAR_SYNC_STATUS';

 
export interface OptimisticToggleAction {
  type: typeof OPTIMISTIC_TOGGLE;
  payload: { id: string; status: 'planned' | 'done'; syncStatus: SyncStatus };
}

export interface SyncSuccessAction {
  type: typeof SYNC_SUCCESS;
  payload: { id: string; syncStatus: SyncStatus };
}

export interface SyncErrorAction {
  type: typeof SYNC_ERROR;
  payload: { id: string; syncStatus: SyncStatus };
}

export interface ClearSyncStatusAction {
  type: typeof CLEAR_SYNC_STATUS;
  payload: string; // Task ID
}





/**
 * A task type as it will exist in the DB.
 * - `id` is the PK (could be uuid, int, slug — keep as string for flexibility)
 * - `name` is the human-readable label
 */
export interface TaskType {
  id: string;
  name: string;
  color?: string;
  deleted_at?: string | null; 
}

/**
 * Task as stored in DB / Redux.
 * `task_type_id` is a FK to TaskType.id
 */
// src/types/index.ts

export interface Task {
  id: string;
  from_datetime: string; // Keep for UI formatting
  to_datetime: string;   // Keep for UI formatting
  from_timestamp: number; // 👈 Fast checking
  to_timestamp: number;   // 👈 Fast checking
  task_details: string;
  task_type_id: string;
  status: 'planned' | 'done';
  difficulty_level: number;

  syncStatus?: SyncStatus;
}


// 
export interface TaskState {
  tasks: Task[];
  taskTypes: TaskType[];     // 👈 also keep the list in Redux
}

//
export interface ToggleTaskStatusAction {
  type: typeof TOGGLE_TASK_STATUS;
  payload: string; // Task ID
}




// Action Interfaces
export interface AddTaskAction {
  type: typeof ADD_TASK;
  payload: Task;
}

export interface SetTaskTypesAction {
  type: typeof SET_TASK_TYPES;
  payload: TaskType[];
}
/*
export interface SetTasksAction {
  type: typeof SET_TASKS;
  payload: Task[];
}
*/
export interface SetTasksAction {
  type: typeof SET_TASKS;
  payload: {
    tasks: Task[];
    start: number;
    end: number;
  };
}


export interface UpdateTaskAction {
  type: typeof UPDATE_TASK;
  payload: Task; // The fully updated task
}

interface DeleteTaskAction {
  type: typeof DELETE_TASK;
  payload: string; // The task ID
}

interface AddTaskTypeAction {
  type: typeof ADD_TASK_TYPE;
  payload: TaskType;
}

interface UpdateTaskTypeAction {
  type: typeof UPDATE_TASK_TYPE;
  payload: TaskType;
}

export interface DeleteTaskTypeAction {
  type: typeof DELETE_TASK_TYPE;
  payload: string; // The ID of the task type to remove
}

//
export type TaskAction =  | SetTaskTypesAction | AddTaskAction | UpdateTaskAction | DeleteTaskAction 
                          | AddTaskTypeAction | UpdateTaskTypeAction | DeleteTaskTypeAction
                          | SetTasksAction | ToggleTaskStatusAction
                          | OptimisticToggleAction   
                          | SyncSuccessAction | SyncErrorAction | ClearSyncStatusAction;



// Loading Overlay

export type LoadingContext = 'none' | 'login' | 'logout' | 'task-save' | 'task-delete' | 'app-load'

export interface UIState {
  isLoading: boolean;
  message: string;
  loadingContext: LoadingContext;
}

export const SHOW_GLOBAL_OVERLAY = 'SHOW_GLOBAL_OVERLAY';
export const HIDE_GLOBAL_OVERLAY = 'HIDE_GLOBAL_OVERLAY';
 
 
export interface ShowGlobalOverlayAction {
  type: typeof SHOW_GLOBAL_OVERLAY;
  payload: {
    context: LoadingContext;
    message?: string;
  };
}

export interface HideGlobalOverlayAction {
  type: typeof HIDE_GLOBAL_OVERLAY;
}


// ERROR Actions

export interface ErrorState {
  message: string | null;
}

export const SET_ERROR = 'SET_ERROR';
export const CLEAR_ERROR = 'CLEAR_ERROR';

export interface SetErrorAction {
  type: typeof SET_ERROR;
  payload: string;
}

export interface ClearErrorAction {
  type: typeof CLEAR_ERROR;
}
 


// dialog

export interface DialogState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'error' | 'confirm';
  confirmText?: string; // e.g., "Delete", "Save", "Yes"
  onConfirm?: (() => void) | null; // 👈 The callback function!
}



export const SHOW_DIALOG = 'SHOW_DIALOG';
export const HIDE_DIALOG = 'HIDE_DIALOG';

interface ShowDialogAction {
  type: typeof SHOW_DIALOG;
  payload: Omit<DialogState, 'isOpen'>;
}

interface HideDialogAction {
  type: typeof HIDE_DIALOG;
}


// ALL Actions

export type AppActionTypes = TaskAction
  | ShowGlobalOverlayAction
  | HideGlobalOverlayAction
  | SetErrorAction 
  | ClearErrorAction 
  | ShowDialogAction 
  | HideDialogAction 
  | SetCurrentDateAction 
  | SetViewModeAction 
  | ToggleTaskTypeManagerAction 
  | SetCurrentDateAction
  | TaskAction
  | SetIsFetchingAction
  | AuthAction
  | SetYearStatsAction
  | SetStatsLoadingAction;;




 
