// Global mutable state for scroll progress to avoid React re-renders on every frame.
export const globalScrollState = {
  progress: 0,
};

/**
 * Scroll to a DOM element by id, accounting for the fixed navbar height.
 * Measures the navbar dynamically to avoid hardcoding pixel values.
 */
export function scrollToSection(id: string): void {
  const element = document.getElementById(id);
  if (!element) return;

  const navbar = document.querySelector('.navbar');
  const navHeight = navbar ? navbar.getBoundingClientRect().height : 64;
  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - navHeight;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth',
  });
}
