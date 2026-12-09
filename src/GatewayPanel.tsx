import { useEffect, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Reading {
  id: number;
  timestamp: string;
  water_level: number;
  rainfall: number;
  status: string | null;
}

const mode = import.meta.env.VITE_EWS_MODE || 'SIMULATION';
const apiBase = (import.meta.env.VITE_EWS_API_URL || '').replace(/\/+$/, '');

export default function GatewayPanel({ station, name }: { station: string; name: string }) {
  const [rows, setRows] = useState<Reading[]>([]);
  const [message, setMessage] = useState('Menghubungi gateway…');

  useEffect(() => {
    const query = new URLSearchParams({ node_id: station, mode, limit: '30' });
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const response = await fetch(`${apiBase}/api/history?${query}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
          credentials: 'include', cache: 'no-store',
        });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!controller.signal.aborted) {
          setRows(result.data.reverse());
          setMessage(result.data.length ? '' : 'Belum ada pembacaan.');
        }
      } catch {
        if (!controller.signal.aborted) setMessage('Gateway tidak dapat dihubungi.');
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(poll, 5000);
      }
    }
    void poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [station]);

  const last = rows.at(-1);
  const stale = last && Date.now() - Date.parse(last.timestamp) > 15000;
  return <section className="panel" style={{ padding: 20 }}>
    <h2>Gateway {name}</h2>
    <p>{mode} · {message || (stale ? 'Menunggu sampel baru' : 'Data terkini')}</p>
    {last && <>
      <p><strong>{last.water_level.toFixed(2)} m · {last.status ?? 'Status belum tersedia'}</strong></p>
      <p>Hujan per sampel {last.rainfall} mm · {new Date(last.timestamp).toLocaleString('id-ID')}</p>
      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={rows}>
          <XAxis dataKey="timestamp" tickFormatter={v => new Date(v).toLocaleTimeString('id-ID')} minTickGap={45} />
          <YAxis unit=" m" width={50} />
          <Tooltip labelFormatter={v => new Date(String(v)).toLocaleString('id-ID')} />
          <Line dataKey="water_level" name="Tinggi air" unit=" m" stroke="#197457" isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </>}
  </section>;
}
