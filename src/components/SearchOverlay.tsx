import { useState, useEffect, useRef } from 'react';
import { X, Search as SearchIcon } from 'lucide-react';
import { useUiStore } from '../store/uiStore';
import { useCourseStore } from '../store/courseStore';

export default function SearchOverlay() {
  const { isSearchOpen, setSearchOpen, setActiveCourse } = useUiStore();
  const { searchCourses } = useCourseStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  // Global hotkey
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  if (!isSearchOpen) return null;

  const results = searchCourses(query);

  return (
    <div className="search-overlay" onClick={() => setSearchOpen(false)}>
      <button 
        className="search-overlay__close"
        onClick={() => setSearchOpen(false)}
      >
        <X />
      </button>

      <div className="search-overlay__input-wrap" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          type="text"
          className="search-overlay__input"
          placeholder="Search for courses, skills, or paths..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {query.length > 0 && (
        <div className="search-overlay__results" onClick={e => e.stopPropagation()}>
          {results.length > 0 ? (
            results.map(course => (
              <div 
                key={course.id} 
                className="search-overlay__result"
                onClick={() => {
                  setActiveCourse(course.id);
                  setSearchOpen(false);
                }}
              >
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="search-overlay__result-thumb" />
                ) : (
                  <div className="search-overlay__result-thumb thumb-fallback">
                    <SearchIcon size={16} />
                  </div>
                )}
                <div>
                  <div className="search-overlay__result-title">{course.title}</div>
                  <div className="search-overlay__result-cat">{course.category}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="search-overlay__empty">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
