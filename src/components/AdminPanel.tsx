import { useState } from 'react';
import { LayoutDashboard, Book, Users, HardDrive, Plus, Edit2, Trash2, Shield, Settings, Eye, EyeOff, Tag } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import ManualCourseForm from './admin/ManualCourseForm';
import JsonImporter from './admin/JsonImporter';
import JsonExporter from './admin/JsonExporter';
import CategoryManager from './admin/CategoryManager';
import { CourseFormData } from '../data/courseSchema';

export default function AdminPanel() {
  const { isAdmin, loginAdmin, logoutAdmin } = useAuthStore();
  const { courses, addCourse, updateCourse, deleteCourse, togglePublished, togglePremium, importCourses } = useCourseStore();
  
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'categories' | 'import'>('dashboard');
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginAdmin(password)) {
      setError('Invalid master password');
    }
  };

  if (!isAdmin) {
    return (
      <div id="admin" className="min-h-screen flex items-center justify-center bg-black px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm p-8 bg-[#0a0a0c] border border-white/10 rounded-2xl text-center">
          <Shield className="w-12 h-12 text-gold mx-auto mb-6" />
          <h2 className="text-xl text-white font-medium mb-2">Vault Access</h2>
          <p className="text-sm text-white/40 mb-8">Enter master password to access systems.</p>
          
          <input
            type="password"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white mb-4 focus:border-gold/50 outline-none transition-colors"
            placeholder="Password"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }}
          />
          
          {error && <div className="text-red-400 text-sm mb-4">{error}</div>}
          
          <button type="submit" className="w-full btn-primary justify-center">
            Authenticate
          </button>
        </form>
      </div>
    );
  }

  const handleCreateSubmit = (data: CourseFormData) => {
    addCourse(data as any);
    setIsCreating(false);
  };

  const handleEditSubmit = (data: CourseFormData) => {
    if (isEditing) {
      updateCourse(isEditing, data as any);
      setIsEditing(null);
    }
  };

  return (
    <div id="admin" className="admin">
      <div className="admin__inner">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-gold" />
            <h1 className="text-2xl text-white font-medium">Vault Administration</h1>
          </div>
          <button onClick={logoutAdmin} className="btn-ghost text-sm">
            Lock Vault
          </button>
        </div>

        <div className="admin__tabs">
          <button 
            className={`admin__tab ${activeTab === 'dashboard' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); setIsCreating(false); setIsEditing(null); }}
          >
            <LayoutDashboard /> Dashboard
          </button>
          <button 
            className={`admin__tab ${activeTab === 'courses' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('courses'); setIsCreating(false); setIsEditing(null); }}
          >
            <Book /> Manage Courses
          </button>
          <button
            className={`admin__tab ${activeTab === 'categories' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('categories'); setIsCreating(false); setIsEditing(null); }}
          >
            <Tag /> Categories
          </button>
          <button 
            className={`admin__tab ${activeTab === 'import' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('import'); setIsCreating(false); setIsEditing(null); }}
          >
            <HardDrive /> Data & Backups
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="admin-stats">
              <div className="admin-stat">
                <Book className="admin-stat__icon text-cyan" />
                <div className="admin-stat__value">{courses.length}</div>
                <div className="admin-stat__label">Total Courses</div>
              </div>
              <div className="admin-stat">
                <Shield className="admin-stat__icon text-gold" />
                <div className="admin-stat__value">{courses.filter(c => c.premium).length}</div>
                <div className="admin-stat__label">Premium Courses</div>
              </div>
              <div className="admin-stat">
                <Eye className="admin-stat__icon text-green-400" />
                <div className="admin-stat__value">{courses.filter(c => c.published).length}</div>
                <div className="admin-stat__label">Published</div>
              </div>
            </div>
            <JsonExporter />
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div>
            {isCreating ? (
              <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg text-white font-medium mb-6">Create New Course</h3>
                <ManualCourseForm 
                  onSubmit={handleCreateSubmit}
                  onCancel={() => setIsCreating(false)}
                />
              </div>
            ) : isEditing ? (
              <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg text-white font-medium mb-6">Edit Course</h3>
                <ManualCourseForm 
                  initialData={courses.find(c => c.id === isEditing) as unknown as CourseFormData}
                  onSubmit={handleEditSubmit}
                  onCancel={() => setIsEditing(null)}
                />
              </div>
            ) : (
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
                          onClick={() => togglePublished(course.id)}
                          className="admin-card__btn"
                          title={course.published ? "Unpublish" : "Publish"}
                        >
                          {course.published ? <Eye size={16} className="text-green-400" /> : <EyeOff size={16} />}
                        </button>
                        <button 
                          onClick={() => setIsEditing(course.id)}
                          className="admin-card__btn admin-card__btn--edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => setShowConfirmDelete(course.id)}
                          className="admin-card__btn admin-card__btn--delete"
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
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <CategoryManager />
        )}

        {/* Import Tab */}
        {activeTab === 'import' && (
          <div className="space-y-8">
            <JsonExporter />
            <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
              <JsonImporter 
                onImport={(data, strategy) => {
                  importCourses(data, strategy);
                  setActiveTab('courses');
                }}
                onCancel={() => setActiveTab('dashboard')}
              />
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showConfirmDelete && (
          <div className="confirm-overlay" onClick={() => setShowConfirmDelete(null)}>
            <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
              <h3 className="confirm-dialog__title">Delete Course?</h3>
              <p className="confirm-dialog__text">
                This action cannot be undone. Are you sure you want to permanently delete this course?
              </p>
              <div className="confirm-dialog__actions">
                <button className="confirm-dialog__cancel" onClick={() => setShowConfirmDelete(null)}>Cancel</button>
                <button 
                  className="confirm-dialog__confirm" 
                  onClick={() => {
                    deleteCourse(showConfirmDelete);
                    setShowConfirmDelete(null);
                  }}
                >
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
