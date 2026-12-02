import { SET_YEAR_STATS, SET_STATS_LOADING } from '../types';

const initialState = {
  yearData: [],
  isLoading: false,
};

export const statsReducer = (state = initialState, action: any) => {
  switch (action.type) {
    case SET_YEAR_STATS:
      return { ...state, yearData: action.payload };
    case SET_STATS_LOADING:
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};
