import React from 'react';
import type { CalendarAllMode, Task } from '../types';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

import { Check, Circle, XCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toggleTaskAsync } from '../actions/taskThunks';
import { setError } from '../actions/errorActions';
import './CalendarCell.css';
import '../common.css';

interface CalendarCellProps {
  calendarMode: CalendarAllMode;
  task: Task;
  cellDate: Date;
  hour: number;
  onTaskClick: (task: Task) => void;
}

export const CalendarCell: React.FC<CalendarCellProps> = ({
  calendarMode,
  task,
  cellDate,
  hour,
  onTaskClick,
}) => {
  const dispatch = useDispatch();

  const start = new Date(task.from_timestamp);
  const end = new Date(task.to_timestamp);

  const cellStart = new Date(cellDate);
  cellStart.setHours(hour, 0, 0, 0);
  const cellEnd = new Date(cellDate);
  cellEnd.setHours(hour + 1, 0, 0, 0);

  const overlapStart = Math.max(start.getTime(), cellStart.getTime());
  const overlapEnd = Math.min(end.getTime(), cellEnd.getTime());
  const minutesInCell = Math.max(0, Math.round((overlapEnd - overlapStart) / 60000));
  const formattedMinutes = String(minutesInCell).padStart(2, '0');

  const isCompactMode = calendarMode === 'week' || calendarMode === 'month';
  const isDone = task.status === 'done';

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    try {
      dispatch({ type: 'CLEAR_ERROR' });
      await dispatch(toggleTaskAsync(task.id, task.status) as any);
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_SAVE)));
    }
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle(e);
  };

  const statusToggle = (
    <div
      className={`task-status-toggle ${isDone ? 'is-checked' : 'is-unchecked'}`}
      onClick={handleToggle}
      role="checkbox"
      aria-checked={isDone}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggle(e as unknown as React.MouseEvent);
        }
      }}
    >
      {isDone ? (
        <Check size={13} strokeWidth={2.75} className="icon-done" />
      ) : (
        <Circle size={13} strokeWidth={2.25} className="icon-planned" />
      )}
    </div>
  );

  const durationBadge = (
    <span className="task-duration">
      <span>{formattedMinutes} min</span>
    </span>
  );

  const syncIndicator = (
    <div className="task-sync-indicator">
      {task.syncStatus === 'saving' && <div className="mini-spinner" />}

      {task.syncStatus === 'success' && (
        <CheckCircle size={15} className="icon-sync-success" />
      )}

      {task.syncStatus === 'error' && (
        <div className="sync-error-group">
          <XCircle size={15} className="icon-sync-error" />
          <button
            type="button"
            className="retry-btn"
            onClick={handleRetry}
            title="Retry Save"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`task-line ${isDone ? 'is-done' : 'is-planned'} ${isCompactMode ? 'is-compact-mode' : 'is-day-mode'}`}
      onClick={(e) => {
        e.stopPropagation();
        onTaskClick(task);
      }}
    >
      {isCompactMode ? (
        <div className="task-compact-layout">
          <div className="task-compact-top">
            {statusToggle}
            {durationBadge}
            {syncIndicator}
          </div>
          <div className="task-details task-details--full">{task.task_details}</div>
        </div>
      ) : (
        <>
          {statusToggle}
          <span className="task-details">{task.task_details}</span>
          {durationBadge}
          {syncIndicator}
        </>
      )}
    </div>
  );
};