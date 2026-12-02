// src/actions/calendarActions.ts

import { SET_CURRENT_DATE, SET_VIEW_MODE, TOGGLE_TASK_TYPE_MANAGER } from '../types';
import { SET_IS_FETCHING } from '../types';

export const setIsFetching = (isFetching: boolean) => ({
  type: SET_IS_FETCHING,
  payload: isFetching,
});

export const setCurrentDate = (date: Date) => ({
  type: SET_CURRENT_DATE,
  payload: date.toISOString(),
});

export const setViewMode = (mode: 'day' | 'week' | 'month' | 'year') => ({
  type: SET_VIEW_MODE,
  payload: mode,
});

export const toggleTaskTypeManager = (isOpen: boolean) => ({
  type: TOGGLE_TASK_TYPE_MANAGER,
  payload: isOpen,
});