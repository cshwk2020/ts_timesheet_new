import { apiFetchYearStats } from '../api/stats';
import { setError } from './errorActions';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';
import { SET_STATS_LOADING, SET_YEAR_STATS } from '../types';

 

// Action Creators
export const setYearStats = (stats: any[]) => ({
  type: SET_YEAR_STATS,
  payload: stats,
});

export const setStatsLoading = (isLoading: boolean) => ({
  type: SET_STATS_LOADING,
  payload: isLoading,
});

// Thunk
export const fetchYearStatsAsync = (year: number) => async (dispatch: any) => {
  dispatch(setStatsLoading(true));
  try {
    const data = await apiFetchYearStats(year);

    //console.log(`DEBUG fetchYearStatsAsync...data==`, data);

    dispatch(setYearStats(data));
  } catch (error) {
    dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD))); // Reusing Task load error for now
    //throw error
  } finally {
    dispatch(setStatsLoading(false));
  }
};