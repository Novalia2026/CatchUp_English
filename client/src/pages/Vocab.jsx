import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { PageHead, Tabs, Alert, ScoreRing, speak } from '../components/ui.jsx';
import { IconVolume, IconArrowL, IconArrowR, IconShuffle, IconBook, IconCheck } from '../components/Icons.jsx';

const KNOWN_KEY = 'catchup_known_words';
const loadKnown = () => { try { return new Set(JSON.parse(localStorage.getItem(KNOWN_KEY)) || []); } catch (e) { return new Set(); } };

const levelOpts = [{ v: 0, l: 'Semua level' }, { v: 1, l: 'Level 1' }, { v: 2, l: 'Level 2' }];

function Flashcards() {
  const [level, setLevel] = useState(0);
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState(loadKnown);
  const [dict, setDict] = useState(null);
  const [dictErr, setDictErr] = useState('');
  const [dictBusy, setDictBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/vocab/words' + (level ? '?level=' + level : '')).then((d) => { setList(d.words); setI(0); setFlip(false); }).catch((e) => setErr(e.message));
  }, [level]);

  useEffect(() => { setDict(null); setDictErr(''); }, [i, level]);

  const w = list[i];
  const go = (d) => { setFlip(false); setI((x) => (x + d + list.length) % list.length); };
  const shuffle = () => { setList((l) => l.slice().sort(() => Math.random() - 0.5)); setI(0); setFlip(false); };
  const toggleKnown = () => {
    const n = new Set(known);
    n.has(w.id) ? n.delete(w.id) : n.add(w.id);
    setKnown(n);
    try { localStorage.setItem(KNOWN_KEY, JSON.stringify([...n])); } catch (e) { /* abaikan */ }
  };
  async function loadDict() {
    setDictBusy(true); setDictErr('');
    try { setDict(await api.get('/vocab/dictionary/' + encodeURIComponent(w.word))); }
    catch (e) { setDictErr(e.message); }
    finally { setDictBusy(false); }
  }

  if (err) return <Alert>{err}</Alert>;
  if (!w) return <div className="spinner" />;
  const knownCount = list.filter((x) => known.has(x.id)).length;

  return (
    <>
      <div className="toolbar">
        <select className="input select" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
          {levelOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
        <button className="btn ghost" onClick={shuffle}><IconShuffle /> Acak</button>
        <span className="muted">{i + 1} dari {list.length} kata · hafal {knownCount}</span>
      </div>

      <div className={'flash card' + (flip ? ' flipped' : '')} onClick={() => setFlip(!flip)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setFlip(!flip)}>
        {!flip ? (
          <div className="flash-face">
            <span className="chip">{w.pos}</span>
            <h3 className="flash-word">{w.word}</h3>
            <p className="muted">Ketuk kartu untuk melihat arti</p>
          </div>
        ) : (
          <div className="flash-face">
            <span className="chip">{w.word} · {w.pos}</span>
            <h3 className="flash-word small">{w.meaning}</h3>
            <p className="flash-ex">"{w.example}"</p>
            <p className="muted">{w.exampleId}</p>
          </div>
        )}
      </div>

      <div className="toolbar center">
        <button className="btn ghost" onClick={() => go(-1)} aria-label="Sebelumnya"><IconArrowL /></button>
        <button className="btn" onClick={() => speak(w.word)}><IconVolume /> Dengar kata</button>
        <button className="btn" onClick={() => speak(w.example)}><IconVolume /> Dengar contoh</button>
        <button className={'btn' + (known.has(w.id) ? ' primary' : ' ghost')} onClick={toggleKnown}><IconCheck /> {known.has(w.id) ? 'Sudah hafal' : 'Tandai hafal'}</button>
        <button className="btn ghost" onClick={() => go(1)} aria-label="Berikutnya"><IconArrowR /></button>
      </div>

      <div className="card section">
        <div className="row-between">
          <h3>Detail dari kamus daring</h3>
          <button className="btn ghost" onClick={loadDict} disabled={dictBusy}><IconBook /> {dictBusy ? 'Mengambil...' : 'Tampilkan'}</button>
        </div>
        {dictErr && <Alert kind="info">{dictErr}</Alert>}
        {dict && (
          <div className="dict">
            <p><b>{dict.word}</b> {dict.phonetic && <span className="muted">{dict.phonetic}</span>} {dict.cached && <span className="chip">tersimpan</span>}</p>
            {dict.audio && <audio controls src={dict.audio} preload="none" />}
            {dict.meanings.map((m, k) => (
              <div key={k}>
                <span className="chip">{m.pos}</span>
                <ul>{m.definitions.map((d, j) => <li key={j}>{d.definition}{d.example && <em> — "{d.example}"</em>}</li>)}</ul>
              </div>
            ))}
            <p className="hint">Sumber: Free Dictionary API.</p>
          </div>
        )}
        {!dict && !dictErr && <p className="muted">Arti bahasa Indonesia dan contoh di atas memakai bank kata lokal. Tombol ini menambah definisi bahasa Inggris dan lafal dari Free Dictionary API.</p>}
      </div>
    </>
  );
}

