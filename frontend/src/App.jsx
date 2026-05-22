import { Routes, Route, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext.jsx';
import { ClickLokerProvider } from './components/ClickLokerProvider.jsx';
import ProtectedRoute from './components/Auth/ProtectedRoute.jsx';
import { useAuth } from './hooks/useAuth';
import { clicklokerApi } from './services/clicklokerApi';

function Shell({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" data-ck="nav-home" className="font-semibold text-stone-900">ClickLoker</Link>
          <nav className="flex items-center gap-4 text-sm">
            {user?.rol === 'admin' && (
              <Link to="/admin" data-ck="nav-admin" className="text-stone-700 hover:underline">Admin</Link>
            )}
            <span className="text-stone-500">{user?.email || user?.nombre}</span>
            <button
              data-ck="nav-logout"
              onClick={logout}
              className="text-stone-700 hover:underline"
            >Salir</button>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

function Home() {
  const { user } = useAuth();
  return (
    <Shell>
      <h1 className="text-2xl font-semibold mb-2">Inicio</h1>
      <p className="text-stone-600">
        Hola <strong>{user?.nombre}</strong>. Estás autenticado vía Keycloak.
        Cualquier click en un elemento con <code className="bg-stone-100 px-1 rounded">data-ck</code> se trackea.
      </p>
      <div className="mt-6 flex gap-3">
        <button data-ck="home-cta-primary" className="bg-stone-900 text-white px-4 py-2 rounded-md">Botón A</button>
        <button data-ck="home-cta-secondary" className="bg-white border border-stone-300 px-4 py-2 rounded-md">Botón B</button>
      </div>
    </Shell>
  );
}

function Admin() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    clicklokerApi.getStats().then(setStats).catch((e) => setErr(e.message));
  }, []);
  return (
    <Shell>
      <h1 className="text-2xl font-semibold mb-4">Estadísticas ClickLoker</h1>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      {stats && (
        <div>
          <p className="mb-3 text-stone-600">Total: <strong>{stats.total}</strong></p>
          <table className="w-full text-sm bg-white border border-stone-200 rounded-md overflow-hidden">
            <thead className="bg-stone-100 text-stone-700">
              <tr><th className="text-left px-3 py-2">Elemento</th><th className="text-right px-3 py-2">Clicks</th></tr>
            </thead>
            <tbody>
              {stats.porElemento.map((r) => (
                <tr key={r.element} className="border-t border-stone-200">
                  <td className="px-3 py-2">{r.element}</td>
                  <td className="px-3 py-2 text-right">{r.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ClickLokerProvider>
        <Routes>
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin"><Admin /></ProtectedRoute>
          } />
        </Routes>
      </ClickLokerProvider>
    </AuthProvider>
  );
}
