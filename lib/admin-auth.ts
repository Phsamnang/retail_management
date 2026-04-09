export interface AdminUser {
  id: number;
  username: string;
  name: string;
  role: string;
}

const ADMIN_KEY = 'retailmgr_admin';

export const adminAuth = {
  login: async (username: string, password: string) => {
    const res = await fetch('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error as string };
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data.user));
    return { success: true, user: data.user as AdminUser };
  },

  logout: () => {
    localStorage.removeItem(ADMIN_KEY);
  },

  getAdmin: (): AdminUser | null => {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem(ADMIN_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  isLoggedIn: (): boolean => {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem(ADMIN_KEY);
  },
};
