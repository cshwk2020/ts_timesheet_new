import { BASE_URL } from './config';

export class ApiError extends Error {
  readonly status: number;
  readonly stale?: boolean;

  constructor(status: number, message: string, stale = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.stale = stale;
  }
}

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  // Capture the exact token used for this request
  const requestToken = localStorage.getItem('auth_token');
  const userStr = localStorage.getItem('user_info');
  const userId = userStr ? JSON.parse(userStr).user_id : null;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(requestToken ? { 'Authorization': `Bearer ${requestToken}` } : {}),
    ...(userId ? { 'X-User-Id': userId } : {}),
    ...options.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new ApiError(0, 'Network error: Could not connect to the server.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      const isLoginEndpoint = endpoint.includes('/auth/login');

      // Login 401 = invalid credentials, NOT session expiry
      if (!isLoginEndpoint) {
        const currentToken = localStorage.getItem('auth_token');

        // 👈 Only log out if the token that failed is still the CURRENT token.
        // If it differs, a newer login happened while this request was in flight.
        if (currentToken === requestToken) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_info');
          window.dispatchEvent(new Event('auth_expired'));
          throw new ApiError(401, 'Session expired. Please log in again.');
        }

        // Stale 401 from an older token — silently ignore
        throw new ApiError(401, 'Stale request ignored.', true);
      }
    }

    // 👈 Sanitize the error message
    let friendlyMessage = 'An unexpected error occurred.';

    if (data.errors) {
      const firstError = Object.values(data.errors)[0];
      friendlyMessage = Array.isArray(firstError)
        ? firstError[0]
        : 'Validation failed. Please check your inputs.';
    } else if (
      data.message &&
      !data.message.includes('query results') &&
      !data.message.includes('SQLSTATE')
    ) {
      friendlyMessage = data.message;
    } else if (data.error) {
      friendlyMessage = data.error;
    } else {
      switch (response.status) {
        case 403:
          friendlyMessage = 'You do not have permission to perform this action.';
          break;
        case 404:
          friendlyMessage = 'The requested item could not be found.';
          break;
        case 500:
        case 502:
        case 503:
          friendlyMessage = 'Server error. Please try again later.';
          break;
      }
    }

    throw new ApiError(response.status, friendlyMessage);
  }

  return data;
};