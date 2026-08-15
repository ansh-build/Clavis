import React from 'react';
import { ArrowRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useUiStore } from '../store/uiStore';
import { useCategoryStore } from '../store/categoryStore';
import { useCourseStore } from '../store/courseStore';

/** Convert a kebab-case icon name to the PascalCase Lucide component name */
function lucideIconName(kebab: string): string {
  return kebab
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

export default function VaultCategories() {
  const { setActiveCategory } = useUiStore();
  const { getEnabledCategories } = useCategoryStore();
  const { getCoursesByCategory } = useCourseStore();

  const handleCategoryClick = (categoryName: string) => {
    setActiveCategory(categoryName);
    
    // Scroll to top-rated section where the courses will be displayed
    const element = document.getElementById('courses');
    if (element) {
      const navHeight = 64;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  };

  const categories = getEnabledCategories();
  
  // Pre-calculate course counts for all categories to avoid O(N*M) calculation during render
  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    categories.forEach(cat => {
      counts[cat.name] = getCoursesByCategory(cat.name).length;
    });
    return counts;
  }, [categories, getCoursesByCategory]);

  return (
    <section id="vault" className="section">
      <div className="section__inner">
        <span className="section__label">FEATURED /</span>
        <h2 className="section__title">Vault Categories</h2>
        <p className="section__subtitle">
          Explore our highly curated collection of premium blueprints, systems, and 
          masterclasses designed to accelerate your trajectory.
        </p>

        <div className="vault-grid">
          {categories.map((cat) => {
            const iconKey = lucideIconName(cat.icon);
            const IconComponent =
              (Icons as Record<string, React.ComponentType<{ className?: string }>>)[iconKey] ||
              Icons.HelpCircle;

            // Dynamically calculate course count
            const count = categoryCounts[cat.name] || 0;

            return (
              <div 
                key={cat.id} 
                className="vault-card"
                onClick={() => handleCategoryClick(cat.name)}
              >
                <div className="vault-card__icon">
                  <IconComponent />
                </div>
                <div>
                  <h3 className="vault-card__name">{cat.name}</h3>
                  <div className="vault-card__count">{count} {count === 1 ? 'Course' : 'Courses'}</div>
                </div>
                <p className="vault-card__desc">
                  {cat.description}
                </p>
                <div className="vault-card__explore">
                  Explore <ArrowRight size={14} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
