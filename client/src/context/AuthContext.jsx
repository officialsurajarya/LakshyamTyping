import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';
import { loadGuestData, clearGuestData } from '../utils/guestStorage.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('tm_auth_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) setUser(data.user);
    } catch {
      localStorage.removeItem('tm_auth_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const importGuestIfPresent = async () => {
    const guest = loadGuestData();
    if (guest.typingResults && guest.typingResults.length > 0) {
      try {
        const { data } = await api.post('/auth/import-guest', {
          typingResults: guest.typingResults,
        });
        if (data.success && data.user) {
          setUser(data.user);
          clearGuestData();
          return data.importedCount;
        }
      } catch {
        // Non-blocking
      }
    }
    return 0;
  };

  const login = async (identifier, password) => {
    const { data } = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('tm_auth_token', data.token);
    setUser(data.user);
    return data;
  };

  const googleLogin = async (credential, shouldImportGuest = true) => {
    const { data } = await api.post('/auth/google', { credential });
    localStorage.setItem('tm_auth_token', data.token);
    setUser(data.user);
    let importedCount = 0;
    if (shouldImportGuest) {
      importedCount = await importGuestIfPresent();
    }
    return { ...data, importedCount };
  };

  const register = async (payload, shouldImportGuest = true) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('tm_auth_token', data.token);
    setUser(data.user);
    let importedCount = 0;
    if (shouldImportGuest) {
      importedCount = await importGuestIfPresent();
    }
    return { ...data, importedCount };
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('tm_auth_token');
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    if (updatedUser) setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isGuest: !user,
        isAdmin: user?.role === 'admin',
        loading,
        login,
        googleLogin,
        register,
        logout,
        refreshUser: fetchMe,
        updateUserState,
        importGuestIfPresent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
