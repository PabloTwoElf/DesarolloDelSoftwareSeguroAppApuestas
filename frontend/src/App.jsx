import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { SaldoProvider } from './context/SaldoContext.jsx';
import { ClickLokerProvider } from './components/ClickLokerProvider.jsx';
import ProtectedRoute from './components/Auth/ProtectedRoute.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Eventos from './pages/Eventos.jsx';
import MisApuestas from './pages/MisApuestas.jsx';
import Saldo from './pages/Saldo.jsx';
import GestionEventos from './pages/Admin/GestionEventos.jsx';
import ClickLokerStats from './pages/Admin/ClickLokerStats.jsx';

export default function App() {
  return (
    <AuthProvider>
      <SaldoProvider>
        <ClickLokerProvider>
          <Routes>
            <Route path="/"             element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/eventos"      element={<ProtectedRoute><Eventos /></ProtectedRoute>} />
            <Route path="/mis-apuestas" element={<ProtectedRoute><MisApuestas /></ProtectedRoute>} />
            <Route path="/saldo"        element={<ProtectedRoute><Saldo /></ProtectedRoute>} />
            <Route path="/admin/eventos" element={<ProtectedRoute requiredRole="admin"><GestionEventos /></ProtectedRoute>} />
            <Route path="/admin/stats"   element={<ProtectedRoute requiredRole="admin"><ClickLokerStats /></ProtectedRoute>} />
          </Routes>
        </ClickLokerProvider>
      </SaldoProvider>
    </AuthProvider>
  );
}
