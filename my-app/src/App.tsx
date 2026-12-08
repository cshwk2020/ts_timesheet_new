// TEST CICD sync

import { useEffect, lazy, Suspense, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AuthGate } from './components/AuthGate';
import './App.css';
import { initializeAuthAsync } from './actions/authThunks';
import { GlobalBlockingOverlay } from './components/GlobalBlockingOverlay';
import CookieConsent from 'react-cookie-consent';
import Cookies from 'js-cookie';
import { ConsentBlocked } from './ConsentBlocked';

const CalendarMain = lazy(() => import('./components/CalendarMain'));

type ConsentState = 'accepted' | 'declined' | 'undecided';
const CONSENT_KEY = 'timesheet_consent_v2';
const COOKIE_OPTIONS: Cookies.CookieAttributes = {
  expires: 365,
  path: '/',
  sameSite: 'Lax',
};

function readConsent(): ConsentState {
  const val = Cookies.get(CONSENT_KEY);
  if (val === 'accepted') return 'accepted';
  if (val === 'declined') return 'declined';
  return 'undecided';
}

function App() {
  const dispatch = useDispatch();
  const [consent, setConsent] = useState<ConsentState>(readConsent);

  useEffect(() => {
    // Only skip auth init if user explicitly declined
    if (consent === 'declined') return;

    dispatch(initializeAuthAsync() as any);

    const handleExpired = () => {
      dispatch({ type: 'AUTH_LOGOUT' });
    };

    window.addEventListener('auth_expired', handleExpired);
    return () => window.removeEventListener('auth_expired', handleExpired);
  }, [dispatch, consent]);

  const handleAccept = () => {
    Cookies.set(CONSENT_KEY, 'accepted', COOKIE_OPTIONS);
    setConsent('accepted');
  };

  const handleDecline = () => {
    Cookies.set(CONSENT_KEY, 'declined', COOKIE_OPTIONS);
    setConsent('declined');
  };

  const handleReset = () => {
    Cookies.remove(CONSENT_KEY, { path: '/', sameSite: 'Lax' });
    setConsent('undecided');
  };

  // Block ONLY when explicitly declined
  if (consent === 'declined') {
    return <ConsentBlocked onRetry={handleReset} />;
  }

  return (
    <>
      <GlobalBlockingOverlay />

      <AuthGate>
        <div className="App">
          <Suspense fallback={<div>Loading calendar...</div>}>
            <CalendarMain />
          </Suspense>
        </div>
      </AuthGate>

      {consent === 'undecided' && (
        <CookieConsent
          debug={false}
          location="bottom"
          buttonText="Sounds good, Accept"
          declineButtonText="Decline"
          enableDeclineButton
          onAccept={handleAccept}
          onDecline={handleDecline}
          style={{ background: '#2c3e50', fontSize: '14px', zIndex: 10000 }}
          buttonStyle={{ background: '#27ae60', color: 'white', borderRadius: '5px', padding: '8px 16px' }}
          declineButtonStyle={{ background: 'transparent', color: '#bdc3c7', border: '1px solid #bdc3c7', borderRadius: '5px', padding: '8px 16px' }}
        >
          We use essential cookies to keep your timesheets secure and your login session running smoothly. By clicking "Accept," you're helping us give you the best experience possible.
        </CookieConsent>
      )}

      {consent === 'accepted' && (
        <button
          onClick={handleReset}
          style={{
            position: 'fixed',
            bottom: '10px',
            left: '10px',
            fontSize: '10px',
            background: 'none',
            border: 'none',
            color: '#999',
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          Manage Cookies
        </button>
      )}
    </>
  );
}

export default App;