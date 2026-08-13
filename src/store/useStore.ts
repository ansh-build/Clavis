import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  duration: string;
  thumbnail: string;
  locked: boolean;
  premiumOnly: boolean;
  links: {
    googleDrive?: string;
    oneDrive?: string;
    telegram?: string;
  };
  featured?: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  isPremium: boolean;
  isAdmin: boolean;
  favorites: string[];
  progress: Record<string, number>;
  recentlyViewed: string[];
  joinedAt: string;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  method: 'razorpay' | 'upi' | 'manual';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  transactionId?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  active: boolean;
}

interface StoreState {
  currentUser: User | null;
  courses: Course[];
  users: User[];
  paymentRequests: PaymentRequest[];
  announcements: Announcement[];
  banners: Banner[];
  categories: string[];
  selectedCategory: string | null;
  searchQuery: string;
  levelFilter: string | null;
  tagFilter: string | null;
  statusFilter: 'all' | 'locked' | 'unlocked';

  // Auth
  login: (email: string, password: string) => boolean;
  signup: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  adminLogin: (email: string, password: string) => boolean;

  // Courses
  addCourse: (course: Omit<Course, 'id' | 'createdAt'>) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  toggleLock: (id: string) => void;

  // User actions
  toggleFavorite: (courseId: string) => void;
  updateProgress: (courseId: string, progress: number) => void;
  addRecentlyViewed: (courseId: string) => void;

