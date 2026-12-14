
import { SHOW_GLOBAL_OVERLAY, HIDE_GLOBAL_OVERLAY, type LoadingContext } from '../types';

export const showGlobalOverlay = (
  context: LoadingContext,
  message?: string
) => ({
  type: SHOW_GLOBAL_OVERLAY,
  payload: { context, message },
});

export const hideGlobalOverlay = () => ({
  type: HIDE_GLOBAL_OVERLAY,
});
