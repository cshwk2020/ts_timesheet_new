import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Trash2 } from 'lucide-react';
import type { RootState } from '../reducers';
import { hideDialog } from '../actions/dialogActions';
import './DialogModal.css';

export const DialogModal: React.FC = () => {
  const dispatch = useDispatch();
  const dialog = useSelector((state: RootState) => state.dialog);

  useEffect(() => {
    if (!dialog.isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dispatch(hideDialog());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog.isOpen, dispatch]);

  if (!dialog.isOpen) return null;

  const isError = dialog.type === 'error';
  const isConfirm = dialog.type === 'confirm';

  const handleConfirm = () => {
    if (dialog.onConfirm) {
      dialog.onConfirm();
    }
    dispatch(hideDialog());
  };

  const handleCancel = () => {
    dispatch(hideDialog());
  };

  return (
    <div
      className="dialog-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-modal-title"
      aria-describedby="dialog-modal-message"
      onClick={handleCancel}
    >
      <div className="dialog-modal-box" onClick={(e) => e.stopPropagation()}>
        <div
          className={`dialog-icon ${isError ? 'dialog-icon--error' : 'dialog-icon--confirm'}`}
          aria-hidden="true"
        >
          {isError ? (
            <AlertTriangle size={26} strokeWidth={2} />
          ) : (
            <Trash2 size={26} strokeWidth={2} />
          )}
        </div>

        <h3 id="dialog-modal-title" className="dialog-title">
          {dialog.title}
        </h3>

        <p id="dialog-modal-message" className="dialog-text">
          {dialog.message}
        </p>

        <div className="dialog-modal-button-group">
          {isConfirm && (
            <button
              type="button"
              className="dialog-btn dialog-btn--cancel"
              onClick={handleCancel}
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            className={`dialog-btn ${isConfirm ? 'dialog-btn--confirm' : 'dialog-btn--primary'}`}
            onClick={handleConfirm}
          >
            {isConfirm ? dialog.confirmText || 'Confirm' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};