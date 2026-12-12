import { apiClient } from './client';

export const apiFetchYearStats = (year: number) => {
  return apiClient(`/stats/year?year=${year}`);
};

