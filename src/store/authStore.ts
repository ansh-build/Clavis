import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AuthState {
  isAdmin: boolean;
  
  // Actions
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAdmin: true,

      loginAdmin: () => {
        set({ isAdmin: true });
        return true;
      },

      logoutAdmin: () => set({ isAdmin: true }),
    }),
    {
      name: 'clavis-vault-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
