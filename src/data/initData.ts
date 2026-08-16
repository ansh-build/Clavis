import { Course } from './courseSchema';
import rawCourses from './CLAVIS_Courses_Final_100.json';
import { generateSlug } from '../utils/slug';

interface RawCourse {
  id: number;
  title: string;
  description: string;
  category: string;
  thumbnail: string;
  links?: {
    label: string;
    url: string;
  }[];
}

const typedRawCourses = rawCourses as RawCourse[];

export const INITIAL_COURSES: Course[] = typedRawCourses.map((raw) => {
  const now = new Date().toISOString();
  
  const cleanDescription = (raw.description || '').trim();
  const shortDesc = cleanDescription.length > 0 
    ? cleanDescription.substring(0, 120) + (cleanDescription.length > 120 ? '...' : '')
    : 'No description available for this course.';

  return {
    id: String(raw.id),
    slug: generateSlug(raw.title.trim()),
    title: raw.title.trim(),
    category: raw.category.trim(),
    shortDescription: shortDesc,
    description: cleanDescription,
    thumbnail: raw.thumbnail,
    tags: [raw.category.split(' ')[0]],
    difficulty: 'Intermediate',
    duration: 'Self-paced',
    links: raw.links || [],
    featured: raw.id <= 6, // Arbitrarily make first 6 featured
    premium: true,
    published: true,
    createdAt: now,
    updatedAt: now,
  };
});
