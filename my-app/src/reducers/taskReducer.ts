// src/reducers/taskReducer.ts
import {
  type TaskState,
  type TaskAction,
  ADD_TASK,
  SET_TASK_TYPES,
  UPDATE_TASK,
  DELETE_TASK,
  ADD_TASK_TYPE, 
  UPDATE_TASK_TYPE,
  TOGGLE_TASK_STATUS, 
  SET_TASKS,
  type Task
} from '../types';

import { 
  OPTIMISTIC_TOGGLE, 
  SYNC_SUCCESS, 
  SYNC_ERROR, 
  CLEAR_SYNC_STATUS 
} from '../types';


const initialState: TaskState = {
  tasks: [],
  taskTypes: [],
};

const byStartAsc = (a: Task, b: Task) => a.from_timestamp - b.from_timestamp;

const taskReducer = (
  state = initialState,
  action: TaskAction
): TaskState => {
  switch (action.type) {

    case ADD_TASK:

      return {
        ...state,
        tasks: [...state.tasks, action.payload].sort(byStartAsc),
      };

    case UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((t) => 
          t.id === action.payload.id ? action.payload : t
        ),
        
      };

    case DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload).sort(byStartAsc),
      };

    case SET_TASK_TYPES:
        return {
          ...state,
          taskTypes: action.payload,
        };

    /*
    case SET_TASKS:
        return {
          ...state,
          tasks: action.payload,
        };
    */

    // src/reducers/taskReducer.ts
    /*
    case SET_TASKS:
      // Instead of replacing, merge the new tasks with the existing ones.
      // We use a Map to ensure we don't duplicate tasks if they already exist.
      const taskMap = new Map(state.tasks.map(t => [t.id, t]));
      action.payload.forEach((newTask: Task) => {
        taskMap.set(newTask.id, newTask); // Overwrite if it exists, add if new
      });
      
      return {
        ...state,
        tasks: Array.from(taskMap.values()),
      };
      */

    case SET_TASKS:
      //const { tasks: newTasks, start, end } = action.payload;

      const payload = action.payload as { tasks: Task[]; start: number; end: number };
      
      // 2. Default to empty array if tasks is missing (safety net)
      const newTasks = payload.tasks || []; 
      const start = payload.start;
      const end = payload.end;


      // 1. Keep tasks that are OUTSIDE the fetched date range
      const tasksOutsideRange = state.tasks.filter(task => {
        return task.to_timestamp < start || task.from_timestamp > end;
      });

      // 2. Combine them with the NEW tasks from the server
      // If server returns [], the UI correctly reflects the deletion for this window!
      return {
        ...state,
        tasks: [...tasksOutsideRange, ...newTasks].sort(byStartAsc), 
      };


    case ADD_TASK_TYPE:
      return {
        ...state,
        taskTypes: [...state.taskTypes, action.payload],
      };

    case UPDATE_TASK_TYPE:
      return {
        ...state,
        taskTypes: state.taskTypes.map((t) => 
          t.id === action.payload.id ? action.payload : t
        ),
      };


    case 'DELETE_TASK_TYPE':
      return {
        ...state,
        taskTypes: state.taskTypes.filter((t) => t.id !== action.payload),
      };




     case TOGGLE_TASK_STATUS:

        return {
          ...state,
          tasks: state.tasks.map((t) => {
            if (t.id === action.payload) {
              return {
                ...t,
                status: t.status === 'done' ? 'planned' : 'done',
              };
            }

            return t;
          }),
        };

    case OPTIMISTIC_TOGGLE:
      return {
        ...state,
        tasks: state.tasks.map((t) => 
          t.id === action.payload.id 
            ? { ...t, status: action.payload.status, syncStatus: action.payload.syncStatus } 
            : t
        ),
      };

    case SYNC_SUCCESS:
      return {
        ...state,
        tasks: state.tasks.map((t) => 
          t.id === action.payload.id 
            ? { ...t, syncStatus: action.payload.syncStatus } 
            : t
        ),
      };

    case SYNC_ERROR:
      return {
        ...state,
        tasks: state.tasks.map((t) => 
          t.id === action.payload.id 
            ? { ...t, syncStatus: action.payload.syncStatus } 
            : t
        ),
      };

    case CLEAR_SYNC_STATUS:
      return {
        ...state,
        tasks: state.tasks.map((t) => 
          t.id === action.payload 
            ? { ...t, syncStatus: 'idle' } 
            : t
        ),
      };
  
    default:
      return state;
  }
};

export default taskReducer;