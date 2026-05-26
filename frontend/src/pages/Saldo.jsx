import { useState } from 'react';
import Layout from '../components/Layout.jsx';
import { api } from '../services/api';
import { useSaldo } from '../context/SaldoContext.jsx';

export default function Saldo() {
  const { saldo, setSaldo } = useSaldo();
  const [monto, setMonto] = useState(100);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const op = async (path) => {
    setMsg(''); setErr('');
    try {
      const r = await api.post(path, { monto: Number(monto) });
      setSaldo(r.saldo);
      setMsg(`Operación realizada. Nuevo saldo: ${r.saldo} pts`);
    } catch (e) { setErr(e.message); }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Saldo</h1>
      <div className="bg-white border border-stone-200 rounded-lg p-6 max-w-md">
        <div className="text-sm text-stone-500">Saldo actual</div>
        <div className="text-4xl font-semibold mb-6">{saldo ?? '…'} pts</div>

        <label className="block text-sm text-stone-700 mb-1">Monto</label>
        <input
          type="number" min="1" value={monto}
          onChange={(e) => setMonto(e.target.value)}
          data-ck="saldo-monto"
          className="w-full mb-4 px-3 py-2 border border-stone-300 rounded-md"
        />
        <div className="flex gap-2">
          <button
            data-ck="saldo-depositar"
            onClick={() => op('/saldo/depositar')}
            className="flex-1 bg-stone-900 text-white px-3 py-2 rounded-md"
          >Depositar</button>
          <button
            data-ck="saldo-retirar"
            onClick={() => op('/saldo/retirar')}
            className="flex-1 border border-stone-300 px-3 py-2 rounded-md"
          >Retirar</button>
        </div>
        {msg && <p className="mt-4 text-sm text-emerald-700">{msg}</p>}
        {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
        <p className="mt-6 text-xs text-stone-500">
          Los puntos son simulados, sin dinero real. Solo para competir entre amigos.
        </p>
      </div>
    </Layout>
  );
}
