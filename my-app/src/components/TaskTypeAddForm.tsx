import React, { useEffect, useRef, useState } from 'react';
import { ColorPicker } from './ColorPicker';
import { PRESET_COLORS } from '../constants/colors';
import { BtnNo } from './common/BtnNo';
import { BtnSave } from './common/BtnSave';
import './TaskTypeForm.css';
  
interface Props {
  onSubmit: (name: string, color: string) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

export const TaskTypeAddForm: React.FC<Props> = ({ onSubmit, onCancel, isSaving }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    const focusInput = () => {
      if (cancelled) return;
      const el = inputRef.current;
      if (!el || el.disabled || el.readOnly) return;

      el.focus({ preventScroll: true });
      try {
        const len = el.value.length;
        el.setSelectionRange(len, len);
      } catch {
        // Ignore if input type does not support selection ranges
      }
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
  }, []);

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

      <ColorPicker selectedColor={color} onChange={setColor} />

      <div ref={bottomRowRef} className="task-type-form-actions">
        <input
          ref={inputRef}
          type="text"
          inputMode="text"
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
            Add
          </BtnSave>
        </div>
      </div>
    </form>
  );
};