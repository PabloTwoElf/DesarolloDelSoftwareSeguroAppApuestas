import Keycloak from 'keycloak-js';
import { createContext, useEffect, useMemo, useState } from 'react';

export const kc = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL,
  realm: import.meta.env.VITE_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
});

export async function getToken() {
  try {
    await kc.updateToken(30);
    return kc.token;
  } catch {
    return null;
  }
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (kc.didInitialize) return;
    kc.init({ onLoad: 'login-required', checkLoginIframe: false })
      .then((authenticated) => {
        if (authenticated) {
          setUser({
            id: kc.subject,
            email: kc.tokenParsed?.email,
            nombre: kc.tokenParsed?.name || kc.tokenParsed?.preferred_username,
            rol: kc.hasRealmRole('admin') ? 'admin' : 'user',
          });
        }
        setReady(true);
      })
      .catch((e) => {
        console.error('[keycloak] init error', e);
        setReady(true);
      });
  }, []);

  const login = () => kc.login();
  const logout = () => kc.logout({ redirectUri: window.location.origin });

  const value = useMemo(
    () => ({ user, ready, rol: user?.rol ?? null, login, logout, getToken, isAuthenticated: !!user }),
    [user, ready]
  );

  if (!ready) return null;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
