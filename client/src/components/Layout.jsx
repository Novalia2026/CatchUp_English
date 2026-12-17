import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useAuth } from '../auth.jsx';
import { IconHome, IconBook, IconPen, IconMic, IconUser, IconPalette, IconInfo, IconLogout, IconMenu, IconClose } from './Icons.jsx';

const main = [
  { to: '/', label: 'Dashboard', icon: IconHome, end: true },
  { to: '/kosakata', label: 'Kosakata', icon: IconBook },
  { to: '/grammar', label: 'Grammar', icon: IconPen },
  { to: '/speaking', label: 'Speaking & Listening', icon: IconMic },
];
const other = [
  { to: '/akun', label: 'Akun', icon: IconUser },
  { to: '/pengaturan', label: 'Pengaturan', icon: IconPalette },
  { to: '/tentang', label: 'Tentang', icon: IconInfo },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useLocation();
  const item = (n) => (
    <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')} onClick={() => setOpen(false)}>
      <n.icon /> <span>{n.label}</span>
    </NavLink>
  );
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand-sm"><Logo size={32} /><b>CatchUp English</b></div>
        <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <IconClose /> : <IconMenu />}</button>
      </header>
      <aside className={'sidebar card' + (open ? ' open' : '')}>
        <div className="brand">
          <Logo size={46} />
          <div>
            <h1>CatchUp English</h1>
            <small>Kejar kemampuanmu, tingkatkan setiap hari</small>
          </div>
        </div>
        <nav className="nav">
          <span className="nav-label">Belajar</span>
          {main.map(item)}
          <span className="nav-label">Lainnya</span>
          {other.map(item)}
        </nav>
        <div className="side-user">
          <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div className="who"><b>{user.name}</b><small>@{user.username}</small></div>
          <button className="icon-btn" onClick={logout} title="Keluar" aria-label="Keluar"><IconLogout /></button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
