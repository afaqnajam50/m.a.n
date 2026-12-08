import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampProgress,
  computeSectionScrollProgress,
  formatProjectCount,
  interpolateMetricValue,
  parseSkillTags,
  resolvePerformanceBudget,
  sanitizeFilename,
  selectActiveBeatIndex,
  selectActiveVideoSection,
  validateAttachmentFile,
  validateAuthInput,
  validateImageFile,
  validateLiveUrl,
  validateOptionalUrl,
  validateSoftwareFile,
} from './portfolioLogic';

test('validateLiveUrl accepts https/http and rejects invalid protocols', () => {
  assert.equal(validateLiveUrl('https://afaq1406.github.io/Khalid-sanitary-store/').valid, true);
  assert.equal(validateLiveUrl('http://localhost:3000').valid, true);
  assert.equal(validateLiveUrl('javascript:alert(1)').valid, false);
  assert.equal(validateLiveUrl('not-a-url').valid, false);
  assert.equal(validateLiveUrl('   ').valid, false);
});

test('validateOptionalUrl allows empty string and validates non-empty URLs', () => {
  assert.deepEqual(validateOptionalUrl('   '), { valid: true, href: '' });
  assert.equal(validateOptionalUrl('https://example.com').valid, true);
  assert.equal(validateOptionalUrl('ftp://example.com').valid, false);
});

test('validateImageFile enforces image MIME type and 5 MB limit', () => {
  assert.equal(validateImageFile(null).valid, false);
  assert.equal(validateImageFile({ type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/png', size: 6 * 1024 * 1024 }).valid, false);
  assert.equal(validateImageFile({ type: 'image/webp', size: 2 * 1024 * 1024 }).valid, true);
});

test('validateAttachmentFile enforces 10 MB limit when present', () => {
  assert.equal(validateAttachmentFile(null).valid, true);
  assert.equal(validateAttachmentFile({ size: 11 * 1024 * 1024 }).valid, false);
  assert.equal(validateAttachmentFile({ size: 5 * 1024 * 1024 }).valid, true);
});

test('validateSoftwareFile enforces presence and 100 MB limit', () => {
  assert.equal(validateSoftwareFile(null).valid, false);
  assert.equal(validateSoftwareFile({ size: 101 * 1024 * 1024 }).valid, false);
  assert.equal(validateSoftwareFile({ size: 25 * 1024 * 1024 }).valid, true);
});

test('validateAuthInput enforces email format and signup password length', () => {
  assert.equal(validateAuthInput('bad-email', '12345678', true).valid, false);
  assert.equal(validateAuthInput('user@example.com', '12345', true).valid, false);
  assert.equal(validateAuthInput('user@example.com', '12345678', true).valid, true);
  assert.equal(validateAuthInput('user@example.com', '', false).valid, false);
  assert.equal(validateAuthInput('user@example.com', 'pass', false).valid, true);
});

test('parseSkillTags splits, trims, filters empty, and caps count', () => {
  assert.deepEqual(parseSkillTags(' HTML, CSS , , JavaScript , React '), ['HTML', 'CSS', 'JavaScript', 'React']);
  assert.equal(parseSkillTags('a,b,c,d,e,f,g,h,i,j', 8).length, 8);
});

test('formatProjectCount zero-pads numbers properly', () => {
  assert.equal(formatProjectCount(3), '03');
  assert.equal(formatProjectCount(12), '12');
  assert.equal(formatProjectCount(-2), '00');
});

test('sanitizeFilename replaces unsafe characters', () => {
  assert.equal(sanitizeFilename('my file (1).png'), 'my_file__1_.png');
});

test('resolvePerformanceBudget scales down for eco, mobile, and software WebGL', () => {
  const eco = resolvePerformanceBudget({
    isMobile: false,
    prefersReducedMotion: false,
    isSoftwareGl: false,
    manualMode: 'eco',
  });
  assert.equal(eco.tier, 'eco');
  assert.equal(eco.enableTilt, false);
  assert.equal(eco.pixelRatioCap, 1);

  const software = resolvePerformanceBudget({
    isMobile: false,
    prefersReducedMotion: false,
    isSoftwareGl: true,
    manualMode: 'auto',
  });
  assert.equal(software.tier, 'balanced');
  assert.equal(software.pixelRatioCap, 1);

  const high = resolvePerformanceBudget({
    isMobile: false,
    prefersReducedMotion: false,
    isSoftwareGl: false,
    hardwareConcurrency: 8,
    manualMode: 'auto',
  });
  assert.equal(high.tier, 'high');
  assert.equal(high.particleCount, 520);
});

test('selectActiveVideoSection picks highest-visibility section above threshold', () => {
  assert.equal(selectActiveVideoSection({ hero: 0.05, about: 0.02 }), null);
  assert.equal(selectActiveVideoSection({ hero: 0.25, about: 0.72, skills: 0.1 }), 'about');
});

test('scroll choreography helpers compute progress, beat index, and metric count accurately', () => {
  assert.equal(clampProgress(-0.4), 0);
  assert.equal(clampProgress(1.8), 1);
  assert.equal(computeSectionScrollProgress(0, 1800, 900), 0);
  assert.equal(computeSectionScrollProgress(-450, 1800, 900), 0.5);
  assert.equal(computeSectionScrollProgress(-900, 1800, 900), 1);
  assert.equal(selectActiveBeatIndex(0.05, 3), 0);
  assert.equal(selectActiveBeatIndex(0.5, 3), 1);
  assert.equal(selectActiveBeatIndex(0.95, 3), 2);
  assert.equal(interpolateMetricValue(100, 0.05), 0);
  assert.equal(interpolateMetricValue(100, 0.6), 100);
});

