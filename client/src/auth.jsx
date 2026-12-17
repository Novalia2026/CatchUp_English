import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api.js';
import { applyLook, loadSavedLook } from './theme.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

const lookOf = (u) => ({ theme: u.theme, palette: u.palette, customColor: u.customColor || undefined });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyLook(loadSavedLook());
    if (!getToken()) { setLoading(false); return; }
    api.get('/auth/me')
      .then((d) => { setUser(d.user); applyLook(lookOf(d.user)); })
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const enter = useCallback((d) => {
    setToken(d.token);
    setUser(d.user);
    applyLook(lookOf(d.user));
  }, []);

  const login = async (username, password) => enter(await api.post('/auth/login', { username, password }));
  const register = async (name, username, password) => enter(await api.post('/auth/register', { name, username, password }));
  const logout = () => { setToken(null); setUser(null); };

  return <AuthCtx.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
}
