/**
 * HeroCanvas — CLAVIS frame-sequence ScrollTrigger hero
 *
 * Cinematic Upgrade:
 * - 600vh slow scroll for premium pacing
 * - GSAP Timeline driving both frames and word-by-word text reveals
 * - 3 Phases of text mapped to the 3 frame folders
 * - Subtitle positioned in the central empty space
 */

import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';
import { scrollToSection } from '../utils/scrollState';

gsap.registerPlugin(ScrollTrigger);

// ─── Frame manifest (built once at module load) ─────────────────────────────
const PAD = (n: number) => String(n).padStart(3, '0');

function buildFrameList(): readonly string[] {
  const list: string[] = [];
  for (let i = 1; i <= 240; i++) list.push(`/frames/part-01/ezgif-frame-${PAD(i)}.jpg`);
  for (let i = 1; i <= 238; i++) list.push(`/frames/part-02/ezgif-frame-${PAD(i)}.jpg`);
  for (let i = 1; i <= 228; i++) list.push(`/frames/part-03/ezgif-frame-${PAD(i)}.jpg`);
  return list;
}

const FRAMES = buildFrameList();        // 706 URLs
const TOTAL  = FRAMES.length;           // 706

// ─── object-fit: cover draw helper ─────────────────────────────────────────
function drawCover(
  ctx : CanvasRenderingContext2D,
  img : HTMLImageElement,
  cw  : number,
  ch  : number,
  dpr : number,
): void {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const scale = Math.max(cw / iw, ch / ih);
  const sw = cw / scale;
  const sh = ch / scale;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) / 2;

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw * dpr, ch * dpr);
}

