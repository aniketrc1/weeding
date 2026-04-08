const API_BASE = 'http://localhost:5001/api';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

// Central fetch wrapper — auto-logout on 401
async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    return {};
  }
  return res.json();
}

export const registerUser = (data) =>
  fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const loginUser = (data) =>
  fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((r) => r.json());

export const getGuests = () =>
  apiFetch(`${API_BASE}/guests`, { headers: getHeaders() });

export const createGuest = (data) =>
  apiFetch(`${API_BASE}/guests`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

export const updateGuest = (id, data) =>
  apiFetch(`${API_BASE}/guests/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

export const deleteGuest = (id) =>
  apiFetch(`${API_BASE}/guests/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
