import { useEffect, useRef } from 'react';
import { clicklokerApi } from '../services/clicklokerApi';
import { useAuth } from './useAuth';

const MAX_BUFFER = 10;
const FLUSH_MS = 5000;

/**
 * Observer Pattern: escucha clicks globales sobre elementos con `data-ck`,
 * bufferea (máx 10 ó 5s) y descarga al backend.
 */
export function useClickLoker() {
  const { isAuthenticated } = useAuth();
  const buffer = useRef([]);
  const timer = useRef(null);

  useEffect(() => {
    const flush = async () => {
      if (!buffer.current.length) return;
      if (!isAuthenticated) { buffer.current = []; return; }
      const batch = buffer.current.splice(0, buffer.current.length);
      try { await clicklokerApi.sendBatch(batch); }
      catch (e) { console.warn('[clickloker]', e.message); }
    };

    const scheduleFlush = () => {
      if (timer.current) return;
      timer.current = setTimeout(() => {
        timer.current = null;
        flush();
      }, FLUSH_MS);
    };

    const handler = (ev) => {
      const target = ev.target.closest?.('[data-ck]');
      if (!target) return;
      buffer.current.push({
        element: target.getAttribute('data-ck'),
        path: window.location.pathname,
        x: ev.clientX,
        y: ev.clientY,
        ts: new Date().toISOString()
      });
      if (buffer.current.length >= MAX_BUFFER) flush();
      else scheduleFlush();
    };

    document.addEventListener('click', handler, true);
    const onUnload = () => flush();
    window.addEventListener('beforeunload', onUnload);

    return () => {
      document.removeEventListener('click', handler, true);
      window.removeEventListener('beforeunload', onUnload);
      if (timer.current) clearTimeout(timer.current);
      flush();
    };
  }, [isAuthenticated]);
}
