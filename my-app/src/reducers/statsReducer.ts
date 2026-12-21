import { SET_YEAR_STATS, SET_STATS_LOADING, SET_STATS_FILTERS } from '../types';
 
const initialState = {
  yearData: [],
  isLoading: false,
  filters: {
    includeZeroDifficulty: true,
    allTaskTypes: true,
    taskTypeIds: [] as string[],
  },
};

export const statsReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case SET_YEAR_STATS:
      return { ...state, yearData: action.payload };
    case SET_STATS_LOADING:
      return { ...state, isLoading: action.payload };
    case SET_STATS_FILTERS:
      return { ...state, filters: action.payload };
    default:
      return state;
  }
};
