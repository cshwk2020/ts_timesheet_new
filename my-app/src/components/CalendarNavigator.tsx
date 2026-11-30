import React, { useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { setCurrentDate } from '../actions/calendarActions';
import { fetchTasksForRangeAsync } from '../actions/taskThunks'; 
import { getDateRange } from '../utils/dateUtils'; 
import { Calendar } from 'lucide-react';
import './CalendarNavigator.css';

export const CalendarNavigator: React.FC = () => {
  const dispatch = useDispatch();
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  
  // 👈 Read viewMode from Redux
  const viewMode = useSelector((state: RootState) => state.calendar.viewMode); 
  const isFetching = useSelector((state: RootState) => state.calendar.isFetching); 
  
  const currentDate = new Date(currentDateStr);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const updateDateAndFetch = (newDate: Date) => {
    dispatch(setCurrentDate(newDate));
    const range = getDateRange(newDate.toISOString(), viewMode);
    dispatch(fetchTasksForRangeAsync(range.start, range.end) as any);
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    const d = new Date(currentDate);
    const multiplier = direction === 'next' ? 1 : -1;

    // 👈 Apply logic based on Redux viewMode
    if (viewMode === 'day') {
      d.setDate(d.getDate() + multiplier);
    } 
    else if (viewMode === 'week') {
      d.setDate(d.getDate() + (7 * multiplier));
    } 
    else if (viewMode === 'month') {
      const originalDay = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + multiplier);
      const lastDayOfNewMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(originalDay, lastDayOfNewMonth));
    }
    
    updateDateAndFetch(d);
  };

  const handleDateJump = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const newDate = new Date(`${e.target.value}T12:00:00`);
    updateDateAndFetch(newDate);
  };

  let displayText = '';
  if (viewMode === 'day') {
    displayText = currentDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  } else if (viewMode === 'week') {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    displayText = `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  } else if (viewMode === 'month') {
    displayText = currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }

  const openDatePicker = () => {
    if (dateInputRef.current) {
      try {
        dateInputRef.current.showPicker();
      } catch (err) {
        dateInputRef.current.focus();
      }
    }
  };

  return (
    <div className="calendar-header-nav">
      <button className="nav-btn-left" onClick={() => handleNavigate('prev')}>‹</button>
      
      <div className="nav-date-display">
        <button className="date-jump-pill" onClick={openDatePicker} title="Jump to date">
          <span className="header-plain-text">{displayText}</span>
          {isFetching ? <div className="nav-spinner" /> : <Calendar size={16} className="jump-icon" />}
        </button>

        <input 
          ref={dateInputRef}
          type="date" 
          value={currentDate.toISOString().split('T')[0]}
          onChange={handleDateJump}
          className="hidden-date-input"
        />
      </div>

      <button className="nav-btn-right" onClick={() => handleNavigate('next')}>›</button>
    </div>
  );
};