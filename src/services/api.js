const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('coastalguard_token');
}

function authHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

// ─── AUTH ───────────────────────────────────────────────────────────────────────
export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem('coastalguard_token', data.token);
  return data.user;
}

export async function register(name, email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  localStorage.setItem('coastalguard_token', data.token);
  return data.user;
}

export async function getProfile() {
  return await request('/auth/me');
}

export function logout() {
  localStorage.removeItem('coastalguard_token');
}

export function isLoggedIn() {
  return !!getToken();
}

// ─── ENVIRONMENT ───────────────────────────────────────────────────────────────
export async function getEnvironmentData() {
  return await request('/environment');
}

// ─── SCANS ─────────────────────────────────────────────────────────────────────
export async function classifyWaste(image, wasteType) {
  return await request('/scans/classify', {
    method: 'POST',
    body: JSON.stringify({ image, wasteType }),
  });
}

export async function getScanHistory() {
  return await request('/scans');
}

// ─── EVENTS ────────────────────────────────────────────────────────────────────
export async function getEvents() {
  return await request('/events');
}

export async function createEvent(data) {
  return await request('/events', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function joinEvent(eventId) {
  return await request(`/events/${eventId}/join`, { method: 'POST' });
}

export async function leaveEvent(eventId) {
  return await request(`/events/${eventId}/leave`, { method: 'DELETE' });
}

// ─── RECYCLING ─────────────────────────────────────────────────────────────────
export async function getRecyclingCenters(type) {
  const query = type && type !== 'All' ? `?type=${type}` : '';
  return await request(`/recycling${query}`);
}

// ─── LEADERBOARD ───────────────────────────────────────────────────────────────
export async function getLeaderboard() {
  return await request('/leaderboard');
}
