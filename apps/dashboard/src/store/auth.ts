import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserResponse } from '../types';

interface AuthState {
  token: string | null;
  user: UserResponse | null;
  setToken: (token: string) => void;
  setUser: (user: UserResponse) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: string) => boolean;
  isAdmin: () => boolean;
  isProvider: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      setToken: (token) => {
        localStorage.setItem('lc_token', token);
        set({ token });
      },

      setUser: (user) => {
        localStorage.setItem('lc_user', JSON.stringify(user));
        set({ user });
      },

      logout: () => {
        localStorage.removeItem('lc_token');
        localStorage.removeItem('lc_user');
        set({ token: null, user: null });
      },

      isAuthenticated: () => !!get().token,

      hasRole: (role) => {
        const user = get().user;
        if (!user) return false;
        return user.roles.some((r) => r === role || r === `ROLE_${role}`);
      },

      isAdmin: () => {
        const user = get().user;
        if (!user) return false;
        return user.roles.some((r) => r === 'ADMIN' || r === 'ROLE_ADMIN');
      },

      isProvider: () => {
        const user = get().user;
        if (!user) return false;
        return user.roles.some((r) => r === 'PROVIDER' || r === 'ROLE_PROVIDER');
      },
    }),
    {
      name: 'lc-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
