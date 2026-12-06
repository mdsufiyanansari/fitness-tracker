import React, { createContext, useContext, useCallback, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEFAULT_PROFILE } from '../data/demoData';

const AuthContext = createContext(null);

const DEMO_ACCOUNT = {
  id: 'user-demo-1',
  fullName: 'Aarav Sharma',
  email: 'demo@fittrack.pro',
  password: 'Password123!',
  createdAt: '2026-01-15T08:00:00.000Z',
};

const INITIAL_ACCOUNTS = [DEMO_ACCOUNT];

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage('fittrack_user', null);
  const [accounts, setAccounts] = useLocalStorage('fittrack_accounts', INITIAL_ACCOUNTS);
  const [profile, setProfile] = useLocalStorage('fittrack_profile', DEFAULT_PROFILE);

  useEffect(() => {
    if (!Array.isArray(accounts) || accounts.length === 0) {
      setAccounts(INITIAL_ACCOUNTS);
    }
  }, [accounts, setAccounts]);

  const login = useCallback(
    ({ email, password, remember = true }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const found = (accounts || []).find((acc) => acc.email.toLowerCase() === normalizedEmail);
      if (!found || found.password !== password) {
        return { ok: false, error: 'Invalid email or password. Try demo@fittrack.pro / Password123!' };
      }
      const sessionUser = {
        id: found.id,
        fullName: found.fullName,
        email: found.email,
        remember,
        loggedInAt: new Date().toISOString(),
      };
      setUser(sessionUser);
      setProfile((prev) => ({
        ...DEFAULT_PROFILE,
        ...prev,
        fullName: found.fullName || prev?.fullName || DEFAULT_PROFILE.fullName,
        email: found.email,
      }));
      return { ok: true, user: sessionUser };
    },
    [accounts, setUser, setProfile]
  );

  const loginDemo = useCallback(() => {
    return login({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password, remember: true });
  }, [login]);

  const register = useCallback(
    ({ fullName, email, password }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const exists = (accounts || []).some((acc) => acc.email.toLowerCase() === normalizedEmail);
      if (exists) {
        return { ok: false, error: 'An account with this email already exists in local storage.' };
      }
      const newAccount = {
        id: `user-${Date.now()}`,
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
        createdAt: new Date().toISOString(),
      };
      setAccounts((prev) => [...(prev || []), newAccount]);
      const sessionUser = {
        id: newAccount.id,
        fullName: newAccount.fullName,
        email: newAccount.email,
        remember: true,
        loggedInAt: new Date().toISOString(),
      };
      setUser(sessionUser);
      setProfile({
        ...DEFAULT_PROFILE,
        fullName: newAccount.fullName,
        email: newAccount.email,
        setupCompleted: false,
      });
      return { ok: true, user: sessionUser };
    },
    [accounts, setAccounts, setUser, setProfile]
  );

  const resetPasswordLocal = useCallback(
    ({ email, newPassword }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const found = (accounts || []).find((acc) => acc.email.toLowerCase() === normalizedEmail);
      if (!found) {
        return {
          ok: false,
          error: 'No local account found with that email. You can register a new account or use demo@fittrack.pro.',
        };
      }
      setAccounts((prev) =>
        (prev || []).map((acc) =>
          acc.email.toLowerCase() === normalizedEmail ? { ...acc, password: newPassword } : acc
        )
      );
      return { ok: true };
    },
    [accounts, setAccounts]
  );

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) => {
      if (!user) return { ok: false, error: 'No active session.' };
      const found = (accounts || []).find(
        (acc) => acc.email.toLowerCase() === user.email.toLowerCase()
      );
      if (!found || found.password !== currentPassword) {
        return { ok: false, error: 'Current password does not match our local demo record.' };
      }
      setAccounts((prev) =>
        (prev || []).map((acc) =>
          acc.email.toLowerCase() === user.email.toLowerCase()
            ? { ...acc, password: newPassword }
            : acc
        )
      );
      return { ok: true };
    },
    [user, accounts, setAccounts]
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({
        ...DEFAULT_PROFILE,
        ...prev,
        ...updates,
      }));
      if (updates.fullName && user) {
        setUser((prev) => (prev ? { ...prev, fullName: updates.fullName } : prev));
      }
    },
    [setProfile, setUser, user]
  );

  const completeProfileSetup = useCallback(
    (setupData) => {
      updateProfile({ ...setupData, setupCompleted: true });
    },
    [updateProfile]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: profile || DEFAULT_PROFILE,
        isAuthenticated: Boolean(user),
        login,
        loginDemo,
        register,
        resetPasswordLocal,
        changePassword,
        updateProfile,
        completeProfileSetup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
