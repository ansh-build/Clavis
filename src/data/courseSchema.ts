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
  // Unified links architecture
  links: CourseLink[];
  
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
  // Unified Links
  links: CourseLink[];
  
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
  links: [],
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
  } else if (data.links && typeof data.links === 'object') {
    const normalized = normalizeLinks(data);
    normalized.forEach((link, idx) => {
      try {
        new URL(link.url);
      } catch {
        errors.push({ field: `links[${idx}].url`, message: 'Link must be a valid URL' });
      }
    });
  }

  return errors;
}

export function normalizeTags(tags: any): string[] {
  if (Array.isArray(tags)) {
    return tags.map(String);
  }
  if (typeof tags === 'string') {
    return tags.split(',').map(t => t.trim()).filter(Boolean);
  }
  return [];
}

export function normalizeLinks(data: any): CourseLink[] {
  const links: CourseLink[] = [];
  const labelMap: Record<string, string> = {
    mega: 'Mega',
    google_drive: 'Google Drive',
    onedrive: 'OneDrive',
    notion: 'Notion',
    telegram: 'Telegram',
    all_parts: 'All Parts',
  };

  if (Array.isArray(data.links)) {
    links.push(...data.links);
  } else if (data.links && typeof data.links === 'object') {
    for (const [key, val] of Object.entries(data.links)) {
      const baseLabel = labelMap[key] || key;
      const urls = Array.isArray(val) ? val : [val];
      urls.forEach((url, idx) => {
        if (!url || typeof url !== 'string' || !url.trim()) return;
        links.push({
          label: urls.length > 1 ? `${baseLabel} ${idx + 1}` : baseLabel,
          url: url.trim(),
        });
      });
    }
  }
  
  // Convert legacy links to the new unified structure
  if (data.googleDriveLink) links.push({ label: 'OPEN GOOGLE DRIVE', url: data.googleDriveLink });
  if (data.megaLink) links.push({ label: 'OPEN MEGA', url: data.megaLink });
  if (data.allPartsLink) links.push({ label: 'VIEW ALL PARTS', url: data.allPartsLink });
  
  // Deduplicate and filter invalid
  return links.filter((v, i, a) => a.findIndex(t => (t.url === v.url)) === i && v.url.trim().length > 0);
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
      const rawThumb = ((d.thumbnail as string) || (d.image as string) || '').trim();
      const thumbnail = rawThumb.startsWith('course_images/')
        ? `/${rawThumb.replace(/^course_images\//, 'course-images/')}`
        : rawThumb;

      valid.push({
        id: d.id ? String(d.id) : d.course_id ? String(d.course_id) : `import-${Date.now()}-${index}`,
        title: (d.title as string).trim(),
        category: d.category as Category,
        shortDescription: (d.shortDescription as string) || '',
        description: (d.description as string) || '',
        thumbnail,
        tags: normalizeTags(d.tags),
        difficulty: (d.difficulty as Difficulty) || 'Beginner',
        duration: (d.duration as string) || '',
        links: normalizeLinks(d),
        featured: Boolean(d.featured),
        premium: d.premium !== undefined ? Boolean(d.premium) : true,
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
