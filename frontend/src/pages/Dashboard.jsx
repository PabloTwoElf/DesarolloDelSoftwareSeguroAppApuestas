import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import { api } from '../services/api';
import { useSaldo } from '../context/SaldoContext.jsx';

export default function Dashboard() {
  const { saldo } = useSaldo();
  const [eventos, setEventos] = useState([]);
  const [apuestas, setApuestas] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([api.get('/eventos'), api.get('/apuestas/mis-apuestas')])
      .then(([ev, ap]) => { setEventos(ev.slice(0, 5)); setApuestas(ap.slice(0, 5)); })
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold mb-6">Inicio</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card title="Saldo actual">
          <div className="text-3xl font-semibold text-stone-900">{saldo ?? '…'} pts</div>
          <Link to="/saldo" data-ck="dashboard-go-saldo" className="text-sm text-stone-600 underline mt-2 inline-block">Gestionar saldo</Link>
        </Card>
        <Card title="Eventos activos">
          <div className="text-3xl font-semibold text-stone-900">{eventos.length}</div>
          <Link to="/eventos" data-ck="dashboard-go-eventos" className="text-sm text-stone-600 underline mt-2 inline-block">Ver eventos</Link>
        </Card>
        <Card title="Apuestas realizadas">
          <div className="text-3xl font-semibold text-stone-900">{apuestas.length}</div>
          <Link to="/mis-apuestas" data-ck="dashboard-go-apuestas" className="text-sm text-stone-600 underline mt-2 inline-block">Historial</Link>
        </Card>
      </div>

      {err && <p className="text-sm text-red-600 mb-3">{err}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Próximos eventos">
          {eventos.length === 0
            ? <Empty>No hay eventos activos</Empty>
            : eventos.map((e) => (
                <Row key={e.id}
                  left={<><div className="font-medium">{e.nombre}</div><div className="text-xs text-stone-500">{new Date(e.fecha).toLocaleString()}</div></>}
                  right={<span className="text-xs text-stone-500">L {e.cuota_local} · V {e.cuota_visitante}</span>}
                />
              ))}
        </Section>
        <Section title="Últimas apuestas">
          {apuestas.length === 0
            ? <Empty>Aún no has apostado</Empty>
            : apuestas.map((a) => (
                <Row key={a.id}
                  left={<><div className="font-medium">{a.eventos?.nombre}</div><div className="text-xs text-stone-500">{a.tipo} · {a.monto} pts</div></>}
                  right={<Badge state={a.resultado} />}
                />
              ))}
        </Section>
      </div>
    </Layout>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-white border border-stone-200 rounded-lg p-5">
      <div className="text-sm text-stone-500 mb-1">{title}</div>
      {children}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border border-stone-200 rounded-lg">
      <div className="px-5 py-3 border-b border-stone-200 font-medium">{title}</div>
      <div className="divide-y divide-stone-100">{children}</div>
    </div>
  );
}

function Row({ left, right }) {
  return (
    <div className="px-5 py-3 flex items-center justify-between">
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

function Empty({ children }) {
  return <div className="px-5 py-6 text-sm text-stone-500 text-center">{children}</div>;
}

function Badge({ state }) {
  const map = {
    pendiente: 'bg-stone-100 text-stone-700',
    ganada:    'bg-emerald-100 text-emerald-800',
    perdida:   'bg-red-100 text-red-800'
  };
  return <span className={`text-xs px-2 py-1 rounded-full ${map[state] || ''}`}>{state}</span>;
}
