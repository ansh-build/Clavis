// ═══════════════════════════════════════════════════════════
// CLAVIS — Category Store
// Dynamic category management with persistence.
// Categories are stored here instead of being hardcoded in courseSchema.
// ═══════════════════════════════════════════════════════════

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CategoryDef {
  id: string;          // stable slug
  name: string;        // display name
  icon: string;        // lucide icon name in kebab-case
  description: string;
  order: number;       // sort order (lower = first)
  enabled: boolean;    // if false, hidden from category strip
}

interface CategoryState {
  categories: CategoryDef[];

  // Actions
  addCategory: (cat: Omit<CategoryDef, 'id' | 'order'>) => void;
  updateCategory: (id: string, updates: Partial<Omit<CategoryDef, 'id'>>) => void;
  deleteCategory: (id: string) => void;
  moveCategory: (id: string, direction: 'up' | 'down') => void;

  // Getters
  getEnabledCategories: () => CategoryDef[];
  getCategoryById: (id: string) => CategoryDef | undefined;
  getCategoryByName: (name: string) => CategoryDef | undefined;
}

/** Convert a display name to a stable URL-safe slug */
function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** All 17 categories for the course vault */
const DEFAULT_CATEGORIES: CategoryDef[] = [
  {
    id: 'business-strategy-and-scaling',
    name: 'Business Strategy & Scaling',
    icon: 'briefcase',
    description: 'Frameworks to scale operations and strategy.',
    order: 0,
    enabled: true,
  },
  {
    id: 'ai-business-and-agencies',
    name: 'AI Business & Agencies',
    icon: 'brain',
    description: 'Build and run highly profitable AI agencies.',
    order: 1,
    enabled: true,
  },
  {
    id: 'content-creation-and-personal-branding',
    name: 'Content Creation & Personal Branding',
    icon: 'pen-tool',
    description: 'Master audience building and digital identity.',
    order: 2,
    enabled: true,
  },
  {
    id: 'video-editing-and-ai-filmmaking',
    name: 'Video, Editing & AI Filmmaking',
    icon: 'video',
    description: 'Advanced production and AI-assisted visuals.',
    order: 3,
    enabled: true,
  },
  {
    id: 'social-media-growth-and-monetization',
    name: 'Social Media Growth & Monetization',
    icon: 'trending-up',
    description: 'Viral strategies and audience monetization.',
    order: 4,
    enabled: true,
  },
  {
    id: 'ai-automation-and-agents',
    name: 'AI Automation & Agents',
    icon: 'zap',
    description: 'Master workflows and autonomous AI agents.',
    order: 5,
    enabled: true,
  },
  {
    id: 'agency-consulting-and-freelancing',
    name: 'Agency, Consulting & Freelancing',
    icon: 'users',
    description: 'Client acquisition and service delivery.',
    order: 6,
    enabled: true,
  },
  {
    id: 'marketing-ads-and-funnels',
    name: 'Marketing, Ads & Funnels',
    icon: 'megaphone',
    description: 'Performance marketing and high-converting funnels.',
    order: 7,
    enabled: true,
  },
  {
    id: 'sales-and-closing',
    name: 'Sales & Closing',
    icon: 'dollar-sign',
    description: 'High-ticket sales and closing techniques.',
    order: 8,
    enabled: true,
  },
  {
    id: 'copywriting-and-email-marketing',
    name: 'Copywriting & Email Marketing',
    icon: 'mail',
    description: 'Persuasive writing and automated email sequences.',
    order: 9,
    enabled: true,
  },
  {
    id: 'lead-generation-and-outreach',
    name: 'Lead Generation & Outreach',
    icon: 'target',
    description: 'Cold outreach and B2B lead generation.',
    order: 10,
    enabled: true,
  },
  {
    id: 'communication-storytelling-and-self-development',
    name: 'Communication, Storytelling & Self-Development',
    icon: 'mic',
    description: 'Soft skills, storytelling, and high performance.',
    order: 11,
    enabled: true,
  },
  {
    id: 'web-development-and-vibe-coding',
    name: 'Web Development & Vibe Coding',
    icon: 'code',
    description: 'No-code apps and AI-assisted development.',
    order: 12,
    enabled: true,
  },
  {
    id: 'trading-and-crypto',
    name: 'Trading & Crypto',
    icon: 'candlestick-chart',
    description: 'Day trading, order flow, options, and crypto systems.',
    order: 13,
    enabled: true,
  },
  {
    id: 'real-estate',
    name: 'Real Estate',
    icon: 'building-2',
    description: 'Wholesaling, land flipping, and real estate financing.',
    order: 14,
    enabled: true,
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity',
    icon: 'shield-check',
    description: 'Ethical hacking and defensive security fundamentals.',
    order: 15,
    enabled: true,
  },
  {
    id: 'e-commerce-and-affiliate',
    name: 'E-commerce & Affiliate',
    icon: 'shopping-bag',
    description: 'Affiliate, CPA marketing, digital products, and e-commerce.',
    order: 16,
    enabled: true,
  },
];

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,

      addCategory: (catData) =>
        set((state) => {
          const slug = toSlug(catData.name);
          if (state.categories.some((c) => c.id === slug)) return state;
          const maxOrder = state.categories.reduce((m, c) => Math.max(m, c.order), -1);
          const newCat: CategoryDef = {
            ...catData,
            id: slug,
            order: maxOrder + 1,
            enabled: catData.enabled ?? true,
          };
          return { categories: [...state.categories, newCat] };
        }),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      moveCategory: (id, direction) =>
        set((state) => {
          const sorted = [...state.categories].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((c) => c.id === id);
          if (idx === -1) return state;

          const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (swapIdx < 0 || swapIdx >= sorted.length) return state;

          const updated = sorted.map((c, i) => {
            if (i === idx) return { ...c, order: sorted[swapIdx].order };
            if (i === swapIdx) return { ...c, order: sorted[idx].order };
            return c;
          });

          return { categories: updated };
        }),

      getEnabledCategories: () =>
        get()
          .categories.filter((c) => c.enabled)
          .sort((a, b) => a.order - b.order),

      getCategoryById: (id) => get().categories.find((c) => c.id === id),

      getCategoryByName: (name) =>
        get().categories.find(
          (c) => c.name.toLowerCase() === name.toLowerCase()
        ),
    }),
    {
      name: 'clavis-categories-v3', // Bump to v3 to load all 17 categories
      storage: createJSONStorage(() => localStorage),
    }
  )
);
