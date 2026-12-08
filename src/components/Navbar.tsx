import { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#services', label: 'Services' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#040812]/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0055FF] rounded"
        >
          Build with{' '}
          <span className="text-[#0055FF] dark:text-[#60A5FA] underline decoration-[#FACC15] decoration-2 underline-offset-4">
            M.A.N
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-600 dark:text-slate-200 hover:text-[#0055FF] dark:hover:text-[#FACC15] transition-colors whitespace-nowrap shrink-0 relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-[#FACC15] after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors whitespace-nowrap shrink-0"
          >
            <span>Admin</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-[#0B172C] text-[#0F172A] dark:text-white hover:border-[#0055FF] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 dark:border-white/15 bg-white dark:bg-[#040812] px-4 py-4 shadow-lg"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0055FF] dark:hover:text-[#FACC15]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#downloads"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0055FF] dark:hover:text-[#FACC15]"
            >
              Downloads
            </a>
            <a
              href="#admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0055FF] px-4 text-sm font-semibold text-white"
            >
              <span>Admin Panel</span>
              <ArrowUpRight className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
