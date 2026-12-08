import { useState } from 'react';
import { SlidersHorizontal, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { useVideoAudio } from '../context/VideoAudioContext';
import type { PerformanceMode } from '../utils/portfolioLogic';
import type { ScenePreset } from './ThreeCanvas';

interface ControlDockProps {
  preset: ScenePreset;
  onPresetChange: (preset: ScenePreset) => void;
  perfMode: PerformanceMode;
  onPerfModeChange: (mode: PerformanceMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function ControlDock({
  preset,
  onPresetChange,
  perfMode,
  onPerfModeChange,
  isDark,
  onToggleTheme,
}: ControlDockProps) {
  // Start collapsed by default so the viewport remains 100% unobstructed on first paint & mobile
  const [expanded, setExpanded] = useState(false);
  const { soundEnabled, audioUnlocked, toggleSound } = useVideoAudio();
  const isAudioPlaying = audioUnlocked && soundEnabled;

  return (
    <div
      data-testid="studio-control-dock"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end"
    >
      {expanded && (
        <div className="mb-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#07101F]/95 p-4 text-[#0F172A] dark:text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/15">
            <span className="font-display text-xs font-bold text-[#0F172A] dark:text-white">
              Studio &amp; 3D Controls
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Close studio controls"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                3D Core Geometry
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-[#0B172C] p-1">
                {(['orbit', 'wireframe', 'pulse'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onPresetChange(m)}
                    aria-pressed={preset === m}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                      preset === m
                        ? 'bg-[#0055FF] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Performance Mode
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-[#0B172C] p-1">
                {(['auto', 'eco', 'high'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onPerfModeChange(mode)}
                    aria-pressed={perfMode === mode}
                    className={`rounded-md px-2 py-1.5 text-[11px] font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                      perfMode === mode
                        ? 'bg-[#FACC15] text-[#0F172A]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <button
                type="button"
                data-sound-toggle="true"
                onClick={toggleSound}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-white/20 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white hover:border-[#0055FF] cursor-pointer"
              >
                <span>{isAudioPlaying ? 'Video Sound On' : 'Video Sound Muted'}</span>
                {isAudioPlaying ? (
                  <Volume2 className="h-4 w-4 text-[#0055FF] dark:text-[#FACC15]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500 dark:text-slate-300" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-white/20 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-white hover:border-[#0055FF] cursor-pointer"
              >
                <span>{isDark ? 'Dark Cards Theme' : 'White Mobbin Theme'}</span>
                {isDark ? (
                  <Sun className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-[#0055FF]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          data-sound-toggle="true"
          onClick={toggleSound}
          aria-label={isAudioPlaying ? 'Mute video sound' : 'Unmute video sound'}
          className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isAudioPlaying
              ? 'border-[#0055FF] bg-[#0055FF] text-white hover:bg-[#0044CC]'
              : 'border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#07101F]/90 text-[#0F172A] dark:text-white hover:border-[#0055FF]'
          }`}
        >
          {isAudioPlaying ? (
            <Volume2 className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#0055FF] dark:text-slate-300" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{isAudioPlaying ? 'Sound On' : 'Sound Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#07101F]/90 text-[#0F172A] dark:text-white shadow-lg hover:border-[#0055FF] cursor-pointer"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[#0055FF]" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#EAB308] bg-[#FACC15] hover:bg-[#EAB308] px-3.5 text-xs font-bold text-[#0F172A] shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#0F172A]" aria-hidden="true" />
          <span>{expanded ? 'Hide Controls' : 'Studio Controls'}</span>
        </button>
      </div>
    </div>
  );
}
