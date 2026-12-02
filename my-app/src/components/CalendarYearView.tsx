import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { fetchYearStatsAsync } from '../actions/statsThunks';
import { CalendarYearCell, type MonthStatItem } from './CalendarYearCell';
import './CalendarYearView.css';

export const CalendarYearView: React.FC = () => {
  const dispatch = useDispatch();
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const currentYear = new Date(currentDateStr).getFullYear();

  const { yearData: stats, isLoading } = useSelector((state: RootState) => state.stats);

  useEffect(() => {
    dispatch(fetchYearStatsAsync(currentYear) as any);
  }, [dispatch, currentYear]);

  if (isLoading) {
    return <div className="yv-loading">Loading Year Statistics...</div>;
  }

  return (
    <div className="yv-wrapper">
      <div className="yv-grid">
        {(stats as MonthStatItem[]).map((month) => (
          <CalendarYearCell
            key={month.month_number}
            month={month}
            currentYear={currentYear}
          />
        ))}
      </div>
    </div>
  );
};

export default CalendarYearView;