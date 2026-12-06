'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '@/services/api';
import { Role, User } from '@/types';
import toast from 'react-hot-toast';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    password: string,
    role: Role,
    specialty?: string
  ) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('mc_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authAPI
      .me()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem('mc_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await authAPI.login(email, password);
      localStorage.setItem('mc_token', res.data.token);
      setUser(res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      return true;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Invalid email or password';
      toast.error(msg);
      return false;
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: Role,
    specialty?: string
  ) => {
    try {
      const res = await authAPI.register(name, email, password, role, specialty);
      localStorage.setItem('mc_token', res.data.token);
      setUser(res.data.user);
      toast.success(`Account created! Signed in as ${res.data.user.role}`);
      return true;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Registration failed';
      toast.error(msg);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('mc_token');
    setUser(null);
    toast.success('Signed out');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
