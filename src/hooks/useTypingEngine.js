import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { getLesson } from '../data/lessons.js';
import { calcAccuracy, calcWpm, earnStars } from '../lib/scoring.js';

// Longer gaps are pauses, not slow keys, so they are capped in per-key times.
const MAX_KEY_INTERVAL_MS = 2500;

function createState(lesson) {
  const chars = [...lesson.text].map((ch) => ({
    ch,
    status: 'pending',
    typed: '',
    hadError: false,
  }));
  return {
    lesson,
    chars,
    cursor: 0,
    started: false,
    finished: false,
    paused: false,
    startedAt: null,
    elapsedMs: 0,
    timeLimitMs: Math.max(0, Number(lesson.timeLimitMs) || 0),
    totalKeys: 0,
    errorKeys: 0,
    keyErrors: {},
    keyTimes: {},
    lastKeyAt: null,
    wrongPending: false,
    lastWrong: null,
    wrongOverride: null,
    press: null,
    retryPulse: 0,
    finishResult: null,
  };
}

// Accuracy counts each position once. Holding a wrong key, or fixing a letter
// with Backspace, never costs more than one mistake for that letter.
function positionStats(chars) {
  let attempted = 0;
  let errored = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const entry = chars[i];
    if (entry.hadError) errored += 1;
    if (entry.status !== 'pending') attempted += 1;
  }
  return { attempted, errored };
}

function elapsedOf(state, now = performance.now()) {
  if (!state.started) return 0;
  if (state.paused || state.startedAt == null) return state.elapsedMs;
  return Math.max(state.elapsedMs, now - state.startedAt);
}

// Keys that took clearly longer than the learner's average, slowest first.
function computeSlowKeys(keyTimes) {
  const entries = Object.entries(keyTimes || {})
    .filter(([, value]) => value && value.count >= 2)
    .map(([ch, value]) => ({ ch, avgMs: value.totalMs / value.count, count: value.count }));
  if (!entries.length) return [];
  const totalCount = entries.reduce((sum, item) => sum + item.count, 0);
  const totalMs = entries.reduce((sum, item) => sum + item.avgMs * item.count, 0);
  const overall = totalCount > 0 ? totalMs / totalCount : 0;
  if (overall <= 0) return [];
  return entries
    .filter((item) => item.avgMs > overall * 1.15)
    .sort((a, b) => b.avgMs - a.avgMs)
    .slice(0, 5)
    .map((item) => ({ ch: item.ch, avgMs: Math.round(item.avgMs), count: item.count }));
}

// Ends a lesson when the last letter is typed or when a timed test runs out.
function finishState(state, playRef, finishRef, { timedOut = false } = {}) {
  if (state.finished) return;
  state.finished = true;
  state.wrongPending = false;
  state.wrongOverride = null;
  const now = performance.now();
  const rawElapsed = state.startedAt != null ? Math.max(state.elapsedMs, now - state.startedAt) : state.elapsedMs;
  const limit = state.timeLimitMs;
  const elapsed = limit > 0 ? (timedOut ? limit : Math.min(Math.max(1000, rawElapsed), limit)) : Math.max(1000, rawElapsed);
  state.elapsedMs = elapsed;
  const { attempted, errored } = positionStats(state.chars);
  const wpm = calcWpm(state.cursor, elapsed);
  const accuracy = calcAccuracy(Math.max(1, attempted), errored);
  const stars = earnStars({ accuracy, wpm, section: state.lesson.section });
  const result = {
    lessonId: state.lesson.id,
    lessonNumber: state.lesson.id,
    lessonTitle: state.lesson.title,
    section: state.lesson.section,
    practice: Boolean(state.lesson.practice),
    wpm,
    accuracy,
    errors: errored,
    errorKeys: state.keyErrors,
    keyTimes: state.keyTimes,
    slowKeys: computeSlowKeys(state.keyTimes),
    elapsedMs: elapsed,
    stars,
    totalChars: state.chars.length,
    typedChars: state.cursor,
    timedOut: Boolean(timedOut && limit > 0),
  };
  state.finishResult = result;
  playRef.current?.('finish');
  finishRef.current?.(result);
}

