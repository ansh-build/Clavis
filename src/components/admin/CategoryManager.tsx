import { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ChevronUp,
  ChevronDown,
  Check,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import * as Icons from 'lucide-react';
import { useCategoryStore, CategoryDef } from '../../store/categoryStore';
import { useCourseStore } from '../../store/courseStore';

// A curated subset of lucide icons suitable for categories
const ICON_OPTIONS = [
  'zap', 'briefcase', 'user-plus', 'megaphone', 'code', 'brain',
  'rocket', 'star', 'layers', 'target', 'trending-up', 'globe',
  'book-open', 'cpu', 'dollar-sign', 'video', 'bar-chart', 'monitor',
  'smartphone', 'pen-tool', 'heart', 'shield', 'compass', 'flame',
];

function lucideName(kebab: string): string {
  return kebab.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('');
}

function IconPreview({ icon }: { icon: string }) {
  const key = lucideName(icon);
  const Ic = (Icons as any)[key] as React.ComponentType<{ className?: string }> | undefined;
  return Ic ? <Ic className="w-4 h-4" /> : <Icons.HelpCircle className="w-4 h-4" />;
}

interface EditingState {
  id: string | null; // null = new category
  name: string;
  icon: string;
  description: string;
}

const EMPTY_EDIT: EditingState = { id: null, name: '', icon: 'star', description: '' };

export default function CategoryManager() {
  const { categories, addCategory, updateCategory, deleteCategory, moveCategory } =
    useCategoryStore();
  const { courses, removeCategoryFromCourses, updateCategoryInCourses } = useCourseStore();

  const [editing, setEditing] = useState<EditingState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [showIconPicker, setShowIconPicker] = useState(false);

  const sortedCats = [...categories].sort((a, b) => a.order - b.order);

  // How many published courses use this category
  const courseCountForCategory = (cat: CategoryDef) =>
    courses.filter(
      (c) => c.published && (c.category === cat.name || c.categoryId === cat.id)
    ).length;

  const handleSave = () => {
    if (!editing) return;
    const name = editing.name.trim();
    if (!name) return;

    if (editing.id) {
      // Editing existing
      updateCategory(editing.id, {
        name,
        icon: editing.icon,
        description: editing.description.trim(),
      });
      // Sync course categories if renamed
      updateCategoryInCourses(editing.id, name);
    } else {
      // Adding new
      addCategory({
        name,
        icon: editing.icon,
        description: editing.description.trim(),
        enabled: true,
      });
    }
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    deleteCategory(id);
    removeCategoryFromCourses(id);
    setPendingDelete(null);
  };

  const catBeingDeleted = pendingDelete
    ? categories.find((c) => c.id === pendingDelete)
    : null;
  const coursesInDeletedCat = catBeingDeleted
    ? courseCountForCategory(catBeingDeleted)
    : 0;

  return (
    <div className="cat-mgr">
      {/* ── Header ── */}
      <div className="cat-mgr__header">
        <div>
          <h3 className="cat-mgr__title">Category Management</h3>
          <p className="cat-mgr__subtitle">
            {categories.length} categories · changes reflect immediately in the course filter bar.
          </p>
        </div>
        <button
          className="btn-gold-outline"
          onClick={() => setEditing(EMPTY_EDIT)}
          disabled={!!editing}
        >
          <Plus size={15} /> Add Category
        </button>
      </div>

      {/* ── Add / Edit Form ── */}
      {editing && (
        <div className="cat-mgr__form">
          <h4 className="cat-mgr__form-title">
            {editing.id ? 'Edit Category' : 'New Category'}
          </h4>

          <div className="cat-mgr__form-grid">
            {/* Name */}
            <div className="cat-mgr__form-field">
              <label className="cat-mgr__label">Name *</label>
              <input
                className="form-field"
                placeholder="e.g. Growth Hacking"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                autoFocus
              />
            </div>

            {/* Icon selector */}
            <div className="cat-mgr__form-field">
              <label className="cat-mgr__label">Icon</label>
              <button
                type="button"
                className="cat-mgr__icon-btn"
                onClick={() => setShowIconPicker((p) => !p)}
              >
                <IconPreview icon={editing.icon} />
                <span>{editing.icon}</span>
                <ChevronDown size={13} className="ml-auto" />
              </button>
              {showIconPicker && (
                <div className="cat-mgr__icon-picker">
                  {ICON_OPTIONS.map((ico) => (
                    <button
                      key={ico}
                      type="button"
                      title={ico}
                      className={`cat-mgr__icon-option ${editing.icon === ico ? 'cat-mgr__icon-option--active' : ''}`}
                      onClick={() => {
                        setEditing({ ...editing, icon: ico });
                        setShowIconPicker(false);
                      }}
                    >
                      <IconPreview icon={ico} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="cat-mgr__form-field cat-mgr__form-field--full">
              <label className="cat-mgr__label">Description</label>
              <input
                className="form-field"
                placeholder="Short description shown on category cards"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>
          </div>

          <div className="cat-mgr__form-actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => { setEditing(null); setShowIconPicker(false); }}
            >
              <X size={14} /> Cancel
            </button>
            <button
              type="button"
              className="btn-gold-outline"
              onClick={handleSave}
              disabled={!editing.name.trim()}
            >
              <Check size={14} /> Save
            </button>
          </div>
        </div>
      )}

      {/* ── Category List ── */}
      <div className="cat-mgr__list">
        {sortedCats.map((cat, idx) => {
          const count = courseCountForCategory(cat);
          return (
            <div key={cat.id} className={`cat-mgr__row ${!cat.enabled ? 'cat-mgr__row--disabled' : ''}`}>
              {/* Reorder buttons */}
              <div className="cat-mgr__reorder">
                <button
                  className="cat-mgr__reorder-btn"
                  onClick={() => moveCategory(cat.id, 'up')}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ChevronUp size={13} />
                </button>
                <button
                  className="cat-mgr__reorder-btn"
                  onClick={() => moveCategory(cat.id, 'down')}
                  disabled={idx === sortedCats.length - 1}
                  title="Move down"
                >
                  <ChevronDown size={13} />
                </button>
              </div>

              {/* Icon */}
              <div className="cat-mgr__icon-wrap">
                <IconPreview icon={cat.icon} />
              </div>

              {/* Info */}
              <div className="cat-mgr__info">
                <span className="cat-mgr__name">{cat.name}</span>
                <span className="cat-mgr__meta">
                  {count} course{count !== 1 ? 's' : ''}
                  {cat.description && ` · ${cat.description}`}
                </span>
              </div>

              {/* Actions */}
              <div className="cat-mgr__actions">
                {/* Enable / disable */}
                <button
                  className="admin-card__btn"
                  title={cat.enabled ? 'Hide from filter bar' : 'Show in filter bar'}
                  onClick={() => updateCategory(cat.id, { enabled: !cat.enabled })}
                >
                  {cat.enabled ? (
                    <Eye size={15} className="text-green-400" />
                  ) : (
                    <EyeOff size={15} />
                  )}
                </button>

                {/* Edit */}
                <button
                  className="admin-card__btn admin-card__btn--edit"
                  title="Edit category"
                  onClick={() =>
                    setEditing({
                      id: cat.id,
                      name: cat.name,
                      icon: cat.icon,
                      description: cat.description,
                    })
                  }
                >
                  <Edit2 size={15} />
                </button>

                {/* Delete */}
                <button
                  className="admin-card__btn admin-card__btn--delete"
                  title="Delete category"
                  onClick={() => setPendingDelete(cat.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}

        {sortedCats.length === 0 && (
          <div className="cat-mgr__empty">No categories yet. Add one above.</div>
        )}
      </div>

      {/* ── Delete Confirmation ── */}
      {pendingDelete && catBeingDeleted && (
        <div className="confirm-overlay" onClick={() => setPendingDelete(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 className="confirm-dialog__title">Delete "{catBeingDeleted.name}"?</h3>
            <p className="confirm-dialog__text">
              {coursesInDeletedCat > 0
                ? `${coursesInDeletedCat} course${coursesInDeletedCat !== 1 ? 's' : ''} are assigned to this category. They will lose their category tag but will not be deleted.`
                : 'This category has no courses. It will be permanently removed.'}
            </p>
            <div className="confirm-dialog__actions">
              <button className="confirm-dialog__cancel" onClick={() => setPendingDelete(null)}>
                Cancel
              </button>
              <button
                className="confirm-dialog__confirm"
                onClick={() => handleDelete(pendingDelete)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
