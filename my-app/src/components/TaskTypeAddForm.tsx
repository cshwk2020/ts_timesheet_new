import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { ColorPicker } from './ColorPicker';
import { PRESET_COLORS } from '../constants/colors';
import './TaskTypeForm.css';

interface Props {
  onSubmit: (name: string, color: string) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

export const TaskTypeAddForm: React.FC<Props> = ({ onSubmit, onCancel, isSaving }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;
    await onSubmit(name.trim(), color);
  };

  return (
    <form className="task-type-form" onSubmit={handleSubmit}>
      <div className="task-type-form-header">
        <h3>Add New Task Type</h3>
      </div>

      <div className="task-type-form-actions">
        <input
          type="text"
          placeholder="Task type name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isSaving}
          autoFocus
          className="task-type-input"
        />
        <div className="task-type-action-buttons">
          <button type="button" onClick={onCancel} disabled={isSaving} className="btn-cancel">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSaving || !name.trim()}>
            {isSaving ? 'Saving...' : <><Plus size={16} /> Add</>}
          </button>
        </div>
      </div>

      <ColorPicker selectedColor={color} onChange={setColor} />
    </form>
  );
};