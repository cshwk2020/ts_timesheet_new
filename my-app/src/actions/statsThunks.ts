import { apiFetchYearStats } from '../api/stats';
import { ApiError } from '../api/client';
import { setError } from './errorActions';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';
import { SET_STATS_FILTERS, SET_STATS_LOADING, SET_YEAR_STATS } from '../types';
 
export interface StatsFilters {
  includeZeroDifficulty: boolean;
  allTaskTypes: boolean;
  taskTypeIds: string[];
}

export const setYearStats = (stats: any[]) => ({
  type: SET_YEAR_STATS,
  payload: stats,
});

export const setStatsLoading = (isLoading: boolean) => ({
  type: SET_STATS_LOADING,
  payload: isLoading,
});

export const setStatsFilters = (filters: StatsFilters) => ({
  type: SET_STATS_FILTERS,
  payload: filters,
});


export const fetchYearStatsAsync =
  (year: number, filters?: StatsFilters) => async (dispatch: any, getState: () => any) => {
    const activeFilters: StatsFilters =
      filters ?? getState().stats?.filters ?? {
        includeZeroDifficulty: true,
        taskTypeIds: [],
      };

    dispatch(setStatsLoading(true));
    try {
      const data = await apiFetchYearStats({
        year,
        includeZeroDifficulty: activeFilters.includeZeroDifficulty,
        taskTypeIds: activeFilters.taskTypeIds,
      });
      dispatch(setYearStats(data));
    } catch (error) {
      if (error instanceof ApiError && error.stale) return;
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
    } finally {
      dispatch(setStatsLoading(false));
    }
  };


/*
export const fetchYearStatsAsync = (year: number) => async (dispatch: any) => {
  dispatch(setStatsLoading(true));
  try {
    const data = await apiFetchYearStats(year);
    dispatch(setYearStats(data));
  } catch (error) {
    if (error instanceof ApiError && error.stale) return;
    dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
  } finally {
    dispatch(setStatsLoading(false));
  }
};
*/

