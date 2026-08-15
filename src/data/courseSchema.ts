// ═══════════════════════════════════════════════════════════
// CLAVIS — Course Schema & Validation
// ═══════════════════════════════════════════════════════════

export type Category = string;

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface CourseLink {
  label: string;
  url: string;
}

export interface Course {
  id: string;
  slug?: string;
  title: string;
  category: Category;
  categoryId?: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  tags: string[];
  difficulty: Difficulty;
  duration: string;
  links?: CourseLink[];
  
  // Legacy fields preserved for backward compatibility
  googleDriveLink?: string;
  megaLink?: string;
  allPartsLink?: string;
  
  featured: boolean;
  premium: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourseFormData {
  title: string;
  category: Category | '';
  categoryId?: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  tags: string;
  difficulty: Difficulty;
  duration: string;
  
  // Kept for admin UI compatibility
  googleDriveLink: string;
  megaLink: string;
  allPartsLink: string;
  
  featured: boolean;
  premium: boolean;
  published: boolean;
}

export const EMPTY_COURSE_FORM: CourseFormData = {
  title: '',
  category: '',
  categoryId: '',
  shortDescription: '',
  description: '',
  thumbnail: '',
  tags: '',
  difficulty: 'Beginner',
  duration: '',
  googleDriveLink: '',
  megaLink: '',
  allPartsLink: '',
  featured: false,
  premium: false,
  published: true,
};

// ── Validation ──

export interface ValidationError {
  field: string;
  message: string;
}

export function validateCourse(data: Record<string, unknown>): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Title is required' });
  }

  if (!data.category || typeof data.category !== 'string' || (data.category as string).trim().length === 0) {
    errors.push({ field: 'category', message: 'Category is required' });
  }

  if (data.difficulty && !DIFFICULTIES.includes(data.difficulty as Difficulty)) {
    errors.push({ field: 'difficulty', message: `Difficulty must be one of: ${DIFFICULTIES.join(', ')}` });
  }

  if (data.links && Array.isArray(data.links)) {
    data.links.forEach((link, idx) => {
      if (!link.label || typeof link.label !== 'string') {
        errors.push({ field: `links[${idx}].label`, message: 'Link label is required' });
      }
      if (!link.url || typeof link.url !== 'string') {
        errors.push({ field: `links[${idx}].url`, message: 'Link URL is required' });
      } else {
        try {
          new URL(link.url);
        } catch {
          errors.push({ field: `links[${idx}].url`, message: 'Link must be a valid URL' });
        }
      }
    });
  }

  return errors;
}

export function validateCourseImport(data: unknown[]): {
  valid: Course[];
  invalid: { index: number; data: unknown; errors: ValidationError[] }[];
} {
  const valid: Course[] = [];
  const invalid: { index: number; data: unknown; errors: ValidationError[] }[] = [];

  data.forEach((item, index) => {
    if (typeof item !== 'object' || item === null) {
      invalid.push({ index, data: item, errors: [{ field: 'root', message: 'Must be an object' }] });
      return;
    }

    const errors = validateCourse(item as Record<string, unknown>);
    if (errors.length > 0) {
      invalid.push({ index, data: item, errors });
    } else {
      const d = item as Record<string, unknown>;
      const now = new Date().toISOString();
      valid.push({
        id: `import-${Date.now()}-${index}`,
        title: (d.title as string).trim(),
        category: d.category as Category,
        shortDescription: (d.shortDescription as string) || '',
        description: (d.description as string) || '',
        thumbnail: (d.thumbnail as string) || '',
        tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
        difficulty: (d.difficulty as Difficulty) || 'Beginner',
        duration: (d.duration as string) || '',
        links: Array.isArray(d.links) ? d.links : undefined,
        googleDriveLink: (d.googleDriveLink as string) || undefined,
        megaLink: (d.megaLink as string) || undefined,
        allPartsLink: (d.allPartsLink as string) || undefined,
        featured: Boolean(d.featured),
        premium: Boolean(d.premium),
        published: d.published !== false,
        createdAt: (d.createdAt as string) || now,
        updatedAt: now,
      });
    }
  });

  return { valid, invalid };
}

// Sample JSON template for download
export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  [
    {
      title: 'Example Course',
      category: 'AI Automation',
      description: 'Full course description with details about what students will learn.',
      links: [
        { label: 'Mega', url: 'https://mega.nz/...' }
      ]
    },
  ],
  null,
  2,
);
