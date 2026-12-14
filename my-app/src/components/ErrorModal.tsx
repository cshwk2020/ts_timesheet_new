import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../reducers';
import { AlertTriangle, X } from 'lucide-react';
import './ErrorModal.css';

export const ErrorModal = () => {
  const dispatch = useDispatch();
  const errorMsg = useSelector((state: RootState) => state.error.message);

  useEffect(() => {
    if (!errorMsg) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dispatch({ type: 'CLEAR_ERROR' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [errorMsg, dispatch]);

  if (!errorMsg) return null;

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <div className="error-banner__content">
        <AlertTriangle className="error-banner__icon" size={18} strokeWidth={2.2} aria-hidden="true" />
        <span className="error-banner__text">{errorMsg}</span>
      </div>
      <button
        type="button"
        className="error-banner__close"
        aria-label="Dismiss error"
        onClick={() => dispatch({ type: 'CLEAR_ERROR' })}
      >
        <X size={18} strokeWidth={2} />
      </button>
    </div>
  );
};