import React from 'react';
import { Star, Clock } from 'lucide-react';
import { Course } from '../data/courseSchema';

interface CourseCardProps {
  course: Course;
  onClick: () => void;
}

const CourseCard = React.memo(({ course, onClick }: CourseCardProps) => {
  // Generate a mock rating between 4.5 and 5.0
  const rating = (4.5 + Math.random() * 0.5).toFixed(1);
  const reviews = Math.floor(100 + Math.random() * 900);

  // Mock instructor avatars
  const avatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=64',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=64',
  ].slice(0, Math.random() > 0.5 ? 2 : 1);

  return (
    <div className="course-card" onClick={onClick}>
      {course.thumbnail ? (
        <img 
          src={course.thumbnail} 
          alt={course.title} 
          className="course-card__image" 
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="course-card__image bg-gradient-to-br from-gold/20 to-purple-900/30 flex items-center justify-center">
          <Star className="text-gold/40 w-12 h-12" />
        </div>
      )}
      <div className="course-card__gradient"></div>
      
      {course.premium && (
        <div className="course-card__badge">Premium</div>
      )}

      <div className="course-card__body">
        <h3 className="course-card__title">{course.title}</h3>
        <p className="course-card__desc">{course.shortDescription}</p>
        
        <div className="course-card__footer">
          <div className="course-card__rating">
            <Star />
            <span className="course-card__rating-value">{rating}</span>
            <span className="course-card__rating-count">({reviews})</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center text-[11px] text-white/40 mr-2">
              <Clock size={12} className="mr-1" />
              {course.duration}
            </div>
            <div className="course-card__avatars">
              {avatars.map((url, i) => (
                <img key={i} src={url} alt="Instructor" className="course-card__avatar" loading="lazy" decoding="async" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CourseCard;
