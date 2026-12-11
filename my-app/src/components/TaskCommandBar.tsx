import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { type RootState } from '../reducers';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

import { checkTaskOverlap, formatLocalDateTime } from '../utils/dateUtils';
import { StarRating } from './StarRating';
import { createTaskAsync, updateTaskAsync, deleteTaskAsync } from '../actions/taskThunks';

import { setError } from '../actions/errorActions';
import { showDialog } from '../actions/dialogActions';
import { LockedDate } from './LockedDate';
import { Circle, CircleCheck, Trash2 } from 'lucide-react';
import { type Task } from '../types';
import '../common.css';
import './LockedDate.css';
import './TaskCommandBar.css';
import './GlobalBlockingOverlay.css';
import { UiMessages } from '../constants/uiMessages';
import { hideGlobalOverlay, showGlobalOverlay } from '../actions/uiActions';

 
interface TaskCommandBarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  selectedHour: number;
  editingTask: Task | null;
}

export const TaskCommandBar: React.FC<TaskCommandBarProps> = ({
  isOpen, onClose, selectedHour, selectedDate, editingTask
}) => {
  const dispatch = useDispatch();
  const allTaskTypes = useSelector((state: RootState) => state.tasks.taskTypes);
  const allTasks = useSelector((state: RootState) => state.tasks.tasks);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Form State
  const [details, setDetails] = useState('');
  const [typeId, setTypeId] = useState('');
  const [isDone, setIsDone] = useState(false);
  const [startDateTime, setStartDateTime] = useState<Date>(new Date());
  const [endDateTime, setEndDateTime] = useState<Date>(new Date());
  const [startTimeStr, setStartTimeStr] = useState('');
  const [endTimeStr, setEndTimeStr] = useState('');
  const [difficulty, setDifficulty] = useState<number>(0);

  const { loadingContext } = useSelector((state: RootState) => state.ui);
  const isSaving = loadingContext === 'task-save';


  // 👈 1. Filter the task types for the dropdown
  /*
  const availableTaskTypes = allTaskTypes.filter((t) => {
    // Show if it's active (not soft-deleted)
    if (!t.deleted_at) return true;
    // Show if we are editing a task and this is its current type
    if (editingTask && editingTask.task_type_id === t.id) return true;
    // Otherwise, hide it
    return false;
  });
  */

    // 👈 Find this block in TaskCommandBar.tsx and replace it
  const availableTaskTypes = allTaskTypes.filter((t) => {
    // 1. Show if it's active
    if (!t.deleted_at) return true;
    
    // 2. Show if it matches the currently selected type in the dropdown
    if (t.id === typeId) return true;

    // 3. Show if it's the task's original type in edit mode
    if (editingTask && editingTask.task_type_id === t.id) return true;
    
    // 4. Otherwise hide
    return false;
  });


  const toTimeStr = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  // Unified useEffect for initialization
  useEffect(() => {
    if (!isOpen) return;

    // Setup dates and fields based on Add vs Edit mode
    if (editingTask) {
      // EDIT MODE
      const start = new Date(editingTask.from_timestamp);
      const end = new Date(editingTask.to_timestamp);
      setStartDateTime(start);
      setEndDateTime(end);
      setStartTimeStr(toTimeStr(start));
      setEndTimeStr(toTimeStr(end));
      setDetails(editingTask.task_details);
      setTypeId(editingTask.task_type_id);
      setIsDone(editingTask.status === 'done');
      setDifficulty(editingTask.difficulty_level || 0);

    } else {
      // ADD MODE
      // Ensure we pick a valid, active type if available
      if (availableTaskTypes.length > 0 && !typeId) {
        setTypeId(availableTaskTypes[0].id);
      }

      const start = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        selectedHour, 
        0, 
        0
      );
      
      const end = new Date(start);
      end.setHours(end.getHours() + 1);

      setStartDateTime(start);
      setEndDateTime(end);
      setStartTimeStr(toTimeStr(start));
      setEndTimeStr(toTimeStr(end));
      setDetails('');
      
      const isPast = start.getTime() < new Date().getTime();
      setIsDone(isPast);
      setDifficulty(0);
    }

    // Focus the textarea after the slide-up animation
    setTimeout(() => inputRef.current?.focus(), 350);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingTask, selectedDate, selectedHour]); 

  const handleStartTimeChange = (timeStr: string) => {
    setStartTimeStr(timeStr);
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return;
    const newStart = new Date(startDateTime);
    newStart.setHours(hours, minutes);
    setStartDateTime(newStart);
  };

  const handleEndTimeChange = (timeStr: string) => {
    setEndTimeStr(timeStr);
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return;
    const newEnd = new Date(endDateTime);
    newEnd.setHours(hours, minutes);
    setEndDateTime(newEnd);
  };

  const handleDeleteClick = () => {
    if (!editingTask) return;
    dispatch({ type: 'CLEAR_ERROR' });
    dispatch(
      showDialog(
        'Delete Task?',
        'Are you sure you want to delete this task? This action cannot be undone.',
        'Delete',
        async () => {
          try {
            await dispatch(deleteTaskAsync(editingTask.id) as any);
            onClose();   
          } 
          catch (error) {
            dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_DELETE))); 
          }
        }
      )
    );
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    //
    if (isSaving) return;

    if (!details.trim() || !typeId) return;

    // Check for overlaps
    const { hasOverlap, conflictingTask } = checkTaskOverlap(
      startDateTime, endDateTime, allTasks, editingTask?.id 
    );

    if (hasOverlap) {
      const conflictStart = conflictingTask ? new Date(conflictingTask.from_datetime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
      const conflictEnd = conflictingTask ? new Date(conflictingTask.to_datetime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
      dispatch(setError(`Time conflict! You already have a task from ${conflictStart} to ${conflictEnd}.`));
      return; 
    }

    const finalStatus = isDone ? 'done' : 'planned';

    const taskPayload = {
      ...editingTask,
      from_datetime: formatLocalDateTime(startDateTime),
      to_datetime: formatLocalDateTime(endDateTime),
      from_timestamp: startDateTime.getTime(),
      to_timestamp: endDateTime.getTime(),
      task_details: details.trim(),
      task_type_id: typeId,
      status: finalStatus,
      difficulty_level: difficulty,
    };

    try {

      dispatch({ type: 'CLEAR_ERROR' });
      dispatch( showGlobalOverlay('task-save', UiMessages.SAVING));


      if (editingTask) {
        await dispatch(updateTaskAsync(taskPayload as Task) as any);
      } else {
        await dispatch(createTaskAsync(taskPayload as Task) as any);
      }
      //
      onClose();

    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_SAVE)));

    } finally {
      dispatch( hideGlobalOverlay());
    }
  };

  return (
    <>
      <div className="task-command-bar-wrapper">
        <div className={`command-bar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />

        <div className={`command-bar-wrapper ${isOpen ? 'open' : ''}`}>
          <form 
            className="command-bar-content" 
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
          >
            {/* LEFT COLUMN */}
            <div className="command-left-col">
              <div className="time-section">
                <div className="time-group">
                  <label>Start</label>
                  <div className="time-inputs">
                    <input type="time" value={startTimeStr} onChange={(e) => handleStartTimeChange(e.target.value)} required />
                    <LockedDate date={startDateTime} onChange={(newDate) => setStartDateTime(newDate)} />
                  </div>
                </div>

                <span className="time-arrow">➔</span>

                <div className="time-group">
                  <label>End</label>
                  <div className="time-inputs">
                    <input type="time" value={endTimeStr} onChange={(e) => handleEndTimeChange(e.target.value)} required />
                    <LockedDate date={endDateTime} onChange={(newDate) => setEndDateTime(newDate)} />
                  </div>
                </div>
              </div>

              <div className="task-section">
                {/* 👈 2. Render the filtered list  
                <select className="type-select" value={typeId} onChange={(e) => setTypeId(e.target.value)}>
                  {availableTaskTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.deleted_at ? '(Archived)' : ''}
                    </option>
                  ))}
                </select>
                */}


                <select className="type-select" value={typeId} onChange={(e) => setTypeId(e.target.value)}>
                  {availableTaskTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.deleted_at ? '(Archived)' : ''}
                    </option>
                  ))}
                  
                  {/* 👈 Fallback: If the current typeId isn't in the list, show it anyway */}
                  {typeId && !availableTaskTypes.find(t => t.id === typeId) && (
                    <option value={typeId}>
                      {allTaskTypes.find(t => t.id === typeId)?.name || 'Unknown Type'} (Archived)
                    </option>
                  )}
                </select>



                <div className="util-row-wrapper">
                  <div>
                    <label className="status-checkbox-label">
                      <input 
                        type="checkbox" 
                        checked={isDone} 
                        onChange={(e) => setIsDone(e.target.checked)} 
                        className="hidden-checkbox"
                      />
                      <div className="custom-checkbox">
                        {isDone ? <CircleCheck size={14} /> : <Circle size={14} />}
                      </div>
                      <span className="checkbox-text">Completed</span>
                    </label>
                  </div>

                  <div>
                    <StarRating 
                      value={difficulty} 
                      onChange={(val:number) => setDifficulty(val)} 
                    />
                  </div>
                </div>
                
                <button type="submit" className="submit-btn" disabled={!details.trim() || !typeId || isSaving }>
                  {isSaving ? (
                    <span className="btn-loading">
                      <div className="mini-spinner" /> Saving...
                    </span>
                  ) : (
                    editingTask ? 'Update' : 'Save'
                  )}
                
                
                </button>

                 


              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="command-right-col">
              {editingTask && (
                <div className='util-row_item-rightmost'>
                  <button 
                    type="button" 
                    className="delete-icon-btn" 
                    onClick={handleDeleteClick}
                    title="Delete Task"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}

              <textarea 
                ref={inputRef}
                className="task-textarea" 
                placeholder="Enter task details..." 
                value={details} 
                onChange={(e) => setDetails(e.target.value)} 
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
              />
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

