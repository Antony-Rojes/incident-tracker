const TOKEN_KEY = 'incident_tracker_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  listIncidents: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.severity && params.severity !== 'All') qs.set('severity', params.severity);
    if (params.q) qs.set('q', params.q);
    const query = qs.toString();
    return request(`/incidents${query ? `?${query}` : ''}`);
  },
  createIncident: (payload) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(payload) }),
  updateIncident: (id, payload) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  addNote: (id, message) =>
    request(`/incidents/${id}/notes`, { method: 'POST', body: JSON.stringify({ message }) }),
  deleteIncident: (id) =>
    request(`/incidents/${id}`, { method: 'DELETE' }),
};
