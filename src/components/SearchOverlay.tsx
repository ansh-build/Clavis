import { useState, useEffect, useRef, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search as SearchIcon } from 'lucide-react';
import { useUiStore } from '../store/uiStore';
import { useCourseStore } from '../store/courseStore';
import { getMatchSnippet } from '../utils/formatDescription';

export default function SearchOverlay() {
  const navigate = useNavigate();
  const { isSearchOpen, setSearchOpen } = useUiStore();
  const { searchCourses } = useCourseStore();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isSearchOpen]);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen]);

  if (!isSearchOpen) return null;

  const results = searchCourses(deferredQuery);

  return (
    <div className="search-overlay" onClick={() => setSearchOpen(false)}>
      <button
        type="button"
        className="search-overlay__close"
        onClick={() => setSearchOpen(false)}
        aria-label="Close search"
      >
        <X />
      </button>

      <div className="search-overlay__input-wrap" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          type="search"
          className="search-overlay__input"
          placeholder="Search courses or any keyword in description…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {query.trim().length > 0 && (
        <div className="search-overlay__results" onClick={(e) => e.stopPropagation()}>
          {results.length > 0 ? (
            <>
              <div className="search-overlay__count">
                {results.length} {results.length === 1 ? 'match' : 'matches'} found
              </div>
              {results.slice(0, 40).map((course) => {
                const lowerTitle = course.title.toLowerCase();
                const inTitle = query
                  .toLowerCase()
                  .trim()
                  .split(/\s+/)
                  .every((t) => lowerTitle.includes(t));
                const snippet = !inTitle
                  ? getMatchSnippet(course.description, query)
                  : null;

                return (
                  <button
                    type="button"
                    key={course.id}
                    className="search-overlay__result"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate('/courses/' + (course.slug || course.id));
                    }}
                  >
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="search-overlay__result-thumb"
                        loading="lazy"
                      />
                    ) : (
                      <div className="search-overlay__result-thumb thumb-fallback">
                        <SearchIcon size={16} />
                      </div>
                    )}
                    <div className="search-overlay__result-body">
                      <div className="search-overlay__result-title">{course.title}</div>
                      <div className="search-overlay__result-cat">{course.category}</div>
                      {snippet && (
                        <div className="search-overlay__snippet">{snippet}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </>
          ) : (
            <div className="search-overlay__empty">
              No results found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      )}
    </div>
  );
}
