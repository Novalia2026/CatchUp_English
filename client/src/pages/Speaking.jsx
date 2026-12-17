import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { PageHead, Tabs, Alert, ScoreRing, speak } from '../components/ui.jsx';
import { IconVolume, IconMic, IconArrowL, IconArrowR, IconHeadphones } from '../components/Icons.jsx';

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const levelOpts = [{ v: 0, l: 'Semua level' }, { v: 1, l: 'Level 1' }, { v: 2, l: 'Level 2' }, { v: 3, l: 'Level 3' }];

function useSentences() {
  const [level, setLevel] = useState(0);
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/speaking/sentences' + (level ? '?level=' + level : '')).then((d) => { setList(d.sentences); setI(0); }).catch((e) => setErr(e.message));
  }, [level]);
  return { level, setLevel, list, i, setI, err, cur: list[i] };
}

function Result({ r }) {
  return (
    <div className="result inline">
      <ScoreRing score={r.score} />
      <div>
        <p className="muted">Kata yang cocok ditandai hijau, yang terlewat atau berbeda ditandai merah.</p>
        <p className="words">{r.words.map((w, k) => <span key={k} className={'w ' + (w.ok ? 'ok' : 'bad')}>{w.word}</span>)}</p>
        <p className="hint">Skor membandingkan teks hasil pengenalan suara dengan kalimat target, bukan penilaian per fonem.</p>
      </div>
    </div>
  );
}

function Selector({ s }) {
  return (
    <div className="toolbar">
      <select className="input select" value={s.level} onChange={(e) => s.setLevel(Number(e.target.value))}>
        {levelOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
      <button className="btn ghost" onClick={() => s.setI((s.i - 1 + s.list.length) % s.list.length)} aria-label="Sebelumnya"><IconArrowL /></button>
      <span className="muted">Kalimat {s.i + 1} dari {s.list.length}</span>
      <button className="btn ghost" onClick={() => s.setI((s.i + 1) % s.list.length)} aria-label="Berikutnya"><IconArrowR /></button>
    </div>
  );
}

function SpeakingMode() {
  const s = useSentences();
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const recRef = useRef(null);

  useEffect(() => { setText(''); setRes(null); setErr(''); }, [s.cur && s.cur.id]);

  function start() {
    setErr(''); setRes(null); setText('');
    if (!SR) return setErr('Browser ini belum mendukung pengenalan suara. Pakai Google Chrome, atau ketik hasil ucapanmu pada kolom di bawah.');
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let k = e.resultIndex; k < e.results.length; k++) {
        if (e.results[k].isFinal) finalText += e.results[k][0].transcript + ' ';
        else interim += e.results[k][0].transcript;
      }
      setText((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      setListening(false);
      setErr(e.error === 'not-allowed' ? 'Izin mikrofon ditolak. Aktifkan izin mikrofon di browser, lalu coba lagi.' : e.error === 'no-speech' ? 'Suara tidak terdengar. Coba ulangi dengan lebih dekat ke mikrofon.' : 'Pengenalan suara gagal (' + e.error + '). Kamu bisa mengetik hasil ucapan secara manual.');
    };
    rec.onend = () => { setListening(false); if (finalText.trim()) score(finalText.trim()); };
    recRef.current = rec;
    setListening(true);
    rec.start();
  }
  const stop = () => recRef.current && recRef.current.stop();

  async function score(t) {
    setBusy(true); setErr('');
    try { setRes(await api.post('/speaking/score', { sentenceId: s.cur.id, transcript: t, mode: 'speaking' })); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  if (s.err) return <Alert>{s.err}</Alert>;
  if (!s.cur) return <div className="spinner" />;
  return (
    <>
      <Selector s={s} />
      <div className="card section">
        <p className="muted">Ucapkan kalimat berikut:</p>
        <h3 className="target">{s.cur.text}</h3>
        <div className="toolbar">
          <button className="btn" onClick={() => speak(s.cur.text)}><IconVolume /> Dengar contoh</button>
          <button className="btn" onClick={() => speak(s.cur.text, 0.6)}><IconVolume /> Pelan</button>
          {!listening
            ? <button className="btn primary" onClick={start} disabled={busy}><IconMic /> Mulai bicara</button>
            : <button className="btn primary rec" onClick={stop}><IconMic /> Berhenti</button>}
        </div>
        {listening && <p className="muted pulse">Mendengarkan... ucapkan kalimatnya, lalu tekan Berhenti.</p>}
        <Alert>{err}</Alert>
        <label className="field">Hasil ucapan (bisa diketik manual bila mikrofon tidak tersedia)
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Teks hasil ucapanmu muncul di sini" />
        </label>
        <button className="btn ghost" disabled={busy || !text.trim()} onClick={() => score(text)}>Hitung skor</button>
        {res && <Result r={res} />}
      </div>
    </>
  );
}

function ListeningMode() {
  const s = useSentences();
  const [text, setText] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setText(''); setRes(null); setErr(''); }, [s.cur && s.cur.id]);

  async function check() {
    setBusy(true); setErr('');
    try { setRes(await api.post('/speaking/score', { sentenceId: s.cur.id, transcript: text, mode: 'listening' })); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }
  const play = (rate) => { if (!speak(s.cur.text, rate)) setErr('Browser ini tidak mendukung suara bawaan (SpeechSynthesis).'); };

  if (s.err) return <Alert>{s.err}</Alert>;
  if (!s.cur) return <div className="spinner" />;
  return (
    <>
      <Selector s={s} />
      <div className="card section">
        <p className="muted">Putar audio, lalu ketik kalimat yang kamu dengar.</p>
        <div className="toolbar">
          <button className="btn primary" onClick={() => play(0.95)}><IconHeadphones /> Putar</button>
          <button className="btn" onClick={() => play(0.6)}><IconHeadphones /> Putar pelan</button>
        </div>
        <textarea className="input area" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ketik kalimat yang kamu dengar" />
        <Alert>{err}</Alert>
        <button className="btn ghost" disabled={busy || !text.trim()} onClick={check}>Periksa jawaban</button>
        {res && <Result r={res} />}
      </div>
    </>
  );
}

export default function Speaking() {
  const [tab, setTab] = useState('speaking');
  return (
    <>
      <PageHead title="Speaking & Listening" sub="Latih lafal dan pendengaran dengan kalimat sehari-hari." />
      {!SR && <Alert kind="info">Pengenalan suara paling stabil di Google Chrome. Jika browsermu tidak mendukung, mode ketik tetap bisa dipakai.</Alert>}
      <Tabs value={tab} onChange={setTab} items={[{ id: 'speaking', label: 'Speaking', icon: IconMic }, { id: 'listening', label: 'Listening', icon: IconHeadphones }]} />
      {tab === 'speaking' ? <SpeakingMode /> : <ListeningMode />}
    </>
  );
}
