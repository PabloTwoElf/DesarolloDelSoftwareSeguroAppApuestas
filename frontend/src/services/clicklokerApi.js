import { getToken } from '../context/AuthContext.jsx';

const BASE = import.meta.env.VITE_API_URL || '/api';

async function authHeader() {
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const clicklokerApi = {
  async sendBatch(events) {
    const res = await fetch(`${BASE}/clickloker/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
      body: JSON.stringify({ events })
    });
    if (!res.ok) throw new Error('No se pudo enviar el batch');
    return res.json();
  },
  async getStats() {
    const res = await fetch(`${BASE}/clickloker/stats`, { headers: await authHeader() });
    if (!res.ok) throw new Error('No se pudo obtener stats');
    return res.json();
  }
};
