import React, { useEffect, useRef, useState } from 'react';
import { ColorPicker } from './ColorPicker';
import { PRESET_COLORS } from '../constants/colors';
import { BtnNo } from './common/BtnNo';
import { BtnSave } from './common/BtnSave';
import type { TaskType } from '../types';
import './TaskTypeForm.css';

interface Props {
  initialData: TaskType;
  onSubmit: (id: string, name: string, color: string) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}
 
export const TaskTypeEditForm: React.FC<Props> = ({
  initialData,
  onSubmit,
  onCancel,
  isSaving,
}) => {
  const [name, setName] = useState(initialData.name);
  const [color, setColor] = useState(initialData.color || PRESET_COLORS[0]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setName(initialData.name);
    setColor(initialData.color || PRESET_COLORS[0]);
  }, [initialData]);

  useEffect(() => {
    let cancelled = false;

    const focusInput = () => {
      if (cancelled) return;
      const el = inputRef.current;
      if (!el || el.disabled) return;
      el.focus({ preventScroll: true });
    };

    const rafId = window.requestAnimationFrame(focusInput);
    const shortTimerId = window.setTimeout(focusInput, 80);
    const settleTimerId = window.setTimeout(focusInput, 220);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(shortTimerId);
      window.clearTimeout(settleTimerId);
    };
  }, [initialData.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;
    await onSubmit(initialData.id, name.trim(), color);
  };

  return (
    <form className="task-type-form" onSubmit={handleSubmit}>
      <div className="task-type-form-header">
        <h3>Edit Task Type</h3>
      </div>

      <ColorPicker selectedColor={color} onChange={setColor} />

      <div ref={bottomRowRef} className="task-type-form-actions">
        <input
          ref={inputRef}
          type="text"
          placeholder="Task type name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isSaving}
          autoFocus
          className="task-type-input"
        />

        <div className="task-type-action-buttons">
          <BtnNo onClick={onCancel} disabled={isSaving}>
            Cancel
          </BtnNo>
          <BtnSave
            type="submit"
            isSaving={isSaving}
            disabled={!name.trim()}
          >
            Save
          </BtnSave>
        </div>
      </div>
    </form>
  );
};