import { useEffect, useState } from 'react';
import { clampProgress } from '../utils/portfolioLogic';

export function ScrollHUD() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const next = clampProgress(window.scrollY / max);
      setPct(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-slate-200/40 pointer-events-none"
    >
      <div
        className="h-full bg-gradient-to-r from-[#0055FF] via-[#3B82F6] to-[#FACC15] transition-[width] duration-75"
        style={{ width: `${(pct * 100).toFixed(2)}%` }}
      />
    </div>
  );
}
