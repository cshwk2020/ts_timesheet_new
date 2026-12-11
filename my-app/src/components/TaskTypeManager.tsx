import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { type RootState } from '../reducers';
import { toggleTaskTypeManager } from '../actions/calendarActions';
import { addTaskTypeAsync, toggleTaskTypeVisibilityAsync, updateTaskTypeAsync } from '../actions/taskThunks'; 
import { X, Check, Plus, AlertCircle, RefreshCw } from 'lucide-react'; // 👈 Added AlertCircle, RefreshCw
import './TaskTypeManager.css';
import { setError } from '../actions/errorActions';
import { ErrorMessages } from '../constants/errorMessages';
import { getErrorMessage } from '../utils/errorHandler';

export const TaskTypeManager: React.FC = () => {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.calendar.isTaskTypeManagerOpen);
  const taskTypes = useSelector((state: RootState) => state.tasks.taskTypes);

  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeColor, setNewTypeColor] = useState('#3461ff');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  
  // 👈 Row-specific loading and error states
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [errorRowId, setErrorRowId] = useState<string | null>(null);

  // General form saving state (for Add/Edit)
  const [isSaving, setIsSaving] = useState(false);


  if (!isOpen) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim() || isSaving) return;
    
    setIsSaving(true);
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      await dispatch(addTaskTypeAsync(newTypeName.trim(), newTypeColor) as any);
      setNewTypeName(''); 
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveEdit = async (type: any) => {
    if (!editName.trim() || isSaving) return;

    setIsSaving(true);
    try {
      dispatch({ type: 'CLEAR_ERROR' });
      await dispatch(updateTaskTypeAsync({ ...type, name: editName.trim() }) as any);
      setEditingId(null); 
    } catch (error) {
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVisibility = async (type: any) => {
    // Only block if THIS specific row is already saving
    if (isSaving) return; 
    setIsSaving(true);

    if (savingRowId === type.id) return;

    setSavingRowId(type.id); // 👈 Set loading for THIS row only
    setErrorRowId(null);     // Clear previous error for this row

    try {
      dispatch({ type: 'CLEAR_ERROR' });
      
      // Optimistic UI update would go here (or rely on the thunk to be fast)
      const shouldBeVisible = !!type.deleted_at; 
      await dispatch(toggleTaskTypeVisibilityAsync(type, shouldBeVisible) as any);
      
    } catch (error) {
      setErrorRowId(type.id); // 👈 Mark THIS row as errored
      dispatch(setError(getErrorMessage(error, ErrorMessages.TASK_TYPE_SAVE)));
    } finally {
      setSavingRowId(null);   // 👈 Stop loading for this row
      setIsSaving(false);
    }
  };



  


  return (
    <div className="modal-backdrop" onClick={() => (!isSaving) && dispatch(toggleTaskTypeManager(false))}>
      <div className={`modal-content type-manager-modal ${isSaving ? 'is-type-manager-modal-disabled' : ''} `}   onClick={(e) => e.stopPropagation()}>
 
        <div className="modal-header">
          <h2>Manage Task Types</h2>
          <button className="close-btn" onClick={() => (!isSaving) &&  dispatch(toggleTaskTypeManager(false))}>
            <X size={20} />
          </button>
        </div>

        <div className="type-list">
          {taskTypes.length === 0 && (
             <p style={{ textAlign: 'center', color: '#888', padding: '20px' }}>
               No task types yet. Add one below!
             </p>
          )}
          
          {taskTypes.map((type) => (
            <div key={type.id} className={`type-row ${type.deleted_at ? 'is-hidden' : ''}`}>
              
              <div className="color-indicator" style={{ backgroundColor: type.color || '#ccc' }} />
              
              {editingId === type.id ? (
                <div className="edit-mode">
                  <input 
                    type="text" 
                    value={editName} 
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                    disabled={isSaving}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(type)}
                  />

                  <button 
                    className="save-btn" 
                    onClick={() => handleSaveEdit(type)}
                    disabled={isSaving}
                  >

                    {isSaving ? (
                      <span className="btn-loading">
                        <div className="mini-spinner" />
                      </span>
                    ) : (
                      <Check size={16} />
                    )}    
                  </button>
                  
                  
                  <button 
                    className="cancel-btn" 
                    onClick={() => setEditingId(null)}
                    disabled={isSaving}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="view-mode" style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  <span>{type.name} {type.deleted_at && <span style={{ color: '#888', fontSize: '0.8rem' }}>(Hidden)</span>}</span>
                  
                  {/* Right-aligned container */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    
                    <button 
                      className="edit-trigger"
                      disabled={savingRowId === type.id}
                      onClick={() => { setEditingId(type.id); setEditName(type.name); }}
                    >
                      Edit
                    </button>

                    {/* 👈 Row-specific UI slot */}
                    <div style={{ minWidth: '20px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                      {savingRowId === type.id ? (
                        // 1. Saving: Show Spinner
                        <div className="mini-spinner" /> 
                      ) : errorRowId === type.id ? (
                        // 2. Error: Show Red Cross + Retry Icon (Shifts layout)
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444' }}>
                          <AlertCircle size={16} />
                          <button 
                            onClick={() => handleToggleVisibility(type)}
                            style={{ 
                              background: 'none', border: 'none', color: '#ef4444', 
                              cursor: 'pointer', padding: 0, display: 'flex' 
                            }}
                            title="Click to retry"
                          >
                            <RefreshCw size={14} />
                          </button>
                        </div>
                      ) : (
                        // 3. Normal: Show Checkbox
                        <input 
                          type="checkbox" 
                          checked={!type.deleted_at} 
                          onChange={() => handleToggleVisibility(type)} 
                          disabled={savingRowId === type.id}
                          title={type.deleted_at ? "Show Type" : "Hide Type"}
                          className="visibility-checkbox"
                          style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                        />
                      )}
                    </div>

                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <form className="add-type-form" onSubmit={handleAdd}>
          <input 
            type="color" 
            value={newTypeColor} 
            onChange={(e) => setNewTypeColor(e.target.value)} 
            disabled={isSaving}
            title="Pick a color"
          />
          <input 
            type="text" 
            placeholder="New task type..." 
            value={newTypeName}
            onChange={(e) => setNewTypeName(e.target.value)}
            disabled={isSaving}
          />
          <button type="submit" className="add-btn" disabled={isSaving || !newTypeName.trim()}>
            {isSaving ? 'Saving...' : <><Plus size={18} /> Add</>}
          </button>
        </form>

      </div>
    </div>
  );
};