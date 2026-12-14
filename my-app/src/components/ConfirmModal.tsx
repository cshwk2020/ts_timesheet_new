import React, { useEffect } from 'react';
import { HelpCircle } from 'lucide-react';
import './ConfirmModal.css';
import loadingCoffeeCupImg from '../assets/loading-coffee-cup.png';

export type ConfirmDecision = 'yes' | 'no';

export interface ConfirmModalProps {
  isOpen: boolean;
  title?: string;
  message: string;
  yesLabel?: string;
  noLabel?: string;
  variant?: 'default' | 'danger';
  coffeeCupSrc?: string;
  onDecision: (decision: ConfirmDecision) => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title = 'Please Confirm',
  message,
  yesLabel = 'Yes',
  noLabel = 'No',
  variant = 'default',
  coffeeCupSrc = loadingCoffeeCupImg,
  onDecision,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDecision('no');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onDecision]);

  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="confirm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-message"
      onClick={() => onDecision('no')}
    >
      <div className="confirm-modal-box" onClick={(e) => e.stopPropagation()}>
        <div
          className={`confirm-modal-icon ${
            isDanger ? 'confirm-modal-icon--coffee' : 'confirm-modal-icon--default'
          }`}
          aria-hidden="true"
        >
          {isDanger ? (
            <div className="coffee-steam-badge">
              <svg
                className="coffee-steam-svg"
                viewBox="0 0 48 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  className="steam-wisp steam-wisp--1"
                  d="M14 19C11.5 15.5 16.5 12.5 14 8.5C12.2 5.7 13.5 3.2 15 2"
                  stroke="#9ca3af"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  className="steam-wisp steam-wisp--2"
                  d="M24 20C21.5 15.5 26.5 12 24 7.5C22.3 4.5 23.8 2.2 25 1"
                  stroke="#4b5563"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  className="steam-wisp steam-wisp--3"
                  d="M34 19C31.5 15.5 36.5 12.5 34 8.5C32.2 5.7 33.5 3.2 35 2"
                  stroke="#d1d5db"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <img
                src={coffeeCupSrc}
                alt=""
                className="coffee-cup-img"
              />
            </div>
          ) : (
            <HelpCircle size={24} strokeWidth={2} />
          )}
        </div>

        <h3 id="confirm-modal-title" className="confirm-modal-title">
          {title}
        </h3>

        <p id="confirm-modal-message" className="confirm-modal-message">
          {message}
        </p>

        <div className="confirm-modal-actions">
          <button
            type="button"
            className="confirm-modal-btn confirm-modal-btn--no"
            onClick={() => onDecision('no')}
          >
            {noLabel}
          </button>

          <button
            type="button"
            className={`confirm-modal-btn ${
               'confirm-modal-btn--yes'
            }`}
            onClick={() => onDecision('yes')}
          >
            {yesLabel}
          </button>
        </div>
      </div>
    </div>
  );
};