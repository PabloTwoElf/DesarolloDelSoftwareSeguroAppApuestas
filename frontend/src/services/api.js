import { getToken } from '../context/AuthContext.jsx';

const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(method, path, body) {
  const token = await getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body == null ? undefined : JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  get:  (path)        => request('GET', path),
  post: (path, body)  => request('POST', path, body),
  put:  (path, body)  => request('PUT', path, body),
  del:  (path)        => request('DELETE', path)
};
