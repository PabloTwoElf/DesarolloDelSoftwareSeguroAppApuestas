import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSaldo } from '../context/SaldoContext.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { saldo } = useSaldo();

  const linkBase = 'text-sm text-stone-600 hover:text-stone-900';
  const linkActive = ({ isActive }) =>
    `${linkBase} ${isActive ? 'text-stone-900 font-medium' : ''}`;

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link to="/" data-ck="nav-home" className="font-semibold text-stone-900">
            Apuestas
          </Link>
          <nav className="flex items-center gap-5">
            <NavLink to="/" data-ck="nav-dashboard" className={linkActive} end>Inicio</NavLink>
            <NavLink to="/eventos" data-ck="nav-eventos" className={linkActive}>Eventos</NavLink>
            <NavLink to="/mis-apuestas" data-ck="nav-mis-apuestas" className={linkActive}>Mis apuestas</NavLink>
            <NavLink to="/saldo" data-ck="nav-saldo" className={linkActive}>Saldo</NavLink>
            {user?.rol === 'admin' && (
              <>
                <NavLink to="/admin/eventos" data-ck="nav-admin-eventos" className={linkActive}>Admin eventos</NavLink>
                <NavLink to="/admin/stats" data-ck="nav-admin-stats" className={linkActive}>Stats</NavLink>
              </>
            )}
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-800 font-medium">
              {saldo == null ? '…' : `${saldo} pts`}
            </span>
            <span className="text-stone-500">{user?.nombre || user?.email}</span>
            <button
              data-ck="nav-logout"
              onClick={logout}
              className="text-stone-700 hover:underline"
            >Salir</button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
