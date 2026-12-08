const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Execute an HTTP request against the SwiftParcel backend API.
 * Attaches Authorization Bearer header when a token is provided.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const error = new Error(
      data?.message || data?.error || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) => apiRequest('/api/v1/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/api/v1/auth/login', { method: 'POST', body: payload })
};

export const hubsApi = {
  getAll: () => apiRequest('/api/v1/hubs'),
  updateOperational: (id, isOperational, token) =>
    apiRequest(`/api/v1/hubs/${id}`, {
      method: 'PATCH',
      body: { isOperational },
      token
    })
};

export const parcelsApi = {
  create: (payload, token) =>
    apiRequest('/api/v1/parcels', { method: 'POST', body: payload, token }),
  getMyParcels: (token) => apiRequest('/api/v1/parcels/my', { token }),
  cancel: (id, token) =>
    apiRequest(`/api/v1/parcels/${id}/cancel`, { method: 'PATCH', token }),
  updateStatus: (id, status, token) =>
    apiRequest(`/api/v1/parcels/${id}/status`, {
      method: 'PATCH',
      body: { status },
      token
    })
};
