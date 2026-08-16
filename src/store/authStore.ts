import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AuthState {
  isAdmin: boolean;
  
  // Actions
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
}

// Note: Client-side password validation is for local development convenience.
// In a production environment with a backend, this should be replaced by a secure server-side session/token validation.
// @ts-ignore - Vite env typing not fully available without vite/client
const ADMIN_SECRET = import.meta.env?.VITE_OWNER_PASSWORD || 'Clavis@123';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAdmin: false,

      loginAdmin: (password) => {
        if (password === ADMIN_SECRET) {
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
