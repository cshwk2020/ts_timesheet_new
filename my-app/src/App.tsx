import { useEffect, lazy, Suspense, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AuthGate } from './components/AuthGate';
import './App.css';
import { initializeAuthAsync } from './actions/authThunks';
import { GlobalBlockingOverlay } from './components/GlobalBlockingOverlay';
import { CookieBanner } from './components/CookieBanner';
import Cookies from 'js-cookie';
import { ConsentBlocked } from './components/ConsentBlocked';


const CalendarMain = lazy(() => import('./components/CalendarMain'));

const CONSENT_KEY = 'timesheet_consent_v2';

function App() {
  const dispatch = useDispatch();
  
  // App tracks consent to block the calendar if declined
  const [consent, setConsent] = useState<'accepted' | 'declined' | 'undecided'>(() => {
    const val = Cookies.get(CONSENT_KEY);
    return (val as any) || 'undecided';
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

  // 👈 If declined, show the blocked screen immediately
  if (consent === 'declined') {
    return (
      <ConsentBlocked 
        onRetry={() => {
          Cookies.remove(CONSENT_KEY, { path: '/', sameSite: 'Lax' });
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

      {/* 👈 Pass the state setter to the component */}
      <CookieBanner onConsentChange={setConsent} />
    </>
  );
}

export default App;