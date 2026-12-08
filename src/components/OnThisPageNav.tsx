import { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'home', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'gallery', label: 'Studio videos' },
  { id: 'contact', label: 'Contact' },
  { id: 'admin', label: 'Admin' },
] as const;

export function OnThisPageNav() {
  const [activeId, setActiveId] = useState<string>('home');

  useEffect(() => {
    const updateActive = () => {
      const mid = window.innerHeight * 0.35;
      let current = 'home';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = ch.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  return (
    <aside
      aria-label="On this page"
      className="hidden 2xl:block fixed right-4 top-28 z-30 w-40 rounded-xl border border-slate-200 dark:border-white/20 bg-white/95 dark:bg-[#07101F]/90 p-3 shadow-md backdrop-blur-md"
    >
      <p className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-white mb-2.5 px-2">
        <span aria-hidden="true" className="inline-flex flex-col gap-[3px] w-3">
          <span className="h-[1.5px] w-full bg-[#0055FF] rounded" />
          <span className="h-[1.5px] w-2/3 bg-[#EAB308] rounded" />
          <span className="h-[1.5px] w-full bg-[#0055FF] rounded" />
        </span>
        <span>On this page</span>
      </p>

      <nav className="border-l border-slate-200 dark:border-white/20 flex flex-col">
        {CHAPTERS.map((ch) => {
          const active = activeId === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              aria-current={active ? 'location' : undefined}
              className={`-ml-px border-l py-1.5 pl-3 text-xs transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#0055FF] dark:border-[#FACC15] font-semibold text-[#0055FF] dark:text-[#FACC15] bg-blue-50/70 dark:bg-white/10'
                  : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white hover:border-slate-400'
              }`}
            >
              {ch.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
