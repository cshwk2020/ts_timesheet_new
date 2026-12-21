import { useEffect, lazy, Suspense, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AuthGate } from './components/AuthGate';
import './App.css';
import { initializeAuthAsync } from './actions/authThunks';
import { GlobalBlockingOverlay } from './components/GlobalBlockingOverlay';
import { CookieBanner } from './components/CookieBanner';
import { ConsentBlocked } from './components/ConsentBlocked';
 
const CalendarMain = lazy(() => import('./components/CalendarMain'));

const CONSENT_KEY = 'timesheet_consent_v2';

function App() {
  const dispatch = useDispatch();
  
  // 👈 Use localStorage for the initial check
  const [consent, setConsent] = useState<'accepted' | 'declined' | 'undecided'>(() => {
    const val = localStorage.getItem(CONSENT_KEY);
    if (val === 'accepted') return 'accepted';
    if (val === 'declined') return 'declined';
    return 'undecided';
  });

  useEffect(() => {
    if (consent === 'declined') return;

    dispatch(initializeAuthAsync() as any);

    const handleExpired = () => {
      dispatch({ type: 'AUTH_LOGOUT' });
    };

    window.addEventListener('auth_expired', handleExpired);
    return () => window.removeEventListener('auth_expired', handleExpired);
  }, [dispatch, consent]);
 
  if (consent === 'declined') {
    return (
      <ConsentBlocked 
        onRetry={() => {
          // 👈 Remove from localStorage
          localStorage.removeItem(CONSENT_KEY);
          setConsent('undecided');
        }} 
      />
    );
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

      <CookieBanner onConsentChange={setConsent} />
    </>
  );
}

export default App;