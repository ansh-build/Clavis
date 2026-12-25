import React, { useEffect, useState } from 'react';
import { ApprovedEmojiId, getEmojiAsset } from '../data/emojiRegistry';

interface AnimatedEmojiProps {
  id: ApprovedEmojiId;
  size?: number;
  alt?: string;
  decorative?: boolean;
  className?: string;
  eager?: boolean;
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const AnimatedEmoji = React.memo(function AnimatedEmoji({
  id,
  size = 20,
  alt,
  decorative = true,
  className = '',
  eager = false,
}: AnimatedEmojiProps) {
  const asset = getEmojiAsset(id);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(
    getPrefersReducedMotion
  );
  const [useStillFallback, setUseStillFallback] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const src = prefersReducedMotion || useStillFallback ? asset.stillSrc : asset.animatedSrc;
  const resolvedAlt = decorative ? '' : alt || asset.name;

  return (
    <img
      src={src}
      alt={resolvedAlt}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={`clavis-emoji ${className}`.trim()}
      style={{ width: size, height: size }}
      onError={() => {
        if (!useStillFallback) {
          setUseStillFallback(true);
        }
      }}
    />
  );
});

export default AnimatedEmoji;
