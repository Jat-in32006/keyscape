import { LESSONS, SECTIONS } from '../data/lessons.js';

const FIRST_RUN_KEY = 'keyscape:firstrun:v1';

// The next lesson for a returning learner: the first lesson without a star,
// or lesson 1 when there is no progress. Never starts a lesson by itself.
export function getStartLessonId(progress) {
  const safe = progress && typeof progress === 'object' ? progress : {};
  const open = LESSONS.find((lesson) => !(safe[lesson.id]?.stars > 0));
  return open ? open.id : 1;
}

export function getCourseSummary(progress) {
  const safe = progress && typeof progress === 'object' ? progress : {};
  const completed = LESSONS.filter((lesson) => (safe[lesson.id]?.stars || 0) > 0).length;
  const totalStars = LESSONS.reduce((sum, lesson) => sum + (safe[lesson.id]?.stars || 0), 0);
  const bestWpm = LESSONS.reduce((best, lesson) => Math.max(best, safe[lesson.id]?.bestWpm || 0), 0);
  const nextId = getStartLessonId(safe);
  const nextLesson = LESSONS.find((lesson) => lesson.id === nextId) || LESSONS[0];
  return { completed, total: LESSONS.length, totalStars, bestWpm, nextLesson, returning: completed > 0 };
}

export function isFirstRunDone() {
  try {
    return localStorage.getItem(FIRST_RUN_KEY) === '1';
  } catch {
    return true;
  }
}

export function markFirstRunDone() {
  try {
    localStorage.setItem(FIRST_RUN_KEY, '1');
  } catch {
    // Storage is optional.
  }
}

export function clearFirstRunDone() {
  try {
    localStorage.removeItem(FIRST_RUN_KEY);
  } catch {
    // Storage is optional.
  }
}

// Suggests a starting lesson after the 1-minute check.
export function recommendStart(wpm, accuracy) {
  if (wpm < 15 || accuracy < 95) {
    return {
      lessonId: 1,
      reason: 'Start at lesson 1. Short lessons build your home-row habits first.',
    };
  }
  if (wpm <= 25) {
    const top = SECTIONS.find((section) => section.id === 'top') || SECTIONS[0];
    return {
      lessonId: top.range[0],
      reason: 'You know the keyboard basics. Start at the top row and add the upper keys.',
    };
  }
  const bottom = SECTIONS.find((section) => section.id === 'bottom') || SECTIONS[0];
  const caps = SECTIONS.find((section) => section.id === 'caps');
  return {
    lessonId: bottom.range[0],
    reason: `You already type well. Start at the bottom row, or jump to the capitals section (lesson ${caps ? caps.range[0] : 21}) and choose a lesson there.`,
  };
}
