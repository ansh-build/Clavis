import { useRef, useEffect, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface HeroVideoScrubProps {
  children?: ReactNode;
}

export default function HeroVideoScrub({ children }: HeroVideoScrubProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap) return;

    let ctx: gsap.Context | null = null;
    let initialized = false;

    const initScrollTrigger = () => {
      if (initialized) return;
      const duration = video.duration;

      // If duration is still not valid, listen for durationchange
      if (!duration || !isFinite(duration) || duration <= 0) {
        video.addEventListener('durationchange', initScrollTrigger, { once: true });
        return;
      }

      initialized = true;

      // The start frame we lock to — 0.001 forces browser to decode a real frame
      const START_TIME = 0.001;
      // Avoid seeking past last decodeable frame (some browsers stall at exact end)
      const END_TIME = duration - 0.05;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ paused: true });

        // fromTo is critical: explicitly define the start currentTime so that
        // GSAP does NOT read video.currentTime at tween-creation time
        // (which would be 0 since browser seek is async).
        // This guarantees that at scroll progress=0 the video is at START_TIME,
        // which displays the first decoded frame rather than a black screen.
        tl.fromTo(
          video,
          { currentTime: START_TIME },
          {
            currentTime: END_TIME,
            duration: 1,       // normalized 0→1, driven by ScrollTrigger progress
            ease: 'none',
          }
        );

        ScrollTrigger.create({
          trigger: wrap,
          start: 'top top',
          end: '+=300%',       // 3× viewport height for the pinned scrub
          pin: true,
          anticipatePin: 1,
          scrub: 0.5,          // light lerp for smooth feel
          animation: tl,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            // After layout recalculation, clamp video to current progress
            // so there is no jump or black frame after a resize.
            const clamped = Math.max(
              START_TIME,
              Math.min(END_TIME, self.progress * duration)
            );
            video.currentTime = clamped;
          },
          id: 'hero-scrub',
        });

        ScrollTrigger.refresh();
      }, wrap);
    };

    // Wait for video metadata (duration) to be available.
    // readyState >= 1 (HAVE_METADATA) means duration is known.
    if (video.readyState >= 1) {
      initScrollTrigger();
    } else {
      video.addEventListener('loadedmetadata', initScrollTrigger, { once: true });
    }

    return () => {
      initialized = false;
      ctx?.revert(); // kills all GSAP tweens & ScrollTriggers in this context
    };
  }, []);

  return (
    <div className="hero-video-wrap" ref={wrapRef}>
      {/*
       * preload="auto": browser starts buffering immediately
       * muted + playsInline: required for scrub/autoplay policies
       * The filename on disk is literally "clavis-scroll.mp4.MP4" (double ext)
       */}
      <video
        ref={videoRef}
        className="hero-video"
        src="/videos/clavis-scroll.mp4.MP4"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
