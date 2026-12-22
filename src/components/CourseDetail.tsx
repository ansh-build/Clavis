import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Play,
  ExternalLink,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Tag,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { formatCourseDescription } from '../utils/formatDescription';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getCourseBySlug } = useCourseStore();
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const course = slug ? getCourseBySlug(slug) : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsDescExpanded(false);
  }, [slug]);

  const formatted = useMemo(
    () => formatCourseDescription(course?.description || ''),
    [course?.description]
  );

  if (!course) {
    return (
      <div className="course-detail-empty">
        <h2 className="section__title">Course not found</h2>
        <p className="section__subtitle">
          The course you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <button type="button" className="btn-primary" onClick={() => navigate('/')}>
          Back to Classroom
        </button>
      </div>
    );
  }

  const primaryLinks = (course.links || []).filter(
    (l) => !l.label.toLowerCase().includes('all parts')
  );
  const backupLinks = (course.links || []).filter((l) =>
    l.label.toLowerCase().includes('all parts')
  );

  return (
    <div className="course-detail-page">
      <button
        type="button"
        className="course-detail-back"
        onClick={() => {
          if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
          } else {
            navigate('/');
          }
        }}
        aria-label="Go back"
      >
        <ArrowLeft size={16} />
        <span>Back to Classroom</span>
      </button>

      <div className="course-detail-shell">
        {/* Crisp Hero Thumbnail */}
        <div className="course-detail-hero">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add('skool-card__media--fallback');
              }}
            />
          ) : (
            <div className="skool-card__placeholder">
              <BookOpen size={40} />
            </div>
          )}
        </div>

        <div className="course-detail-body">
          {/* Category + Title */}
          <div className="course-detail-header">
            <span className="course-detail-pill">{course.category}</span>
            <h1 className="course-detail-title">{course.title}</h1>
            <div className="course-detail-meta">
              <span>{course.links?.length || 0} {course.links?.length === 1 ? 'Resource Link' : 'Resource Links'}</span>
              <span className="course-detail-dot">•</span>
              <span>{course.difficulty}</span>
              {course.duration && (
                <>
                  <span className="course-detail-dot">•</span>
                  <span>{course.duration}</span>
                </>
              )}
            </div>
          </div>

          {/* Interactive Click-to-Expand Formatted Description */}
          <section
            className={`desc-accordion ${isDescExpanded ? 'desc-accordion--open' : ''}`}
            onClick={() => setIsDescExpanded((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-expanded={isDescExpanded}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsDescExpanded((prev) => !prev);
              }
            }}
          >
            <div className="desc-accordion__head">
              <span className="desc-accordion__label">
                <BookOpen size={15} />
                Course Description
              </span>
              <span className="desc-accordion__toggle">
                {isDescExpanded ? (
                  <>
                    Collapse <ChevronUp size={16} />
                  </>
                ) : (
                  <>
                    Read Full Description <ChevronDown size={16} />
                  </>
                )}
              </span>
            </div>

            {!isDescExpanded ? (
              <div className="desc-accordion__preview">
                <p>{formatted.summary}</p>
                <div className="desc-accordion__fade" aria-hidden="true" />
              </div>
            ) : (
              <div className="desc-accordion__content">
                <div className="desc-prose">
                  {formatted.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                {formatted.bullets.length > 0 && (
                  <div className="desc-highlights">
                    <h3 className="desc-highlights__title">Key Topics &amp; Highlights</h3>
                    <ul className="desc-highlights__list">
                      {formatted.bullets.map((item, idx) => (
                        <li key={idx} className="desc-highlights__item">
                          <CheckCircle2 size={15} className="desc-highlights__icon" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {formatted.note && (
                  <div className="desc-note">
                    <Info size={15} className="desc-note__icon" />
                    <p>{formatted.note}</p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Tags */}
          {course.tags && course.tags.length > 0 && (
            <div className="course-detail-tags">
              <Tag size={13} className="course-detail-tag-icon" />
              {course.tags.map((tag) => (
                <span key={tag} className="course-modal__tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Access Links */}
          <div className="course-detail-actions">
            {course.links && course.links.length > 0 ? (
              <>
                <div className="course-detail-group">
                  <h4 className="course-detail-group__title">Course Access</h4>
                  {primaryLinks.length > 0 ? (
                    <div className="course-detail-btn-grid">
                      {primaryLinks.map((link, idx) => (
                        <a
                          key={`primary-${idx}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary course-detail-btn"
                        >
                          {link.label.toLowerCase().includes('telegram') ? (
                            <ExternalLink size={16} />
                          ) : (
                            <Play size={16} />
                          )}
                          Open {link.label}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="course-detail-note">No primary links attached.</div>
                  )}
                </div>

                {backupLinks.length > 0 && (
                  <div className="course-detail-group">
                    <h4 className="course-detail-group__title">All Parts / Backup</h4>
                    <div className="course-detail-btn-grid">
                      {backupLinks.map((link, idx) => (
                        <a
                          key={`backup-${idx}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary course-detail-btn"
                        >
                          <ExternalLink size={16} />
                          View All Parts
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="course-detail-note">
                No external links attached to this course yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

