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

const resetFormHorizontalScroll = (el: HTMLElement | null) => {
  const scrollContainer = el?.closest<HTMLElement>('.form-container-animated');
  if (scrollContainer) {
    scrollContainer.scrollLeft = 0;
  }
};

export const TaskTypeEditForm: React.FC<Props> = ({
  initialData,
  onSubmit,
  onCancel,
  isSaving,
}) => {
  const [name, setName] = useState(initialData.name);
  const [color, setColor] = useState(initialData.color || PRESET_COLORS[0]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setName(initialData.name);
    setColor(initialData.color || PRESET_COLORS[0]);
  }, [initialData]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el || el.disabled) return;
      el.focus({ preventScroll: true });
      resetFormHorizontalScroll(el);

      settleTimerRef.current = window.setTimeout(() => {
        resetFormHorizontalScroll(inputRef.current);
      }, 320);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, [initialData.id]);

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
    await onSubmit(initialData.id, name.trim(), color);
  };

  return (
    <form className="task-type-form" onSubmit={handleSubmit}>
      <div className="task-type-form-header">
        <h3>Edit Task Type</h3>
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
            Save
          </BtnSave>
        </div>
      </div>
    </form>
  );
};