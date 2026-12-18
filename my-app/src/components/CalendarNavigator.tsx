import React, { useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { setCurrentDate } from '../actions/calendarActions';
import { fetchTasksForRangeAsync } from '../actions/taskThunks';
import { fetchYearStatsAsync } from '../actions/statsThunks';
import { getDateRange } from '../utils/dateUtils';
import { Calendar, Loader2 } from 'lucide-react';
import './CalendarNavigator.css';

export const CalendarNavigator: React.FC = () => {
  const dispatch = useDispatch();
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const viewMode = useSelector((state: RootState) => state.calendar.viewMode);
  const isFetching = useSelector((state: RootState) => state.calendar.isFetching);

  const currentDate = new Date(currentDateStr);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const toLocalDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const updateDateAndFetch = (newDate: Date) => {
    dispatch(setCurrentDate(newDate));

    if (viewMode === 'year') {
      const newYear = newDate.getFullYear();
      dispatch(fetchYearStatsAsync(newYear) as any);
    } else {
      const range = getDateRange(newDate.toISOString(), viewMode);
      dispatch(fetchTasksForRangeAsync(range.start, range.end) as any);
    }
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    const d = new Date(currentDate);
    const multiplier = direction === 'next' ? 1 : -1;

    if (viewMode === 'day') {
      d.setDate(d.getDate() + multiplier);
    } else if (viewMode === 'week') {
      d.setDate(d.getDate() + 7 * multiplier);
    } else if (viewMode === 'month') {
      const originalDay = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + multiplier);
      const lastDayOfNewMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(originalDay, lastDayOfNewMonth));
    } else if (viewMode === 'year') {
      d.setFullYear(d.getFullYear() + multiplier);
    }

    updateDateAndFetch(d);
  };

  const handleToday = () => {
    const today = new Date();
    const targetDate = new Date(today);

    if (viewMode === 'week') {
      targetDate.setDate(today.getDate() - today.getDay());
    } else if (viewMode === 'month') {
      targetDate.setDate(1);
    } else if (viewMode === 'year') {
      targetDate.setMonth(0, 1);
    }

    updateDateAndFetch(targetDate);
  };

  const handleDateJump = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;

    if (viewMode === 'year') {
      const y = parseInt(e.target.value, 10);
      if (!isNaN(y)) {
        updateDateAndFetch(new Date(y, currentDate.getMonth(), currentDate.getDate()));
      }
      return;
    }

    const newDate = new Date(`${e.target.value}T12:00:00`);
    if (!isNaN(newDate.getTime())) {
      updateDateAndFetch(newDate);
    }
  };

  const openDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;

    // On touch/iPadOS Safari, leave the native gesture path intact; on desktop
    // Chromium, showPicker() opens the popup reliably from either text or icon.
    if (viewMode !== 'year' && typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        // Fall through to focus/click for WebKit / Safari
      }
    }

    input.focus({ preventScroll: true });
    input.click();
  };

  let displayText = '';
  if (viewMode === 'day') {
    displayText = currentDate.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } else if (viewMode === 'week') {
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    displayText = `${start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  } else if (viewMode === 'month') {
    displayText = currentDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  } else if (viewMode === 'year') {
    displayText = currentDate.getFullYear().toString();
  }

  return (
    <div className="calendar-header-nav">
      <div className="nav-left-group">
        <button className="nav-btn" onClick={() => handleNavigate('prev')}>‹</button>

        <div className="nav-date-display">
          <button
            type="button"
            className="date-jump-pill"
            title="Jump to date"
            aria-label="Jump to date"
            onClick={openDatePicker}
          >
            <span className="header-plain-text">{displayText}</span>
            {isFetching ? (
              <Loader2 size={16} className="nav-spinner-icon" />
            ) : (
              <Calendar size={16} className="jump-icon" />
            )}
          </button>

          <input
            ref={dateInputRef}
            type={viewMode === 'year' ? 'number' : 'date'}
            value={
              viewMode === 'year'
                ? currentDate.getFullYear()
                : toLocalDateStr(currentDate)
            }
            onChange={handleDateJump}
            className="hidden-date-input"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>

        <button className="nav-btn" onClick={() => handleNavigate('next')}>›</button>
      </div>

      <div className="nav-right-group">
        <button className="today-btn" onClick={handleToday}>
          Today
        </button>
      </div>
    </div>
  );
};