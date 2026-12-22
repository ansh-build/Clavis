import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Crisp 2.0s brand logo splash (1.55s progress + 0.1s hold + 0.35s fade-out)
    const duration = 1550;
    const interval = 25;
    const steps = duration / interval;
    let currentStep = 0;

    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;

    const timer = setInterval(() => {
      currentStep++;
      setProgress(Math.min(100, (currentStep / steps) * 100));

      if (currentStep >= steps) {
        clearInterval(timer);
        fadeTimer = setTimeout(() => {
          setIsFadingOut(true);
          doneTimer = setTimeout(() => {
            onComplete?.();
          }, 350);
        }, 100);
      }
    }, interval);

    return () => {
      clearInterval(timer);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div className={`loading-screen loading-screen--minimal loading-screen--fast ${isFadingOut ? 'fade-out' : ''}`}>
      <div className="loading-logo-wrap">
        <div className="loading-logo loading-logo--splash">CLAVIS</div>
        <div className="loading-tagline">KNOWLEDGE VAULT</div>
      </div>
      <div className="loading-bar loading-bar--slim">
        <div
          className="loading-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
