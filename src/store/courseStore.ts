import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Course, normalizeTags } from '../data/courseSchema';
import { INITIAL_COURSES } from '../data/initData';
import { generateSlug } from '../utils/slug';

interface CourseState {
  courses: Course[];
  
  // Actions
  addCourse: (course: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCourse: (id: string, updates: Partial<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  deleteCourse: (id: string) => void;
  togglePremium: (id: string) => void;
  togglePublished: (id: string) => void;
  importCourses: (courses: Course[], strategy: 'append' | 'replace') => void;
  removeCategoryFromCourses: (categoryId: string) => void;
  updateCategoryInCourses: (categoryId: string, newCatName: string) => void;
  
  // Getters
  getCourse: (id: string) => Course | undefined;
  getCourseBySlug: (slug: string) => Course | undefined;
  getFeaturedCourses: () => Course[];
  getTopRatedCourses: () => Course[]; // Simulated top rated (premium + featured)
  getCoursesByCategory: (categoryNameOrId: string) => Course[];
  searchCourses: (query: string) => Course[];
}

export const useCourseStore = create<CourseState>()(
  persist(
    (set, get) => ({
      courses: INITIAL_COURSES, // Initialize with actual JSON data if empty

      addCourse: (courseData) => set((state) => {
        const now = new Date().toISOString();
        const newCourse: Course = {
          ...courseData,
          tags: normalizeTags(courseData.tags),
          id: `course-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          slug: generateSlug(courseData.title),
          createdAt: now,
          updatedAt: now,
        };
        return { courses: [newCourse, ...state.courses] };
      }),

      updateCourse: (id, updates) => set((state) => {
        // Normalize tags if updated via form string
        let normalizedUpdates = { ...updates };
        if (updates.tags !== undefined) {
          normalizedUpdates.tags = normalizeTags(updates.tags);
        }
        
        return {
          courses: state.courses.map(course => 
            course.id === id 
              ? { ...course, ...normalizedUpdates, updatedAt: new Date().toISOString() }
              : course
          )
        };
      }),

      deleteCourse: (id) => set((state) => ({
        courses: state.courses.filter(c => c.id !== id)
      })),

      togglePremium: (id) => set((state) => ({
        courses: state.courses.map(course =>
          course.id === id ? { ...course, premium: !course.premium } : course
        )
      })),

      togglePublished: (id) => set((state) => ({
        courses: state.courses.map(course =>
          course.id === id ? { ...course, published: !course.published } : course
        )
      })),

      removeCategoryFromCourses: (categoryId) => set((state) => ({
        courses: state.courses.map(course => 
          course.categoryId === categoryId || course.category === categoryId
            ? { ...course, categoryId: '', category: '' }
            : course
        )
      })),

      updateCategoryInCourses: (categoryId, newCatName) => set((state) => ({
        courses: state.courses.map(course => 
          course.categoryId === categoryId || course.category === categoryId
            ? { ...course, category: newCatName, categoryId: categoryId }
            : course
        )
      })),

      importCourses: (newCourses, strategy) => set((state) => {
        if (strategy === 'replace') {
          return { courses: newCourses };
        }
        
        // Append strategy: Check for duplicates by title
        const existingTitles = new Set(state.courses.map(c => c.title.toLowerCase()));
        const uniqueNewCourses = newCourses.filter(c => !existingTitles.has(c.title.toLowerCase())).map(c => ({
          ...c,
          slug: c.slug || generateSlug(c.title)
        }));
        
        return { courses: [...uniqueNewCourses, ...state.courses] };
      }),

      getCourse: (id) => {
        return get().courses.find(c => c.id === id);
      },

      getCourseBySlug: (slug) => {
        return get().courses.find(c => {
          const courseSlug = c.slug || generateSlug(c.title);
          return courseSlug === slug;
        });
      },

      getFeaturedCourses: () => {
        return get().courses.filter(c => c.published && c.featured);
      },

      getTopRatedCourses: () => {
        // In a real app this would sort by rating. Here we'll grab premium + featured
        return get().courses.filter(c => c.published && c.premium).slice(0, 5);
      },

      getCoursesByCategory: (categoryNameOrId) => {
        return get().courses.filter(
          (c) =>
            c.published &&
            (c.category === categoryNameOrId ||
              c.categoryId === categoryNameOrId)
        );
      },

      searchCourses: (query) => {
        if (!query.trim()) return [];
        const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
        return get().courses.filter((c) => {
          if (!c.published) return false;
          const haystack = [
            c.title,
            c.shortDescription,
            c.description,
            c.category,
            ...(c.tags || []),
          ]
            .join(' ')
            .toLowerCase();
          return tokens.every((token) => haystack.includes(token));
        });
      }
    }),
    {
      name: 'clavis-vault-courses-v10',
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CourseState> | undefined;
        if (!persisted || !Array.isArray(persisted.courses)) {
          return currentState;
        }
        // Automatically merge any newly added courses from INITIAL_COURSES (e.g. after GitHub/Vercel redeploy)
        const existingKeys = new Set(
          persisted.courses.map((c) => `${c.id}|${c.title.trim().toLowerCase()}`)
        );
        const existingIds = new Set(persisted.courses.map((c) => String(c.id)));
        const existingTitles = new Set(persisted.courses.map((c) => c.title.trim().toLowerCase()));

        const newFromJson = INITIAL_COURSES.filter(
          (c) =>
            !existingKeys.has(`${c.id}|${c.title.trim().toLowerCase()}`) &&
            !existingIds.has(String(c.id)) &&
            !existingTitles.has(c.title.trim().toLowerCase())
        );

        return {
          ...currentState,
          ...persisted,
          courses: [...persisted.courses, ...newFromJson],
        };
      },
    }
  )
);
