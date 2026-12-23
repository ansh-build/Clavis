import { useState } from 'react';
import { LayoutDashboard, Book, HardDrive, Shield, Eye, Tag } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import { useUiStore } from '../store/uiStore';
import AdminLogin from './admin/AdminLogin';
import AdminCourseList from './admin/AdminCourseList';
import JsonImporter from './admin/JsonImporter';
import JsonExporter from './admin/JsonExporter';
import CategoryManager from './admin/CategoryManager';
import { CourseFormData } from '../data/courseSchema';

export default function AdminPanel() {
  const { isAdmin, adminPassword, logoutAdmin } = useAuthStore();
  const { courses, addCourse, updateCourse, deleteCourse, togglePublished, importCourses } = useCourseStore();
  const { showToast } = useUiStore();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'categories' | 'import'>('dashboard');
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState<string | null>(null);

  // ── Auth Gate ──
  if (!isAdmin) {
    return <AdminLogin />;
  }

  // ── Handlers ──
  const handleCreateSubmit = async (data: CourseFormData) => {
    setIsPublishing(true);
    try {
      const response = await fetch('/api/publish-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: adminPassword || 'Clavis@123',
          title: data.title,
          description: data.description,
          shortDescription: data.shortDescription,
          category: data.category,
          thumbnail: data.thumbnail,
          links: data.links,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) {
        addCourse({
          ...data,
          thumbnail: result.thumbnailPath || data.thumbnail,
        } as any);
        showToast(`Published #${result.course?.id || ''} to GitHub! Vercel will redeploy shortly.`);
        setIsCreating(false);
      } else if (response.status === 409) {
        showToast(result.error || 'Course already exists in GitHub JSON.', 'error');
      } else {
        // Fallback to local store if API is not configured (e.g. local dev or missing GITHUB_TOKEN)
        addCourse(data as any);
        showToast(
          result.error
            ? `Saved locally only (${result.error})`
            : 'Saved locally only (GitHub sync unavailable)',
          'error'
        );
        setIsCreating(false);
      }
    } catch {
      addCourse(data as any);
      showToast('Saved locally only (could not reach /api/publish-course)', 'error');
      setIsCreating(false);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleEditSubmit = (data: CourseFormData) => {
    if (isEditing) {
      updateCourse(isEditing, data as any);
      showToast('Course updated successfully');
      setIsEditing(null);
    }
  };

  const handleDelete = (id: string) => {
    deleteCourse(id);
    showToast('Course deleted permanently', 'error');
  };

  const handleDuplicate = (course: any) => {
    // Generate a copy without the unique ID and slug, so addCourse handles it
    const { id, slug, createdAt, updatedAt, ...rest } = course;
    const duplicatedData = {
      ...rest,
      title: `Copy of ${course.title}`,
      published: false,
    };
    addCourse(duplicatedData);
    showToast(`Duplicated: ${course.title}`);
  };

  const resetTabState = () => {
    setIsCreating(false);
    setIsEditing(null);
  };

  return (
    <div id="admin" className="admin">
      <div className="admin__inner">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-gold" />
            <h1 className="text-2xl text-white font-medium">Vault Administration</h1>
          </div>
          <button onClick={logoutAdmin} className="btn-ghost text-sm" aria-label="Lock vault and log out">
            Lock Vault
          </button>
        </div>

        {/* Tab Bar */}
        <div className="admin__tabs">
          <button 
            className={`admin__tab ${activeTab === 'dashboard' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); resetTabState(); }}
          >
            <LayoutDashboard /> Dashboard
          </button>
          <button 
            className={`admin__tab ${activeTab === 'courses' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('courses'); resetTabState(); }}
          >
            <Book /> Manage Courses
          </button>
          <button
            className={`admin__tab ${activeTab === 'categories' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('categories'); resetTabState(); }}
          >
            <Tag /> Categories
          </button>
          <button 
            className={`admin__tab ${activeTab === 'import' ? 'admin__tab--active' : ''}`}
            onClick={() => { setActiveTab('import'); resetTabState(); }}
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
          <AdminCourseList
            courses={courses}
            isCreating={isCreating}
            isEditing={isEditing}
            isPublishing={isPublishing}
            setIsCreating={setIsCreating}
            setIsEditing={setIsEditing}
            onCreateSubmit={handleCreateSubmit}
            onEditSubmit={handleEditSubmit}
            onTogglePublished={togglePublished}
            onRequestDelete={setShowConfirmDelete}
            onDuplicate={handleDuplicate}
          />
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && <CategoryManager />}

        {/* Import Tab */}
        {activeTab === 'import' && (
          <div className="space-y-8">
            <JsonExporter />
            <div className="bg-[#0a0a0c] border border-white/10 rounded-2xl p-6">
              <JsonImporter 
                onImport={(data, strategy) => {
                  importCourses(data, strategy);
                  showToast(`Successfully imported ${data.length} courses`);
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
                    handleDelete(showConfirmDelete);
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
