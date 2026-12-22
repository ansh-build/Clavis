import { useEffect, useRef } from 'react';

/**
 * QuoteBackground — Full-bleed dark luxury studio backdrop (`/luxury-hero.jpg?v=3`).
 * Adaptive for low-end mobile devices:
 * - Disables canvas dust motes on reduced-motion or low-core / low-memory devices.
 * - Pauses requestAnimationFrame automatically when scrolled off-screen or tab hidden.
 */
export default function QuoteBackground() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Skip decorative particle loop on low-end mobile devices to keep scrolling lag-free
    const cores = navigator.hardwareConcurrency || 4;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
    const isSmallScreen = window.innerWidth < 640;
    if (cores <= 2 || mem <= 2 || (isSmallScreen && cores <= 4)) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let isPageVisible = document.visibilityState === 'visible';
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const count = isSmallScreen ? 14 : 28;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 0.1,
      vy: -0.06 - Math.random() * 0.14,
      alpha: 0.16 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.01,
    }));

    let tick = 0;
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const render = () => {
      if (!isVisible || !isPageVisible) {
        rafId = 0;
        return;
      }

      tick++;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.x += m.vx + Math.sin(tick * 0.004 + m.phase) * 0.04;
        m.y += m.vy;

        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        const twinkle = 0.55 + 0.45 * Math.sin(tick * m.speed + m.phase);
        const a = m.alpha * twinkle;

        ctx.fillStyle = `rgba(232, 200, 106, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isPageVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    observer.observe(wrap);

    const onVisibility = () => {
      isPageVisible = document.visibilityState === 'visible';
      if (isPageVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      stopLoop();
      if (resizeTimer) clearTimeout(resizeTimer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="quote-bg" aria-hidden="true">
      <img
        src="/luxury-hero.jpg?v=3"
        alt=""
        className="quote-bg__photo"
        loading="eager"
        decoding="async"
      />
      <canvas ref={canvasRef} className="quote-bg__canvas" />
      <div className="quote-bg__vignette quote-bg__vignette--photo" />
    </div>
  );
}
