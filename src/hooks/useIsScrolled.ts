import { useEffect, useState } from 'react';

/**
 * Returns true once the user scrolls past `thresholdPx`.
 * Only triggers a React re-render when the boolean value actually changes,
 * avoiding the continuous re-renders of a raw scroll-progress number.
 */
export function useIsScrolled(thresholdPx = 50): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > thresholdPx;
      setIsScrolled((prev) => {
        if (prev !== scrolled) return scrolled;
        return prev;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, [thresholdPx]);

  return isScrolled;
}
