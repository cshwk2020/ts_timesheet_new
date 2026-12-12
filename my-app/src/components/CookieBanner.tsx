import React, { useState } from 'react';
import './CookieBanner.css';

const CONSENT_KEY = 'timesheet_consent_v2';

interface Props {
  onConsentChange: (state: 'accepted' | 'declined' | 'undecided') => void;
}

export const CookieBanner: React.FC<Props> = ({ onConsentChange }) => {
  const [consent, setConsent] = useState<'accepted' | 'declined' | 'undecided'>(() => {
    // 👈 Use localStorage instead of Cookies
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted') return 'accepted';
    if (val === 'declined') return 'declined';
    return 'undecided';
  });

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setConsent('accepted');
    onConsentChange('accepted');
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setConsent('declined');
    onConsentChange('declined');
  };

  const handleReset = () => {
    localStorage.removeItem(CONSENT_KEY);
    setConsent('undecided');
    onConsentChange('undecided');
  };

  if (consent === 'declined') return null; // App handles the blocked screen

  return (
    <>
      {consent === 'undecided' && (
        <div className="cookie-banner">
          <div className="cookie-banner__content">
            We use essential cookies to keep your timesheets secure and your login session running smoothly. By clicking "Accept," you're helping us give you the best experience possible.
          </div>
          <div className="cookie-banner__actions">
            <button className="cookie-btn cookie-btn--decline" onClick={handleDecline}>
              Decline
            </button>
            <button className="cookie-btn cookie-btn--accept" onClick={handleAccept}>
              Sounds good, Accept
            </button>
          </div>
        </div>
      )}

      {consent === 'accepted' && (
        <button className="cookie-manage-btn" onClick={handleReset}>
          Manage Cookies
        </button>
      )}
    </>
  );
};