function Quiz() {
  const [level, setLevel] = useState(0);
  const [qs, setQs] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function start() {
    setErr(''); setResult(null); setBusy(true);
    try {
      const d = await api.get('/vocab/quiz' + (level ? '?level=' + level : ''));
      setQs(d.questions); setIdx(0); setAnswers([]);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  async function pick(choice) {
    const next = [...answers, { wordId: qs[idx].wordId, choice }];
    setAnswers(next);
    if (idx + 1 < qs.length) return setIdx(idx + 1);
    setBusy(true);
    try { setResult(await api.post('/vocab/quiz/submit', { answers: next })); setQs(null); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  if (result) {
    return (
      <div className="card section result">
        <ScoreRing score={result.score} />
        <h3>{result.correct} dari {result.total} jawaban benar</h3>
        <p className="muted">Skor sudah masuk ke dashboard.</p>
        <div className="review">
          {result.review.map((r) => (
            <div key={r.wordId} className={'review-row ' + (r.ok ? 'ok' : 'bad')}>
              <b>{r.word}</b>
              <span>{r.ok ? r.answer : <>jawabanmu: {r.choice} · <u>benar: {r.answer}</u></>}</span>
            </div>
          ))}
        </div>
        <button className="btn primary" onClick={() => { setResult(null); }}>Main lagi</button>
      </div>
    );
  }

  if (!qs) {
    return (
      <div className="card section">
        <h3>Kuis kosakata</h3>
        <p className="muted">Sepuluh soal pilihan ganda: pilih arti yang tepat untuk kata bahasa Inggris. Skor dihitung otomatis.</p>
        <Alert>{err}</Alert>
        <div className="toolbar">
          <select className="input select" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
            {levelOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>
          <button className="btn primary" onClick={start} disabled={busy}>Mulai kuis</button>
        </div>
      </div>
    );
  }

  const q = qs[idx];
  return (
    <div className="card section">
      <div className="progress"><i style={{ width: `${(idx / qs.length) * 100}%` }} /></div>
      <p className="muted">Soal {idx + 1} dari {qs.length}</p>
      <h3 className="quiz-word">{q.word} <button className="icon-btn" onClick={() => speak(q.word)} aria-label="Dengar"><IconVolume /></button></h3>
      <p className="muted">Apa arti kata ini? ({q.pos})</p>
      <div className="options">
        {q.options.map((o) => <button key={o} className="option" disabled={busy} onClick={() => pick(o)}>{o}</button>)}
      </div>
      <Alert>{err}</Alert>
    </div>
  );
}

export default function Vocab() {
  const [tab, setTab] = useState('cards');
  return (
    <>
      <PageHead title="Kosakata" sub="Pelajari kata baru lewat flashcard, lalu uji dengan kuis." />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'cards', label: 'Flashcard' }, { id: 'quiz', label: 'Kuis 10 soal' }]} />
      {tab === 'cards' ? <Flashcards /> : <Quiz />}
    </>
  );
}
