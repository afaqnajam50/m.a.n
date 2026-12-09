import { useEffect, useState } from 'react';
import type { PerfMode } from './Core3D';

type Props = { theme: 'dark' | 'light'; onTheme: () => void; mode: PerfMode; onMode: (m: PerfMode) => void };

const LINKS: [string, string][] = [
  ['#about', 'About'],
  ['#skills', 'Skills'],
  ['#projects', 'Projects'],
  ['#gallery', 'Gallery'],
  ['#downloads', 'Downloads'],
  ['#contact', 'Contact'],
];

export default function Nav({ theme, onTheme, mode, onMode }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}`}>
      <div className="wrap navin">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          Build with <span>M.A.N</span>
        </a>
        <nav className="links" aria-label="Primary">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>
          ))}
        </nav>
        <div className="nav-tools">
          <div className="seg" role="group" aria-label="Performance mode" title="3D performance mode">
            {(['eco', 'auto', 'high'] as PerfMode[]).map((m) => (
              <button key={m} className={mode === m ? 'on' : ''} onClick={() => onMode(m)} aria-pressed={mode === m}>
                {m[0].toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
          <button className="icon-btn" onClick={onTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <a className="btn pill" href="#admin">Admin ↗</a>
          <button className="icon-btn burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
}
