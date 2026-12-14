import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('pixello-token');
    if (!token) {
      setLoading(false);
      setInitializing(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data.user);
    } catch (error) {
      // Token might be expired, try to refresh
      const refreshToken = localStorage.getItem('pixello-refresh');
      if (refreshToken) {
        try {
          const refreshResponse = await api.post('/auth/refresh-token', { refreshToken });
          const access = refreshResponse.data.token;
          localStorage.setItem('pixello-token', access);

          // Try fetching user again with new token
          const userResponse = await api.get('/auth/me');
          setUser(userResponse.data.data.user);
        } catch (refreshError) {
          // Refresh failed, clear tokens
          localStorage.removeItem('pixello-token');
          localStorage.removeItem('pixello-refresh');
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
      setInitializing(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(async (email, password, remember) => {
    const response = await api.post('/auth/login', { email, password });
    const userData = response.data.data.user;
    const tokens = { access: response.data.token, refresh: response.data.token_refresh };

    localStorage.setItem('pixello-token', tokens.access);

    if (remember) {
        localStorage.setItem('pixello-refresh', tokens.refresh);
      }

    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (userData) => {
    const response = await api.post('/auth/register', userData);
    const newUser = response.data.data.user;
    const tokens = { access: response.data.token, refresh: response.data.token_refresh };

    localStorage.setItem('pixello-token', tokens.access);
    localStorage.setItem('pixello-refresh', tokens.refresh);

    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignore logout errors
    }
    localStorage.removeItem('pixello-token');
    localStorage.removeItem('pixello-refresh');
    setUser(null);
  }, []);

  const updateUser = useCallback((userData) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  }, []);

  const value = {
    user,
    loading,
    initializing,
    login,
    register,
    logout,
    updateUser,
    refetch: fetchUser,
    isAuthenticated: !!user,
    isCustomer: user?.role === 'customer',
    isProfessional: user?.role === 'professional',
    isBusiness: user?.role === 'business',
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};