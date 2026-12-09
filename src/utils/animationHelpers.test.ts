import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAnimatedStat,
  getEntranceVariants,
  getSpeedTiming,
  getStaggerDelay,
  isValidAnimationSpeed,
  isValidEntranceEffect,
  isValidHeroImageEffect,
  isValidLoadingEffect,
  normalizeSiteConfig,
  parseStatTarget,
} from './animationHelpers';
import { DEFAULT_SCHOOL_DATA } from '../data/seedData';

test('animation type guards accept valid options and reject unknown strings', () => {
  assert.equal(isValidLoadingEffect('preloader-spinner'), true);
  assert.equal(isValidLoadingEffect('skeleton-screen'), true);
  assert.equal(isValidLoadingEffect('progress-bar'), true);
  assert.equal(isValidLoadingEffect('curtain-reveal'), true);
  assert.equal(isValidLoadingEffect('bogus-loader'), false);

  assert.equal(isValidEntranceEffect('slide-up'), true);
  assert.equal(isValidEntranceEffect('blur-reveal'), true);
  assert.equal(isValidEntranceEffect('flip-3d'), false);

  assert.equal(isValidHeroImageEffect('ken-burns'), true);
  assert.equal(isValidHeroImageEffect('blur-up'), true);
  assert.equal(isValidHeroImageEffect('pixelate'), false);

  assert.equal(isValidAnimationSpeed('cepat'), true);
  assert.equal(isValidAnimationSpeed('normal'), true);
  assert.equal(isValidAnimationSpeed('lambat'), true);
  assert.equal(isValidAnimationSpeed('instant'), false);
});

test('getSpeedTiming and getStaggerDelay compute bounded progressive delays', () => {
  assert.deepEqual(getSpeedTiming('cepat'), { duration: 0.28, staggerStep: 0.045 });
  assert.deepEqual(getSpeedTiming('normal'), { duration: 0.48, staggerStep: 0.075 });
  assert.deepEqual(getSpeedTiming('lambat'), { duration: 0.7, staggerStep: 0.11 });

  assert.equal(getStaggerDelay(0, true, 'normal'), 0);
  assert.equal(getStaggerDelay(2, true, 'normal'), 0.15);
  assert.equal(getStaggerDelay(2, false, 'normal'), 0);
  // Caps at maxItems (default 6) so long lists do not stall
  assert.equal(getStaggerDelay(20, true, 'normal', 6), getStaggerDelay(6, true, 'normal', 6));
});

test('getEntranceVariants returns compositor-only animations and disables motion when requested', () => {
  const slideUp = getEntranceVariants('slide-up', false);
  assert.equal(slideUp.initial.opacity, 0);
  assert.equal(slideUp.initial.y, 22);
  assert.equal(slideUp.animate.opacity, 1);
  assert.equal(slideUp.animate.y, 0);

  const reduced = getEntranceVariants('zoom-in', true);
  assert.equal(reduced.initial.opacity, 1);
  assert.equal(reduced.initial.scale, 1);
});

test('parseStatTarget and formatAnimatedStat preserve Indonesian number formats and units', () => {
  const students = parseStatTarget('1.480');
  assert.equal(students.hasNumber, true);
  assert.equal(students.numericValue, 1480);
  assert.equal(students.useThousandsDot, true);
  assert.equal(formatAnimatedStat(0.5, students, '1.480'), '740');
  assert.equal(formatAnimatedStat(1, students, '1.480'), '1.480');

  const employment = parseStatTarget('94%');
  assert.equal(formatAnimatedStat(0.5, employment, '94%'), '47%');
  assert.equal(formatAnimatedStat(1, employment, '94%'), '94%');

  const partners = parseStatTarget('68 Mitra');
  assert.equal(formatAnimatedStat(1, partners, '68 Mitra'), '68 Mitra');
});

test('normalizeSiteConfig backfills missing animation defaults safely', () => {
  const normalized = normalizeSiteConfig(
    {
      schoolName: 'SMK Test',
      animLoadingEffect: 'invalid-effect' as never,
    },
    DEFAULT_SCHOOL_DATA.config
  );
  assert.equal(normalized.schoolName, 'SMK Test');
  assert.equal(normalized.animLoadingEffect, 'skeleton-screen');
  assert.equal(normalized.animEntranceEffect, 'slide-up');
  assert.equal(normalized.animScrollProgressEnabled, true);
});
