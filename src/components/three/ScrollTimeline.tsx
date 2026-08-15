import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { globalScrollState } from '../../utils/scrollState';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollTimeline() {
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        // Mutate global object, avoiding React re-renders entirely.
        globalScrollState.progress = self.progress;
      }
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return null;
}
