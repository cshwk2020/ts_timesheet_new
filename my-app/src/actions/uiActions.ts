
import { SHOW_GLOBAL_OVERLAY, HIDE_GLOBAL_OVERLAY } from '../types';

export const showGlobalOverlay = (
  context: 'logout' | 'task-save' | 'task-delete' | 'app-load',
  message?: string
) => ({
  type: SHOW_GLOBAL_OVERLAY,
  payload: { context, message },
});

export const hideGlobalOverlay = () => ({
  type: HIDE_GLOBAL_OVERLAY,
});
