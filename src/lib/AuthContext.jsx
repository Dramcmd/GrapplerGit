import React, { createContext, useState, useContext, useEffect } from 'react';
import { db } from '@/api/db';

const AuthContext = createContext();

/**
 * Local auth: there is a single always-signed-in local user (see src/api/db.js).
 * Replace this with a real auth provider when a backend is added.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  const checkUserAuth = async () => {
    setIsLoadingAuth(true);
    setAuthError(null);
    try {
      setUser(await db.auth.me());
    } catch (error) {
      console.error('User auth check failed:', error);
      setAuthError({ type: 'unknown', message: error.message || 'Failed to load user' });
    } finally {
      setIsLoadingAuth(false);
    }
  };

  useEffect(() => {
    checkUserAuth();
  }, []);

  const logout = () => {
    setUser(null);
    db.auth.logout();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoadingAuth,
      authError,
      logout,
      checkUserAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
