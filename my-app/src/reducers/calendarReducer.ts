// src/reducers/calendarReducer.ts
import type { CalendarState, AppActionTypes } from '../types';
import {
  SET_CURRENT_DATE,
  SET_IS_FETCHING,
  SET_VIEW_MODE,
  TOGGLE_TASK_TYPE_MANAGER,
} from '../types';

const VIEW_MODE_STORAGE_KEY = 'calendar_view_mode';

const isViewMode = (value: string | null): value is CalendarState['viewMode'] =>
  value === 'day' || value === 'week' || value === 'month' || value === 'year';

const getInitialViewMode = (): CalendarState['viewMode'] => {
  try {
    const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return isViewMode(saved) ? saved : 'day';
  } catch {
    return 'day';
  }
};

const initialState: CalendarState = {
  currentDate: new Date().toISOString(),
  viewMode: getInitialViewMode(),
  isTaskTypeManagerOpen: false,
  isFetching: false,
};

const calendarReducer = (state = initialState, action: AppActionTypes): CalendarState => {
  switch (action.type) {
    case SET_CURRENT_DATE:
      return { ...state, currentDate: action.payload };

    case SET_VIEW_MODE:
      return { ...state, viewMode: action.payload };

    case TOGGLE_TASK_TYPE_MANAGER:
      return { ...state, isTaskTypeManagerOpen: action.payload };

    case SET_IS_FETCHING:
      return { ...state, isFetching: action.payload };

    default:
      return state;
  }
};

export default calendarReducer;