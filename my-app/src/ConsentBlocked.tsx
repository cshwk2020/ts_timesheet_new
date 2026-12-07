import React from 'react';
import Cookies from 'js-cookie';
import './ConsentBlocked.css'; // Import the new CSS file

interface Props {
  onRetry: () => void;
}

export const ConsentBlocked: React.FC<Props> = ({ onRetry }) => {
  const handleChangeMind = () => {
    // Remove the declined cookie
    Cookies.remove('timesheet_consent');
    // Trigger the parent state change to show the banner again
    onRetry();
  };

  return (
    <div className="consent-blocked-wrapper">
      <h2 className="consent-blocked-title">Access Requires Consent</h2>
      <p className="consent-blocked-text">
        To use the Time Sheet system, you must accept our cookie policy.
      </p>
      <button 
        className="consent-blocked-button"
        onClick={handleChangeMind}
      >
        Change my mind
      </button>
    </div>
  );
};