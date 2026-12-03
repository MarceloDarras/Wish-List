"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PublicUser } from "@/types/wishlist";
import { apiRequest } from "@/lib/api-client";

interface AuthContextValue {
  user: PublicUser | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }>;
  loginDemo: () => Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }>;
  register: (input: {
    name: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const res = await apiRequest<{ user: PublicUser | null }>("/api/auth/session");
    if (res.ok) {
      setUser(res.data.user);
    } else {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      const res = await apiRequest<{ user: PublicUser | null }>("/api/auth/session");
      if (!active) return;
      setUser(res.ok ? res.data.user : null);
      setIsLoading(false);
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{ user: PublicUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setUser(res.data.user);
    return { ok: true as const, user: res.data.user };
  }, []);

  const loginDemo = useCallback(async () => {
    const res = await apiRequest<{ user: PublicUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ demo: true }),
    });
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    setUser(res.data.user);
    return { ok: true as const, user: res.data.user };
  }, []);

  const register = useCallback(
    async (input: { name: string; username: string; email: string; password: string }) => {
      const res = await apiRequest<{ user: PublicUser }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        return { ok: false as const, error: res.error };
      }
      setUser(res.data.user);
      return { ok: true as const, user: res.data.user };
    },
    []
  );

  const logout = useCallback(async () => {
    await apiRequest<{ ok: boolean }>("/api/auth/session", { method: "DELETE" });
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, loginDemo, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }
  return ctx;
}
