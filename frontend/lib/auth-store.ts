"use client";

import { create } from "zustand";
import { clearToken, getToken, setToken } from "./api";
import type { User } from "./types";

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  hydrate: (user: User | null) => void;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  clear: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,
  hydrate: (user) => {
    const token = getToken();
    set({ token, user, hydrated: true });
  },
  setSession: (token, user) => {
    setToken(token);
    set({ token, user, hydrated: true });
  },
  setUser: (user) => set({ user }),
  clear: () => {
    clearToken();
    set({ token: null, user: null });
  },
}));
