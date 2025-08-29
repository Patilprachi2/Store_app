const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function setToken(token) {
  localStorage.setItem('token', token);
}
export function getToken() {
  return localStorage.getItem('token');
}
export function clearToken() {
  localStorage.removeItem('token');
}
export async function api(path, options={}) {
  const headers = options.headers || {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type':'application/json', ...headers } });
  if (!res.ok) {
    const err = await res.json().catch(()=>({error: res.statusText}));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}
