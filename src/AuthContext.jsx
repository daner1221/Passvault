import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { deriveKey } from './crypto';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [key, setKey] = useState(null);
  const [salt, setSalt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/api/auth/me')
      .then((d) => {
        setUser(d.user);
        setSalt(d.salt);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, email, password) => {
    const d = await api(path, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const k = await deriveKey(password, d.salt);
    setUser(d.user);
    setSalt(d.salt);
    setKey(k);
  };

  const login = (email, password) =>
    authenticate('/api/auth/login', email, password);

  const register = (email, password) =>
    authenticate('/api/auth/register', email, password);

  const unlock = async (password) => {
    if (!user?.email || !salt) {
      throw new Error('Session expired. Please sign in again.');
    }
    await authenticate('/api/auth/login', user.email, password);
  };

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setSalt(null);
    setKey(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, key, salt, loading, login, register, unlock, logout, setKey }}
    >
      {children}
    </AuthContext.Provider>
  );
}
