import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Clock, BarChart, Tag, ExternalLink, ArrowLeft } from 'lucide-react';
import { useCourseStore } from '../store/courseStore';

export default function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { getCourseBySlug } = useCourseStore();
  
  const course = slug ? getCourseBySlug(slug) : null;

  // Scroll to top when loading a new course route
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!course) {
    return (
      <div className="section" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2 className="section__title">Course not found</h2>
        <p className="section__subtitle" style={{ marginBottom: '24px' }}>
          The course you're looking for doesn't exist or has been removed.
        </p>
        <button className="btn-primary" onClick={() => navigate('/')}>
          Back to Courses
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '100px 24px 80px', maxWidth: '800px', margin: '0 auto', minHeight: '100vh' }}>
      <button 
        className="course-modal__close" 
        style={{ position: 'relative', top: 0, right: 0, marginBottom: '20px', background: 'rgba(255,255,255,0.05)' }} 
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="course-modal" style={{ maxWidth: '100%', maxHeight: 'none', overflow: 'visible', margin: '0' }}>
        <div className="course-modal__hero">
          {course.thumbnail ? (
            <img 
              src={course.thumbnail} 
              alt={course.title} 
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add('bg-gradient-to-br', 'from-gold/20', 'to-purple-900/30');
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gold/20 to-purple-900/30"></div>
          )}
          <div className="course-modal__hero-gradient"></div>
        </div>

        <div className="course-modal__body">
          <div className="course-modal__category">{course.category}</div>
          <h2 className="course-modal__title">{course.title}</h2>
          
          <div className="course-modal__meta">
            <div className="course-modal__meta-item">
              <Clock /> {course.duration}
            </div>
            <div className="course-modal__meta-item">
              <BarChart /> {course.difficulty}
            </div>
            {course.premium && (
              <div className="course-modal__meta-item text-gold">
                Premium
              </div>
            )}
          </div>

          <div className="course-modal__desc">
            {(course.description || '').split('\n').map((para, i) => (
              <p key={i} className="mb-4 last:mb-0">{para}</p>
            ))}
          </div>

          {course.tags && course.tags.length > 0 && (
            <div className="course-modal__tags">
              <Tag size={12} className="text-white/30 self-center mr-1" />
              {course.tags.map(tag => (
                <span key={tag} className="course-modal__tag">{tag}</span>
              ))}
            </div>
          )}

          <div className="course-modal__actions">
            {course.links && course.links.length > 0 ? (
              course.links.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={idx === 0 ? "btn-primary w-full justify-center mb-3" : "btn-secondary w-full justify-center mb-3"}
                >
                  {link.label.toLowerCase().includes('telegram') || link.label.toLowerCase().includes('parts') ? (
                    <ExternalLink size={16} />
                  ) : (
                    <Play size={16} />
                  )}
                  {link.label}
                </a>
              ))
            ) : (
              <div className="text-white/40 italic text-sm mt-2">
                No external resources attached to this course.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
