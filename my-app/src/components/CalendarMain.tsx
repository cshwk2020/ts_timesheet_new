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
import { fetchTasksForRangeAsync, loadTaskTypesAsync } from '../actions/taskThunks';
import { BlockingOverlay } from './BlockingOverlay';
import { getDateRange } from '../utils/dateUtils';
import CalendarYearView from './CalendarYearView';

const CalendarMain: React.FC = () => {
  const dispatch = useDispatch();
  
  const currentDateStr = useSelector((state: RootState) => state.calendar.currentDate);
  // 👈 Read viewMode from Redux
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
    dispatch(loadTaskTypesAsync() as any);


    const range = getDateRange(currentDateStr, viewMode);
    dispatch(fetchTasksForRangeAsync(range.start, range.end) as any)
      .catch((error: any) => {
        dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_LOAD)));
      })
      .finally(() => setIsLoading(false));
  }, [dispatch, user, viewMode]); 

  if (isLoading) return <BlockingOverlay isLoading={isLoading} text="Loading Calendar..." />;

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

  return (
    <div className="calendar-main" data-testid="calendar-main">
      {errorMessage && <ErrorModal />}
      <AppHeader />

      {/* 👈 No props needed */}
      <CalendarNavigator />

      {dialogMessage && <DialogModal />}

      <div className="view-container" style={{ paddingBottom: '100px' }}>
        {viewMode === 'day' && <CalendarDayView onCellClick={handleCellClick} onTaskClick={handleTaskClick} />}
        {viewMode === 'week' && <CalendarWeekView onCellClick={handleCellClick} onTaskClick={handleTaskClick} />}
        {viewMode === 'month' && <CalendarMonthView onCellClick={handleCellClick} onTaskClick={handleTaskClick} />}
        {viewMode === 'year' && <CalendarYearView />}
      </div>

      <TaskCommandBar 
        isOpen={isBarOpen} 
        onClose={handleCloseBar} 
        selectedDate={clickedDate} 
        selectedHour={clickedHour} 
        editingTask={editingTask}
      />

      <TaskTypeManager /> 
    </div>
  );
};

export default CalendarMain;