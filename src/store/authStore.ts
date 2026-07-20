import { create } from 'zustand';

export interface User {
  id?: number;
  userId?: number;
  email: string;
  username: string;
  phone?: string;
  phoneNumber?: string;
  role: 'USER' | 'TEACHER' | 'user' | 'teacher';
  fullName?: string;
  avatarUrl?: string | null;
  status?: string;
  lastLoginAt?: string | null;
  createdAt?: string;
  provider?: string;
  teacherId?: number | null;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  
  // Actions
  setAuth: (user: User, accessToken: string, refreshToken: string, tokenType?: string) => void;
  clearAuth: () => void;
  loadAuthFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,

  setAuth: (user, accessToken, refreshToken, tokenType = 'Bearer') => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('tokenType', tokenType);
    localStorage.setItem('role', user.role.toUpperCase());
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenType');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },

  loadAuthFromStorage: () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      const userStr = localStorage.getItem('user');
      
      if (accessToken && refreshToken && userStr) {
        const user = JSON.parse(userStr) as User;
        set({ user, accessToken, refreshToken, isAuthenticated: true });
      }
    } catch (e) {
      console.error('Failed to load auth from storage', e);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenType');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
    }
  }
}));
