
import { BASE_URL } from './config';  

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('auth_token');
  const userStr = localStorage.getItem('user_info');
  const userId = userStr ? JSON.parse(userStr).user_id : null;

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(userId ? { 'X-User-Id': userId } : {}),
    ...options.headers,
  };

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  } catch (error) {
    throw new ApiError(0, 'Network error: Could not connect to the server.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_info');
      window.dispatchEvent(new Event('auth_expired'));
      throw new ApiError(401, 'Session expired. Please log in again.');
    }

    // 👈 Sanitize the error message
    let friendlyMessage = 'An unexpected error occurred.';

    // Check if Laravel sent a specific validation or custom error
    if (data.errors) {
      // If it's a validation error (422), grab the first error message
      const firstError = Object.values(data.errors)[0];
      friendlyMessage = Array.isArray(firstError) ? firstError[0] : 'Validation failed. Please check your inputs.';
    } else if (data.message && !data.message.includes('query results') && !data.message.includes('SQLSTATE')) {
      // If Laravel sent a custom message (like "Invalid Task Type"), use it
      friendlyMessage = data.message;
    } else if (data.error) {
      friendlyMessage = data.error;
    } else {
      // Fallbacks based on status code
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