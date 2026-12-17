import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Vocab from './pages/Vocab.jsx';
import Grammar from './pages/Grammar.jsx';
import Speaking from './pages/Speaking.jsx';
import Account from './pages/Account.jsx';
import Settings from './pages/Settings.jsx';
import About from './pages/About.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen"><div className="spinner" /></div>;
  if (!user) {
    return (
      <Routes>
        <Route path="/daftar" element={<AuthPage mode="register" />} />
        <Route path="*" element={<AuthPage mode="login" />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="kosakata" element={<Vocab />} />
        <Route path="grammar" element={<Grammar />} />
        <Route path="speaking" element={<Speaking />} />
        <Route path="akun" element={<Account />} />
        <Route path="pengaturan" element={<Settings />} />
        <Route path="tentang" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
