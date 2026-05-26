import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './useAuth';

/** Sincroniza el usuario de Keycloak con la BD del backend y devuelve el saldo. */
export function useUserSync() {
  const { isAuthenticated } = useAuth();
  const [saldo, setSaldo] = useState(null);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    api.post('/auth/sync')
      .then((r) => { setSaldo(r.saldo); setSynced(true); })
      .catch((e) => { console.warn('[sync]', e.message); setSynced(true); });
  }, [isAuthenticated]);

  return { saldo, synced, setSaldo };
}
