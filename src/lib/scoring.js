// Star targets by course section. Accuracy is a percentage; WPM is only
// required for the fifth star so beginners can earn stars early.
export const STAR_TARGETS = {
  home: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 8 },
  top: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 12 },
  bottom: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 14 },
  caps: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 15 },
  mastery: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 25 },
  real: { three: 95, four: 97, fiveAcc: 98, fiveWpm: 25 },
};

// "Target speed" setting. Auto uses the five-star speed of each section.
export const TARGET_WPM_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: '15', label: '15' },
  { id: '25', label: '25' },
  { id: '40', label: '40' },
  { id: '60', label: '60' },
];

export function targetWpmFor(section, setting) {
  if (setting && setting !== 'auto') {
    const number = Number(setting);
    if (Number.isFinite(number) && number > 0) return Math.round(number);
  }
  return getStarTargets(section).fiveWpm;
}

export function getStarTargets(section) {
  return STAR_TARGETS[section] || STAR_TARGETS.home;
}

export function calcWpm(correctChars, elapsedMs) {
  if (!elapsedMs || elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.min(160, Math.max(0, Math.round(correctChars / 5 / minutes)));
}

export function calcAccuracy(totalKeys, errorKeys) {
  if (!totalKeys) return 100;
  return Math.max(0, Math.round(((totalKeys - errorKeys) / totalKeys) * 100));
}

export function earnStars({ accuracy, wpm, section }) {
  const target = getStarTargets(section);
  if (accuracy >= target.fiveAcc && wpm >= target.fiveWpm) return 5;
  if (accuracy >= target.four) return 4;
  if (accuracy >= target.three) return 3;
  if (accuracy >= 90) return 2;
  return 1;
}

// Exact requirement for a star level, used in the result modal.
export function starRequirement(stars, section) {
  const target = getStarTargets(section);
  if (stars >= 5) return `${target.fiveAcc}% accuracy and ${target.fiveWpm} WPM`;
  if (stars === 4) return `${target.four}% accuracy`;
  if (stars === 3) return `${target.three}% accuracy`;
  if (stars === 2) return '90% accuracy';
  return '';
}

// What the learner needs for the next star, or null at five stars.
export function nextStarGoal({ stars, section }) {
  if (stars >= 5) return null;
  const next = Math.min(5, Math.max(1, (stars || 0) + 1));
  return `${starRequirement(next, section)} for ${next} stars`;
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