export function useTypingEngine({ playSound, onFinish, initialLessonId }) {
  const [lesson, setLesson] = useState(() => getLesson(initialLessonId));
  const stateRef = useRef(null);
  if (!stateRef.current) stateRef.current = createState(lesson);

  const [, rerender] = useReducer((value) => value + 1, 0);
  const wrongTimerRef = useRef(null);
  const pressSeq = useRef(0);
  const wrongSeq = useRef(0);
  const playRef = useRef(playSound);
  const finishRef = useRef(onFinish);
  playRef.current = playSound;
  finishRef.current = onFinish;

  const clearWrongTimer = useCallback(() => {
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearWrongTimer, [clearWrongTimer]);

  const loadLesson = useCallback(
    (id, customLesson) => {
      const next = customLesson || getLesson(id);
      clearWrongTimer();
      stateRef.current = createState(next);
      setLesson(next);
      rerender();
    },
    [clearWrongTimer, rerender]
  );

  const restart = useCallback(() => {
    clearWrongTimer();
    stateRef.current = createState(stateRef.current.lesson);
    rerender();
  }, [clearWrongTimer, rerender]);

  const typeChar = useCallback(
    (rawKey) => {
      const state = stateRef.current;
      if (state.finished || state.paused) return;
      const key = rawKey === 'Spacebar' ? ' ' : rawKey;
      if (typeof key !== 'string' || [...key].length !== 1) return;

      const now = performance.now();
      if (!state.started) {
        state.started = true;
        state.startedAt = now;
        state.elapsedMs = 0;
        state.lastKeyAt = null;
      }

      // A timed test that already ran out ends before this key is counted.
      if (state.timeLimitMs > 0 && elapsedOf(state, now) >= state.timeLimitMs) {
        finishState(state, playRef, finishRef, { timedOut: true });
        rerender();
        return;
      }

      const target = state.chars[state.cursor];
      if (!target) return;

      const dt = state.lastKeyAt != null ? now - state.lastKeyAt : null;
      state.lastKeyAt = now;
      state.totalKeys += 1;
      const isCorrect = key === target.ch;
      state.press = { id: (pressSeq.current += 1), char: key, wrong: !isCorrect };

      if (isCorrect) {
        clearWrongTimer();
        if (dt != null && dt > 0) {
          const entry = state.keyTimes[target.ch] || (state.keyTimes[target.ch] = { totalMs: 0, count: 0 });
          entry.totalMs += Math.min(dt, MAX_KEY_INTERVAL_MS);
          entry.count += 1;
        }
        target.typed = key;
        target.status = target.hadError ? 'corrected' : 'correct';
        state.cursor += 1;
        state.wrongPending = false;
        state.wrongOverride = null;
        state.lastWrong = null;
        playRef.current?.('key', key);

        if (state.timeLimitMs > 0 && elapsedOf(state, now) >= state.timeLimitMs) {
          finishState(state, playRef, finishRef, { timedOut: true });
        } else if (state.cursor >= state.chars.length) {
          finishState(state, playRef, finishRef);
        }
        rerender();
        return;
      }

      // One mistake per letter: repeated wrong presses do not add errors.
      if (!target.hadError) {
        state.errorKeys += 1;
        state.keyErrors[target.ch] = (state.keyErrors[target.ch] || 0) + 1;
      }
      target.hadError = true;
      target.status = 'wrong';
      target.typed = key;
      state.wrongPending = true;
      state.lastWrong = { pressed: key, expected: target.ch };
      const wrongId = (wrongSeq.current += 1);
      state.wrongOverride = { id: wrongId, char: key };
      playRef.current?.('error');

      clearWrongTimer();
      wrongTimerRef.current = setTimeout(() => {
        const current = stateRef.current;
        if (current.wrongOverride && current.wrongOverride.id === wrongId) {
          current.wrongOverride = null;
          current.retryPulse += 1;
          rerender();
        }
      }, 640);

      rerender();
    },
    [clearWrongTimer, rerender]
  );

  // Pause the timer while a panel or the Workspace Explorer is open. Typed
  // progress and the current word stay exactly where they are.
  const setPaused = useCallback(
    (value) => {
      const state = stateRef.current;
      const next = Boolean(value);
      if (state.paused === next) return;
      if (state.finished || !state.started) {
        state.paused = next;
        return;
      }
      const now = performance.now();
      if (next) {
        state.elapsedMs = Math.max(state.elapsedMs, now - state.startedAt);
        state.startedAt = null;
      } else {
        state.startedAt = now - state.elapsedMs;
      }
      // A pause is not typing time, so the gap before the next key is ignored.
      state.lastKeyAt = null;
      state.paused = next;
      rerender();
    },
    [rerender]
  );

  // Backspace clears a wrong key or steps back. It is never a mistake.
  const backspace = useCallback(() => {
    const state = stateRef.current;
    if (state.finished || state.paused || !state.started) return;
    clearWrongTimer();

    if (state.wrongPending) {
      const target = state.chars[state.cursor];
      if (target) {
        target.status = 'pending';
        target.typed = '';
        target.hadError = true;
      }
      state.wrongPending = false;
      state.wrongOverride = null;
      state.lastWrong = null;
      state.retryPulse += 1;
      playRef.current?.('back');
      rerender();
      return;
    }

    if (state.cursor > 0) {
      state.cursor -= 1;
      const target = state.chars[state.cursor];
      target.status = 'pending';
      target.typed = '';
      state.retryPulse += 1;
      playRef.current?.('back');
      rerender();
    }
  }, [clearWrongTimer, rerender]);

  useEffect(() => {
    const state = stateRef.current;
    if (!state.started || state.finished) return undefined;
    const timer = setInterval(() => {
      const current = stateRef.current;
      if (current.started && !current.finished && !current.paused && current.startedAt != null) {
        current.elapsedMs = elapsedOf(current);
        if (current.timeLimitMs > 0 && current.elapsedMs >= current.timeLimitMs) {
          finishState(current, playRef, finishRef, { timedOut: true });
        }
        rerender();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [lesson, rerender, stateRef.current.started, stateRef.current.finished, stateRef.current.paused]);

  const state = stateRef.current;
  const elapsedMs = state.finished
    ? state.elapsedMs
    : state.started
      ? state.paused
        ? state.elapsedMs
        : Math.max(state.elapsedMs, performance.now() - state.startedAt)
      : 0;
  const wpm = elapsedMs >= 1500 || state.finished ? calcWpm(state.cursor, Math.max(elapsedMs, 1)) : 0;
  const { attempted, errored } = positionStats(state.chars);
  const accuracy = calcAccuracy(attempted, errored);
  const progress =
    state.timeLimitMs > 0 && state.started
      ? Math.min(1, elapsedMs / state.timeLimitMs)
      : state.chars.length
        ? Math.min(1, state.cursor / state.chars.length)
        : 0;
  const remainingMs = state.timeLimitMs > 0 && state.started && !state.finished ? Math.max(0, state.timeLimitMs - elapsedMs) : null;
  const expectedChar = state.finished ? null : (state.chars[state.cursor]?.ch ?? null);

  return {
    lesson,
    chars: state.chars,
    cursor: state.cursor,
    started: state.started,
    finished: state.finished,
    elapsedMs,
    remainingMs,
    wpm,
    accuracy,
    errors: state.errorKeys,
    progress,
    expectedChar,
    wrongPending: state.wrongPending,
    wrongOverride: state.wrongOverride,
    lastWrong: state.lastWrong,
    press: state.press,
    retryPulse: state.retryPulse,
    result: state.finishResult,
    typeChar,
    backspace,
    loadLesson,
    restart,
    setPaused,
  };
}
