import { useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import CourseLibrary from '../components/CourseLibrary';
import QuoteBackground from '../components/QuoteBackground';
import { useCourseStore } from '../store/courseStore';
import { useCategoryStore } from '../store/categoryStore';
import { scrollToSection } from '../utils/scrollState';

export default function HomePage() {
  const courses = useCourseStore((s) => s.courses);
  const getEnabledCategories = useCategoryStore((s) => s.getEnabledCategories);

  const { courseCount, categoryCount } = useMemo(() => {
    const published = courses.filter((c) => c.published);
    const activeCats = getEnabledCategories().filter((cat) =>
      published.some((c) => c.category === cat.name)
    );
    return {
      courseCount: published.length,
      categoryCount: activeCats.length,
    };
  }, [courses, getEnabledCategories]);

  return (
    <main className="home-main vault-home">
      {/* ── Editorial Quote Intro ── */}
      <section className="quote-hero" aria-label="Introduction">
        <QuoteBackground />
        <div className="quote-hero__inner">
          <div className="quote-hero__eyebrow">
            <span className="quote-hero__rule" aria-hidden="true" />
            <span>The Curated Vault</span>
            <span className="quote-hero__rule" aria-hidden="true" />
          </div>

          <blockquote className="quote-hero__text quote-hero__text--short quote-hero__text--metallic">
            <span className="quote-hero__line">&ldquo;I&nbsp;came, I&nbsp;saw,</span>{' '}
            <span className="quote-hero__line">I&nbsp;conquered.&rdquo;</span>
          </blockquote>
          <p className="quote-hero__author quote-hero__author--metallic">Julius Caesar</p>

          <div className="quote-hero__stats" aria-label="Vault overview">
            <div className="quote-hero__stat">
              <strong>{courseCount}</strong>
              <span>Courses</span>
            </div>
            <span className="quote-hero__sep" aria-hidden="true" />
            <div className="quote-hero__stat">
              <strong>{categoryCount}</strong>
              <span>Categories</span>
            </div>
            <span className="quote-hero__sep" aria-hidden="true" />
            <div className="quote-hero__stat">
              <strong>Direct</strong>
              <span>Access</span>
            </div>
          </div>

          <button
            type="button"
            className="quote-hero__scroll"
            onClick={() => scrollToSection('courses')}
            aria-label="Scroll to courses"
          >
            <span>Browse Classroom</span>
            <ChevronDown size={16} className="quote-hero__chevron" />
          </button>
        </div>
      </section>

      {/* ── Skool / Whop Classroom ── */}
      <CourseLibrary />
    </main>
  );
}
