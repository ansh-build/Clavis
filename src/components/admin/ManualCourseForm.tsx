import { useState, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { CourseFormData, EMPTY_COURSE_FORM } from '../../data/courseSchema';
import { useCategoryStore } from '../../store/categoryStore';

interface ManualCourseFormProps {
  initialData?: CourseFormData;
  onSubmit: (data: CourseFormData) => void;
  onCancel: () => void;
}

export default function ManualCourseForm({ initialData, onSubmit, onCancel }: ManualCourseFormProps) {
  const [formData, setFormData] = useState<CourseFormData>(() => {
    if (!initialData) return EMPTY_COURSE_FORM;
    return {
      ...initialData,
      tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : initialData.tags
    } as CourseFormData;
  });
  const { getEnabledCategories } = useCategoryStore();
  const dynamicCategories = getEnabledCategories();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, thumbnail: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
        </div>

        <div className="space-y-2">
          <label className="text-xs text-white/50 uppercase tracking-wider">Category *</label>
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
            }}
          >
            <option value="" disabled>Select Category</option>
            {dynamicCategories.map(cat => (
              <option key={cat.id} value={cat.name}>{cat.name}</option>
            ))}
          </select>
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
        <button type="button" onClick={onCancel} className="btn-ghost">
          Cancel
        </button>
        <button type="submit" className="btn-gold-outline">
          Save Course
        </button>
      </div>
    </form>
  );
}
