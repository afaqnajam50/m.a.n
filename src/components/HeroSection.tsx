import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Mail, Volume2, VolumeX } from 'lucide-react';
import { HERO_CONTENT, MEDIA_ASSETS } from '../data/portfolioData';
import { useVideoAudio } from '../context/VideoAudioContext';
import { useScrollStage } from '../hooks/useScrollStage';
import { formatProjectCount, interpolateMetricValue } from '../utils/portfolioLogic';
import { SectionVideoBackground } from './SectionVideoBackground';
import { TiltCard } from './TiltCard';

interface HeroSectionProps {
  profileImageUrl: string;
  projectCount: number;
  videosEnabled: boolean;
  tiltEnabled: boolean;
}

const TEXT_SHADOW = '[text-shadow:0_2px_14px_rgba(0,0,0,0.98),0_0_26px_rgba(4,8,18,0.94)]';

const QUICK_CHAPTERS = [
  { href: '#about', label: '01. About' },
  { href: '#skills', label: '02. Skills' },
  { href: '#projects', label: '03. Projects' },
  { href: '#gallery', label: '04. Studio videos' },
  { href: '#contact', label: '05. Contact' },
];

export function HeroSection({
  profileImageUrl,
  projectCount,
  videosEnabled,
  tiltEnabled,
}: HeroSectionProps) {
  const [activeSrc, setActiveSrc] = useState(profileImageUrl || MEDIA_ASSETS.images.profileFallback);
  const [imgFailed, setImgFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useScrollStage(sectionRef);
  const { soundEnabled, audioUnlocked, toggleSound } = useVideoAudio();
  const isAudioPlaying = audioUnlocked && soundEnabled;

  useEffect(() => {
    setActiveSrc(profileImageUrl || MEDIA_ASSETS.images.profileFallback);
    setImgFailed(false);
  }, [profileImageUrl]);

  // Scroll-driven counter choreography: smoothly counts metrics up with scroll depth
  const dynamicProjects = Math.max(
    projectCount,
    interpolateMetricValue(projectCount, Math.max(0.28, progress), 0, 0.55)
  );
  const dynamicDedication = Math.max(
    85,
    interpolateMetricValue(100, Math.max(0.15, progress), 0, 0.5)
  );

  const leftOffsetY = -progress * 24;
  const rightOffsetY = progress * 16;

  return (
    <section
      ref={sectionRef}
      id="home"
      data-scroll-progress={progress.toFixed(2)}
      className="relative overflow-x-clip border-b border-white/15 lg:min-h-[160vh]"
    >
      <SectionVideoBackground
        sectionId="hero"
        src={MEDIA_ASSETS.videos.hero}
        enabled={videosEnabled}
        priority
        scrollProgress={progress}
      />

      {/* Sticky cinema stage keeps video crisp fullscreen while scroll choreographs parallax */}
      <div className="relative z-10 lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] flex flex-col justify-between py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
          {/* Calm Mobbin-style top breadcrumb & direct sound control */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs font-medium">
            <span className={`text-[#FACC15] font-semibold ${TEXT_SHADOW}`}>
              Overview · Scroll depth {Math.round(progress * 100)}%
            </span>
            <button
              type="button"
              data-sound-toggle="true"
              onClick={toggleSound}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#07101F]/90 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-white shadow-sm hover:border-[#0055FF] transition-colors cursor-pointer"
            >
              {isAudioPlaying ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#0055FF]" aria-hidden="true" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#0055FF]" aria-hidden="true" />
                  <span>Enable Video Sound</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Direct-on-video Editorial Studio Copy */}
            <div
              className="lg:col-span-7 flex flex-col justify-center will-change-transform"
              style={{ transform: `translate3d(0, ${leftOffsetY.toFixed(1)}px, 0)` }}
            >
              <p className={`text-xs sm:text-sm font-semibold text-[#93C5FD] ${TEXT_SHADOW}`}>
                {HERO_CONTENT.credentialsLine}
              </p>

              <h1
                className={`mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] text-balance ${TEXT_SHADOW}`}
              >
                Build with{' '}
                <span className="text-[#FACC15] underline decoration-[#0055FF] decoration-4 underline-offset-8">
                  M.A.N
                </span>
              </h1>

              <p
                className={`mt-4 font-display text-xl sm:text-2xl font-semibold text-white text-balance ${TEXT_SHADOW}`}
              >
                {HERO_CONTENT.subtitle}
              </p>

              <p
                className={`mt-4 max-w-xl text-base leading-relaxed text-slate-100 ${TEXT_SHADOW}`}
              >
                {HERO_CONTENT.lead}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#projects"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore My Projects</span>
                  <ArrowDownRight className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] px-6 py-2.5 text-sm font-bold text-[#0F172A] shadow-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Mail className="h-4 w-4 text-[#0055FF]" aria-hidden="true" />
                  <span>Contact Me</span>
                </a>
              </div>

              <div
                className={`mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white ${TEXT_SHADOW}`}
              >
                {HERO_CONTENT.capabilities.map((cap, idx) => (
                  <span key={cap} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#FACC15] font-bold">
                        ·
                      </span>
                    )}
                    <span>{cap}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Clean Mobbin White Architectural Profile Card */}
            <div
              className="lg:col-span-5 flex will-change-transform"
              style={{ transform: `translate3d(0, ${rightOffsetY.toFixed(1)}px, 0)` }}
            >
              <TiltCard enabled={tiltEnabled} className="w-full flex">
                <aside className="w-full flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/70 p-6 sm:p-8 shadow-[0_18px_48px_rgba(15,23,42,0.28)] backdrop-blur-md">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-[#FACC15] ring-2 ring-[#0055FF] bg-slate-100 flex items-center justify-center shadow-sm">
                      {!imgFailed ? (
                        <img
                          src={activeSrc}
                          alt="M.A.N, web developer and creator of Build with M.A.N"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (activeSrc !== MEDIA_ASSETS.images.profileFallback) {
                              setActiveSrc(MEDIA_ASSETS.images.profileFallback);
                            } else {
                              setImgFailed(true);
                            }
                          }}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-display text-2xl font-bold tracking-tight text-[#0055FF]">
                          M.A.N
                        </span>
                      )}
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A] dark:text-white">
                      {HERO_CONTENT.name}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-[#0055FF] dark:text-[#FACC15]">
                      {HERO_CONTENT.role}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-200 max-w-xs">
                      Building clean, useful and mobile-friendly digital experiences.
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/15 text-center text-xs font-medium text-slate-500 dark:text-slate-300">
                    Web developer · Software builder · Build with M.A.N
                  </div>
                </aside>
              </TiltCard>
            </div>
          </div>

          {/* Full-Width Key Metrics Strip in Crisp White with Blue/Yellow Figures */}
          <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-5 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/75 p-4 sm:p-6 shadow-[0_14px_36px_rgba(15,23,42,0.22)] backdrop-blur-md">
            <div className="text-center sm:text-left sm:px-3">
              <strong
                data-testid="hero-project-count"
                className="block font-mono text-2xl sm:text-3xl font-bold text-[#0055FF] dark:text-white tabular-nums"
              >
                {formatProjectCount(dynamicProjects)}
              </strong>
              <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-200">
                Projects
              </span>
            </div>
            <div className="text-center sm:text-left sm:px-3 border-x border-slate-200 dark:border-white/20">
              <strong className="inline-block rounded-md bg-[#FEF9C3] dark:bg-[#FACC15] px-2 py-0.5 font-mono text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums">
                24/7
              </strong>
              <span className="mt-1 block text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-200">
                Learning
              </span>
            </div>
            <div className="text-center sm:text-left sm:px-3">
              <strong className="block font-mono text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#FACC15] tabular-nums">
                {dynamicDedication}%
              </strong>
              <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-200">
                Dedication
              </span>
            </div>
          </div>
        </div>

        {/* Clean White Interactive Chapter Jump Bar */}
        <nav
          aria-label="Portfolio sections"
          className="mt-8 border-t border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#07101F]/90 py-3.5 backdrop-blur-md transition-colors"
        >
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {QUICK_CHAPTERS.map((ch) => (
                <a
                  key={ch.href}
                  href={ch.href}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0055FF] dark:hover:text-[#FACC15] transition-colors whitespace-nowrap shrink-0"
                >
                  {ch.label}
                </a>
              ))}
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-[#0055FF] dark:text-[#FACC15]">
              Scroll to explore chapters
            </span>
          </div>
        </nav>
      </div>
    </section>
  );
}
