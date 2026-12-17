import React, { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { PageHead, Alert } from '../components/ui.jsx';

export default function Account() {
  const { user, setUser } = useAuth();
  const [p, setP] = useState({ name: user.name, username: user.username });
  const [pm, setPm] = useState({ kind: '', text: '' });
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [pwm, setPwm] = useState({ kind: '', text: '' });

  async function saveProfile(e) {
    e.preventDefault();
    try {
      const d = await api.put('/account/profile', p);
      setUser(d.user);
      setPm({ kind: 'ok', text: 'Profil berhasil diperbarui.' });
    } catch (er) { setPm({ kind: 'error', text: er.message }); }
  }
  async function savePw(e) {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return setPwm({ kind: 'error', text: 'Konfirmasi kata sandi baru tidak sama.' });
    if (!/^[A-Za-z0-9]+$/.test(pw.newPassword)) return setPwm({ kind: 'error', text: 'Kata sandi hanya boleh huruf besar, huruf kecil, dan angka.' });
    try {
      await api.put('/account/password', { oldPassword: pw.oldPassword, newPassword: pw.newPassword });
      setPw({ oldPassword: '', newPassword: '', confirm: '' });
      setPwm({ kind: 'ok', text: 'Kata sandi berhasil diganti.' });
    } catch (er) { setPwm({ kind: 'error', text: er.message }); }
  }

  return (
    <>
      <PageHead title="Akun" sub="Ubah nama, username, dan kata sandi." />
      <div className="grid two">
        <form className="card section" onSubmit={saveProfile}>
          <h3>Profil</h3>
          <Alert kind={pm.kind}>{pm.text}</Alert>
          <label className="field">Nama lengkap
            <input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required />
          </label>
          <label className="field">Username
            <input className="input" value={p.username} onChange={(e) => setP({ ...p, username: e.target.value })} required />
          </label>
          <button className="btn primary">Simpan profil</button>
        </form>
        <form className="card section" onSubmit={savePw}>
          <h3>Ganti kata sandi</h3>
          <Alert kind={pwm.kind}>{pwm.text}</Alert>
          <label className="field">Kata sandi lama
            <input className="input" type="password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} autoComplete="current-password" required />
          </label>
          <label className="field">Kata sandi baru
            <input className="input" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" required />
          </label>
          <label className="field">Ulangi kata sandi baru
            <input className="input" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" required />
          </label>
          <p className="hint">Minimal 8 karakter, harus ada huruf besar, huruf kecil, dan angka. Karakter spesial tidak dipakai.</p>
          <button className="btn primary">Ganti kata sandi</button>
        </form>
      </div>
    </>
  );
}
