import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Download, ExternalLink, Play, Volume2, X } from 'lucide-react';
import { MEDIA_ASSETS, type GalleryItem, type PortfolioProject } from '../data/portfolioData';
import { useVideoAudio } from '../context/VideoAudioContext';
import { useScrollStage } from '../hooks/useScrollStage';
import { SectionVideoBackground } from './SectionVideoBackground';
import { TiltCard } from './TiltCard';

export interface SoftwareDownloadItem {
  id: string;
  title: string;
  description: string;
  version: string;
  live_url: string;
  file_name: string;
  storage_path: string;
  created_at: string;
}

interface StudioVideoReel {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  src: string;
}

const STUDIO_VIDEO_REELS: StudioVideoReel[] = [
  {
    id: 'reel-hero',
    index: '01',
    title: 'Hero Studio Intro',
    subtitle: 'Main futuristic 3D workspace scene',
    src: MEDIA_ASSETS.videos.hero,
  },
  {
    id: 'reel-projects',
    index: '02',
    title: 'Projects Showcase',
    subtitle: 'Interactive digital portfolio presentation',
    src: MEDIA_ASSETS.videos.projects,
  },
  {
    id: 'reel-skills',
    index: '03',
    title: 'AI & Technical Stack',
    subtitle: 'Artificial intelligence and core engineering neural scene',
    src: MEDIA_ASSETS.videos.skills,
  },
  {
    id: 'reel-about',
    index: '04',
    title: 'Developer Workstation',
    subtitle: 'Studio desk and software creation environment',
    src: MEDIA_ASSETS.videos.about,
  },
  {
    id: 'reel-contact',
    index: '05',
    title: 'Digital Connection',
    subtitle: 'Global network communication and inquiry hub',
    src: MEDIA_ASSETS.videos.contact,
  },
];

interface ProjectsGallerySectionProps {
  projects: PortfolioProject[];
  galleryItems: GalleryItem[];
  softwareList: SoftwareDownloadItem[];
  isSignedIn: boolean;
  onDownloadSoftware: (item: SoftwareDownloadItem) => void;
  videosEnabled: boolean;
  tiltEnabled: boolean;
}

const TEXT_SHADOW = '[text-shadow:0_2px_12px_rgba(0,0,0,0.98),0_0_24px_rgba(4,8,18,0.92)]';

