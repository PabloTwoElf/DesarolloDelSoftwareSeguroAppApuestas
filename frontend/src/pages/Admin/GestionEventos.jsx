import { useEffect, useState } from 'react';
import Layout from '../../components/Layout.jsx';
import { api } from '../../services/api';

export default function GestionEventos() {
  const [eventos, setEventos] = useState([]);
  const [form, setForm] = useState({ nombre: '', descripcion: '', fecha: '', cuota_local: 2, cuota_visitante: 2 });
  const [err, setErr] = useState('');

  const load = () => api.get('/eventos/todos').then(setEventos).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const crear = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/eventos/crear', {
        nombre: form.nombre,
        descripcion: form.descripcion || undefined,
        fecha: new Date(form.fecha).toISOString(),
        cuota_local: Number(form.cuota_local),
        cuota_visitante: Number(form.cuota_visitante)
      });
      setForm({ nombre: '', descripcion: '', fecha: '', cuota_local: 2, cuota_visitante: 2 });
      load();
    } catch (e2) { setErr(e2.message); }
  };

  const cerrar = async (id, resultado) => {
    setErr('');
    try { await api.post(`/eventos/${id}/cerrar`, { resultado }); load(); }
    catch (e) { setErr(e.message); }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Gestión de eventos</h1>
      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

      <form onSubmit={crear} className="bg-white border border-stone-200 rounded-lg p-5 mb-6 grid grid-cols-1 md:grid-cols-6 gap-3">
        <input required placeholder="Nombre" value={form.nombre} onChange={set('nombre')} data-ck="admin-crear-nombre" className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-md" />
        <input placeholder="Descripción" value={form.descripcion} onChange={set('descripcion')} data-ck="admin-crear-desc" className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-md" />
        <input required type="datetime-local" value={form.fecha} onChange={set('fecha')} data-ck="admin-crear-fecha" className="px-3 py-2 border border-stone-300 rounded-md" />
        <div className="grid grid-cols-2 gap-2">
          <input required type="number" step="0.1" min="1" placeholder="Cuota L" value={form.cuota_local} onChange={set('cuota_local')} data-ck="admin-crear-cuota-l" className="px-3 py-2 border border-stone-300 rounded-md" />
          <input required type="number" step="0.1" min="1" placeholder="Cuota V" value={form.cuota_visitante} onChange={set('cuota_visitante')} data-ck="admin-crear-cuota-v" className="px-3 py-2 border border-stone-300 rounded-md" />
        </div>
        <button data-ck="admin-crear-submit" className="md:col-span-6 bg-stone-900 text-white py-2 rounded-md">Crear evento</button>
      </form>

      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-100 text-stone-700">
            <tr>
              <th className="text-left px-4 py-2">Nombre</th>
              <th className="text-left px-4 py-2">Fecha</th>
              <th className="text-center px-4 py-2">Cuotas</th>
              <th className="text-center px-4 py-2">Estado</th>
              <th className="text-center px-4 py-2">Resultado</th>
              <th className="text-right px-4 py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {eventos.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-stone-500 py-8">No hay eventos</td></tr>
            ) : eventos.map((e) => (
              <tr key={e.id} className="border-t border-stone-100">
                <td className="px-4 py-2">{e.nombre}</td>
                <td className="px-4 py-2 text-stone-500">{new Date(e.fecha).toLocaleString()}</td>
                <td className="px-4 py-2 text-center">L {e.cuota_local} · V {e.cuota_visitante}</td>
                <td className="px-4 py-2 text-center capitalize">{e.estado}</td>
                <td className="px-4 py-2 text-center capitalize">{e.resultado || '—'}</td>
                <td className="px-4 py-2 text-right">
                  {e.estado === 'activo' ? (
                    <div className="flex gap-1 justify-end">
                      <button data-ck={`admin-cerrar-${e.id}-local`} onClick={() => cerrar(e.id, 'local')} className="text-xs px-2 py-1 bg-stone-100 rounded">L gana</button>
                      <button data-ck={`admin-cerrar-${e.id}-visitante`} onClick={() => cerrar(e.id, 'visitante')} className="text-xs px-2 py-1 bg-stone-100 rounded">V gana</button>
                      <button data-ck={`admin-cerrar-${e.id}-empate`} onClick={() => cerrar(e.id, 'empate')} className="text-xs px-2 py-1 bg-stone-100 rounded">Empate</button>
                    </div>
                  ) : <span className="text-xs text-stone-400">cerrado</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