  // Admin
  addUser: (user: Omit<User, 'id' | 'joinedAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  approvePayment: (id: string) => void;
  rejectPayment: (id: string) => void;
  addPaymentRequest: (request: Omit<PaymentRequest, 'id' | 'createdAt'>) => void;
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => void;
  deleteAnnouncement: (id: string) => void;
  addBanner: (banner: Omit<Banner, 'id'>) => void;
  deleteBanner: (id: string) => void;

  // Filters
  setSearchQuery: (q: string) => void;
  setLevelFilter: (l: string | null) => void;
  setTagFilter: (t: string | null) => void;
  setStatusFilter: (s: 'all' | 'locked' | 'unlocked') => void;
  setSelectedCategory: (c: string | null) => void;

  // Init
  initializeData: () => void;
}

const defaultCourses: Course[] = [
  {
    id: 'c1',
    title: 'AI Automation Mastery',
    description: 'Build powerful AI automation systems using n8n, Make.com, and custom AI agents.',
    category: 'AI Automation',
    level: 'Intermediate',
    tags: ['AI', 'Automation', 'n8n', 'Make'],
    duration: '12h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#', telegram: '#' },
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c2',
    title: 'YouTube Automation Empire',
    description: 'Create faceless YouTube channels that generate passive income on autopilot.',
    category: 'YouTube Automation',
    level: 'Beginner',
    tags: ['YouTube', 'Passive Income', 'Content'],
    duration: '8h 15m',
    thumbnail: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c3',
    title: 'Instagram Growth Machine',
    description: 'Master Instagram automation, reels strategy, and monetization systems.',
    category: 'Instagram Automation',
    level: 'Beginner',
    tags: ['Instagram', 'Social Media', 'Growth'],
    duration: '6h 45m',
    thumbnail: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c4',
    title: 'Advanced AI Tools Workshop',
    description: 'Deep dive into ChatGPT, Claude, Midjourney, and 50+ AI tools for business.',
    category: 'AI Tools',
    level: 'Intermediate',
    tags: ['AI', 'ChatGPT', 'Midjourney', 'Tools'],
    duration: '10h 20m',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c5',
    title: 'Sales Funnel Architecture',
    description: 'Build high-converting sales funnels that turn visitors into paying customers.',
    category: 'Sales & Marketing',
    level: 'Advanced',
    tags: ['Sales', 'Funnels', 'Conversion'],
    duration: '14h 00m',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c6',
    title: 'Content Creation System',
    description: 'The complete framework for creating viral content at scale across all platforms.',
    category: 'Content Creation',
    level: 'Beginner',
    tags: ['Content', 'Viral', 'Strategy'],
    duration: '9h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c7',
    title: 'Motion Graphics Pro',
    description: 'Create stunning motion graphics and animations using After Effects and Blender.',
    category: 'Editing & Motion Graphics',
    level: 'Advanced',
    tags: ['After Effects', 'Blender', 'Animation'],
    duration: '16h 45m',
    thumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c8',
    title: 'Freelancing to $10K/Month',
    description: 'Scale your freelance business from zero to $10,000 per month systematically.',
    category: 'Freelancing',
    level: 'Intermediate',
    tags: ['Freelance', 'Business', 'Income'],
    duration: '11h 15m',
    thumbnail: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c9',
    title: 'Business Monetization Blueprint',
    description: 'Monetize any business with multiple revenue streams and scalable systems.',
    category: 'Business & Monetization',
    level: 'Advanced',
    tags: ['Business', 'Monetization', 'Revenue'],
    duration: '13h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c10',
    title: 'E-commerce Reselling Masterclass',
    description: 'Build a profitable reselling business on Amazon, eBay, and Shopify.',
    category: 'E-commerce / Reselling',
    level: 'Beginner',
    tags: ['E-commerce', 'Reselling', 'Shopify'],
    duration: '7h 45m',
    thumbnail: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c11',
    title: 'Copywriting That Converts',
    description: 'Master the art of persuasive copywriting for sales pages, emails, and ads.',
    category: 'Copywriting',
    level: 'Intermediate',
    tags: ['Copywriting', 'Sales', 'Marketing'],
    duration: '8h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c12',
    title: 'Trading & Finance Fundamentals',
    description: 'Learn technical analysis, risk management, and build a trading system.',
    category: 'Trading & Finance',
    level: 'Advanced',
    tags: ['Trading', 'Finance', 'Investing'],
    duration: '15h 00m',
    thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c13',
    title: 'n8n Workflow Automation',
    description: 'Build complex workflows connecting 400+ apps without writing code.',
    category: 'AI Automation',
    level: 'Beginner',
    tags: ['n8n', 'Workflow', 'No-Code'],
    duration: '5h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c14',
    title: 'YouTube Shorts Viral System',
    description: 'Create viral YouTube Shorts using AI tools and automation.',
    category: 'YouTube Automation',
    level: 'Beginner',
    tags: ['YouTube', 'Shorts', 'Viral'],
    duration: '4h 15m',
    thumbnail: 'https://images.unsplash.com/photo-1586899028174-e7098604235b?w=600&h=400&fit=crop',
    locked: false,
    premiumOnly: false,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c15',
    title: 'Instagram Reels Mastery',
    description: 'Create engaging reels that grow your following and drive sales.',
    category: 'Instagram Automation',
    level: 'Intermediate',
    tags: ['Instagram', 'Reels', 'Engagement'],
    duration: '6h 00m',
    thumbnail: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
  {
    id: 'c16',
    title: 'AI Image Generation Pro',
    description: 'Master Midjourney, DALL-E, and Stable Diffusion for commercial projects.',
    category: 'AI Tools',
    level: 'Intermediate',
    tags: ['AI', 'Midjourney', 'Images'],
    duration: '7h 30m',
    thumbnail: 'https://images.unsplash.com/photo-1686191128892-3b37add4a934?w=600&h=400&fit=crop',
    locked: true,
    premiumOnly: true,
    links: { googleDrive: '#' },
    createdAt: new Date().toISOString(),
  },
];

const defaultCategories = [
  'AI Automation',
  'YouTube Automation',
  'Instagram Automation',
  'AI Tools',
  'Sales & Marketing',
  'Content Creation',
  'Editing & Motion Graphics',
  'Freelancing',
  'Business & Monetization',
  'E-commerce / Reselling',
  'Copywriting',
  'Trading & Finance',
];

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      courses: defaultCourses,
      users: [],
      paymentRequests: [],
      announcements: [],
      banners: [],
      categories: defaultCategories,
      selectedCategory: null,
      searchQuery: '',
      levelFilter: null,
      tagFilter: null,
      statusFilter: 'all',

      initializeData: () => {
        const state = get();
        if (state.courses.length === 0) {
          set({ courses: defaultCourses, categories: defaultCategories });
        }
      },

      login: (email, password) => {
        const user = get().users.find((u) => u.email === email && u.password === password);
        if (user) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },

      signup: (name, email, password) => {
        const exists = get().users.find((u) => u.email === email);
        if (exists) return false;
        const newUser: User = {
          id: Date.now().toString(),
          name,
          email,
          password,
          isPremium: false,
          isAdmin: false,
          favorites: [],
          progress: {},
          recentlyViewed: [],
          joinedAt: new Date().toISOString(),
        };
        set({ users: [...get().users, newUser], currentUser: newUser });
        return true;
      },

      logout: () => set({ currentUser: null }),

