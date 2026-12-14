import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { useLanguage } from './LanguageContext';

export interface AuthUser {
  id: number;
  full_name: string;
  mobile: string;
  email: string | null;
  role: 'farmer' | 'worker' | 'admin';
  status: string;
  preferred_language: 'mr' | 'hi' | 'en';
  profile_photo_url: string;
  is_demo: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  farmerProfile: any | null;
  workerProfile: any | null;
  loading: boolean;
  refreshMe: () => Promise<void>;
  setAuthData: (data: { user: AuthUser | null; farmerProfile: any; workerProfile: any }) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [farmerProfile, setFarmerProfile] = useState<any | null>(null);
  const [workerProfile, setWorkerProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const { setLang } = useLanguage();

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user || null);
      setFarmerProfile(data.farmerProfile || null);
      setWorkerProfile(data.workerProfile || null);
    } catch {
      setUser(null);
      setFarmerProfile(null);
      setWorkerProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const setAuthData = (data: { user: AuthUser | null; farmerProfile: any; workerProfile: any }) => {
    setUser(data.user);
    setFarmerProfile(data.farmerProfile);
    setWorkerProfile(data.workerProfile);
    if (data.user?.preferred_language) {
      setLang(data.user.preferred_language, false);
    }
  };

  const logout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setFarmerProfile(null);
    setWorkerProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, farmerProfile, workerProfile, loading, refreshMe, setAuthData, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
