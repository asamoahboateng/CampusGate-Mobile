import { create } from 'zustand';
import { User, School } from '../types';
import { login as apiLogin, logout as apiLogout, getCurrentUser } from '../api/auth';
import { getStoredToken } from '../api/client';

interface AuthState {
  user: User | null;
  school: School | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (schoolCode: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  setAuth: (user: User, school: School) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  school: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (schoolCode: string, email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const { user, school } = await apiLogin(schoolCode, email, password);
      set({ user, school, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiLogout();
    } finally {
      set({ user: null, school: null, isAuthenticated: false, isLoading: false });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const token = await getStoredToken();
      if (!token) {
        set({ isAuthenticated: false, isLoading: false });
        return;
      }

      const user = await getCurrentUser();
      const school = user.school || null;
      set({ user, school, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ user: null, school: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),

  setAuth: (user: User, school: School) => {
    set({ user, school, isAuthenticated: true, isLoading: false, error: null });
  },
}));
