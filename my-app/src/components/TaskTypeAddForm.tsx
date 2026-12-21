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

const resetFormHorizontalScroll = (el: HTMLElement | null) => {
  const scrollContainer = el?.closest<HTMLElement>('.form-container-animated');
  if (scrollContainer) {
    scrollContainer.scrollLeft = 0;
  }
};

export const TaskTypeAddForm: React.FC<Props> = ({ onSubmit, onCancel, isSaving }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      const el = inputRef.current;
      el?.focus({ preventScroll: true });
      resetFormHorizontalScroll(el);

      settleTimerRef.current = window.setTimeout(() => {
        resetFormHorizontalScroll(inputRef.current);
      }, 320);
    });

    return () => {
      cancelAnimationFrame(frameId);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, []);

  const handleInputFocus = () => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      const el = inputRef.current;
      if (!el) return;
      const prevScrollLeft = el.closest<HTMLElement>('.form-container-animated')?.scrollLeft ?? 0;
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const scrollContainer = el.closest<HTMLElement>('.form-container-animated');
      if (scrollContainer) {
        scrollContainer.scrollLeft = prevScrollLeft;
      }
    }, 250);
  };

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

      <div className="task-type-form-actions">
        <input
          ref={inputRef}
          type="text"
          inputMode="text"
          placeholder="Task type name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={handleInputFocus}
          disabled={isSaving}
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