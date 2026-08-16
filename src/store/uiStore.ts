import { create } from 'zustand';

interface UiState {
  // Navigation & Modals
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  activeCategory: string | null;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  setMobileMenuOpen: (isOpen: boolean) => void;
  setSearchOpen: (isOpen: boolean) => void;
  setActiveCategory: (category: string | null) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
  
  // Helpers
  closeAll: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  activeCategory: null,
  toast: null,

  setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen, isMobileMenuOpen: false }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  
  showToast: (message, type = 'success') => {
    set({ toast: { message, type } });
    setTimeout(() => {
      set((state) => state.toast?.message === message ? { toast: null } : state);
    }, 3000);
  },
  
  hideToast: () => set({ toast: null }),

  closeAll: () => set({
    isMobileMenuOpen: false,
    isSearchOpen: false,
  }),
}));
