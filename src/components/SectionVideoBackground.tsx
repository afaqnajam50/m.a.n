import { useEffect, useRef, useState } from 'react';
import { useVideoAudio } from '../context/VideoAudioContext';

interface SectionVideoBackgroundProps {
  sectionId: string;
  src: string;
  enabled: boolean;
  priority?: boolean;
  scrollProgress?: number;
}

export function SectionVideoBackground({
  sectionId,
  src,
  enabled,
  priority = false,
  scrollProgress = 0,
}: SectionVideoBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(priority);
  const { soundEnabled, audioUnlocked, activeVideoId, modalVideoActive, reportVisibility } = useVideoAudio();

  const shouldUnmute = Boolean(
    enabled &&
      isVisible &&
      !hasError &&
      !modalVideoActive &&
      audioUnlocked &&
      soundEnabled &&
      activeVideoId === sectionId
  );

  // Track section visibility ratio across multiple thresholds so only the dominant visible video plays audio
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
          reportVisibility(sectionId, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
      },
      { rootMargin: '80px 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] }
    );

    observer.observe(node);
    return () => {
      reportVisibility(sectionId, 0);
      observer.disconnect();
    };
  }, [sectionId, reportVisibility]);

  // Synchronize playback and audio muting for the active section video
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !shouldUnmute;
    video.volume = 0.85;

    if (enabled && isVisible && !hasError) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If unmuted autoplay is blocked prior to gesture, fall back smoothly to muted playback
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    } else {
      video.pause();
    }
  }, [enabled, isVisible, hasError, shouldUnmute]);

  const zoomScale = 1 + Math.max(0, Math.min(1, scrollProgress)) * 0.08;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-video-section={sectionId}
      data-video-active={activeVideoId === sectionId ? 'true' : 'false'}
      data-video-unmuted={shouldUnmute ? 'true' : 'false'}
      className="absolute inset-0 pointer-events-none"
    >
      {/* Full-viewport sticky cinema stage keeping 16:9 3D video uncropped and crystal clear across tall sections */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#040812]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_20%,rgba(14,116,144,0.32),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(29,78,216,0.25),transparent_50%)]" />

        {!hasError && (
          <video
            ref={videoRef}
            src={src}
            autoPlay={priority}
            muted={!shouldUnmute}
            loop
            playsInline
            preload={priority ? 'auto' : 'metadata'}
            onError={() => setHasError(true)}
            style={{ transform: `scale(${zoomScale.toFixed(4)})` }}
            className={`h-full w-full object-cover transition-opacity duration-500 will-change-transform ${
              enabled ? 'opacity-100' : 'opacity-45'
            }`}
          />
        )}

        {/* Hairline bottom transition seam only — zero muddy veil over video frames */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040812]/55 to-transparent" />
      </div>
    </div>
  );
}
