import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AuthState {
  isAdmin: boolean;
  
  // Actions
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
}

// Fallback to 'Clavis@123' ensures admin login works on Vercel even if VITE_OWNER_PASSWORD env var is not set.
// @ts-ignore - Vite env typing not fully available without vite/client
const ADMIN_SECRET = (import.meta.env.VITE_OWNER_PASSWORD || 'Clavis@123').trim();

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAdmin: false,

      loginAdmin: (password) => {
        if (password.trim() === ADMIN_SECRET) {
          set({ isAdmin: true });
          return true;
        }
        return false;
      },

      logoutAdmin: () => set({ isAdmin: false }),
    }),
    {
      name: 'clavis-vault-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
