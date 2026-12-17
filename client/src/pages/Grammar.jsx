import React, { useState } from 'react';
import { api } from '../api.js';
import { PageHead, Tabs, Alert, ScoreRing } from '../components/ui.jsx';

const levels = [
  { v: 1, name: 'Level 1', desc: 'Dasar: to be, simple present, artikel, preposisi' },
  { v: 2, name: 'Level 2', desc: 'Menengah: past, perfect, kondisional tipe 1' },
  { v: 3, name: 'Level 3', desc: 'Lanjut: pasif, reported speech, relative clause' },
];

function Practice() {
  const [level, setLevel] = useState(null);
  const [qs, setQs] = useState([]);
  const [ans, setAns] = useState({});
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function open(v) {
    setErr(''); setResult(null); setAns({}); setBusy(true);
    try { const d = await api.get('/grammar/questions?level=' + v); setQs(d.questions); setLevel(v); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  async function submit() {
    setErr('');
    if (Object.keys(ans).length < qs.length) return setErr('Masih ada soal yang belum dijawab.');
    setBusy(true);
    try {
      const d = await api.post('/grammar/submit', { level, answers: qs.map((q) => ({ id: q.id, choice: ans[q.id] })) });
      setResult(d);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  if (!level) {
    return (
      <>
        <Alert>{err}</Alert>
        <div className="grid levels">
          {levels.map((l) => (
            <button key={l.v} className="card level" onClick={() => open(l.v)} disabled={busy}>
              <h3>{l.name}</h3><p>{l.desc}</p><span className="chip">10 soal</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  if (result) {
    return (
      <div className="card section result">
        <ScoreRing score={result.score} />
        <h3>{result.correct} dari {result.total} benar</h3>
        <div className="review wide">
          {result.results.map((r, k) => (
            <div key={r.id} className={'review-row block ' + (r.ok ? 'ok' : 'bad')}>
              <b>{k + 1}. {r.q}</b>
              <span>Jawabanmu: {r.choice === null ? '(kosong)' : r.options[r.choice]}{!r.ok && <> · <u>benar: {r.options[r.answer]}</u></>}</span>
              <small>{r.explanation}</small>
            </div>
          ))}
        </div>
        <div className="toolbar center">
          <button className="btn primary" onClick={() => open(level)}>Ulangi level ini</button>
          <button className="btn ghost" onClick={() => { setLevel(null); setResult(null); }}>Pilih level lain</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card section">
      <div className="row-between"><h3>Level {level}</h3><button className="btn ghost" onClick={() => setLevel(null)}>Ganti level</button></div>
      {qs.map((q, k) => (
        <fieldset key={q.id} className="q">
          <legend>{k + 1}. {q.q}</legend>
          <div className="options two">
            {q.options.map((o, j) => (
              <label key={j} className={'option' + (ans[q.id] === j ? ' picked' : '')}>
                <input type="radio" name={'q' + q.id} checked={ans[q.id] === j} onChange={() => setAns({ ...ans, [q.id]: j })} /> {o}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Alert>{err}</Alert>
      <button className="btn primary" onClick={submit} disabled={busy}>Kirim jawaban</button>
    </div>
  );
}

function Highlighted({ text, issues }) {
  const parts = [];
  let pos = 0;
  issues.forEach((it, k) => {
    if (it.offset < pos) return;
    parts.push(<span key={'t' + k}>{text.slice(pos, it.offset)}</span>);
    parts.push(<mark key={'m' + k}>{text.slice(it.offset, it.offset + it.length)}</mark>);
    pos = it.offset + it.length;
  });
  parts.push(<span key="end">{text.slice(pos)}</span>);
  return <p className="highlight">{parts}</p>;
}

function Checker() {
  const [text, setText] = useState('');
  const [res, setRes] = useState(null);
  const [checked, setChecked] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    setErr(''); setRes(null); setBusy(true);
    try { const d = await api.post('/grammar/check', { text }); setRes(d); setChecked(text); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const apply = (it, rep) => {
    const t = checked.slice(0, it.offset) + rep + checked.slice(it.offset + it.length);
    setText(t); setRes(null);
  };

  return (
    <div className="card section">
      <h3>Cek tulisan</h3>
      <p className="muted">Tulis kalimat bahasa Inggris, lalu tekan tombol cek. Teks baru dikirim ke LanguageTool saat tombol ditekan.</p>
      <textarea className="input area" rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Contoh: She go to school yesterday." />
      <div className="toolbar">
        <button className="btn primary" onClick={run} disabled={busy || !text.trim()}>{busy ? 'Memeriksa...' : 'Cek tulisan'}</button>
        <button className="btn ghost" onClick={() => { setText('She go to school yesterday.'); setRes(null); }}>Isi contoh</button>
        <span className="muted">{text.length}/1000</span>
      </div>
      <Alert>{err}</Alert>
      {res && (
        <div className="check-result">
          <Highlighted text={checked} issues={res.issues} />
          {res.issues.length === 0 ? <Alert kind="ok">Tidak ada kesalahan yang terdeteksi.</Alert> : (
            <ul className="issues">
              {res.issues.map((it, k) => (
                <li key={k}>
                  <b>"{checked.slice(it.offset, it.offset + it.length)}"</b>
                  <span>{it.message}</span>
                  <div className="chips">
                    {it.replacements.length === 0 && <small className="muted">Belum ada saran perbaikan.</small>}
                    {it.replacements.map((r) => <button key={r} className="chip btn-chip" onClick={() => apply(it, r)}>{r}</button>)}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="hint">Sumber pengecekan: {res.source}. Hasil bisa meleset, jadi tetap baca ulang tulisanmu.</p>
        </div>
      )}
    </div>
  );
}

export default function Grammar() {
  const [tab, setTab] = useState('practice');
  return (
    <>
      <PageHead title="Grammar" sub="Latihan soal bertingkat dan pengecekan tulisan." />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'practice', label: 'Latihan soal' }, { id: 'check', label: 'Cek tulisan' }]} />
      {tab === 'practice' ? <Practice /> : <Checker />}
    </>
  );
}
