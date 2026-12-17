import React, { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { THEMES, PALETTES, applyLook, getPalette, DEFAULT_LOOK } from '../theme.js';
import { PageHead, Alert } from '../components/ui.jsx';

export default function Settings() {
  const { user, setUser } = useAuth();
  const [look, setLook] = useState({ theme: user.theme, palette: user.palette, customColor: user.customColor || DEFAULT_LOOK.customColor });
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const timer = React.useRef(null);

  function change(next) {
    setLook(next);
    applyLook(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const d = await api.put('/account/appearance', next);
        setUser(d.user);
        setMsg({ kind: 'ok', text: 'Tampilan tersimpan di akunmu.' });
      } catch (e) { setMsg({ kind: 'error', text: e.message }); }
    }, 350);
  }

  return (
    <>
      <PageHead title="Pengaturan" sub="Atur tema dan warna aplikasi. Perubahan langsung terlihat dan tersimpan otomatis." />
      <div className="card section">
        <h3>Tampilan</h3>
        <Alert kind={msg.kind}>{msg.text}</Alert>

        <h4 className="sub">Tema</h4>
        <div className="grid themes">
          {THEMES.map((t) => (
            <button key={t.id} className={'choice' + (look.theme === t.id ? ' on' : '')} onClick={() => change({ ...look, theme: t.id })} aria-pressed={look.theme === t.id}>
              <b>{t.name}</b><small>{t.desc}</small>
            </button>
          ))}
        </div>

        <h4 className="sub">Warna</h4>
        <div className="grid palettes">
          {PALETTES.map((p) => (
            <button key={p.id} className={'choice' + (look.palette === p.id ? ' on' : '')} onClick={() => change({ ...look, palette: p.id })} aria-pressed={look.palette === p.id}>
              <span className="dots"><i style={{ background: p.a1 }} /><i style={{ background: p.a2 }} /><i style={{ background: p.a3 }} /></span>
              <b>{p.name}</b>
            </button>
          ))}
          <div className={'choice custom' + (look.palette === 'custom' ? ' on' : '')}>
            <span className="dots">
              {(() => { const c = getPalette('custom', look.customColor); return <><i style={{ background: c.a1 }} /><i style={{ background: c.a2 }} /><i style={{ background: c.a3 }} /></>; })()}
            </span>
            <b>Warna sendiri</b>
            <label className="picker">
              <input type="color" value={look.customColor} onChange={(e) => change({ ...look, palette: 'custom', customColor: e.target.value })} />
              <small>{look.customColor}</small>
            </label>
          </div>
        </div>
      </div>
    </>
  );
}
