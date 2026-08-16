import { resolveLucideIcon } from '../utils/icons';
import { useCategoryStore } from '../store/categoryStore';
import { useUiStore } from '../store/uiStore';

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
        const IconComponent = resolveLucideIcon(cat.icon);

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
