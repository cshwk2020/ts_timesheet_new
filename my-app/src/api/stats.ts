import { apiClient } from './client';


export interface YearStatsQuery {
  year: number;
  includeZeroDifficulty?: boolean;
  taskTypeIds?: string[];
}

export const apiFetchYearStats = ({
  year,
  includeZeroDifficulty = true,
  taskTypeIds = [],
}: YearStatsQuery) => {
  return apiClient('/stats/year', {
    method: 'POST',
    body: JSON.stringify({
      year,
      include_zero_difficulty: includeZeroDifficulty,
      task_type_ids: taskTypeIds,
    }),
  });
};
/*
export const apiFetchYearStats = (year: number) => {
  return apiClient(`/stats/year?year=${year}`);
};
*/

