import React, { useEffect, useState } from 'react';
import { TaskCommandBar } from './TaskCommandBar';
import { setError } from '../actions/errorActions';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';
import type { Task } from '../types';
import type { RootState } from '../reducers';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorModal } from './ErrorModal';
import { DialogModal } from './DialogModal';
import CalendarDayView from './CalendarDayView';
import CalendarWeekView from './CalendarWeekView';
import CalendarMonthView from './CalendarMonthView';
import { TaskTypeManager } from './TaskTypeManager';
import { AppHeader } from './AppHeader';
import { CalendarNavigator } from './CalendarNavigator';
import './CalendarModalHeader.css';
import './CalendarMain.css';
import { fetchTasksForRangeAsync, loadTaskTypesAsync } from '../actions/taskThunks';
import { getDateRange } from '../utils/dateUtils';
import CalendarYearView from './CalendarYearView';

const VIEW_LOADING_LABELS: Record<'day' | 'week' | 'month' | 'year', string> = {
  day: 'Loading day schedule...',
  week: 'Loading week schedule...',
  month: 'Loading month calendar...',
  year: 'Loading year overview...',
};

const CalendarMain: React.FC = () => {
  const dispatch = useDispatch();

  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  const viewMode = useSelector((state: RootState) => state.calendar.viewMode);

  const [isBarOpen, setIsBarOpen] = useState(false);
  const [clickedDate, setClickedDate] = useState<Date>(new Date());
  const [clickedHour, setClickedHour] = useState<number>(0);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const errorMessage = useSelector((state: RootState) => state.error?.message);
  const dialogMessage = useSelector((state: RootState) => state.dialog?.message);

  const [isLoading, setIsLoading] = useState(true);
  const { user } = useSelector((state: RootState) => state.auth);

 
 

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    dispatch(loadTaskTypesAsync() as any);

    const range = getDateRange(currentDateStr, viewMode);
    dispatch(fetchTasksForRangeAsync(range.start, range.end) as any)
      .catch((error: any) => {
        dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
      })
      .finally(() => setIsLoading(false));
  }, [dispatch, user, viewMode, currentDateStr]);

  const handleCellClick = (date: Date, hour: number) => {
    setClickedDate(date);
    setClickedHour(hour);
    setEditingTask(null);
    setIsBarOpen(true);
  };

  const handleTaskClick = (task: Task) => {
    setClickedDate(new Date(task.from_timestamp));
    setClickedHour(new Date(task.from_timestamp).getHours());
    setEditingTask(task);
    setIsBarOpen(true);
  };

  const handleCloseBar = () => setIsBarOpen(false);

  const activeLoadingText = VIEW_LOADING_LABELS[viewMode] || 'Loading calendar...';

  return (
    <div
      className={`calendar-main ${isLoading ? 'calendar-main--loading' : ''}`}
      data-testid="calendar-main"
      aria-busy={isLoading}
    >
      {errorMessage && <ErrorModal />}
      <AppHeader />

      {/* Always shows d | w | m | y navigation and date controls */}
      <CalendarNavigator />

      {isLoading && (
        <div className="calendar-sync-banner" role="status" aria-live="polite">
          <span className="calendar-sync-dot" aria-hidden="true" />
          <span>{activeLoadingText}</span>
        </div>
      )}

      {dialogMessage && <DialogModal />}

      <div
        className={`view-container view-container--mode-${viewMode} ${
          isLoading ? 'view-container--loading' : ''
        }`}
        style={{ paddingBottom: isBarOpen ? '100px' : '24px' }}
      >
        {viewMode === 'day' && (
          <CalendarDayView
            onCellClick={handleCellClick}
            onTaskClick={handleTaskClick}
          />
        )}
        {viewMode === 'week' && (
          <CalendarWeekView
            onCellClick={handleCellClick}
            onTaskClick={handleTaskClick}
          />
        )}
        {viewMode === 'month' && (
          <CalendarMonthView
            onCellClick={handleCellClick}
            onTaskClick={handleTaskClick}
          />
        )}
        {viewMode === 'year' && <CalendarYearView />}
      </div>

      

      {
        isBarOpen && <TaskCommandBar
          isOpen={isBarOpen}
          onClose={handleCloseBar}
          selectedDate={clickedDate}
          selectedHour={clickedHour}
          editingTask={editingTask}
        />
      }

      <TaskTypeManager />
    </div>
  );
};

export default CalendarMain;