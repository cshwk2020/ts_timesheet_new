import { useSelector } from 'react-redux';
import type { RootState } from '../reducers';
import { BlockingOverlay } from './BlockingOverlay';
import './GlobalBlockingOverlay.css';
import '../common.css';
import { mapLoadingContextToMessage } from '../constants/uiMessages';

export const GlobalBlockingOverlay = () => {
  const { isLoading, loadingContext } = useSelector((state: RootState) => state.ui);

  if (!isLoading) return null;

  // Subtle dim for task save/delete; full coffee-cup blocking overlay otherwise
  const isDim = loadingContext === 'task-save' || loadingContext === 'task-delete';

  if (isDim) {
    return <div className="global-blocking-overlay dim" aria-hidden="true" />;
  }

  const ui_message = mapLoadingContextToMessage(loadingContext, 'Loading...');

  return <BlockingOverlay isLoading={true} text={ui_message} />;
};