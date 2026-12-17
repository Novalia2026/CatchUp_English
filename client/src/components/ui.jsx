import React from 'react';

export function PageHead({ title, sub }) {
  return (
    <div className="page-head">
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={'tab' + (value === t.id ? ' on' : '')} onClick={() => onChange(t.id)}>
          {t.icon ? <t.icon width={18} height={18} /> : null} {t.label}
        </button>
      ))}
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null;
  return <div className={'alert ' + kind} role="alert">{children}</div>;
}

export function ScoreRing({ score }) {
  const r = 44, c = 2 * Math.PI * r;
  return (
    <svg className="ring" width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={'Skor ' + score}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--track)" strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--a1)" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (c * score) / 100} transform="rotate(-90 60 60)" />
      <text x="60" y="66" textAnchor="middle" className="ring-text">{score}</text>
    </svg>
  );
}

// Berbicara memakai SpeechSynthesis bawaan browser.
export function speak(text, rate = 0.95) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  const v = window.speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith('en'));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
  return true;
}

export const moduleName = { vocab: 'Kosakata', grammar: 'Grammar', speaking: 'Speaking', listening: 'Listening', check: 'Cek tulisan' };