      adminLogin: (email, password) => {
        const adminEmail = 'admin@clavisvault.com';
        const adminPassword = 'Clavis@123';
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedEmail === adminEmail && password === adminPassword) {
          const adminUser: User = {
            id: 'admin',
            name: 'Clavis Admin',
            email: adminEmail,
            password: adminPassword,
            isPremium: true,
            isAdmin: true,
            favorites: [],
            progress: {},
            recentlyViewed: [],
            joinedAt: new Date().toISOString(),
          };

          const users = get().users.filter((user) => user.id !== 'admin' && user.email !== adminEmail);
          set({ users: [adminUser, ...users], currentUser: adminUser });
          return true;
        }
        return false;
      },

      addCourse: (course) => {
        const newCourse: Course = {
          ...course,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        set({ courses: [...get().courses, newCourse] });
      },

      updateCourse: (id, updates) => {
        set({
          courses: get().courses.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        });
      },

      deleteCourse: (id) => {
        set({ courses: get().courses.filter((c) => c.id !== id) });
      },

      toggleLock: (id) => {
        set({
          courses: get().courses.map((c) =>
            c.id === id ? { ...c, locked: !c.locked } : c
          ),
        });
      },

      toggleFavorite: (courseId) => {
        const user = get().currentUser;
        if (!user) return;
        const favorites = user.favorites.includes(courseId)
          ? user.favorites.filter((id) => id !== courseId)
          : [...user.favorites, courseId];
        const updatedUser = { ...user, favorites };
        set({
          currentUser: updatedUser,
          users: get().users.map((u) => (u.id === user.id ? updatedUser : u)),
        });
      },

      updateProgress: (courseId, progress) => {
        const user = get().currentUser;
        if (!user) return;
        const updatedUser = {
          ...user,
          progress: { ...user.progress, [courseId]: progress },
        };
        set({
          currentUser: updatedUser,
          users: get().users.map((u) => (u.id === user.id ? updatedUser : u)),
        });
      },

      addRecentlyViewed: (courseId) => {
        const user = get().currentUser;
        if (!user) return;
        const recentlyViewed = [courseId, ...user.recentlyViewed.filter((id) => id !== courseId)].slice(0, 10);
        const updatedUser = { ...user, recentlyViewed };
        set({
          currentUser: updatedUser,
          users: get().users.map((u) => (u.id === user.id ? updatedUser : u)),
        });
      },

      addUser: (user) => {
        const newUser: User = { ...user, id: Date.now().toString(), joinedAt: new Date().toISOString() };
        set({ users: [...get().users, newUser] });
      },

      updateUser: (id, updates) => {
        set({
          users: get().users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        });
      },

      deleteUser: (id) => {
        set({ users: get().users.filter((u) => u.id !== id) });
      },

      approvePayment: (id) => {
        const request = get().paymentRequests.find((p) => p.id === id);
        if (request) {
          const user = get().users.find((u) => u.id === request.userId);
          if (user) {
            set({
              users: get().users.map((u) =>
                u.id === request.userId ? { ...u, isPremium: true } : u
              ),
              paymentRequests: get().paymentRequests.map((p) =>
                p.id === id ? { ...p, status: 'approved' as const } : p
              ),
            });
          }
        }
      },

      rejectPayment: (id) => {
        set({
          paymentRequests: get().paymentRequests.map((p) =>
            p.id === id ? { ...p, status: 'rejected' as const } : p
          ),
        });
      },

      addPaymentRequest: (request) => {
        const newRequest: PaymentRequest = {
          ...request,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        set({ paymentRequests: [...get().paymentRequests, newRequest] });
      },

      addAnnouncement: (announcement) => {
        const newAnnouncement: Announcement = {
          ...announcement,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        set({ announcements: [newAnnouncement, ...get().announcements] });
      },

      deleteAnnouncement: (id) => {
        set({ announcements: get().announcements.filter((a) => a.id !== id) });
      },

      addBanner: (banner) => {
        const newBanner: Banner = { ...banner, id: Date.now().toString() };
        set({ banners: [...get().banners, newBanner] });
      },

      deleteBanner: (id) => {
        set({ banners: get().banners.filter((b) => b.id !== id) });
      },

      setSearchQuery: (q) => set({ searchQuery: q }),
      setLevelFilter: (l) => set({ levelFilter: l }),
      setTagFilter: (t) => set({ tagFilter: t }),
      setStatusFilter: (s) => set({ statusFilter: s }),
      setSelectedCategory: (c) => set({ selectedCategory: c }),
    }),
    {
      name: 'clavis-vault-storage',
    }
  )
);
