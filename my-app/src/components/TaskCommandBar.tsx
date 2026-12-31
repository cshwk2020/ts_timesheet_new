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
import { Circle, CircleCheck, Trash2 } from 'lucide-react';
import { type Task } from '../types';
import '../index.css';
import '../common.css';
import './TaskCommandBar.css';
import './GlobalBlockingOverlay.css';
import { UiMessages } from '../constants/uiMessages';
import { hideGlobalOverlay, showGlobalOverlay } from '../actions/uiActions';
import { BtnSave } from './common/BtnSave';

interface TaskCommandBarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  selectedHour: number;
  editingTask: Task | null;
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1); // 1..12
const MINUTES_5 = Array.from({ length: 12 }, (_, i) => i * 5); // 0,5,10..55

interface TimeSelectProps {
  idPrefix: string;
  value: Date;
  onChange: (d: Date) => void;
  label: string;
}

const TimeSelect: React.FC<TimeSelectProps> = ({ idPrefix, value, onChange, label }) => {
  const hour24 = value.getHours();
  const isPm = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minute = Math.round(value.getMinutes() / 5) * 5 % 60;

  const update = (h12: number, min: number, pm: boolean) => {
    const next = new Date(value);
    const h24 = pm
      ? (h12 === 12 ? 12 : h12 + 12)
      : (h12 === 12 ? 0 : h12);
    next.setHours(h24, min, 0, 0);
    onChange(next);
  };

  return (
    <div className="time-group">
      <label htmlFor={`${idPrefix}-hour`}>{label}</label>
      <div className="time-inputs time-select-row">
        <select
          id={`${idPrefix}-hour`}
          className="time-select"
          value={hour12}
          onChange={(e) => update(Number(e.target.value), minute, isPm)}
        >
          {HOURS_12.map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <span className="time-colon">:</span>
        <select
          aria-label={`${label} minute`}
          className="time-select"
          value={minute}
          onChange={(e) => update(hour12, Number(e.target.value), isPm)}
        >
          {MINUTES_5.map((m) => (
            <option key={m} value={m}>
              {String(m).padStart(2, '0')}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} meridiem`}
          className="time-select time-select-meridiem"
          value={isPm ? 'PM' : 'AM'}
          onChange={(e) => update(hour12, minute, e.target.value === 'PM')}
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  );
};

export const TaskCommandBar: React.FC<TaskCommandBarProps> = ({
  isOpen,
  onClose,
  selectedHour,
  selectedDate,
  editingTask,
}) => {
  const dispatch = useDispatch();
  const allTaskTypes = useSelector((state: RootState) => state.tasks.taskTypes);
  const allTasks = useSelector((state: RootState) => state.tasks.tasks);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [details, setDetails] = useState('');
  const [typeId, setTypeId] = useState('');
  const [isDone, setIsDone] = useState(false);
  const [startDateTime, setStartDateTime] = useState<Date>(new Date());
  const [endDateTime, setEndDateTime] = useState<Date>(new Date());
  const [difficulty, setDifficulty] = useState<number>(0);

  const { loadingContext } = useSelector((state: RootState) => state.ui);
  const isSaving = loadingContext === 'task-save';

  const availableTaskTypes = allTaskTypes.filter((t) => {
    if (!t.deleted_at) return true;
    if (t.id === typeId) return true;
    if (editingTask && editingTask.task_type_id === t.id) return true;
    return false;
  });

  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      const start = new Date(editingTask.from_timestamp);
      const end = new Date(editingTask.to_timestamp);
      setStartDateTime(start);
      setEndDateTime(end);
      setDetails(editingTask.task_details);
      setTypeId(editingTask.task_type_id);
      setIsDone(editingTask.status === 'done');
      setDifficulty(editingTask.difficulty_level || 0);
    } else {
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
      setDetails('');

      const isPast = start.getTime() < new Date().getTime();
      setIsDone(isPast);
      setDifficulty(0);
    }

    setTimeout(() => inputRef.current?.focus(), 350);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingTask, selectedDate, selectedHour]);

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    const newStart = new Date(startDateTime);
    newStart.setFullYear(y, m - 1, d);
    setStartDateTime(newStart);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    const newEnd = new Date(endDateTime);
    newEnd.setFullYear(y, m - 1, d);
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
          } catch (error) {
            dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_DELETE)));
          }
        }
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSaving) return;
    if (!details.trim() || !typeId) return;

    if (endDateTime.getTime() <= startDateTime.getTime()) {
      dispatch(setError('End time must be after start time.'));
      return;
    }

    const { hasOverlap, conflictingTask } = checkTaskOverlap(
      startDateTime,
      endDateTime,
      allTasks,
      editingTask?.id
    );

    if (hasOverlap) {
      const conflictStart = conflictingTask
        ? new Date(conflictingTask.from_datetime).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';
      const conflictEnd = conflictingTask
        ? new Date(conflictingTask.to_datetime).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '';
      dispatch(
        setError(
          `Time conflict! You already have a task from ${conflictStart} to ${conflictEnd}.`
        )
      );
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
      dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));

      if (editingTask) {
        await dispatch(updateTaskAsync(taskPayload as Task) as any);
      } else {
        await dispatch(createTaskAsync(taskPayload as Task) as any);
      }

      onClose();
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_SAVE)));
    } finally {
      dispatch(hideGlobalOverlay());
    }
  };

  return (
    <>
      <div className="task-command-bar-wrapper">
        <div
          className={`command-bar-backdrop ${isOpen ? 'open' : ''}`}
          onClick={onClose}
        />

        <div className={`command-bar-wrapper ${isOpen ? 'open' : ''}`}>
          <form
            className="command-bar-content"
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
          >
            {/* START / END section: each side is a stacked Date + Time block */}
            <div className="time-section">
              <div className="time-side">
                <div className="time-group">
                  <label htmlFor="task-start-date">Start</label>
                  <input
                    id="task-start-date"
                    type="date"
                    className="date-input"
                    value={toDateStr(startDateTime)}
                    onChange={handleStartDateChange}
                  />
                </div>
                <TimeSelect
                  idPrefix="task-start"
                  label="Start Time"
                  value={startDateTime}
                  onChange={setStartDateTime}
                />
              </div>

              <span className="time-arrow" aria-hidden="true">➔</span>

              <div className="time-side">
                <div className="time-group">
                  <label htmlFor="task-end-date">End</label>
                  <input
                    id="task-end-date"
                    type="date"
                    className="date-input"
                    value={toDateStr(endDateTime)}
                    onChange={handleEndDateChange}
                  />
                </div>
                <TimeSelect
                  idPrefix="task-end"
                  label="End Time"
                  value={endDateTime}
                  onChange={setEndDateTime}
                />
              </div>
            </div>

            <div className="task-section">
              <select
                className="type-select"
                value={typeId}
                onChange={(e) => setTypeId(e.target.value)}
              >
                {availableTaskTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.deleted_at ? '(Archived)' : ''}
                  </option>
                ))}

                {typeId && !availableTaskTypes.find((t) => t.id === typeId) && (
                  <option value={typeId}>
                    {allTaskTypes.find((t) => t.id === typeId)?.name || 'Unknown Type'}{' '}
                    (Archived)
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
                    onChange={(val: number) => setDifficulty(val)}
                  />
                </div>
              </div>

              <BtnSave
                className="util-flex-btn-full-width task-submit-btn"
                type="submit"
                isSaving={isSaving}
                disabled={!details.trim() || !typeId || isSaving}
              >
                {editingTask ? 'Update' : 'Save'}
              </BtnSave>
            </div>

            {editingTask && (
              <div className="util-row_item-rightmost">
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
          </form>
        </div>
      </div>
    </>
  );
};