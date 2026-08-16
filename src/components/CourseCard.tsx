import React from 'react';
import { Star, Clock } from 'lucide-react';
import { Course } from '../data/courseSchema';

interface CourseCardProps {
  course: Course;
  onClick: (slug: string) => void;
}

const CourseCard = React.memo(({ course, onClick }: CourseCardProps) => {
  // Ratings and Avatars removed as requested in Task 6.
  // If ratings or instructors are added to the schema in the future, render them here.

  return (
    <div className="course-card" onClick={() => onClick(course.slug || course.id)}>
      {course.thumbnail ? (
        <img 
          src={course.thumbnail} 
          alt={course.title} 
          className="course-card__image" 
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            // Find parent and add a class or style
            if (e.currentTarget.parentElement) {
              const bgDiv = document.createElement('div');
              bgDiv.className = 'course-card__image bg-gradient-to-br from-gold/20 to-purple-900/30 flex items-center justify-center';
              e.currentTarget.parentElement.insertBefore(bgDiv, e.currentTarget);
            }
          }}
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
            {/* Kept wrapper for layout, waiting for real data */}
          </div>
          
          <div className="flex items-center gap-2">
            {course.duration && (
              <div className="flex items-center text-[11px] text-white/40 mr-2">
                <Clock size={12} className="mr-1" />
                {course.duration}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default CourseCard;
