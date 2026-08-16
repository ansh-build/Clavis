import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CategoryStrip from './CategoryStrip';
import CourseCard from './CourseCard';
import { useCourseStore } from '../store/courseStore';
import { useUiStore } from '../store/uiStore';

export default function CourseLibrary() {
  const navigate = useNavigate();
  const { courses, getCoursesByCategory } = useCourseStore();
  const { activeCategory, setActiveCategory } = useUiStore();
  const [searchQuery, setSearchQuery] = useState('');

  // Derive the display set from active category + search query
  const displayCourses = useMemo(() => {
    // Start from either filtered-by-category or all published
    const base = activeCategory
      ? getCoursesByCategory(activeCategory)
      : courses.filter((c) => c.published);

    if (!searchQuery.trim()) return base;

    const q = searchQuery.toLowerCase().trim();
    return base.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.shortDescription.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [courses, activeCategory, searchQuery, getCoursesByCategory]);

  // Resolve the visible category label
  const categoryLabel = activeCategory
    ? activeCategory
    : 'All Courses';

  const handleCourseClick = useCallback((slug: string) => {
    navigate(`/courses/${slug}`);
  }, [navigate]);

  return (
    <section id="courses" className="section courses-section">
      <div className="courses-section__inner">
        {/* ── Header ── */}
        <div className="courses-section__header">
          <div>
            <span className="section__label">LIBRARY /</span>
            <h2 className="courses-section__title">{categoryLabel}</h2>
            <p className="courses-section__desc">
              {activeCategory
                ? `Explore our premium selection of ${activeCategory} masterclasses.`
                : 'Browse the complete vault of masterclasses, operational frameworks, and AI workflows.'}
            </p>
          </div>
        </div>

        {/* ── Category Filter Strip ── */}
        <div className="courses-section__filters">
          <CategoryStrip />
          {/* Inline search within course library */}
          <div className="courses-section__search">
            <input
              type="search"
              className="courses-section__search-input"
              placeholder="Search courses…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search courses"
            />
          </div>
        </div>

        {/* ── Result Count ── */}
        <div className="courses-section__count">
          Showing {displayCourses.length}{' '}
          {displayCourses.length === 1 ? 'course' : 'courses'}
          {activeCategory && ` in ${activeCategory}`}
          {searchQuery && ` matching "${searchQuery}"`}
        </div>

        {/* ── Course Grid ── */}
        {displayCourses.length > 0 ? (
          <div className="courses-grid">
            {displayCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onClick={handleCourseClick}
              />
            ))}
          </div>
        ) : (
          <div className="courses-empty">
            No courses found.{' '}
            {activeCategory && (
              <button
                className="courses-empty__reset"
                onClick={() => setActiveCategory(null)}
              >
                Clear filter
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
