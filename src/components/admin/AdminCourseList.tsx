import { useState } from 'react';
import { Book, Edit2, Trash2, Eye, EyeOff, Plus, Copy, Search } from 'lucide-react';
import { Course, CourseFormData } from '../../data/courseSchema';
import ManualCourseForm from './ManualCourseForm';

interface AdminCourseListProps {
  courses: Course[];
  isCreating: boolean;
  isEditing: string | null;
  isPublishing?: boolean;
  setIsCreating: (val: boolean) => void;
  setIsEditing: (id: string | null) => void;
  onCreateSubmit: (data: CourseFormData) => void | Promise<void>;
  onEditSubmit: (data: CourseFormData) => void;
  onTogglePublished: (id: string) => void;
  onRequestDelete: (id: string) => void;
  onDuplicate: (course: Course) => void;
}

export default function AdminCourseList({
  courses,
  isCreating,
  isEditing,
  isPublishing = false,
  setIsCreating,
  setIsEditing,
  onCreateSubmit,
  onEditSubmit,
  onTogglePublished,
  onRequestDelete,
  onDuplicate,
}: AdminCourseListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  if (isCreating) {
    return (
      <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg text-white font-medium mb-6">Create New Course</h3>
        <ManualCourseForm 
          isSubmitting={isPublishing}
          onSubmit={onCreateSubmit}
          onCancel={() => setIsCreating(false)}
        />
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg text-white font-medium mb-6">Edit Course</h3>
        <ManualCourseForm 
          initialData={courses.find(c => c.id === isEditing) as unknown as CourseFormData}
          onSubmit={onEditSubmit}
          onCancel={() => setIsEditing(null)}
        />
      </div>
    );
  }

  const filteredCourses = courses.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
          <input
            type="text"
            placeholder="Search courses to edit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0a0a0c] border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold/50 transition-colors"
          />
        </div>
        <button onClick={() => setIsCreating(true)} className="btn-gold-outline whitespace-nowrap">
          <Plus size={16} /> New Course
        </button>
      </div>
      
      <div className="space-y-3">
        {filteredCourses.map(course => (
          <div key={course.id} className="admin-card">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt="" className="admin-card__thumb" loading="lazy" decoding="async" />
            ) : (
              <div className="admin-card__thumb bg-white/5 flex items-center justify-center">
                <Book className="text-white/20" size={20} />
              </div>
            )}
            
            <div className="admin-card__info">
              <div className="admin-card__title flex items-center gap-2">
                {course.title}
                {course.premium && <span className="text-[10px] uppercase bg-gold/20 text-gold px-1.5 py-0.5 rounded border border-gold/30">Premium</span>}
              </div>
              <div className="admin-card__meta">
                {course.category} • {course.difficulty}
              </div>
            </div>

            <div className="admin-card__actions">
              <button 
                onClick={() => onTogglePublished(course.id)}
                className="admin-card__btn"
                title={course.published ? "Unpublish" : "Publish"}
                aria-label={course.published ? "Unpublish course" : "Publish course"}
              >
                {course.published ? <Eye size={16} className="text-green-400" /> : <EyeOff size={16} />}
              </button>
              <button 
                onClick={() => onDuplicate(course)}
                className="admin-card__btn"
                title="Duplicate Course"
                aria-label="Duplicate course"
              >
                <Copy size={16} />
              </button>
              <button 
                onClick={() => setIsEditing(course.id)}
                className="admin-card__btn admin-card__btn--edit"
                aria-label="Edit course"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={() => onRequestDelete(course.id)}
                className="admin-card__btn admin-card__btn--delete"
                aria-label="Delete course"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {filteredCourses.length === 0 && (
          <div className="text-center py-12 text-white/30 italic border border-white/5 rounded-xl">
            No courses found. Import or create one.
          </div>
        )}
      </div>
    </div>
  );
}
