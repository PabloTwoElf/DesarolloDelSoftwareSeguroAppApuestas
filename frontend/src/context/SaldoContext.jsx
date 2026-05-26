import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const SaldoContext = createContext(null);

export function SaldoProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [saldo, setSaldo] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const r = await api.get('/saldo');
      setSaldo(r.saldo);
    } catch (e) {
      console.warn('[saldo]', e.message);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    api.post('/auth/sync')
      .then((r) => setSaldo(r.saldo))
      .catch(() => refresh());
  }, [isAuthenticated, refresh]);

  return (
    <SaldoContext.Provider value={{ saldo, setSaldo, refresh }}>
      {children}
    </SaldoContext.Provider>
  );
}

export function useSaldo() {
  const ctx = useContext(SaldoContext);
  if (!ctx) throw new Error('useSaldo debe usarse dentro de SaldoProvider');
  return ctx;
}
