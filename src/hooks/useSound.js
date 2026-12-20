import { useCallback, useEffect, useRef } from 'react';

export const DEFAULT_SOUND_VOLUME = 0.3;

// One shared AudioContext and master gain for every key sound in the app.
let sharedCtx = null;
let masterGain = null;
let gestureBound = false;
let warnOnce = false;

function normalizeVolume(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return DEFAULT_SOUND_VOLUME;
  return Math.max(0, Math.min(1, number));
}

function warnSound(error) {
  if (warnOnce) return;
  warnOnce = true;
  try {
    console.warn('Keyscape: key sound could not play.', error);
  } catch {
    // Ignore logging errors too.
  }
}

function getContext() {
  if (typeof window === 'undefined') return null;
  if (sharedCtx && sharedCtx.state !== 'closed') return sharedCtx;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    const ctx = new AudioCtor();
    const gain = ctx.createGain();
    gain.gain.value = DEFAULT_SOUND_VOLUME;
    gain.connect(ctx.destination);
    sharedCtx = ctx;
    masterGain = gain;
    return ctx;
  } catch (error) {
    warnSound(error);
    return null;
  }
}

// Resume the shared context. Call this from a keydown or pointerdown so the
// browser counts it as a user gesture (needed by Safari and strict autoplay).
function unlockAudio() {
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      const result = ctx.resume();
      if (result && typeof result.catch === 'function') result.catch(() => {});
    }
  } catch (error) {
    warnSound(error);
  }
}

function bindUnlockListeners() {
  if (gestureBound || typeof window === 'undefined') return;
  gestureBound = true;
  const onGesture = () => {
    // Create/resume once on the first gesture, and again if the browser
    // suspends the context later (for example after a tab switch).
    if (!sharedCtx || sharedCtx.state === 'suspended') unlockAudio();
  };
  window.addEventListener('keydown', onGesture, true);
  window.addEventListener('pointerdown', onGesture, true);
}

function tone(ctx, out, freq, duration, type = 'sine', gain = 0.3, slideTo = null, delay = 0) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp);
  amp.connect(out);
  osc.start(t0);
  osc.stop(t0 + duration + 0.04);
}

function click(ctx, out, freq = 900, duration = 0.03, gain = 0.5) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter);
  filter.connect(amp);
  amp.connect(out);
  source.start();
}

function renderSound(ctx, out, kind, key) {
  if (kind === 'key') {
    const isSpace = key === ' ';
    click(ctx, out, isSpace ? 560 : 980, 0.032, isSpace ? 0.6 : 0.5);
    tone(ctx, out, isSpace ? 110 : 165, 0.04, 'triangle', 0.3, isSpace ? 80 : 120);
  } else if (kind === 'error') {
    // A lower, duller thud for a wrong key (below the key click pitch).
    click(ctx, out, 240, 0.05, 0.7);
    tone(ctx, out, 140, 0.19, 'sawtooth', 0.45, 92);
  } else if (kind === 'back') {
    click(ctx, out, 640, 0.028, 0.35);
    tone(ctx, out, 250, 0.045, 'triangle', 0.2, 180);
  } else if (kind === 'finish') {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
      tone(ctx, out, freq, 0.28, 'sine', 0.34, null, index * 0.095);
    });
  }
}

export function useSound(enabled, volume = DEFAULT_SOUND_VOLUME) {
  const enabledRef = useRef(enabled !== false);
  const volumeRef = useRef(normalizeVolume(volume));

  useEffect(() => {
    bindUnlockListeners();
  }, []);

  useEffect(() => {
    enabledRef.current = enabled !== false;
  }, [enabled]);

  useEffect(() => {
    volumeRef.current = normalizeVolume(volume);
    if (masterGain) {
      try {
        masterGain.gain.value = volumeRef.current;
      } catch (error) {
        warnSound(error);
      }
    }
  }, [volume]);

  const play = useCallback((kind, key) => {
    if (!enabledRef.current) return;
    try {
      const ctx = getContext();
      if (!ctx) return;
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const result = ctx.resume();
        if (result && typeof result.catch === 'function') result.catch(() => {});
      }
      if (masterGain) masterGain.gain.value = volumeRef.current;
      const out = masterGain || ctx.destination;
      renderSound(ctx, out, kind, key);
    } catch (error) {
      // A sound error must never block typing.
      warnSound(error);
    }
  }, []);

  return play;
}
