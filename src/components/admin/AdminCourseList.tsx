import { Book, Edit2, Trash2, Eye, EyeOff, Plus, Copy } from 'lucide-react';
import { Course, CourseFormData } from '../../data/courseSchema';
import ManualCourseForm from './ManualCourseForm';

interface AdminCourseListProps {
  courses: Course[];
  isCreating: boolean;
  isEditing: string | null;
  setIsCreating: (val: boolean) => void;
  setIsEditing: (id: string | null) => void;
  onCreateSubmit: (data: CourseFormData) => void;
  onEditSubmit: (data: CourseFormData) => void;
  onTogglePublished: (id: string) => void;
  onRequestDelete: (id: string) => void;
  onDuplicate: (course: Course) => void;
}

export default function AdminCourseList({
  courses,
  isCreating,
  isEditing,
  setIsCreating,
  setIsEditing,
  onCreateSubmit,
  onEditSubmit,
  onTogglePublished,
  onRequestDelete,
  onDuplicate,
}: AdminCourseListProps) {
  if (isCreating) {
    return (
      <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg text-white font-medium mb-6">Create New Course</h3>
        <ManualCourseForm 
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

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button onClick={() => setIsCreating(true)} className="btn-gold-outline">
          <Plus size={16} /> New Course
        </button>
      </div>
      
      <div className="space-y-3">
        {courses.map(course => (
          <div key={course.id} className="admin-card">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt="" className="admin-card__thumb" />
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
        {courses.length === 0 && (
          <div className="text-center py-12 text-white/30 italic border border-white/5 rounded-xl">
            No courses found. Import or create one.
          </div>
        )}
      </div>
    </div>
  );
}
