import { useRef, useState } from 'react';
import { ABOUT_PILLARS, MEDIA_ASSETS, SERVICES_LIST, SKILLS_LIST } from '../data/portfolioData';
import { useScrollStage } from '../hooks/useScrollStage';
import { selectActiveBeatIndex } from '../utils/portfolioLogic';
import { SectionVideoBackground } from './SectionVideoBackground';
import { TiltCard } from './TiltCard';

interface AboutSkillsServicesProps {
  videosEnabled: boolean;
  tiltEnabled: boolean;
}

const TEXT_SHADOW = '[text-shadow:0_2px_12px_rgba(0,0,0,0.98),0_0_24px_rgba(4,8,18,0.92)]';

export function AboutSkillsServices({ videosEnabled, tiltEnabled }: AboutSkillsServicesProps) {
  const [skillFilter, setSkillFilter] = useState<string>('All');
  const categories = ['All', 'Frontend & Web', 'Core Stack', 'Data & Storage', 'Engineering', 'AI Integration'];

  const aboutRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const servicesRef = useRef<HTMLElement>(null);

  const aboutProgress = useScrollStage(aboutRef);
  const skillsProgress = useScrollStage(skillsRef);
  const servicesProgress = useScrollStage(servicesRef);

  const activeBeat = selectActiveBeatIndex(aboutProgress, ABOUT_PILLARS.length);

  const visibleSkills =
    skillFilter === 'All'
      ? SKILLS_LIST
      : SKILLS_LIST.filter((s) => s.category === skillFilter);

  return (
    <>
      {/* Clean Mobbin White Editorial Marquee Divider */}
      <div className="relative z-10 overflow-hidden border-y border-slate-200 dark:border-white/15 bg-white dark:bg-[#07101F] py-3 transition-colors">
        <div className="flex w-max animate-marquee gap-8 text-xs font-semibold tracking-wide text-[#0F172A] dark:text-slate-100 whitespace-nowrap">
          <span>Web Development · Responsive Interfaces · Software Tools · AI-Assisted Engineering · Database Systems · Build with M.A.N</span>
          <span aria-hidden="true" className="text-[#0055FF] dark:text-[#FACC15]">·</span>
          <span>Web Development · Responsive Interfaces · Software Tools · AI-Assisted Engineering · Database Systems · Build with M.A.N</span>
        </div>
      </div>

      {/* ABOUT ME SECTION (Video 4: Developer Workspace · Pinned Sticky Scroll Beat Stage) */}
      <section
        ref={aboutRef}
        id="about"
        data-scroll-progress={aboutProgress.toFixed(2)}
        className="relative overflow-x-clip border-b border-slate-200 lg:min-h-[155vh]"
      >
        <SectionVideoBackground
          sectionId="about"
          src={MEDIA_ASSETS.videos.about}
          enabled={videosEnabled}
          scrollProgress={aboutProgress}
        />

        <div className="relative z-10 lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] flex items-center py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div
                className="lg:col-span-5 will-change-transform"
                style={{ transform: `translate3d(0, ${(-aboutProgress * 20).toFixed(1)}px, 0)` }}
              >
                <div className={`flex items-center gap-3 text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
                  <span>A little about me</span>
                  <span aria-hidden="true">·</span>
                  <span>Step {activeBeat + 1} of {ABOUT_PILLARS.length}</span>
                </div>

                <h2 className={`mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
                  Making ideas real, one project at a time.
                </h2>
                <p className={`mt-4 text-base leading-relaxed text-slate-100 ${TEXT_SHADOW}`}>
                  I enjoy learning how websites and software work, solving problems, and improving my skills with every project. My goal is to create technology that is helpful, simple and accessible.
                </p>

                {/* Blue -> Yellow Scroll Chapter Progress Rail */}
                <div className="mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full bg-gradient-to-r from-[#0055FF] to-[#FACC15] transition-[width] duration-150"
                    style={{ width: `${Math.max(12, Math.round(aboutProgress * 100))}%` }}
                  />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-4">
                {ABOUT_PILLARS.map((pillar, idx) => {
                  const isHighlighted = idx === activeBeat;
                  return (
                    <TiltCard key={pillar.index} enabled={tiltEnabled} className="h-full">
                      <article
                        data-beat-active={isHighlighted ? 'true' : 'false'}
                        className={`h-full rounded-2xl border p-5 sm:p-6 transition-all duration-300 backdrop-blur-md ${
                          isHighlighted
                            ? 'border-[#0055FF] ring-2 ring-[#FACC15] bg-white dark:bg-[#07101F]/90 -translate-y-1 shadow-xl'
                            : 'border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/75 shadow-md'
                        }`}
                      >
                        <span className="inline-block rounded-md bg-[#FEF9C3] px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A] tabular-nums">
                          {pillar.index}.
                        </span>
                        <h3 className="mt-3 font-display text-lg font-bold text-[#0F172A] dark:text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-200">
                          {pillar.description}
                        </p>
                      </article>
                    </TiltCard>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS SECTION (Video 3: AI & Skills) */}
      <section
        ref={skillsRef}
        id="skills"
        data-scroll-progress={skillsProgress.toFixed(2)}
        className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
      >
        <SectionVideoBackground
          sectionId="skills"
          src={MEDIA_ASSETS.videos.skills}
          enabled={videosEnabled}
          scrollProgress={skillsProgress}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div
              className="max-w-md will-change-transform"
              style={{ transform: `translate3d(0, ${(-skillsProgress * 16).toFixed(1)}px, 0)` }}
            >
              <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
                What I work with
              </p>
              <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
                Skills &amp; technical capabilities.
              </h2>
              <p className={`mt-3 text-base text-slate-100 ${TEXT_SHADOW}`}>
                Core programming, responsive web engineering, database fundamentals, and AI-assisted workflows.
              </p>
            </div>

            {/* Clean Mobbin White Segmented Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter technical skills"
              className="flex flex-wrap lg:flex-nowrap lg:shrink-0 gap-1 rounded-xl border border-slate-200 dark:border-white/20 bg-white/95 dark:bg-[#07101F]/90 p-1 shadow-md backdrop-blur-md"
            >
              {categories.map((cat) => {
                const active = skillFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSkillFilter(cat)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0055FF] text-white'
                        : 'text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleSkills.map((skill) => (
              <TiltCard key={skill.id} enabled={tiltEnabled} className="h-full">
                <article className="h-full rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md hover:border-[#0055FF] transition-colors">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0055FF] dark:text-[#93C5FD]">
                      {skill.category}
                    </span>
                    <span className="rounded-md bg-[#FACC15] px-2 py-0.5 font-mono font-bold text-[#0F172A] tabular-nums">
                      {skill.index}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    {skill.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-200">
                    {skill.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/15 text-xs font-medium text-slate-500 dark:text-slate-300">
                    {skill.focus.join(' · ')}
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES SECTION (Direct over Video 1 Hero Studio backdrop with scroll motion) */}
      <section
        ref={servicesRef}
        id="services"
        data-scroll-progress={servicesProgress.toFixed(2)}
        className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
      >
        <SectionVideoBackground
          sectionId="services"
          src={MEDIA_ASSETS.videos.hero}
          enabled={videosEnabled}
          scrollProgress={servicesProgress}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
              How I can help
            </p>
            <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
              Practical digital services.
            </h2>
            <p className={`mt-3 text-base text-slate-100 ${TEXT_SHADOW}`}>
              Focused services grounded directly in web development, software tools, and structured database foundations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SERVICES_LIST.map((srv) => (
              <TiltCard key={srv.id} enabled={tiltEnabled} className="h-full">
                <article className="h-full rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 sm:p-7 shadow-md backdrop-blur-md hover:border-[#0055FF] transition-colors">
                  <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                    <span className="inline-block rounded-md bg-[#FACC15] px-2 py-0.5 font-mono text-sm font-bold text-[#0F172A] mr-2.5 tabular-nums">
                      {srv.index}.
                    </span>
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-200">
                    {srv.description}
                  </p>
                  <p className="mt-5 text-xs font-semibold text-[#0055FF] dark:text-[#93C5FD]">
                    {srv.deliverables.join(' · ')}
                  </p>
                </article>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
