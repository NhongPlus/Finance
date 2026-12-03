import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { notifications } from '@mantine/notifications';
import { accountApi, authApi } from '../api/services';
import { ApiError, AUTH_EXPIRED_EVENT, getToken, setToken } from '../api/client';
import type { AuthResponse, UserProfile } from '../types';

type AuthStatus = 'loading' | 'authed' | 'guest';

interface AuthContextValue {
  status: AuthStatus;
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  updateProfile: (fullName: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(getToken() ? 'loading' : 'guest');
  const [user, setUser] = useState<UserProfile | null>(null);

  const saveSession = useCallback((response: AuthResponse) => {
    setToken(response.token);
    setUser({ id: response.id, fullName: response.fullName, email: response.email });
    setStatus('authed');
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setStatus('guest');
  }, []);

  // Khôi phục phiên từ token đã lưu
  useEffect(() => {
    if (!getToken()) return;
    let active = true;
    authApi
      .me()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setStatus('authed');
      })
      .catch((err: unknown) => {
        if (!active) return;
        // Chỉ xóa token khi server thực sự từ chối. Lỗi mạng thì giữ token để lần sau thử lại.
        if (err instanceof ApiError && err.status === 401) setToken(null);
        setStatus('guest');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      logout();
      notifications.show({ color: 'indigo', title: 'Session expired', message: 'Please sign in again.' });
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [logout]);

  const login = useCallback(
    async (email: string, password: string) => saveSession(await authApi.login(email, password)),
    [saveSession],
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) =>
      saveSession(await authApi.register(fullName, email, password)),
    [saveSession],
  );

  const updateProfile = useCallback(async (fullName: string) => {
    setUser(await accountApi.updateProfile(fullName));
  }, []);

  const value = useMemo(
    () => ({ status, user, login, register, updateProfile, logout }),
    [status, user, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
