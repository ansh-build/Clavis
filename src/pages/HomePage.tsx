import { ChevronDown } from 'lucide-react';
import CourseLibrary from '../components/CourseLibrary';
import QuoteBackground from '../components/QuoteBackground';
import { scrollToSection } from '../utils/scrollState';

export default function HomePage() {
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
            <span className="quote-hero__stat text-white/75 tracking-wide text-center">
              Master AI, business &amp; high-income skills — all in one private vault.
            </span>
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
