import { createContext, useContext, useState, useEffect } from 'react';
import { disconnectSocket } from '../socket';

const AuthContext = createContext(null);
const API_BASE = import.meta.env.VITE_API_URL;

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const authRequest = async (path, body) => {
    const response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'שגיאה בשרת');
    }
    return data;
  };

  const register = async (email, password) => {
    const data = await authRequest('/auth/register', { email, password });
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (email, password) => {
    const data = await authRequest('/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    disconnectSocket();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth חייב לפעול בתוך AuthProvider');
  return ctx;
}
