import React from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { Course } from '../data/courseSchema';
import { stripEmojiShortcodes } from '../data/emojiRegistry';

interface CourseCardProps {
  course: Course;
  onClick: (slug: string) => void;
}

const CourseCard = React.memo(({ course, onClick }: CourseCardProps) => {
  const linkCount = course.links?.length || 0;

  return (
    <article
      className="skool-card"
      onClick={() => onClick(course.slug || course.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(course.slug || course.id);
        }
      }}
    >
      {/* Crisp 16:9 Thumbnail */}
      <div className="skool-card__media">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="skool-card__img"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add('skool-card__media--fallback');
            }}
          />
        ) : (
          <div className="skool-card__placeholder">
            <BookOpen size={28} />
          </div>
        )}
      </div>

      {/* Clean Dark Body */}
      <div className="skool-card__body">
        <div className="skool-card__cat">{course.category}</div>
        <h3 className="skool-card__title">{stripEmojiShortcodes(course.title)}</h3>

        <div className="skool-card__footer">
          <span className="skool-card__meta">
            {linkCount > 0
              ? `${linkCount} ${linkCount === 1 ? 'resource' : 'resources'}`
              : 'Details'}
          </span>
          <span className="skool-card__cta">
            Open <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
});

export default CourseCard;

