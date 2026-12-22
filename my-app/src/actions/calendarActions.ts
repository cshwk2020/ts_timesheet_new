// src/actions/calendarActions.ts
import {
  SET_CURRENT_DATE,
  SET_VIEW_MODE,
  TOGGLE_TASK_TYPE_MANAGER,
  SET_IS_FETCHING,
} from '../types';

export const setIsFetching = (isFetching: boolean) => ({
  type: SET_IS_FETCHING,
  payload: isFetching,
});

export const setCurrentDate = (date: Date) => ({
  type: SET_CURRENT_DATE,
  payload: date.toISOString(),
});

export const setViewMode = (mode: 'day' | 'week' | 'month' | 'year') => {
  try {
    localStorage.setItem('calendar_view_mode', mode);
  } catch {
    // ignore storage errors
  }
  return {
    type: SET_VIEW_MODE,
    payload: mode,
  };
};

export const toggleTaskTypeManager = (isOpen: boolean) => ({
  type: TOGGLE_TASK_TYPE_MANAGER,
  payload: isOpen,
});