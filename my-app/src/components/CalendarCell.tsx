import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { CalendarAllMode, Task, TaskType } from '../types';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

import { CircleCheck, Circle, XCircle, CheckCircle, RefreshCw, Loader2 } from 'lucide-react';
import { toggleTaskAsync } from '../actions/taskThunks';
import { setError } from '../actions/errorActions';
import { StarRating } from './StarRating';
import './CalendarCell.css';
import '../common.css';
import type { RootState } from '../reducers';

const DEFAULT_COFFEE_COLOR = '#4a2815';

interface CalendarCellProps {
  calendarMode: CalendarAllMode;
  task: Task;
  cellDate: Date;
  hour: number;
  onTaskClick: (task: Task) => void;
}

function parseRgbChannels(color: string): { r: number; g: number; b: number } | null {
  const trimmed = color.trim();

  const hexMatch = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)/i
  );
  if (rgbMatch) {
    return {
      r: Math.max(0, Math.min(255, Number(rgbMatch[1]))),
      g: Math.max(0, Math.min(255, Number(rgbMatch[2]))),
      b: Math.max(0, Math.min(255, Number(rgbMatch[3]))),
    };
  }

  return null;
}

function getLightTintColor(color: string, mixPercent: number): string {
  const channels = parseRgbChannels(color) ?? parseRgbChannels(DEFAULT_COFFEE_COLOR)!;
  const weight = Math.max(0, Math.min(1, mixPercent / 100));

  const r = Math.round(channels.r * weight + 255 * (1 - weight));
  const g = Math.round(channels.g * weight + 255 * (1 - weight));
  const b = Math.round(channels.b * weight + 255 * (1 - weight));

  return `rgb(${r}, ${g}, ${b})`;
}

 

export const CalendarCell: React.FC<CalendarCellProps> = ({
  calendarMode,
  task,
  cellDate,
  hour,
  onTaskClick,
}) => {
  const dispatch = useDispatch();
  const { isLoading: isGlobalSyncing } = useSelector((state: RootState) => state.ui);
  
  const [isHovered, setIsHovered] = useState(false);

  const taskTypes: TaskType[] = useSelector((state: any) =>
    Array.isArray(state?.tasks?.taskTypes)
      ? state.tasks.taskTypes
      : Array.isArray(state?.taskTypes)
        ? state.taskTypes
        : []
  );

  const matchedType = taskTypes.find(
    (t) => !t.deleted_at && String(t.id) === String(task.task_type_id)
  );
  const taskTypeColor = matchedType?.color?.trim() || DEFAULT_COFFEE_COLOR;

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
  const difficultyValue = task.difficulty_level;

  const mixPercent = isDone ? 8 : isHovered ? 5 : 3;
  const tintedBackgroundColor = getLightTintColor(taskTypeColor, mixPercent);

  const cellStyle: React.CSSProperties = {
    backgroundColor: tintedBackgroundColor,
    borderColor: taskTypeColor,
    borderLeftWidth: '5px',
    borderLeftColor: taskTypeColor,
  };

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

  const checkboxControl = (
    <div
      className={`custom-checkbox ${isDone ? 'is-checked' : 'is-unchecked'}`}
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
      {isDone ? <CircleCheck size={14} /> : <Circle size={14} />}
    </div>
  );

  const starRatingBadge =
    difficultyValue > 0 ? (
      <div className="task-stars">
        <StarRating value={difficultyValue} readonly />
      </div>
    ) : null;

  const durationBadge = (
    <span className="task-duration">
      <span>{formattedMinutes} min</span>
    </span>
  );



  const hasSyncStatus =
  task.syncStatus === 'saving' ||
  task.syncStatus === 'success' ||
  task.syncStatus === 'error';

const syncIndicator =
  isGlobalSyncing || hasSyncStatus ? (
    <div className="task-sync-indicator">
      {(isGlobalSyncing || task.syncStatus === 'saving') && (
        <Loader2 size={16} className="nav-spinner-icon" />
      )}

      {!isGlobalSyncing && task.syncStatus === 'success' && (
        <CheckCircle size={15} className="icon-sync-success" />
      )}

      {!isGlobalSyncing && task.syncStatus === 'error' && (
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
  ) : null;


  /*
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
  */


  return (
    <div
      style={cellStyle}
      className={`task-line ${isDone ? 'is-done' : 'is-planned'} ${
        isCompactMode ? 'is-compact-mode' : 'is-day-mode'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onTaskClick(task);
      }}
    >
      {isCompactMode ? (
        <div className="task-compact-layout">
          <div className="task-compact-top">
            {checkboxControl}
            <div className='util-vertical-center'>
              {durationBadge}
              {syncIndicator}
            </div>
          </div>
          <div className="task-details task-details--full">{task.task_details}</div>
          <div>{starRatingBadge}</div>
        </div>
      ) : (
        <div className="task-day-layout">
          <div className="task-day-main">
            {checkboxControl}

            <span className="task-details">{task.task_details}</span>
              {starRatingBadge}
              
                {durationBadge}
                {syncIndicator}
              
            
          </div>
        </div>
      )}
    </div>
  );
};