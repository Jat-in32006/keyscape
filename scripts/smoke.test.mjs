import test from 'node:test';
import assert from 'node:assert/strict';
import { getStartLessonId, getCourseSummary, recommendStart } from '../src/lib/progress.js';
import { calcWpm, calcAccuracy, earnStars, formatTime } from '../src/lib/scoring.js';
import { SECTIONS } from '../src/data/lessons.js';

test('start lesson is lesson 1 with no progress, then the first lesson without a star', () => {
  assert.equal(getStartLessonId({}), 1);
  assert.equal(getStartLessonId(null), 1);
  assert.equal(getStartLessonId({ 1: { stars: 2, bestWpm: 20 }, 2: { stars: 1, bestWpm: 22 } }), 3);
});

test('course summary reports real progress only', () => {
  const empty = getCourseSummary({});
  assert.equal(empty.returning, false);
  assert.equal(empty.completed, 0);
  assert.equal(empty.totalStars, 0);
  assert.equal(empty.bestWpm, 0);
  const some = getCourseSummary({ 1: { stars: 3, bestWpm: 24 }, 4: { stars: 2, bestWpm: 31 } });
  assert.equal(some.returning, true);
  assert.equal(some.completed, 2);
  assert.equal(some.totalStars, 5);
  assert.equal(some.bestWpm, 31);
  assert.equal(some.nextLesson.id, 2);
});

test('quick-check recommendation follows the WPM and accuracy rules', () => {
  assert.equal(recommendStart(10, 99).lessonId, 1);
  assert.equal(recommendStart(30, 90).lessonId, 1);
  assert.equal(recommendStart(34, 70).lessonId, 1);
  const top = SECTIONS.find((s) => s.id === 'top');
  const bottom = SECTIONS.find((s) => s.id === 'bottom');
  assert.equal(recommendStart(15, 95).lessonId, top.range[0]);
  assert.equal(recommendStart(25, 98).lessonId, top.range[0]);
  assert.equal(recommendStart(25.1, 96).lessonId, bottom.range[0]);
  assert.equal(recommendStart(60, 100).lessonId, bottom.range[0]);
});

test('scoring: WPM, accuracy and stars behave in the expected ranges', () => {
  assert.equal(calcWpm(100, 60000), 20);
  assert.equal(calcWpm(100, 30000), 40);
  assert.equal(calcWpm(100, 0), 0);
  assert.equal(calcAccuracy(100, 5), 95);
  assert.equal(calcAccuracy(100, 0), 100);
  assert.equal(calcAccuracy(0, 0), 100);
  assert.equal(formatTime(65000), '1:05');
  const low = earnStars({ accuracy: 70, wpm: 5, section: 'home' });
  const high = earnStars({ accuracy: 99, wpm: 60, section: 'home' });
  assert.ok(low >= 0 && low <= 5);
  assert.ok(high >= 0 && high <= 5);
  assert.ok(high > low, `expected higher stars for better typing (got ${low} and ${high})`);
});
