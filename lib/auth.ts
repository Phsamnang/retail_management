export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
}

const STORAGE_KEY = 'retailmgr_auth';

export const authService = {
  login: async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
    return { success: true, user: data.user as User };
  },

  signup: async (email: string, password: string, name: string, phone?: string, address?: string) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name, phone, address }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
    return { success: true, user: data.user as User };
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  isLoggedIn: (): boolean => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(STORAGE_KEY);
  },
};
