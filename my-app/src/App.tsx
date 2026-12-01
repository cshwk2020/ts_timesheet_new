import React, { useEffect, lazy, Suspense } from 'react';
import { useDispatch } from 'react-redux';
import { AuthGate } from './components/AuthGate';
import './App.css';
import { initializeAuthAsync } from './actions/authThunks';
import { GlobalBlockingOverlay } from './components/GlobalBlockingOverlay';

const CalendarMain = lazy(() => import('./components/CalendarMain'));

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeAuthAsync() as any);

    const handleExpired = () => {
      dispatch({ type: 'AUTH_LOGOUT' });
    };

    window.addEventListener('auth_expired', handleExpired);
    return () => window.removeEventListener('auth_expired', handleExpired);
  }, [dispatch]);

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
    </>
  );
}

export default App;