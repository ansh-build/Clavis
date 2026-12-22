import { useState, useMemo, useCallback, useEffect, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import CategoryStrip from './CategoryStrip';
import CourseCard from './CourseCard';
import { useCourseStore } from '../store/courseStore';
import { useUiStore } from '../store/uiStore';

const PAGE_SIZE = 24;

export default function CourseLibrary() {
  const navigate = useNavigate();
  const { courses } = useCourseStore();
  const { activeCategory, setActiveCategory } = useUiStore();
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, deferredQuery]);

  // Pre-build lowercase search index once per courses update for instant mobile typing
  const indexedCourses = useMemo(
    () =>
      courses
        .filter((c) => c.published)
        .map((c) => ({
          course: c,
          haystack: [
            c.title,
            c.shortDescription,
            c.description,
            c.category,
            ...(c.tags || []),
          ]
            .join(' ')
            .toLowerCase(),
        })),
    [courses]
  );

  // Multi-word full-text search across title, full description, category, and tags
  const displayCourses = useMemo(() => {
    const q = deferredQuery.toLowerCase().trim();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : null;

    return indexedCourses
      .filter(({ course, haystack }) => {
        if (
          activeCategory &&
          course.category !== activeCategory &&
          course.categoryId !== activeCategory
        ) {
          return false;
        }
        if (tokens && !tokens.every((token) => haystack.includes(token))) {
          return false;
        }
        return true;
      })
      .map(({ course }) => course);
  }, [indexedCourses, activeCategory, deferredQuery]);

  const visibleCourses = useMemo(
    () => displayCourses.slice(0, visibleCount),
    [displayCourses, visibleCount]
  );

  const remaining = Math.max(0, displayCourses.length - visibleCourses.length);
  const categoryLabel = activeCategory ? activeCategory : 'Classroom';

  const handleCourseClick = useCallback(
    (slug: string) => {
      navigate(`/courses/${slug}`);
    },
    [navigate]
  );

  return (
    <section id="courses" className="vault-shell">
      <div className="vault-shell__inner">
        {/* ── Compact Skool / Whop Style Header ── */}
        <header className="vault-header">
          <div className="vault-header__top">
            <div>
              <h1 className="vault-header__title">{categoryLabel}</h1>
              <p className="vault-header__sub">
                {displayCourses.length}{' '}
                {displayCourses.length === 1 ? 'course' : 'courses'}
                {activeCategory ? ` in ${activeCategory}` : ' available'}
                {searchQuery.trim() ? ` for “${searchQuery.trim()}”` : ''}
              </p>
            </div>

            <div className="vault-search">
              <Search className="vault-search__icon" size={16} />
              <input
                type="search"
                className="vault-search__input"
                placeholder="Search title, topic, or keyword in description…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search courses and descriptions"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="vault-search__clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* ── Category Pills ── */}
          <CategoryStrip />
        </header>

        {/* ── Course Grid ── */}
        {visibleCourses.length > 0 ? (
          <>
            <div className="skool-grid">
              {visibleCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onClick={handleCourseClick}
                />
              ))}
            </div>

            {remaining > 0 && (
              <div className="courses-load-more">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load More ({remaining} remaining)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="courses-empty">
            No courses found matching your search.{' '}
            {(activeCategory || searchQuery) && (
              <button
                type="button"
                className="courses-empty__reset"
                onClick={() => {
                  setActiveCategory(null);
                  setSearchQuery('');
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

