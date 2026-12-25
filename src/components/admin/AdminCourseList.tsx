import { useState } from 'react';
import { Book, Edit2, Trash2, Eye, EyeOff, Plus, Copy, Search, X } from 'lucide-react';
import { Course, CourseFormData } from '../../data/courseSchema';
import { stripEmojiShortcodes } from '../../data/emojiRegistry';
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
      <div className="admin-form-panel">
        <h3 className="admin-form-panel__title">Create New Course</h3>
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
      <div className="admin-form-panel">
        <h3 className="admin-form-panel__title">Edit Course</h3>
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
      <div className="admin-toolbar">
        <div className="admin-search">
          <Search className="admin-search__icon" size={16} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search courses to edit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-search__input"
            aria-label="Search courses to edit"
          />
          {searchQuery && (
            <button
              type="button"
              className="admin-search__clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="admin-toolbar__right">
          <div className="admin-pill-count" aria-label={`${filteredCourses.length} courses`}>
            <strong>{filteredCourses.length}</strong>
            <span>{filteredCourses.length === 1 ? 'Course' : 'Courses'}</span>
          </div>
          <button onClick={() => setIsCreating(true)} className="btn-gold-outline admin-pill-btn">
            <Plus size={16} /> New Course
          </button>
        </div>
      </div>
      
      <div className="admin-card-list">
        {filteredCourses.map(course => (
          <div key={course.id} className="admin-card">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt="" className="admin-card__thumb" loading="lazy" decoding="async" />
            ) : (
              <div className="admin-card__thumb admin-card__thumb--empty">
                <Book size={20} />
              </div>
            )}
            
            <div className="admin-card__info">
              <div className="admin-card__title admin-card__title-row">
                <span className="admin-card__title-text">{stripEmojiShortcodes(course.title)}</span>
                {course.premium && <span className="admin-card__badge">Premium</span>}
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
