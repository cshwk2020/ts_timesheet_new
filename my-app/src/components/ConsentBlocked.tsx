import React from 'react';
import './ConsentBlocked.css';

interface Props {
  onRetry: () => void;
}

export const ConsentBlocked: React.FC<Props> = ({ onRetry }) => {
  return (
    <div className="consent-blocked-wrapper">
      <div className="consent-blocked-card">
        <h1>Cookies Required</h1>
        <p>
          This application requires essential cookies to function correctly. 
          Without them, we cannot maintain your secure login session or save your timesheets.
        </p>
        <p>
          Please accept the cookies to continue using the app.
        </p>
        <button className="consent-retry-btn" onClick={onRetry}>
          Manage Preferences
        </button>
      </div>
    </div>
  );
};