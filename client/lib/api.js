import { getToken } from './auth';
import { showErrorToast } from '../components/ToastViewport';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(status, error) {
    super(error.message);
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

export async function api(path, options = {}) {
  const token = getToken();
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new ApiError(response.status, data.error ?? { code: 'UNKNOWN_ERROR', message: 'The server returned an invalid response.' });
      showErrorToast(error);
      throw error;
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const networkError = new ApiError(0, { code: 'NETWORK_ERROR', message: 'Unable to reach the server. Check that the API is running.' });
    showErrorToast(networkError);
    throw networkError;
  }
}
