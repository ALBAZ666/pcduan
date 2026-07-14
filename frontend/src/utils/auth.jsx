import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('blog_admin_token');
    if (token) {
      setUser({ username: localStorage.getItem('blog_admin_user') || 'admin' });
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    const { access_token } = res.data;
    localStorage.setItem('blog_admin_token', access_token);
    localStorage.setItem('blog_admin_user', username);
    setUser({ username });
    return true;
  };

  const logout = () => {
    localStorage.removeItem('blog_admin_token');
    localStorage.removeItem('blog_admin_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