// ─── Component ──────────────────────────────────────────────────────────────
export default function HeroCanvas() {
  const wrapRef   = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cache = useRef<Array<HTMLImageElement | null>>(Array.from({ length: TOTAL }, () => null));
  const playhead           = useRef<{ frame: number }>({ frame: 0 });
  const lastRenderedFrame  = useRef<number>(-1);
  const isVisible          = useRef<boolean>(true);
  const scrollDirection    = useRef<1 | -1>(1);

  // Quality Tier: 'HIGH' | 'MEDIUM' | 'LOW'
  const qualityTier = useRef<'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');

  useEffect(() => {
    // Basic adaptive profiling on mount
    const cores = navigator.hardwareConcurrency || 4;
    const w = window.innerWidth;
    
    if (cores <= 4 || w < 768) {
      qualityTier.current = 'LOW';
    } else if (cores <= 8) {
      qualityTier.current = 'MEDIUM';
    } else {
      qualityTier.current = 'HIGH';
    }
  }, []);

  const logicalW = useRef<number>(0);
  const logicalH = useRef<number>(0);



  function sizeCanvas(): void {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Adaptive DPR
    let dpr = window.devicePixelRatio || 1;
    if (qualityTier.current !== 'HIGH') {
      dpr = Math.min(dpr, 1); // Cap at 1.0 for Low/Medium devices
    }

    const w   = window.innerWidth;
    const h   = window.innerHeight;
    logicalW.current    = w;
    logicalH.current    = h;
    canvas.style.width  = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.width        = Math.round(w * dpr);
    canvas.height       = Math.round(h * dpr);
  }

  function renderFrame(idx: number): void {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = window.devicePixelRatio || 1;
    if (qualityTier.current !== 'HIGH') {
      dpr = Math.min(dpr, 1);
    }

    const cw  = logicalW.current;
    const ch  = logicalH.current;

    // Use high-quality image smoothing for crisp scaled rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let img = cache.current[idx];
    if (!img) {
      for (let fallback = idx - 1; fallback >= 0; fallback--) {
        if (cache.current[fallback]) {
          img = cache.current[fallback];
          break;
        }
      }
    }
    if (!img) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCover(ctx, img, cw, ch, dpr);
    lastRenderedFrame.current = idx;
  }

  function ensureWindowLoaded(currentIdx: number) {
    const LOAD_MAJOR = qualityTier.current === 'HIGH' ? 60 : 30;
    const LOAD_MINOR = 15;
    const KEEP_ALIVE_WINDOW = 120; // Tightened from 150
    
    // Release distant frames
    for (let i = 0; i < TOTAL; i++) {
      if (Math.abs(i - currentIdx) > KEEP_ALIVE_WINDOW) {
        if (cache.current[i]) {
          cache.current[i]!.src = ''; // Instantly dump decoded bitmap from RAM
          cache.current[i] = null;
        }
      }
    }
    
    // Prioritize loading based on scroll direction
    const preloadBehind = scrollDirection.current === -1 ? LOAD_MAJOR : LOAD_MINOR;
    const preloadAhead = scrollDirection.current === 1 ? LOAD_MAJOR : LOAD_MINOR;

    const start = Math.max(0, currentIdx - preloadBehind);
    const end = Math.min(TOTAL, currentIdx + preloadAhead);
    const step = qualityTier.current === 'HIGH' ? 1 : qualityTier.current === 'MEDIUM' ? 2 : 3;

    for (let i = start; i < end; i += step) {
      if (!cache.current[i]) {
        loadFrame(i).catch(() => {});
      }
    }
  }

  function onScrollUpdate(): void {
    if (!isVisible.current) return; // Pause rendering if out of view
    const idx = Math.round(playhead.current.frame);
    if (idx === lastRenderedFrame.current) return;
    
    if (idx > lastRenderedFrame.current) scrollDirection.current = 1;
    else if (idx < lastRenderedFrame.current) scrollDirection.current = -1;

    renderFrame(idx);
    ensureWindowLoaded(idx);
  }

  function loadFrame(idx: number): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const cached = cache.current[idx];
      if (cached) { resolve(cached); return; }

      const img = new Image();
      const store = (el: HTMLImageElement) => {
        cache.current[idx] = el;
        resolve(el);
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(() => store(img)).catch(() => store(img));
        } else {
          store(img);
        }
      };
      img.onerror = () => {
        img.src = ''; // Clear source to prevent corrupted memory leaks
        reject(new Error(`Failed to load frame ${idx}`));
      };
      img.src = FRAMES[idx];
    });
  }

  async function loadRange(start: number, end: number): Promise<void> {
    const clampedEnd = Math.min(end, TOTAL);
    if (start >= clampedEnd) return;
    const tasks: Promise<unknown>[] = [];
    
    // Skip frames based on quality tier to save memory
    const step = qualityTier.current === 'HIGH' ? 1 : qualityTier.current === 'MEDIUM' ? 2 : 3;

    for (let i = start; i < clampedEnd; i += step) {
      if (!cache.current[i]) tasks.push(loadFrame(i).catch(() => {}));
    }
    await Promise.allSettled(tasks);
  }

  async function progressiveLoad(): Promise<void> {
    try {
      await loadFrame(0);
      renderFrame(0);
      lastRenderedFrame.current = 0;
    } catch (_) {}

    await loadRange(1, 60);
    // The rest will be loaded progressively via ensureWindowLoaded on scroll
  }

  useLayoutEffect(() => {
    const wrap   = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    sizeCanvas();
    void progressiveLoad();

    // Pause rendering when out of view
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isVisible.current = entry.isIntersecting;
      });
    }, { threshold: 0 });
    observer.observe(wrap);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        sizeCanvas();
        renderFrame(Math.round(playhead.current.frame));
        ScrollTrigger.refresh(true);
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let gsapCtx = gsap.context(() => {
        
        // ── Master Scroll Timeline ──
        // Total duration is logically 'TOTAL' so we can map frames directly to time
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top top',
            end: '+=650vh', // Longer, premium scroll
            scrub: 1, // Smooth scrub
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: onScrollUpdate,
            onRefresh() {
              sizeCanvas();
              renderFrame(Math.round(playhead.current.frame));
            },
          },
        });

        // 1. Animate the canvas frames from 0 to 705
        tl.to(playhead.current, {
          frame: TOTAL - 1,
          ease: 'none',
          duration: TOTAL
        }, 0);

        // Standard premium reveal settings — minimal blur for crisp text
        const revealOpts = {
          y: 20,
          opacity: 0,
          filter: 'blur(2px)',
          scale: 0.99,
        };
        const revealTo = {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          scale: 1,
          duration: 40, // spread over 40 'frames' of scroll
          stagger: 15,
          ease: 'power3.out',
        };

        // 2. Phase 1 Text ("Unlock Skills.") - begins early in part-01
        tl.fromTo('.word-phase-1', revealOpts, revealTo, 30);

        // 3. Subtitle & CTA - fades in nicely after Phase 1 starts
        tl.fromTo('.hero-subtitle-anim', 
          { opacity: 0, y: 20 }, 
          { opacity: 1, y: 0, duration: 60, ease: 'power2.out' }, 
          100
        );

        tl.fromTo('.hero-cta-anim', 
          { opacity: 0, scale: 0.95 }, 
          { opacity: 1, scale: 1, duration: 60, ease: 'power2.out' }, 
          140
        );

        // 4. Phase 2 Text ("Build Systems.") - triggers at start of part-02 (frame 240)
        tl.fromTo('.word-phase-2', revealOpts, revealTo, 250);

        // 5. Phase 3 Text ("Transform Your Future.") - triggers at start of part-03 (frame 478)
        tl.fromTo('.word-phase-3', revealOpts, revealTo, 490);

      }, wrap);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      observer.disconnect();
      gsapCtx?.revert();
    };
  }, []);

  const scrollToCourses = () => {
    scrollToSection('courses');
  };

  return (
    <div
      ref={wrapRef}
      style={{
        position : 'relative',
        width    : '100%',
        height   : '100vh',
        overflow : 'hidden',
        background: '#000',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, display: 'block' }}
        aria-hidden="true"
      />

      {/* Hero UI Overlay */}
      <div
        className="hero"
        style={{
          position: 'absolute',
          inset   : 0,
          zIndex  : 10,
          height  : '100%',
        }}
      >
        {/* We use Flexbox to properly compose the layout. 
            The empty central space in the 3rd screenshot is perfect for the subtitle. */}
        <div 
          className="hero__content" 
          style={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'space-between',
            paddingTop: '20vh',
            paddingBottom: '12vh'
          }}
        >
          {/* TOP: Evolving Headline */}
          <h1 className="hero__headline" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="hero__headline-white">
              <span className="word-phase-1" style={{ display: 'inline-block' }}>Unlock</span>{' '}
              <span className="word-phase-1" style={{ display: 'inline-block' }}>Skills.</span>
            </span>
            <span className="hero__headline-gold">
              <span className="word-phase-2" style={{ display: 'inline-block' }}>Build</span>{' '}
              <span className="word-phase-2" style={{ display: 'inline-block' }}>Systems.</span>
            </span>
            <span className="hero__headline-teal">
              <span className="word-phase-3" style={{ display: 'inline-block' }}>Transform</span>{' '}
              <span className="word-phase-3" style={{ display: 'inline-block' }}>Your</span>{' '}
              <span className="word-phase-3" style={{ display: 'inline-block' }}>Future.</span>
            </span>
          </h1>

          {/* MIDDLE: Supporting paragraph in the clean central space */}
          <div className="hero-subtitle-anim" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <p className="hero__subtitle" style={{ margin: 0, textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
              The ultimate vault of premium masterclasses, operational frameworks, and AI workflows
              for modern founders and creators.
            </p>
          </div>

          {/* BOTTOM: CTA and Scroll Indicator */}
          <div className="hero-cta-anim" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4vh' }}>
            <button className="btn-primary" onClick={scrollToCourses} style={{ pointerEvents: 'auto' }}>
              Explore Courses
            </button>
            
            <div className="scroll-indicator" onClick={scrollToCourses} style={{ position: 'relative', bottom: 0, pointerEvents: 'auto' }}>
              <ChevronDown className="scroll-indicator__chevron" />
              <span className="scroll-indicator__text">Scroll to explore</span>
            </div>
          </div>
        </div>

        <div className="hero__divider">
          <div className="hero__divider-arc"></div>
        </div>
      </div>
    </div>
  );
}
