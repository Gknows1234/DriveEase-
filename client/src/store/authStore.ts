import { create } from 'zustand';
import { authAPI } from '../services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'manager' | 'staff' | 'customer';
  licenseNumber?: string;
  licenseImage?: string;
  phone?: string;
  loyaltyPoints: number;
  isActive: boolean;
  branchId?: any;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  darkMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  setUser: (user: User) => void;
  toggleDarkMode: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: JSON.parse(localStorage.getItem('driveease_user') || 'null'),
  token: localStorage.getItem('driveease_token'),
  isAuthenticated: !!localStorage.getItem('driveease_token'),
  isLoading: false,
  darkMode: localStorage.getItem('driveease_darkmode') !== 'false',

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res = await authAPI.login({ email, password });
      const { user, token } = res.data.data;
      localStorage.setItem('driveease_token', token);
      localStorage.setItem('driveease_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const res = await authAPI.register(data);
      const { user, token } = res.data.data;
      localStorage.setItem('driveease_token', token);
      localStorage.setItem('driveease_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('driveease_token');
    localStorage.removeItem('driveease_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  loadUser: async () => {
    try {
      const res = await authAPI.getMe();
      const user = res.data.data.user;
      localStorage.setItem('driveease_user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } catch {
      set({ user: null, token: null, isAuthenticated: false });
      localStorage.removeItem('driveease_token');
      localStorage.removeItem('driveease_user');
    }
  },

  setUser: (user) => {
    localStorage.setItem('driveease_user', JSON.stringify(user));
    set({ user });
  },

  toggleDarkMode: () => {
    const newMode = !get().darkMode;
    localStorage.setItem('driveease_darkmode', String(newMode));
    if (newMode) {
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
    }
    set({ darkMode: newMode });
  },
}));
