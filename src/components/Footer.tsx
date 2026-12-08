import { ArrowUp } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/portfolioData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200 dark:border-white/15 bg-white dark:bg-[#040812] py-10 pb-24 text-sm text-slate-600 dark:text-slate-300 transition-colors">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <span className="font-display font-bold text-[#0F172A] dark:text-white">
            Build with{' '}
            <span className="text-[#0055FF] dark:text-[#60A5FA] underline decoration-[#FACC15] decoration-2 underline-offset-4">
              M.A.N
            </span>
          </span>
          <span className="mx-2 text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
          <span>© {year} Build with M.A.N. Built with curiosity.</span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <a href="#home" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">Home</a>
          <a href="#about" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">About</a>
          <a href="#skills" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">Skills</a>
          <a href="#projects" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">Projects</a>
          <a href="#services" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">Services</a>
          <a href="#contact" className="hover:text-[#0055FF] dark:hover:text-[#FACC15]">Contact</a>
          <a
            href={SOCIAL_LINKS.githubProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0055FF] dark:text-[#60A5FA] hover:underline"
          >
            GitHub
          </a>
        </nav>

        <a
          href="#home"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] px-3 py-1.5 text-xs font-bold text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
