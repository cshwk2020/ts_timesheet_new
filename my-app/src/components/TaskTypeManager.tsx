import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { toggleTaskTypeManager } from '../actions/calendarActions';
import { addTaskTypeAsync, toggleTaskTypeVisibilityAsync, updateTaskTypeAsync } from '../actions/taskThunks';
import { X, AlertCircle, RefreshCw, Plus, CircleCheck, Circle } from 'lucide-react';
import './TaskTypeManager.css';
import { setError } from '../actions/errorActions';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

import { showGlobalOverlay, hideGlobalOverlay } from '../actions/uiActions';
import { UiMessages } from '../constants/uiMessages';

import { TaskTypeAddForm } from './TaskTypeAddForm';
import { TaskTypeEditForm } from './TaskTypeEditForm';
import type { TaskType } from '../types';

export const TaskTypeManager: React.FC = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.calendar.isTaskTypeManagerOpen);
  const taskTypes = useSelector((state: RootState) => state.tasks.taskTypes);
  const { isLoading } = useSelector((state: RootState) => state.ui);

  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editingType, setEditingType] = useState<TaskType | null>(null);
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [errorRowId, setErrorRowId] = useState<string | null>(null);
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && taskTypes.length === 0) {
      setMode('add');
    }
  }, [isOpen, taskTypes.length]);

  const handleOpenAdd = () => { setEditingType(null); setMode('add'); };
  const handleOpenEdit = (type: TaskType) => { setEditingType(type); setMode('edit'); };
  const handleCancel = () => { setMode('list'); setEditingType(null); };

  const handleAddSubmit = async (name: string, color: string) => {
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      dispatch(showGlobalOverlay('task-save', UiMessages.SAVING));
      const createdType = await dispatch(addTaskTypeAsync(name, color) as any);

      setRecentlyUpdatedId(createdType.id);
      setTimeout(() => setRecentlyUpdatedId(null), 2000);

      handleCancel();
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    } finally {
      dispatch(hideGlobalOverlay());
    }
  };

  const handleEditSubmit = async (id: string, name: string, color: string) => {
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      const existingType = taskTypes.find(t => t.id === id);
      if (!existingType) return;

      const updatedType = await dispatch(updateTaskTypeAsync({ ...existingType, name, color }) as any);

      setRecentlyUpdatedId(updatedType.id);
      setTimeout(() => setRecentlyUpdatedId(null), 2000);

      handleCancel();
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    }
  };

  const handleToggleVisibility = async (type: TaskType) => {
    if (savingRowId === type.id) return;
    setSavingRowId(type.id);
    setErrorRowId(null);

    try {
      dispatch({ type: 'CLEAR_ERROR' });
      const shouldBeVisible = !!type.deleted_at;
      const updatedType = await dispatch(toggleTaskTypeVisibilityAsync(type, shouldBeVisible) as any);

      setRecentlyUpdatedId(updatedType.id);
      setTimeout(() => setRecentlyUpdatedId(null), 2000);
    } catch (error) {
      setErrorRowId(type.id);
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    } finally {
      setSavingRowId(null);
    }
  };

  if (!isOpen) return null;

  const isFormOpen = mode !== 'list';

  const handleUpperAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isFormOpen) {
      e.stopPropagation();
      handleCancel();
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => (!isLoading) && dispatch(toggleTaskTypeManager(false))}>
      <div
        className={`modal-content type-manager-modal ${isLoading ? 'is-type-manager-modal-disabled' : ''} ${mode === 'edit' ? 'is-editing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" onClick={handleUpperAreaClick}>
          <h2>Manage Task Types</h2>

          <div
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {mode === 'list' && (
              <button
                type="button"
                className="header-icon-btn"
                aria-label="Add New Task Type"
                onClick={handleOpenAdd}
                disabled={isLoading}
                title="Add New Task Type"
              >
                <Plus size={20} />
              </button>
            )}

            <button
              type="button"
              className="close-btn"
              aria-label="Close modal"
              disabled={isLoading}
              onClick={() => (!isLoading) && dispatch(toggleTaskTypeManager(false))}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div
          className="type-list"
          style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}
          onClick={handleUpperAreaClick}
        >
          {taskTypes.map((type) => (
            <div
              key={type.id}
              className={`type-row ${type.deleted_at ? 'is-hidden' : ''} ${recentlyUpdatedId === type.id ? 'flash-highlight' : ''}`}
            >
              <div className="color-indicator" style={{ backgroundColor: type.color || '#ccc' }} />
              <div className="view-mode" style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                <span>{type.name} {type.deleted_at && <span style={{ color: '#888', fontSize: '0.8rem' }}>(Hidden)</span>}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="edit-trigger"
                    disabled={savingRowId === type.id || isLoading || isFormOpen}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEdit(type);
                    }}
                  >
                    Edit
                  </button>
                  <div style={{ minWidth: '20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                    {savingRowId === type.id ? (
                      <div className="mini-spinner" />
                    ) : errorRowId === type.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444' }}>
                        <AlertCircle size={16} />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleVisibility(type);
                          }}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0, display: 'flex' }}
                          title="Click to retry"
                        >
                          <RefreshCw size={14} />
                        </button>
                      </div>
                    ) : (
                      <label
                        className="status-checkbox-label"
                        title={type.deleted_at ? "Show Type" : "Hide Type"}
                        style={{ margin: 0 }}
                        onClick={(e) => {
                          if (isFormOpen) {
                            e.preventDefault();
                            e.stopPropagation();
                            handleCancel();
                          } else {
                            e.stopPropagation();
                          }
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={!type.deleted_at}
                          onChange={() => handleToggleVisibility(type)}
                          disabled={savingRowId === type.id || isLoading || isFormOpen}
                          className="hidden-checkbox"
                        />
                        <div className={`custom-checkbox ${!type.deleted_at ? 'is-checked' : ''}`}>
                          {!type.deleted_at ? <CircleCheck size={18} /> : <Circle size={18} />}
                        </div>
                      </label>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className={`form-container-animated ${mode !== 'list' ? 'is-open' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ paddingTop: '16px' }}>
            {/*mode === 'list' && (
              <button
                type="button"
                className="add-new-btn"
                onClick={handleOpenAdd}
                disabled={isLoading}
                style={{ width: '100%', padding: '12px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                <Plus size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} /> Add New Task Type
              </button>
            )*/}

            {mode === 'add' && (
              <TaskTypeAddForm
                onSubmit={handleAddSubmit}
                onCancel={handleCancel}
                isSaving={isLoading}
              />
            )}
      

            {mode === 'edit' && editingType && (
              <TaskTypeEditForm
                initialData={editingType}
                onSubmit={handleEditSubmit}
                onCancel={handleCancel}
                isSaving={isLoading}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};