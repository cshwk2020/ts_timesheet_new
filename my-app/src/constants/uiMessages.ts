import type { LoadingContext } from "../types";

export const UiMessages = {
 
    LOGGING_IN: 'Logging in...',
    LOGGING_OUT: 'Logging out...',
    SAVING: 'Saving...',
    DELETING: 'Deleting...',
    LOADING: 'Loading...',
}

export const LOADING_CONTEXT_TO_MESSAGE: Record<LoadingContext, string> = {
  none: '',
  login: UiMessages.LOGGING_IN,
  logout: UiMessages.LOGGING_OUT,
  'task-save': UiMessages.SAVING,
  'task-delete': UiMessages.DELETING,
  'app-load': UiMessages.LOADING,
};

export function mapLoadingContextToMessage(
  loadingContext: LoadingContext,
  fallbackMessage = ''
): string {
  return LOADING_CONTEXT_TO_MESSAGE[loadingContext] || fallbackMessage;
}