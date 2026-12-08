import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { selectActiveVideoSection } from '../utils/portfolioLogic';

interface VideoAudioContextValue {
  soundEnabled: boolean;
  audioUnlocked: boolean;
  activeVideoId: string | null;
  modalVideoActive: boolean;
  setModalVideoActive: (active: boolean) => void;
  toggleSound: () => void;
  unlockAudio: () => void;
  reportVisibility: (id: string, ratio: number) => void;
}

const VideoAudioContext = createContext<VideoAudioContextValue | null>(null);

export function VideoAudioProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>('hero');
  const [modalVideoActive, setModalVideoActive] = useState(false);
  const ratiosRef = useRef<Record<string, number>>({ hero: 1 });

  const unlockAudio = useCallback(() => {
    setAudioUnlocked(true);
    setSoundEnabled(true);
  }, []);

  const toggleSound = useCallback(() => {
    if (!audioUnlocked) {
      setAudioUnlocked(true);
      setSoundEnabled(true);
      return;
    }
    setSoundEnabled((prev) => !prev);
  }, [audioUnlocked]);

  // First user interaction anywhere (excluding dedicated sound toggle buttons so first click never double-flips)
  useEffect(() => {
    if (audioUnlocked) return;
    const handleFirstGesture = (ev: Event) => {
      const target = ev.target as HTMLElement | null;
      if (target && target.closest('[data-sound-toggle="true"]')) {
        return;
      }
      setAudioUnlocked(true);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, once: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [audioUnlocked]);

  const reportVisibility = useCallback((id: string, ratio: number) => {
    ratiosRef.current[id] = ratio;
    const nextActive = selectActiveVideoSection(ratiosRef.current);
    setActiveVideoId((prev) => (prev === nextActive ? prev : nextActive));
  }, []);

  return (
    <VideoAudioContext.Provider
      value={{
        soundEnabled,
        audioUnlocked,
        activeVideoId,
        modalVideoActive,
        setModalVideoActive,
        toggleSound,
        unlockAudio,
        reportVisibility,
      }}
    >
      {children}
    </VideoAudioContext.Provider>
  );
}

export function useVideoAudio() {
  const ctx = useContext(VideoAudioContext);
  if (!ctx) {
    throw new Error('useVideoAudio must be used within VideoAudioProvider');
  }
  return ctx;
}
