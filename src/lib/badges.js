import { LESSONS, SECTIONS } from '../data/lessons.js';

// Badges are simple rewards stored on this device. Nothing is sent anywhere.
export const BADGES = [
  { id: 'first-lesson', title: 'First lesson', hint: 'Finish your first lesson.' },
  { id: 'first-five', title: 'First 5 stars', hint: 'Earn 5 stars on any lesson.' },
  { id: 'section-done', title: 'Section finished', hint: 'Finish every lesson in one section.' },
  { id: 'streak-3', title: '3-day streak', hint: 'Practise on 3 days in a row.' },
];

export const BADGES_KEY = 'keyscape:badges:v1';

function dayKey(time) {
  const date = new Date(time);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Number of days in a row with at least one finished lesson, ending today or yesterday.
export function computeStreak(history, now = Date.now()) {
  const attempts = Array.isArray(history) ? history : [];
  const days = new Set(attempts.map((item) => dayKey(item.at)).filter(Boolean));
  if (!days.size) return 0;
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cursor.getTime()))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(dayKey(cursor.getTime()))) return 0;
  }
  let streak = 0;
  while (days.has(dayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeBadges({ progress, history }) {
  const safe = progress && typeof progress === 'object' ? progress : {};
  const completed = LESSONS.filter((lesson) => (safe[lesson.id]?.stars || 0) > 0).length;
  const hasFive = LESSONS.some((lesson) => (safe[lesson.id]?.stars || 0) >= 5);
  const finishedSections = SECTIONS.filter((section) => {
    const lessons = LESSONS.filter((lesson) => lesson.id >= section.range[0] && lesson.id <= section.range[1]);
    return lessons.length > 0 && lessons.every((lesson) => (safe[lesson.id]?.stars || 0) > 0);
  });
  const streak = computeStreak(history);
  const earned = {
    'first-lesson': completed > 0,
    'first-five': hasFive,
    'section-done': finishedSections.length > 0,
    'streak-3': streak >= 3,
  };
  const detail = {
    'first-lesson': completed > 0 ? `${completed} ${completed === 1 ? 'lesson' : 'lessons'} finished` : '',
    'first-five': hasFive ? 'A five-star run' : '',
    'section-done': finishedSections.length ? finishedSections.map((section) => section.title).join(', ') : '',
    'streak-3': streak >= 3 ? `${streak} days in a row` : '',
  };
  return {
    streak,
    badges: BADGES.map((badge) => ({ ...badge, earned: earned[badge.id], detail: detail[badge.id] })),
  };
}
