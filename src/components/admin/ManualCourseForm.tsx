import { useState, useRef, useMemo } from 'react';
import { Upload, X, AlertTriangle, Loader2 } from 'lucide-react';
import { CourseFormData, EMPTY_COURSE_FORM } from '../../data/courseSchema';
import { useCategoryStore } from '../../store/categoryStore';
import { useCourseStore } from '../../store/courseStore';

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
      setCategoryError('Please select a category button below.');
      return;
    }
    setCategoryError('');
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="form-grid">
        <div className="space-y-2 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider">Title *</label>
          <input
            required
            type="text"
            className="form-field"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. AI Automation Agency Blueprint"
          />
          {duplicateMatches.length > 0 && (
            <div className="mt-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-medium text-amber-300">
                <AlertTriangle size={14} /> Similar courses already in vault:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-amber-100/80">
                {duplicateMatches.map((m) => (
                  <li key={m.id}>
                    #{m.id}: {m.title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-2 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider">Category * (Tap to select)</label>
          <div className="flex flex-wrap gap-2">
            {dynamicCategories.map((cat) => {
              const isSelected = formData.category === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      category: cat.name as any,
                      categoryId: cat.id,
                    });
                    setCategoryError('');
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    isSelected
                      ? 'bg-gold/20 text-gold border-gold shadow-sm'
                      : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
          {categoryError && <div className="text-xs text-red-400">{categoryError}</div>}
        </div>

        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase tracking-wider">Difficulty</label>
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

        <div className="space-y-2 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider">Short Description (Card)</label>
          <input
            type="text"
            className="form-field"
            value={formData.shortDescription}
            onChange={e => setFormData({ ...formData, shortDescription: e.target.value })}
            placeholder="Brief 1-2 sentence description"
          />
        </div>

        <div className="space-y-2 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider">Full Description (Modal)</label>
          <textarea
            className="form-field form-field--textarea"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed course description. Line breaks will be preserved."
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase tracking-wider">Duration</label>
          <input
            type="text"
            className="form-field"
            value={formData.duration}
            onChange={e => setFormData({ ...formData, duration: e.target.value })}
            placeholder="e.g. 8 hours"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase tracking-wider">Tags (comma separated)</label>
          <input
            type="text"
            className="form-field"
            value={formData.tags}
            onChange={e => setFormData({ ...formData, tags: e.target.value })}
            placeholder="e.g. AI, Zapier, Business"
          />
        </div>

        <div className="space-y-2 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider">Thumbnail Image</label>
          <div className="flex flex-col gap-4">
            <div className="flex gap-4">
              <input
                type="text"
                className="form-field flex-1"
                value={formData.thumbnail}
                onChange={e => setFormData({ ...formData, thumbnail: e.target.value })}
                placeholder="Paste Image URL or Upload File ->"
              />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImageUpload}
              />
              <button 
                type="button" 
                className="btn-secondary whitespace-nowrap"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} /> Upload Image
              </button>
            </div>
            
            {formData.thumbnail && (
              <div className="relative w-48 aspect-video bg-[#1a1a24] rounded-lg border border-white/10 overflow-hidden group">
                <img 
                  src={formData.thumbnail} 
                  alt="Preview" 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    // Prevent broken image icon if URL is invalid
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).parentElement?.classList.add('flex', 'items-center', 'justify-center');
                    (e.target as HTMLImageElement).insertAdjacentHTML('afterend', '<div class="text-white/20 text-xs">Invalid Image</div>');
                  }}
                  onLoad={(e) => {
                    (e.target as HTMLImageElement).style.display = 'block';
                  }}
                />
                <button 
                  type="button"
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80"
                  onClick={() => setFormData({ ...formData, thumbnail: '' })}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Resource Links */}
        <div className="pt-4 border-t border-white/10 form-grid--full">
          <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Resource Links</label>
          <div className="space-y-3">
            {formData.links.map((link, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  className="admin-input flex-1"
                  placeholder="Label (e.g. OPEN MEGA)"
                  value={link.label}
                  onChange={e => {
                    const newLinks = [...formData.links];
                    newLinks[idx].label = e.target.value;
                    setFormData({ ...formData, links: newLinks });
                  }}
                />
                <input
                  type="url"
                  className="admin-input flex-[2]"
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
                  className="p-2 text-white/50 hover:text-red-400 hover:bg-white/5 rounded transition-colors"
                  onClick={() => {
                    const newLinks = formData.links.filter((_, i) => i !== idx);
                    setFormData({ ...formData, links: newLinks });
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-secondary text-sm py-1.5 px-3"
              onClick={() => {
                setFormData({
                  ...formData,
                  links: [...formData.links, { label: 'RESOURCE', url: '' }]
                });
              }}
            >
              + Add Link
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-6 border-t border-white/10 pt-6">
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

      <div className="flex items-center gap-4 pt-4">
        <button type="button" onClick={onCancel} disabled={isSubmitting} className="btn-ghost">
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-gold-outline inline-flex items-center gap-2">
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? 'Publishing to GitHub...' : initialData ? 'Save Course' : 'Publish Course to GitHub'}
        </button>
      </div>
    </form>
  );
}
