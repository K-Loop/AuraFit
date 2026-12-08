const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}, tokenKey = 'aurafit_token') {
  const token = localStorage.getItem(tokenKey);
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  get: (endpoint, tokenKey) => request(endpoint, { method: 'GET' }, tokenKey),
  post: (endpoint, body, tokenKey) =>
    request(endpoint, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }, tokenKey),
  put: (endpoint, body, tokenKey) =>
    request(endpoint, { method: 'PUT', body: JSON.stringify(body) }, tokenKey),
  patch: (endpoint, body, tokenKey) =>
    request(endpoint, { method: 'PATCH', body: JSON.stringify(body) }, tokenKey),
  delete: (endpoint, tokenKey) => request(endpoint, { method: 'DELETE' }, tokenKey),
};
