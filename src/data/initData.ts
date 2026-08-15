import rawCourses from './clavis_courses_106_clean.json';
import { Course, CourseLink } from './courseSchema';
import { generateSlug } from '../utils/slug';

// Define the exact shape of the new JSON items
interface RawCourse {
  id: number;
  title: string;
  description: string;
  category: string;
  links?: {
    label: string;
    url: string;
  }[];
}

// Ensure the raw data is cast correctly
const typedRawCourses = rawCourses as RawCourse[];

export const INITIAL_COURSES: Course[] = typedRawCourses.map((raw, index) => {
  const now = new Date().toISOString();
  
  // Create a clean description, handling empty strings gracefully
  const cleanDescription = (raw.description || '').trim();
  const shortDesc = cleanDescription.length > 0 
    ? cleanDescription.substring(0, 120) + (cleanDescription.length > 120 ? '...' : '')
    : 'No description available for this course.';

  return {
    id: `course-${raw.id || index}-${Date.now()}`,
    slug: generateSlug(raw.title.trim()),
    title: raw.title.trim(),
    category: raw.category.trim(),
    shortDescription: shortDesc,
    description: cleanDescription,
    // Use a clean placeholder since the JSON does not contain thumbnails
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
    tags: [raw.category.split(' ')[0]],
    difficulty: 'Intermediate',
    duration: 'Self-paced',
    links: raw.links || [], // Keep the dynamic links array intact
    featured: index < 6, // Make the first 6 featured arbitrarily
    premium: true,
    published: true,
    createdAt: now,
    updatedAt: now,
  };
});