export function ProjectsGallerySection({
  projects,
  galleryItems,
  softwareList,
  isSignedIn,
  onDownloadSoftware,
  videosEnabled,
  tiltEnabled,
}: ProjectsGallerySectionProps) {
  const [projectFilter, setProjectFilter] = useState<'All' | 'Web' | 'Software' | 'Portfolio'>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [activeReel, setActiveReel] = useState<StudioVideoReel | null>(null);
  const [failedImgUrls, setFailedImgUrls] = useState<Record<string, boolean>>({});
  const { setModalVideoActive } = useVideoAudio();

  const projectsRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const projectsProgress = useScrollStage(projectsRef);
  const galleryProgress = useScrollStage(galleryRef);

  useEffect(() => {
    setModalVideoActive(Boolean(activeReel));
    return () => setModalVideoActive(false);
  }, [activeReel, setModalVideoActive]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setLightboxItem(null);
        setActiveReel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const markImgFailed = (url?: string) => {
    if (!url) return;
    setFailedImgUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  const filteredProjects =
    projectFilter === 'All'
      ? projects
      : projects.filter((p) => p.category === projectFilter);

  return (
    <>
      {/* PROJECTS SHOWCASE (Video 2 · White Mobbin cards floating over clear 3D video) */}
      <section
        ref={projectsRef}
        id="projects"
        data-scroll-progress={projectsProgress.toFixed(2)}
        className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
      >
        <SectionVideoBackground
          sectionId="projects"
          src={MEDIA_ASSETS.videos.projects}
          enabled={videosEnabled}
          scrollProgress={projectsProgress}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div
              className="max-w-xl will-change-transform"
              style={{ transform: `translate3d(0, ${(-projectsProgress * 16).toFixed(1)}px, 0)` }}
            >
              <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
                Selected work
              </p>
              <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
                Projects I&apos;ve been building.
              </h2>
              <p className={`mt-3 text-base text-slate-100 ${TEXT_SHADOW}`}>
                Built-in portfolio works and live projects published from the Admin Panel.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-1 rounded-xl border border-slate-200 dark:border-white/20 bg-white/95 dark:bg-[#07101F]/90 p-1 shadow-md backdrop-blur-md"
            >
              {(['All', 'Web', 'Software', 'Portfolio'] as const).map((cat) => {
                const active = projectFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setProjectFilter(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

          <div data-testid="projects-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <TiltCard key={project.id} enabled={tiltEnabled} className="h-full">
                <article className="h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 shadow-md backdrop-blur-md hover:border-[#0055FF] transition-colors">
                  {/* Project Preview Header or Screenshot */}
                  <div
                    className={`relative h-40 w-full overflow-hidden p-5 flex items-end border-b border-slate-200 dark:border-white/15 ${
                      project.imageUrl && !failedImgUrls[project.imageUrl]
                        ? 'bg-slate-900'
                        : 'bg-gradient-to-br from-[#0055FF]/10 via-[#F8FAFC] to-[#FEF9C3]/60 dark:from-[#0055FF]/25 dark:to-[#040812]'
                    }`}
                  >
                    {project.imageUrl && !failedImgUrls[project.imageUrl] ? (
                      <img
                        src={project.imageUrl}
                        alt={`${project.title} screenshot`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => markImgFailed(project.imageUrl)}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    ) : (
                      <div aria-hidden="true" className="absolute inset-4 border border-dashed border-[#0055FF]/35 rounded-xl pointer-events-none" />
                    )}
                    <span className="relative rounded-md bg-[#FACC15] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F172A] shadow-sm">
                      {project.indexLabel}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-200">
                      {project.description}
                    </p>

                    {project.tags.length > 0 && (
                      <p className="mt-4 text-xs font-semibold text-[#0055FF] dark:text-[#93C5FD]">
                        {project.tags.join(' · ')}
                      </p>
                    )}

                    <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#0055FF] dark:text-[#93C5FD] hover:underline whitespace-nowrap shrink-0"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-700 dark:text-white hover:text-[#0055FF] whitespace-nowrap shrink-0"
                          >
                            <Code2 className="h-4 w-4" aria-hidden="true" />
                            <span>GitHub</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Inspect ${project.title}`}
                        className="rounded-md bg-[#FEF9C3] hover:bg-[#FACC15] px-2.5 py-1 text-xs font-bold text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            ))}
          </div>

          {/* Software Downloads Sub-section */}
          <div id="downloads" className="mt-16 pt-12 border-t border-white/25">
            <div className="max-w-2xl mb-6">
              <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
                Software downloads
              </p>
              <h3 className={`mt-1.5 font-display text-2xl font-bold text-white ${TEXT_SHADOW}`}>
                Software &amp; setup files
              </h3>
              <p className={`mt-2 text-sm text-slate-100 ${TEXT_SHADOW}`}>
                Sign in to download software setups published by the site owner. Download first, then install only software you trust.
              </p>
            </div>

            {!isSignedIn ? (
              <div className="rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-100">
                  Sign in via the Visitor Message Centre below to see available software downloads.
                </p>
                <a
                  href="#live-messages"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Sign in to download
                </a>
              </div>
            ) : softwareList.length === 0 ? (
              <p className={`text-sm text-slate-100 ${TEXT_SHADOW}`}>
                No software setups have been published yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {softwareList.map((sw) => (
                  <article
                    key={sw.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
                        <span className="rounded bg-[#FEF9C3] px-2 py-0.5 font-mono font-bold text-[#0F172A]">
                          v{sw.version || '1.0'}
                        </span>
                        <span className="truncate max-w-[160px]">{sw.file_name}</span>
                      </div>
                      <h4 className="mt-2.5 font-display text-lg font-bold text-[#0F172A] dark:text-white">
                        {sw.title}
                      </h4>
                      {sw.description && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-200">{sw.description}</p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onDownloadSoftware(sw)}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                        <span>Download setup</span>
                      </button>

                      {sw.live_url && (
                        <a
                          href={sw.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0055FF] hover:underline"
                        >
                          <span>Project website</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* STUDIO GALLERY & ALL 5 FULL VIDEO REELS SECTION (Video 4 backdrop) */}
      <section
        ref={galleryRef}
        id="gallery"
        data-scroll-progress={galleryProgress.toFixed(2)}
        className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
      >
        <SectionVideoBackground
          sectionId="gallery"
          src={MEDIA_ASSETS.videos.about}
          enabled={videosEnabled}
          scrollProgress={galleryProgress}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
              Studio archive · 5 3D videos
            </p>
            <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
              Full Studio Videos &amp; Gallery
            </h2>
            <p className={`mt-3 text-base text-slate-100 ${TEXT_SHADOW}`}>
              Watch any of the five uncropped 16:9 3D studio reels with native audio, or inspect workspace highlights below.
            </p>
          </div>

          {/* All 5 Full 16:9 Video Reels Showcase */}
          <div
            data-testid="studio-video-reels"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
          >
            {STUDIO_VIDEO_REELS.map((reel) => (
              <div
                key={reel.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 shadow-md backdrop-blur-md flex flex-col hover:border-[#0055FF] transition-colors"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <video
                    src={reel.src}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setActiveReel(reel)}
                    aria-label={`Watch full video ${reel.title} with sound`}
                    className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/10 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white shadow-lg transition-colors">
                      <Play className="h-3.5 w-3.5 text-[#FACC15] fill-[#FACC15]" aria-hidden="true" />
                      <span>Play Full Video + Audio</span>
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <span className="inline-block rounded bg-[#FEF9C3] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0F172A]">
                      Reel {reel.index}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0F172A] dark:text-white">
                      {reel.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{reel.subtitle}</p>
                  </div>
                  <Volume2 className="h-4 w-4 text-[#0055FF] dark:text-[#FACC15] shrink-0" aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>

          {/* Photo Gallery Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 shadow-md backdrop-blur-md flex flex-col hover:border-[#0055FF] transition-colors"
              >
                <div className="relative h-60 w-full overflow-hidden border-b border-slate-200 dark:border-white/15 bg-gradient-to-br from-[#0055FF]/10 via-[#F8FAFC] to-[#FEF9C3]/60 dark:from-[#0055FF]/20 dark:to-[#040812]">
                  {item.imageUrl && !failedImgUrls[item.imageUrl] ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => markImgFailed(item.imageUrl)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <span className="rounded bg-[#FACC15] px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#0F172A]">
                        {item.coverLabel || 'SHOWCASE'}
                      </span>
                      <p className="mt-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100">
                        {item.caption}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.caption}</p>
                  </div>
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0055FF] text-white hover:bg-[#0044CC] shrink-0"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      aria-label={`View ${item.title} in lightbox`}
                      className="inline-flex h-9 px-3 items-center justify-center rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-xs font-bold text-[#0F172A] shrink-0 cursor-pointer"
                    >
                      View
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-[#07101F] p-6 sm:p-8 text-[#0F172A] dark:text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded bg-[#FEF9C3] px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                  {selectedProject.indexLabel}
                </span>
                <h3
                  id="modal-project-title"
                  className="mt-2 font-display text-2xl font-bold text-[#0F172A] dark:text-white"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/20 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedProject.imageUrl && !failedImgUrls[selectedProject.imageUrl] && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-white/15">
                <img
                  src={selectedProject.imageUrl}
                  alt={`${selectedProject.title} preview`}
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed(selectedProject.imageUrl)}
                  className="h-56 w-full object-cover"
                />
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-200">
              {selectedProject.description}
            </p>

            {selectedProject.tags.length > 0 && (
              <p className="mt-4 text-xs font-semibold text-[#0055FF] dark:text-[#93C5FD]">
                Technologies: {selectedProject.tags.join(' · ')}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white"
                >
                  <span>Open Live Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FACC15]" />
                </a>
              )}
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] px-4 py-2 text-xs font-bold text-[#0F172A]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>View on GitHub</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Studio Video Modal Player (Plays Full 16:9 Video With Audio & Native Controls) */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-reel-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveReel(null)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-[#07101F] p-4 sm:p-6 text-[#0F172A] dark:text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="inline-block rounded bg-[#FEF9C3] px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                  Reel {activeReel.index} · Original Voice &amp; Studio Audio
                </span>
                <h3 id="video-reel-modal-title" className="mt-1 font-display text-xl font-bold text-[#0F172A] dark:text-white">
                  {activeReel.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{activeReel.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                aria-label="Close video player"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/20 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black border border-slate-200 dark:border-white/20">
              <video
                src={activeReel.src}
                controls
                autoPlay
                loop
                playsInline
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-[#07101F] p-5 text-[#0F172A] dark:text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 id="lightbox-title" className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                  {lightboxItem.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{lightboxItem.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery viewer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/20 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {lightboxItem.imageUrl && !failedImgUrls[lightboxItem.imageUrl] ? (
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                onError={() => markImgFailed(lightboxItem.imageUrl)}
                className="max-h-[70vh] w-full rounded-xl object-contain bg-slate-950"
              />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-black/30 p-8 text-center">
                <span className="rounded bg-[#FACC15] px-3 py-1 font-mono text-sm font-bold tracking-wider text-[#0F172A]">
                  {lightboxItem.coverLabel || lightboxItem.title}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
