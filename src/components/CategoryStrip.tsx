import * as Icons from 'lucide-react';
import { useCategoryStore } from '../store/categoryStore';
import { useUiStore } from '../store/uiStore';

/** Convert a kebab-case icon name to the PascalCase Lucide component name */
function lucideIconName(kebab: string): string {
  return kebab
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

export default function CategoryStrip() {
  const { getEnabledCategories } = useCategoryStore();
  const { activeCategory, setActiveCategory } = useUiStore();

  const categories = getEnabledCategories();

  return (
    <div className="category-strip" role="list" aria-label="Course categories">
      {/* All Courses pill */}
      <button
        role="listitem"
        className={`category-strip__item ${!activeCategory ? 'category-strip__item--active' : ''}`}
        onClick={() => setActiveCategory(null)}
        aria-pressed={!activeCategory}
      >
        <span className="category-strip__name">All Courses</span>
      </button>

      {categories.map((cat) => {
        const iconKey = lucideIconName(cat.icon);
        const IconComponent =
          (Icons as Record<string, React.ComponentType<{ className?: string }>>)[iconKey] ||
          Icons.HelpCircle;

        const isActive = activeCategory === cat.name || activeCategory === cat.id;

        return (
          <button
            key={cat.id}
            role="listitem"
            className={`category-strip__item ${isActive ? 'category-strip__item--active' : ''}`}
            onClick={() => setActiveCategory(cat.name)}
            aria-pressed={isActive}
          >
            <IconComponent className="category-strip__icon" />
            <span className="category-strip__name">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
