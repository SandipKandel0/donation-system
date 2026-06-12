import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The session lives in an httpOnly cookie, not localStorage, so on
    // load we ask the server who (if anyone) it belongs to.
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    // Password-only step: server replies with otpRequired instead of a
    // session until the emailed one-time code is also verified below.
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  }

  async function verifyLoginOtp(email, code) {
    const { data } = await api.post('/auth/login/verify-otp', { email, code });
    setUser(data);
    return data;
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }

  function updateUser(data) {
    setUser(data);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, verifyLoginOtp, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
