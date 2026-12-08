export type PerformanceMode = 'auto' | 'eco' | 'high';

export interface PerformanceBudget {
  tier: 'eco' | 'balanced' | 'high';
  particleCount: number;
  enableThreeD: boolean;
  enableTilt: boolean;
  enableCursor: boolean;
  enableVideos: boolean;
  pixelRatioCap: number;
}

export function validateLiveUrl(rawUrl: string): { valid: boolean; href?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Live website link is required.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { valid: false, error: 'Link must start with http:// or https://.' };
    }
    return { valid: true, href: parsed.href };
  } catch {
    return { valid: false, error: 'Please enter a valid URL starting with https://.' };
  }
}

export function validateOptionalUrl(rawUrl: string): { valid: boolean; href: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, href: '' };
  }
  const check = validateLiveUrl(trimmed);
  if (!check.valid || !check.href) {
    return { valid: false, href: '', error: check.error || 'Website URL is invalid.' };
  }
  return { valid: true, href: check.href };
}

export function validateImageFile(file: { type: string; size: number } | null | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!file) {
    return { valid: false, error: 'Please select an image file first.' };
  }
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image (JPG, PNG, WEBP, or GIF).' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { valid: false, error: 'Image must be smaller than 5 MB.' };
  }
  return { valid: true };
}

export function validateAttachmentFile(file: { size: number } | null | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!file) {
    return { valid: true };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { valid: false, error: 'Attachment must be smaller than 10 MB.' };
  }
  return { valid: true };
}

export function validateSoftwareFile(file: { size: number } | null | undefined): {
  valid: boolean;
  error?: string;
} {
  if (!file) {
    return { valid: false, error: 'Please select a setup or installer file.' };
  }
  if (file.size > 100 * 1024 * 1024) {
    return { valid: false, error: 'Setup file must be smaller than 100 MB.' };
  }
  return { valid: true };
}

export function validateAuthInput(email: string, password: string, isSignup = false): {
  valid: boolean;
  error?: string;
} {
  const cleanEmail = email.trim();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  if (isSignup && password.length < 8) {
    return { valid: false, error: 'Choose a password with at least 8 characters.' };
  }
  if (!isSignup && !password) {
    return { valid: false, error: 'Please enter your password.' };
  }
  return { valid: true };
}

export function parseSkillTags(rawTags: string, max = 8): string[] {
  return String(rawTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, max);
}

export function formatProjectCount(count: number): string {
  const safe = Math.max(0, Math.floor(count));
  return String(safe).padStart(2, '0');
}

export function sanitizeFilename(name: string): string {
  return String(name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function resolvePerformanceBudget(opts: {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  isSoftwareGl: boolean;
  hardwareConcurrency?: number;
  manualMode: PerformanceMode;
}): PerformanceBudget {
  if (opts.prefersReducedMotion || opts.manualMode === 'eco') {
    return {
      tier: 'eco',
      particleCount: 160,
      enableThreeD: true,
      enableTilt: false,
      enableCursor: false,
      enableVideos: !opts.prefersReducedMotion,
      pixelRatioCap: 1,
    };
  }

  const lowCpu = typeof opts.hardwareConcurrency === 'number' && opts.hardwareConcurrency > 0 && opts.hardwareConcurrency <= 4;

  if (opts.manualMode === 'auto' && (opts.isMobile || opts.isSoftwareGl || lowCpu)) {
    return {
      tier: 'balanced',
      particleCount: opts.isMobile ? 180 : 280,
      enableThreeD: true,
      enableTilt: !opts.isMobile,
      enableCursor: !opts.isMobile,
      enableVideos: true,
      pixelRatioCap: 1,
    };
  }

  return {
    tier: 'high',
    particleCount: 520,
    enableThreeD: true,
    enableTilt: !opts.isMobile,
    enableCursor: !opts.isMobile,
    enableVideos: true,
    pixelRatioCap: 2,
  };
}

export function selectActiveVideoSection(ratios: Record<string, number>): string | null {
  let bestId: string | null = null;
  let bestRatio = 0.08;
  for (const [id, ratio] of Object.entries(ratios)) {
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestId = id;
    }
  }
  return bestId;
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeSectionScrollProgress(rectTop: number, rectHeight: number, viewportHeight: number): number {
  const travel = rectHeight - viewportHeight;
  if (travel <= 0 || viewportHeight <= 0) {
    return rectTop <= 0 ? 1 : 0;
  }
  return clampProgress(-rectTop / travel);
}

export function selectActiveBeatIndex(progress: number, beatCount: number): number {
  if (beatCount <= 1) return 0;
  const p = clampProgress(progress);
  return Math.min(beatCount - 1, Math.floor(p * beatCount));
}

export function interpolateMetricValue(target: number, progress: number, startAt = 0.05, endAt = 0.55): number {
  const p = clampProgress((progress - startAt) / Math.max(0.01, endAt - startAt));
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(target * eased);
}

