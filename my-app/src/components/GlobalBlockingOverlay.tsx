import { useSelector } from 'react-redux';
import type { RootState } from '../reducers';
import './GlobalBlockingOverlay.css';

 

export const GlobalBlockingOverlay = () => {
  const { isLoading, loadingContext } = useSelector((state: RootState) => state.ui);

  if (!isLoading) return null;

  // If it's a task save/delete, just dim the background slightly
  const isDim = loadingContext === 'task-save' || loadingContext === 'task-delete';

  console.log(`isDim==`, isDim);

  return (
    <div className={`global-blocking-overlay ${isDim ? 'dim' : 'full'}`}>
      {/* Only show the central spinner for 'full' blocks (like logout or app load) */}
      {!isDim && (
        <div className="blocking-spinner">
          <div className="spinner"></div>
          <span>{loadingContext === 'logout' ? 'Logging out...' : 'Loading...'}</span>
        </div>
      )}
    </div>
  );
};