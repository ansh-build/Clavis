import { create } from 'zustand';

interface UiState {
  // Navigation & Modals
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  activeCategory: string | null;

  // Actions
  setMobileMenuOpen: (isOpen: boolean) => void;
  setSearchOpen: (isOpen: boolean) => void;
  setActiveCategory: (category: string | null) => void;
  
  // Helpers
  closeAll: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  activeCategory: null,

  setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen, isMobileMenuOpen: false }),
  setActiveCategory: (category) => set({ activeCategory: category }),

  closeAll: () => set({
    isMobileMenuOpen: false,
    isSearchOpen: false,
  }),
}));
