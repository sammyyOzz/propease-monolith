const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

interface RequestOptions extends RequestInit {
  body?: any;
}

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

    if (!refreshToken) {
      return null;
    }

    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const newToken = data.data?.tokens?.accessToken;

    if (newToken) {
      localStorage.setItem('accessToken', newToken);
      return newToken;
    }

    return null;
  } catch {
    return null;
  }
}

async function fetchWithAuth(url: string, options: RequestOptions = {}): Promise<Response> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  // Handle 401 by attempting token refresh
  if (response.status === 401) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      // Retry the original request with new token
      headers['Authorization'] = `Bearer ${newToken}`;
      return fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });
    }

    // If refresh failed, clear token and throw error
    localStorage.removeItem('accessToken');
    throw new ApiError('Session expired. Please login again.', 401);
  }

  return response;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new ApiError(error.message || 'An error occurred', response.status);
  }

  return response.json();
}

/** GETs currently on their way, so identical ones share a single request. */
const inFlightGets = new Map<string, Promise<unknown>>();

export const api = {
  async get<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const request = () =>
      fetchWithAuth(`${API_URL}${path}`, { ...options, method: 'GET' }).then((response) =>
        handleResponse<T>(response)
      );

    // Custom options (e.g. an abort signal) get their own request
    if (Object.keys(options).length > 0) return request();

    // Several components (or React StrictMode's double effects in dev) asking
    // for the same data at the same moment share one request
    const pending = inFlightGets.get(path);
    if (pending) return pending as Promise<T>;

    const promise = request().finally(() => inFlightGets.delete(path));
    inFlightGets.set(path, promise);
    return promise;
  },

  async post<T>(path: string, body: any, options: RequestOptions = {}): Promise<T> {
    const response = await fetchWithAuth(`${API_URL}${path}`, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
    return handleResponse<T>(response);
  },

  async put<T>(path: string, body: any, options: RequestOptions = {}): Promise<T> {
    const response = await fetchWithAuth(`${API_URL}${path}`, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return handleResponse<T>(response);
  },

  async del<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const response = await fetchWithAuth(`${API_URL}${path}`, {
      ...options,
      method: 'DELETE',
    });
    return handleResponse<T>(response);
  },

  async postForm<T>(path: string, formData: FormData, options: RequestOptions = {}): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Don't set Content-Type for FormData - browser will set it with boundary
    delete headers['Content-Type'];

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      method: 'POST',
      headers,
      body: formData,
      credentials: 'include',
    });

    // Handle 401 by attempting token refresh
    if (response.status === 401) {
      const newToken = await refreshAccessToken();

      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        const retryResponse = await fetch(`${API_URL}${path}`, {
          ...options,
          method: 'POST',
          headers,
          body: formData,
          credentials: 'include',
        });
        return handleResponse<T>(retryResponse);
      }

      localStorage.removeItem('accessToken');
      throw new ApiError('Session expired. Please login again.', 401);
    }

    return handleResponse<T>(response);
  },

  async putForm<T>(path: string, formData: FormData, options: RequestOptions = {}): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    const headers: Record<string, string> = {
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    delete headers['Content-Type'];

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      method: 'PUT',
      headers,
      body: formData,
      credentials: 'include',
    });

    if (response.status === 401) {
      const newToken = await refreshAccessToken();

      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        const retryResponse = await fetch(`${API_URL}${path}`, {
          ...options,
          method: 'PUT',
          headers,
          body: formData,
          credentials: 'include',
        });
        return handleResponse<T>(retryResponse);
      }

      localStorage.removeItem('accessToken');
      throw new ApiError('Session expired. Please login again.', 401);
    }

    return handleResponse<T>(response);
  },
};

export const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export { ApiError };
export default api;
