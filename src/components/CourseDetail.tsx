import { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  BookOpen,
  User,
  Copy,
  Check,
  Tag,
} from 'lucide-react';
import { useCourseStore } from '../store/courseStore';
import { useUiStore } from '../store/uiStore';
import { formatCourseDescription } from '../utils/formatDescription';
import {
  analyzeCourseEmojis,
  detectResourcePlatform,
  extractInstructor,
} from '../utils/courseEmojiMapper';
import AnimatedEmoji from './AnimatedEmoji';
import RichEmojiText from './RichEmojiText';
import { INLINE_EMOJI_MATCH_REGEX } from '../data/emojiRegistry';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getCourseBySlug } = useCourseStore();
  const showToast = useUiStore((s) => s.showToast);

  const [isLearnExpanded, setIsLearnExpanded] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const course = slug ? getCourseBySlug(slug) : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsLearnExpanded(false);
    setCopiedIndex(null);
  }, [slug]);

  const formatted = useMemo(
    () => formatCourseDescription(course?.description || ''),
    [course?.description]
  );

  const instructor = useMemo(
    () => (course ? extractInstructor(course.title, course.description) : null),
    [course]
  );

  const emojiCtx = useMemo(
    () => (course ? analyzeCourseEmojis(course, formatted) : null),
    [course, formatted]
  );

  const handleBack = useCallback(() => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }, [navigate]);

  const handleCopyLink = useCallback(
    async (url: string, idx: number) => {
      const success = await copyTextToClipboard(url);
      if (success) {
        setCopiedIndex(idx);
        showToast('Resource link copied to clipboard');
        window.setTimeout(() => {
          setCopiedIndex((prev) => (prev === idx ? null : prev));
        }, 2000);
      } else {
        showToast('Could not copy link automatically', 'error');
      }
    },
    [showToast]
  );

  if (!course || !emojiCtx) {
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

  const titleAlreadyHasEmoji = new RegExp(INLINE_EMOJI_MATCH_REGEX.source, 'i').test(
    course.title
  );
  const totalLinks = course.links?.length || 0;
  const totalLearnPoints = formatted.bullets.length;
  const canExpandLearn = totalLearnPoints > 2;
  const visibleLearnPoints =
    canExpandLearn && !isLearnExpanded
      ? formatted.bullets.slice(0, 2)
      : formatted.bullets;
  const hiddenLearnCount = Math.max(0, totalLearnPoints - 2);

  return (
    <div className="course-detail-page">
      <button
        type="button"
        className="course-detail-back"
        onClick={handleBack}
        aria-label="Back to Classroom"
      >
        <ArrowLeft size={16} />
        <span>Back to Classroom</span>
      </button>

      <article className="course-detail-shell">
        {/* ── 1–4. Balanced Top Header: Thumbnail + Identity Info ── */}
        <div className="course-detail-top">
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

          <div className="course-detail-header">
            <span className="course-detail-pill">{course.category}</span>

            <h1 className="course-detail-title">
              <span>
                <RichEmojiText text={course.title} emojiSize={24} eager />
              </span>
              {emojiCtx.titleEmoji && !titleAlreadyHasEmoji && (
                <AnimatedEmoji
                  id={emojiCtx.titleEmoji}
                  size={24}
                  className="course-detail-title__emoji"
                  eager
                />
              )}
            </h1>

            {instructor && (
              <div className="course-detail-creator">
                <User size={15} className="course-detail-creator__icon" aria-hidden="true" />
                <span>
                  Creator: <strong>{instructor}</strong>
                </span>
              </div>
            )}

            <div className="course-detail-meta">
              <span>
                {totalLinks} {totalLinks === 1 ? 'Resource Link' : 'Resource Links'}
              </span>
              {totalLearnPoints > 0 && (
                <>
                  <span className="course-detail-dot" aria-hidden="true">
                    •
                  </span>
                  <span>{totalLearnPoints} Learning Points</span>
                </>
              )}
            </div>

            {course.tags && course.tags.length > 0 && (
              <div className="course-detail-tags">
                <Tag size={13} className="course-detail-tag-icon" aria-hidden="true" />
                {course.tags.map((tag) => (
                  <span key={tag} className="course-modal__tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="course-detail-body">
          {/* ── 5. Course Overview ── */}
          {(formatted.paragraphs.length > 0 || formatted.note !== null) && (
            <section className="course-detail-section" aria-labelledby="course-overview-heading">
              <div className="course-detail-section__head">
                {emojiCtx.overviewEmoji && (
                  <AnimatedEmoji id={emojiCtx.overviewEmoji} size={20} />
                )}
                <h2 id="course-overview-heading" className="course-detail-section__title">
                  Course Overview
                </h2>
              </div>

              {formatted.paragraphs.length > 0 && (
                <div className="desc-prose">
                  {formatted.paragraphs.map((para, idx) => (
                    <p key={idx}>
                      <RichEmojiText text={para} emojiSize={18} />
                    </p>
                  ))}
                </div>
              )}

              {formatted.note && emojiCtx.noteEmoji && (
                <div className="desc-note">
                  <AnimatedEmoji
                    id={emojiCtx.noteEmoji}
                    size={19}
                    className="desc-note__emoji"
                  />
                  <p>
                    <RichEmojiText text={formatted.note} emojiSize={17} />
                  </p>
                </div>
              )}
            </section>
          )}

          {/* ── 6. Expandable Telegram-Inspired "What You'll Learn" ── */}
          {totalLearnPoints > 0 && (
            <section className="course-detail-section" aria-labelledby="what-youll-learn-heading">
              <div className="course-detail-section__head">
                {emojiCtx.learnHeaderEmoji && (
                  <AnimatedEmoji id={emojiCtx.learnHeaderEmoji} size={20} />
                )}
                <h2 id="what-youll-learn-heading" className="course-detail-section__title">
                  What You&apos;ll Learn
                </h2>
                <span className="learn-box__count">{totalLearnPoints}</span>
              </div>

              <blockquote
                className={`learn-box ${isLearnExpanded ? 'learn-box--expanded' : ''} ${
                  canExpandLearn ? 'learn-box--interactive' : ''
                }`}
                onClick={canExpandLearn ? () => setIsLearnExpanded((prev) => !prev) : undefined}
              >
                <span className="learn-box__quote-mark" aria-hidden="true">
                  &rdquo;
                </span>

                <ul className="learn-box__list">
                  {visibleLearnPoints.map((point, idx) => (
                    <li key={idx} className="learn-box__item">
                      <AnimatedEmoji
                        id="check"
                        size={16}
                        className="learn-box__check"
                        eager={idx < 2}
                      />
                      <span className="learn-box__text">
                        <RichEmojiText text={point} emojiSize={16} />
                      </span>
                    </li>
                  ))}
                </ul>

                {canExpandLearn && (
                  <div className="learn-box__footer">
                    {!isLearnExpanded && (
                      <span className="learn-box__ellipsis" aria-hidden="true">
                        ...
                      </span>
                    )}
                    <button
                      type="button"
                      className="learn-box__toggle"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsLearnExpanded((prev) => !prev);
                      }}
                      aria-expanded={isLearnExpanded}
                    >
                      <span>
                        {isLearnExpanded
                          ? 'Show less'
                          : `Show full description (${hiddenLearnCount} more)`}
                      </span>
                      {isLearnExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  </div>
                )}
              </blockquote>
            </section>
          )}

          {/* ── 7. Course Access & Resource Links ── */}
          <section className="course-detail-section" aria-labelledby="course-resources-heading">
            <div className="course-detail-section__head">
              <AnimatedEmoji id={emojiCtx.accessHeaderEmoji} size={20} />
              <h2 id="course-resources-heading" className="course-detail-section__title">
                Course Access &amp; Resources
              </h2>
            </div>

            {totalLinks > 0 ? (
              <div className="resource-list">
                {course.links.map((link, idx) => {
                  const platform = detectResourcePlatform(link);
                  const isCopied = copiedIndex === idx;

                  return (
                    <div key={`${link.url}-${idx}`} className="resource-row">
                      <div className="resource-row__identity">
                        <AnimatedEmoji
                          id={platform.emojiId}
                          size={28}
                          className="resource-row__emoji"
                          eager
                        />
                        <div className="resource-row__text">
                          <div className="resource-row__name">{platform.displayName}</div>
                          <div className="resource-row__meta">
                            {platform.platformName}
                            {platform.hostname &&
                            platform.hostname !== platform.platformName.toLowerCase()
                              ? ` • ${platform.hostname}`
                              : ''}
                          </div>
                        </div>
                      </div>

                      <div className="resource-row__actions">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary resource-row__btn"
                        >
                          <ExternalLink size={15} />
                          <span>Open</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopyLink(link.url, idx)}
                          className={`btn-secondary resource-row__btn ${
                            isCopied ? 'resource-row__btn--copied' : ''
                          }`}
                          aria-label={`Copy ${platform.displayName} link`}
                        >
                          {isCopied ? <Check size={15} /> : <Copy size={15} />}
                          <span>{isCopied ? 'Copied!' : 'Copy Link'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="resource-empty">
                <AnimatedEmoji id="blocked" size={20} />
                <span>No external resource links are currently attached to this course.</span>
              </div>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}
