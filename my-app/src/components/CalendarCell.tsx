import React from 'react';
import type { Task } from '../types';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

import { Check, Circle, XCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toggleTaskAsync } from '../actions/taskThunks';
import { setError } from '../actions/errorActions';
import './CalendarCell.css';

interface CalendarCellProps {
  task: Task;
  cellDate: Date;
  hour: number;
  onTaskClick: (task: Task) => void;
}

export const CalendarCell: React.FC<CalendarCellProps> = ({ task, cellDate, hour, onTaskClick }) => {
  const dispatch = useDispatch();

  const start = new Date(task.from_timestamp);
  const end = new Date(task.to_timestamp);
  /*
  const formatTime = (d: Date) => 
    `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  */
  const cellStart = new Date(cellDate);
  cellStart.setHours(hour, 0, 0, 0);
  const cellEnd = new Date(cellDate);
  cellEnd.setHours(hour + 1, 0, 0, 0);

  const overlapStart = Math.max(start.getTime(), cellStart.getTime());
  const overlapEnd = Math.min(end.getTime(), cellEnd.getTime());
  const minutesInCell = Math.max(0, Math.round((overlapEnd - overlapStart) / 60000));
  const formattedMinutes = String(minutesInCell).padStart(2, '0');

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation(); 
    e.preventDefault(); 
    
    try {
      dispatch({ type: 'CLEAR_ERROR' });   
      // 👈 Pass the ID and the CURRENT status to trigger the optimistic update
      await dispatch(toggleTaskAsync(task.id, task.status) as any);
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_SAVE)));
    } 
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleToggle(e); // Just call toggle again to retry
  };

  return (
    <div 
      className={`task-line ${task.status === 'planned' ? 'is-planned' : 'is-done'}`}
      onClick={(e) => {
        e.stopPropagation();
        onTaskClick(task);
      }}
    >
      {/* 👈 The Checkbox Toggle */}
      <div className="task-status-toggle" onClick={handleToggle}>
        {task.status === 'done' ? (
          <Check size={14} className="icon-done" />
        ) : (
          <Circle size={14} className="icon-planned" />
        )}
      </div>

      <span className="task-details">{task.task_details}</span>
      
      <span className="task-duration">
        <span>{formattedMinutes} min</span>
      </span>

      {/* 👈 The Sync Status Indicator */}
      <div className="task-sync-indicator">
        {task.syncStatus === 'saving' && (
          <div className="mini-spinner" />
        )}
        
        {task.syncStatus === 'success' && (
          <CheckCircle size={16} className="icon-sync-success" />
        )}
        
        {task.syncStatus === 'error' && (
          <div className="sync-error-group">
            <XCircle size={16} className="icon-sync-error" />
            <button className="retry-btn" onClick={handleRetry} title="Retry Save">
              <RefreshCw size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};