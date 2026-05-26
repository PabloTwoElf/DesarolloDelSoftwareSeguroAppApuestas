import { useEffect, useState } from 'react';
import Layout from '../../components/Layout.jsx';
import { clicklokerApi } from '../../services/clicklokerApi';

export default function ClickLokerStats() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    clicklokerApi.getStats().then(setStats).catch((e) => setErr(e.message));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Estadísticas ClickLoker</h1>
      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}
      {stats && (
        <>
          <p className="text-stone-600 mb-4">Total de clicks: <strong>{stats.total}</strong></p>
          <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-stone-100 text-stone-700">
                <tr>
                  <th className="text-left px-4 py-2">Elemento</th>
                  <th className="text-right px-4 py-2">Clicks</th>
                </tr>
              </thead>
              <tbody>
                {stats.porElemento.map((r) => (
                  <tr key={r.element} className="border-t border-stone-100">
                    <td className="px-4 py-2 font-mono text-xs">{r.element}</td>
                    <td className="px-4 py-2 text-right">{r.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  );
}
