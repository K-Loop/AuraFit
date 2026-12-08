import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const userToken = localStorage.getItem('aurafit_token');
      const adminToken = localStorage.getItem('aurafit_admin_token');
      if (userToken) {
        try {
          const res = await api.get('/auth/me', 'aurafit_token');
          setUser(res.user);
        } catch {
          localStorage.removeItem('aurafit_token');
        }
      }
      if (adminToken) {
        try {
          const res = await api.get('/auth/admin/me', 'aurafit_admin_token');
          setAdmin(res.admin);
        } catch {
          localStorage.removeItem('aurafit_admin_token');
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const loginCustomer = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('aurafit_token', res.token);
    setUser(res.user);
    return res.user;
  };

  const registerCustomer = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('aurafit_token', res.token);
    setUser(res.user);
    return res.user;
  };

  const logoutCustomer = () => {
    localStorage.removeItem('aurafit_token');
    setUser(null);
  };

  const loginAdmin = async (email, password) => {
    const res = await api.post('/auth/admin/login', { email, password }, 'aurafit_admin_token');
    localStorage.setItem('aurafit_admin_token', res.token);
    setAdmin(res.admin);
    return res.admin;
  };

  const logoutAdmin = () => {
    localStorage.removeItem('aurafit_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
