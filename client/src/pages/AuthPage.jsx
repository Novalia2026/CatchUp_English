import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Logo from '../components/Logo.jsx';
import { Alert } from '../components/ui.jsx';

export default function AuthPage({ mode }) {
  const isReg = mode === 'register';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', username: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (isReg) {
      if (f.password !== f.confirm) return setErr('Konfirmasi kata sandi tidak sama.');
      if (!/^[A-Za-z0-9]+$/.test(f.password)) return setErr('Kata sandi hanya boleh huruf besar, huruf kecil, dan angka.');
    }
    setBusy(true);
    try {
      if (isReg) await register(f.name, f.username, f.password);
      else await login(f.username, f.password);
      nav('/');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center-screen">
      <div className="auth-wrap">
        <div className="auth-intro">
          <Logo size={64} />
          <h1>CatchUp English</h1>
          <p className="slogan">Kejar kemampuanmu, tingkatkan setiap hari</p>
          <ul>
            <li>Kosakata dengan flashcard dan kuis</li>
            <li>Latihan grammar bertingkat plus cek tulisan</li>
            <li>Speaking dan listening dengan skor kemiripan</li>
            <li>Catatan progres di dashboard, gratis</li>
          </ul>
        </div>
        <form className="card auth-card" onSubmit={submit}>
          <h2>{isReg ? 'Buat akun baru' : 'Masuk'}</h2>
          <Alert>{err}</Alert>
          {isReg && (
            <label className="field">Nama lengkap
              <input className="input" value={f.name} onChange={set('name')} autoComplete="name" required />
            </label>
          )}
          <label className="field">Username
            <input className="input" value={f.username} onChange={set('username')} autoComplete="username" required />
          </label>
          <label className="field">Kata sandi
            <input className="input" type="password" value={f.password} onChange={set('password')} autoComplete={isReg ? 'new-password' : 'current-password'} required />
          </label>
          {isReg && (
            <>
              <label className="field">Ulangi kata sandi
                <input className="input" type="password" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" required />
              </label>
              <p className="hint">Username 4 sampai 20 karakter (huruf, angka, garis bawah). Kata sandi minimal 8 karakter, berisi huruf besar, huruf kecil, dan angka, tanpa karakter spesial.</p>
            </>
          )}
          <button className="btn primary block" disabled={busy}>{busy ? 'Memproses...' : isReg ? 'Daftar' : 'Masuk'}</button>
          <p className="switch">
            {isReg ? <>Sudah punya akun? <Link to="/">Masuk di sini</Link></> : <>Belum punya akun? <Link to="/daftar">Daftar gratis</Link></>}
          </p>
        </form>
      </div>
    </div>
  );
}
