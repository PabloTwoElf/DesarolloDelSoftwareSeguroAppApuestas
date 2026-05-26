import { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { api } from '../services/api';

export default function MisApuestas() {
  const [apuestas, setApuestas] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/apuestas/mis-apuestas').then(setApuestas).catch((e) => setErr(e.message));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Mis apuestas</h1>
      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-100 text-stone-700">
            <tr>
              <th className="text-left px-4 py-2">Evento</th>
              <th className="text-left px-4 py-2">Tipo</th>
              <th className="text-right px-4 py-2">Monto</th>
              <th className="text-right px-4 py-2">Cuota</th>
              <th className="text-right px-4 py-2">Posible</th>
              <th className="text-center px-4 py-2">Resultado</th>
              <th className="text-right px-4 py-2">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {apuestas.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-stone-500 py-8">Aún no has apostado</td></tr>
            ) : apuestas.map((a) => (
              <tr key={a.id} className="border-t border-stone-100">
                <td className="px-4 py-2">{a.eventos?.nombre}</td>
                <td className="px-4 py-2 capitalize">{a.tipo}</td>
                <td className="px-4 py-2 text-right">{a.monto}</td>
                <td className="px-4 py-2 text-right">{a.cuota}</td>
                <td className="px-4 py-2 text-right">{(a.monto * a.cuota).toFixed(2)}</td>
                <td className="px-4 py-2 text-center"><Badge state={a.resultado} /></td>
                <td className="px-4 py-2 text-right text-stone-500">{new Date(a.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

function Badge({ state }) {
  const map = {
    pendiente: 'bg-stone-100 text-stone-700',
    ganada:    'bg-emerald-100 text-emerald-800',
    perdida:   'bg-red-100 text-red-800'
  };
  return <span className={`text-xs px-2 py-1 rounded-full ${map[state] || ''}`}>{state}</span>;
}
