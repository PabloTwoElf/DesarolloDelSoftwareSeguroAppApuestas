import { useEffect, useState } from 'react';
import Layout from '../components/Layout.jsx';
import { api } from '../services/api';
import { useSaldo } from '../context/SaldoContext.jsx';

export default function Eventos() {
  const { saldo, setSaldo } = useSaldo();
  const [eventos, setEventos] = useState([]);
  const [err, setErr] = useState('');
  const [apostando, setApostando] = useState(null);

  const load = () => api.get('/eventos').then(setEventos).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const apostar = async (evento, tipo, monto) => {
    setErr('');
    try {
      await api.post('/apuestas/crear', { evento_id: evento.id, tipo, monto });
      const s = await api.get('/saldo');
      setSaldo(s.saldo);
      setApostando(null);
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Eventos activos</h1>
      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

      {eventos.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-lg p-10 text-center text-stone-500">
          No hay eventos disponibles
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eventos.map((e) => (
            <div key={e.id} className="bg-white border border-stone-200 rounded-lg p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold text-stone-900">{e.nombre}</div>
                  {e.descripcion && <div className="text-sm text-stone-500">{e.descripcion}</div>}
                </div>
                <div className="text-xs text-stone-500">{new Date(e.fecha).toLocaleString()}</div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  data-ck={`evento-${e.id}-apostar-local`}
                  onClick={() => setApostando({ evento: e, tipo: 'local' })}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 px-3 py-2 rounded-md text-sm"
                >Local · {e.cuota_local}</button>
                <button
                  data-ck={`evento-${e.id}-apostar-visitante`}
                  onClick={() => setApostando({ evento: e, tipo: 'visitante' })}
                  className="flex-1 bg-stone-100 hover:bg-stone-200 px-3 py-2 rounded-md text-sm"
                >Visitante · {e.cuota_visitante}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {apostando && (
        <ApuestaModal
          info={apostando}
          saldo={saldo}
          onClose={() => setApostando(null)}
          onConfirm={apostar}
        />
      )}
    </Layout>
  );
}

function ApuestaModal({ info, saldo, onClose, onConfirm }) {
  const { evento, tipo } = info;
  const cuota = tipo === 'local' ? evento.cuota_local : evento.cuota_visitante;
  const [monto, setMonto] = useState(10);
  const posible = (monto * cuota).toFixed(2);

  return (
    <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center px-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm" data-ck="modal-apuesta">
        <h2 className="text-lg font-semibold mb-1">Apostar a {tipo}</h2>
        <p className="text-sm text-stone-500 mb-4">{evento.nombre} · cuota {cuota}</p>
        <label className="block text-sm text-stone-700 mb-1">Monto (pts)</label>
        <input
          type="number" min="1" max={saldo ?? 0}
          value={monto} onChange={(e) => setMonto(Number(e.target.value))}
          data-ck="modal-apuesta-monto"
          className="w-full mb-3 px-3 py-2 border border-stone-300 rounded-md"
        />
        <p className="text-sm text-stone-600 mb-4">Ganancia posible: <strong>{posible} pts</strong></p>
        <div className="flex gap-2">
          <button data-ck="modal-apuesta-cancelar" onClick={onClose} className="flex-1 px-3 py-2 border border-stone-300 rounded-md">Cancelar</button>
          <button
            data-ck="modal-apuesta-confirmar"
            disabled={!monto || monto > (saldo ?? 0)}
            onClick={() => onConfirm(evento, tipo, monto)}
            className="flex-1 bg-stone-900 text-white px-3 py-2 rounded-md disabled:opacity-50"
          >Confirmar</button>
        </div>
      </div>
    </div>
  );
}
