import { useEffect, useRef, useState, type RefObject } from 'react';
import { computeSectionScrollProgress } from '../utils/portfolioLogic';

export function useScrollStage(ref: RefObject<HTMLElement | null>, disabled = false): number {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (disabled) {
      setProgress(0);
      return;
    }

    const measure = () => {
      rafRef.current = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const next = computeSectionScrollProgress(rect.top, rect.height, window.innerHeight);
      setProgress((prev) => (Math.abs(prev - next) < 0.004 ? prev : next));
    };

    const schedule = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, disabled]);

  return progress;
}
