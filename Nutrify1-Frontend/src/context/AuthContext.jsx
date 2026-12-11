import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAuthStorage,
  decodeJwtPayload,
  extractDisplayName,
  getStoredToken,
  getStoredUserMeta,
  saveAuthToken,
  saveUserMeta,
} from '../utils/auth';

const AuthContext = createContext(null);

function buildUserFromToken(token) {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.id) return null;
  const meta = getStoredUserMeta();
  const metaName = meta?.email === payload.email ? meta?.name : undefined;

  return {
    id: payload.id,
    role: payload.role || 'user',
    email: payload.email || '',
    displayName: extractDisplayName(payload.email, metaName),
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => buildUserFromToken(getStoredToken()));

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('nutrify:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('nutrify:unauthorized', handleUnauthorized);
  }, []);

  const loginWithToken = (newToken, rememberMe = true, extraMeta = null) => {
    saveAuthToken(newToken, rememberMe);
    if (extraMeta) {
      saveUserMeta(extraMeta, rememberMe);
    }
    setToken(newToken);
    setUser(buildUserFromToken(newToken));
  };

  const updateUserName = (name) => {
    if (!name || !user) return;
    const rememberMe = Boolean(localStorage.getItem('nutrify_token'));
    saveUserMeta({ email: user.email, name }, rememberMe);
    setUser((prev) => (prev ? { ...prev, displayName: name } : prev));
  };

  const logout = () => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      loginWithToken,
      updateUserName,
      logout,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
