import { useState, useRef, useMemo } from 'react';
import { Upload, X, AlertTriangle, Loader2 } from 'lucide-react';
import { CourseFormData, EMPTY_COURSE_FORM } from '../../data/courseSchema';
import { APPROVED_EMOJI_LIST } from '../../data/emojiRegistry';
import { useCategoryStore } from '../../store/categoryStore';
import { useCourseStore } from '../../store/courseStore';
import AnimatedEmoji from '../AnimatedEmoji';

function EmojiInsertBar({
  label,
  onInsert,
}: {
  label: string;
  onInsert: (token: string) => void;
}) {
  return (
    <div className="admin-emoji-bar" aria-label={label}>
      <span className="admin-emoji-bar__label">{label}:</span>
      <div className="admin-emoji-bar__list">
        {APPROVED_EMOJI_LIST.map((emoji) => (
          <button
            key={emoji.id}
            type="button"
            className="admin-emoji-btn"
            onClick={() => onInsert(emoji.insertToken)}
            title={`Insert ${emoji.name}`}
            aria-label={`Insert ${emoji.name}`}
          >
            <AnimatedEmoji id={emoji.id} size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

interface ManualCourseFormProps {
  initialData?: CourseFormData;
  isSubmitting?: boolean;
  onSubmit: (data: CourseFormData) => void | Promise<void>;
  onCancel: () => void;
}

/** Resize large mobile photos client-side so uploads stay fast and under Vercel's payload limit. */
function optimizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const isPng = file.type === 'image/png';
      // Keep small files (< 600 KB) untouched to preserve exact PNG/JPG quality
      if (file.size <= 600 * 1024) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = isPng ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputMime, 0.85));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function ManualCourseForm({ initialData, isSubmitting = false, onSubmit, onCancel }: ManualCourseFormProps) {
  const [formData, setFormData] = useState<CourseFormData>(() => {
    if (!initialData) return EMPTY_COURSE_FORM;
    return {
      ...initialData,
      tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : initialData.tags
    } as CourseFormData;
  });
  const [categoryError, setCategoryError] = useState('');
  const { getEnabledCategories } = useCategoryStore();
  const { courses } = useCourseStore();
  const dynamicCategories = getEnabledCategories();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descInputRef = useRef<HTMLTextAreaElement>(null);

  const insertEmojiAtCursor = (
    field: 'title' | 'description',
    el: HTMLInputElement | HTMLTextAreaElement | null,
    token: string
  ) => {
    const current = formData[field] || '';
    const start = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? current.length;
    const before = current.slice(0, start);
    const after = current.slice(end);
    const needsLeadingSpace = before.length > 0 && !/[\s\n]$/.test(before);
    const needsTrailingSpace = after.length > 0 && !/^[\s\n]/.test(after);
    const inserted = `${needsLeadingSpace ? ' ' : ''}${token}${needsTrailingSpace ? ' ' : ''}`;
    const nextValue = `${before}${inserted}${after}`;

    setFormData((prev) => ({ ...prev, [field]: nextValue }));

    if (el) {
      const nextCaret = before.length + inserted.length;
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(nextCaret, nextCaret);
      });
    }
  };

  const duplicateMatches = useMemo(() => {
    const query = formData.title.trim().toLowerCase();
    if (query.length < 3 || initialData) return [];
    const tokens = query.split(/\s+/).filter((t) => t.length >= 2);
    if (tokens.length === 0) return [];
    return courses
      .filter((c) => {
        const t = c.title.toLowerCase();
        return t.includes(query) || tokens.every((tok) => t.includes(tok));
      })
      .slice(0, 4);
  }, [formData.title, courses, initialData]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const optimized = await optimizeImageFile(file);
      setFormData({ ...formData, thumbnail: optimized });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category) {
      setCategoryError('Please select a category.');
      return;
    }
    setCategoryError('');
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="admin-form">
      <div className="form-grid">
        <div className="admin-field form-grid--full">
          <label className="admin-field__label">Title *</label>
          <input
            ref={titleInputRef}
            required
            type="text"
            className="form-field"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. AI Automation Agency Blueprint"
          />
          <EmojiInsertBar
            label="Add emoji to title"
            onInsert={(token) => insertEmojiAtCursor('title', titleInputRef.current, token)}
          />
          {duplicateMatches.length > 0 && (
            <div className="admin-duplicate-alert">
              <div className="admin-duplicate-alert__title">
                <AlertTriangle size={14} /> Similar courses already in vault:
              </div>
              <ul className="admin-duplicate-alert__list">
                {duplicateMatches.map((m) => (
                  <li key={m.id}>
                    #{m.id}: {m.title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="admin-field">
          <label className="admin-field__label">Category *</label>
          <select
            required
            className="form-field form-field--select"
            value={formData.category}
            onChange={e => {
              const selected = dynamicCategories.find(c => c.name === e.target.value);
              setFormData({
                ...formData,
                category: e.target.value as any,
                categoryId: selected?.id || '',
              });
              setCategoryError('');
            }}
          >
            <option value="" disabled>Select Category</option>
            {dynamicCategories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
          {categoryError && <div className="admin-field__error">{categoryError}</div>}
        </div>

        <div className="admin-field">
          <label className="admin-field__label">Difficulty</label>
          <select
            className="form-field form-field--select"
            value={formData.difficulty}
            onChange={e => setFormData({ ...formData, difficulty: e.target.value as any })}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="admin-field form-grid--full">
          <label className="admin-field__label">Short Description (Card)</label>
          <input
            type="text"
            className="form-field"
            value={formData.shortDescription}
            onChange={e => setFormData({ ...formData, shortDescription: e.target.value })}
            placeholder="Brief 1-2 sentence description"
          />
        </div>

        <div className="admin-field form-grid--full">
          <label className="admin-field__label">Full Description (Modal)</label>
          <textarea
            ref={descInputRef}
            className="form-field form-field--textarea"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed course description. Line breaks will be preserved."
          />
          <EmojiInsertBar
            label="Add emoji to description"
            onInsert={(token) => insertEmojiAtCursor('description', descInputRef.current, token)}
          />
        </div>

        <div className="admin-field">
          <label className="admin-field__label">Duration</label>
          <input
            type="text"
            className="form-field"
            value={formData.duration}
            onChange={e => setFormData({ ...formData, duration: e.target.value })}
            placeholder="e.g. 8 hours"
          />
        </div>

        <div className="admin-field">
          <label className="admin-field__label">Tags (comma separated)</label>
          <input
            type="text"
            className="form-field"
            value={formData.tags}
            onChange={e => setFormData({ ...formData, tags: e.target.value })}
            placeholder="e.g. AI, Zapier, Business"
          />
        </div>

        <div className="admin-field form-grid--full">
          <label className="admin-field__label">Thumbnail Image</label>
          <div className="admin-upload-wrap">
            <div className="admin-upload-row">
              <input
                type="text"
                className="form-field admin-upload-row__input"
                value={formData.thumbnail}
                onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                placeholder="Paste Image URL or Upload File ->"
              />
              <input 
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }}
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button 
                type="button" 
                className="btn-secondary admin-upload-row__btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} /> Upload Image
              </button>
            </div>
            
            {formData.thumbnail && (
              <div className="admin-thumb-preview">
                <img 
                  src={formData.thumbnail} 
                  alt="Preview" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                  onLoad={(e) => {
                    (e.target as HTMLImageElement).style.display = 'block';
                  }}
                />
                <button 
                  type="button"
                  className="admin-thumb-preview__remove"
                  onClick={() => setFormData({ ...formData, thumbnail: '' })}
                  aria-label="Remove thumbnail"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Resource Links */}
        <div className="admin-links-section form-grid--full">
          <label className="admin-field__label">Resource Links</label>
          <div className="admin-links-list">
            {formData.links.map((link, idx) => (
              <div key={idx} className="admin-link-row">
                <input
                  type="text"
                  className="form-field admin-link-row__label"
                  placeholder="Label (e.g. Mega)"
                  value={link.label}
                  onChange={e => {
                    const newLinks = [...formData.links];
                    newLinks[idx].label = e.target.value;
                    setFormData({ ...formData, links: newLinks });
                  }}
                />
                <input
                  type="url"
                  className="form-field admin-link-row__url"
                  placeholder="URL (https://...)"
                  value={link.url}
                  onChange={e => {
                    const newLinks = [...formData.links];
                    newLinks[idx].url = e.target.value;
                    setFormData({ ...formData, links: newLinks });
                  }}
                />
                <button
                  type="button"
                  className="admin-card__btn admin-card__btn--delete"
                  onClick={() => {
                    const newLinks = formData.links.filter((_, i) => i !== idx);
                    setFormData({ ...formData, links: newLinks });
                  }}
                  aria-label="Remove link"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-secondary admin-add-link-btn"
              onClick={() => {
                setFormData({
                  ...formData,
                  links: [...formData.links, { label: 'Mega', url: '' }]
                });
              }}
            >
              + Add Link
            </button>
          </div>
        </div>
      </div>

      <div className="admin-checks">
        <label className="form-checkbox">
          <input
            type="checkbox"
            checked={formData.premium}
            onChange={e => setFormData({ ...formData, premium: e.target.checked })}
          />
          Premium Only
        </label>
        <label className="form-checkbox">
          <input
            type="checkbox"
            checked={formData.featured}
            onChange={e => setFormData({ ...formData, featured: e.target.checked })}
          />
          Featured (Hero Row)
        </label>
        <label className="form-checkbox">
          <input
            type="checkbox"
            checked={formData.published}
            onChange={e => setFormData({ ...formData, published: e.target.checked })}
          />
          Published
        </label>
      </div>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel} disabled={isSubmitting} className="btn-ghost">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-gold-outline admin-submit-btn">
          {isSubmitting && <Loader2 size={16} className="admin-spin" />}
          {isSubmitting ? 'Publishing to GitHub...' : initialData ? 'Save Course' : 'Publish Course to GitHub'}
        </button>
      </div>
    </form>
  );
}
