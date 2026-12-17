import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { PageHead, Alert, moduleName } from '../components/ui.jsx';
import { IconBook, IconPen, IconMic, IconHeadphones, IconFlame } from '../components/Icons.jsx';

const cards = [
  { key: 'vocab', to: '/kosakata', icon: IconBook, text: 'Flashcard dan kuis 10 soal' },
  { key: 'grammar', to: '/grammar', icon: IconPen, text: '30 soal di tiga level dan cek tulisan' },
  { key: 'speaking', to: '/speaking', icon: IconMic, text: 'Ulangi kalimat, dapat skor kemiripan' },
  { key: 'listening', to: '/speaking', icon: IconHeadphones, text: 'Dengar kalimat, ketik yang terdengar' },
];

function Chart({ series }) {
  if (!series.length) return <p className="muted">Grafik akan muncul setelah kamu menyelesaikan satu latihan.</p>;
  const w = 560, h = 180, pad = 24, bw = Math.min(36, (w - pad * 2) / series.length - 8);
  const step = (w - pad * 2) / series.length;
  return (
    <svg viewBox={`0 0 ${w} ${h + 24}`} className="chart" role="img" aria-label="Grafik skor terakhir">
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1={pad} x2={w - pad} y1={h - (v / 100) * (h - 10)} y2={h - (v / 100) * (h - 10)} stroke="var(--line)" strokeDasharray="4 4" />
          <text x={2} y={h - (v / 100) * (h - 10) + 4} className="chart-t">{v}</text>
        </g>
      ))}
      {series.map((s, i) => {
        const bh = Math.max(3, (s.score / 100) * (h - 10));
        const x = pad + i * step + (step - bw) / 2;
        const fill = ['var(--a1)', 'var(--a2)', 'var(--a3)', 'var(--a1)'][['vocab', 'grammar', 'speaking', 'listening'].indexOf(s.module)] || 'var(--a1)';
        return (
          <g key={i}>
            <rect x={x} y={h - bh} width={bw} height={bh} rx={Math.min(8, bw / 3)} fill={fill} opacity={s.module === 'listening' ? 0.65 : 1} />
            <text x={x + bw / 2} y={h + 14} textAnchor="middle" className="chart-t">{s.score}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/progress').then(setData).catch((e) => setErr(e.message)); }, []);

  if (err) return <Alert>{err}</Alert>;
  if (!data) return <div className="spinner" />;
  const { summary, modules, history, series } = data;
  const first = user.name.split(' ')[0];

  return (
    <>
      <PageHead title={`Halo, ${first}`} sub={summary.sessions ? 'Ini perkembangan belajarmu sejauh ini.' : 'Belum ada latihan yang tercatat. Coba mulai dari modul kosakata.'} />
      <div className="grid stats">
        <div className="card stat"><span>Total latihan</span><b>{summary.sessions}</b></div>
        <div className="card stat"><span>Rata-rata skor</span><b>{summary.avg ?? '-'}</b></div>
        <div className="card stat"><span>Skor terbaik</span><b>{summary.best ?? '-'}</b></div>
        <div className="card stat"><span>Hari berturut-turut</span><b><IconFlame width={22} height={22} /> {summary.streak}</b></div>
      </div>

      <div className="grid modules">
        {cards.map((c) => {
          const m = modules[c.key];
          return (
            <Link to={c.to} key={c.key} className="card module">
              <div className="module-ic"><c.icon /></div>
              <h3>{moduleName[c.key]}</h3>
              <p>{c.text}</p>
              <div className="module-meta">
                <span>{m.count} sesi</span>
                <span>Terbaik {m.best ?? '-'}</span>
                <span>Rata-rata {m.avg ?? '-'}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card section">
        <h3>Skor 12 latihan terakhir</h3>
        <Chart series={series} />
        <div className="legend">
          <span><i style={{ background: 'var(--a1)' }} /> Kosakata</span>
          <span><i style={{ background: 'var(--a2)' }} /> Grammar</span>
          <span><i style={{ background: 'var(--a3)' }} /> Speaking</span>
          <span><i style={{ background: 'var(--a1)', opacity: 0.65 }} /> Listening</span>
        </div>
      </div>

      <div className="card section">
        <h3>Riwayat latihan</h3>
        {history.length === 0 ? <p className="muted">Belum ada riwayat.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Waktu</th><th>Modul</th><th>Skor</th><th>Keterangan</th></tr></thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{h.at}</td>
                    <td>{moduleName[h.module]}</td>
                    <td>{h.score ?? '-'}</td>
                    <td>{h.module === 'check' ? h.note : h.total ? `${h.correct}/${h.total} benar${h.note ? ' · ' + h.note : ''}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="hint">Waktu ditampilkan dalam WIB. Cek tulisan tercatat sebanyak {modules.check.count} kali.</p>
      </div>
    </>
  );
}
