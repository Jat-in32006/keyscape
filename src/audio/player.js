// Smooth looping music player. One Audio element is reused, so only the
// active track is fetched. Fades are short and linear so track switches and
// pause/resume never click or cut abruptly.

const TICK_MS = 30;
const STEP = 0.055; // about 0.5 s for a full fade

export function createFocusPlayer({ onEnded } = {}) {
  let el = null;
  let currentId = null;
  let wantPlaying = false;
  let volume = 0.5;
  let muted = false;
  let ticker = null;
  let pendingTrack = null;
  let pendingWant = false;
  let onEndedCb = onEnded || null;
  let loadToken = 0;

  function targetVolume() {
    return muted ? 0 : Math.max(0, Math.min(1, volume));
  }

  function ensureElement() {
    if (el) return el;
    el = new Audio();
    el.preload = 'none';
    el.loop = true;
    el.playsInline = true;
    el.volume = 0;
    el.style.display = 'none';
    el.dataset.keyscapeFocusAudio = 'true';
    if (typeof document !== 'undefined' && document.body) document.body.appendChild(el);
    el.addEventListener('ended', () => {
      if (!el.loop && wantPlaying) {
        wantPlaying = false;
        onEndedCb?.();
      }
    });
    return el;
  }

  function stopTicker() {
    if (ticker) {
      clearInterval(ticker);
      ticker = null;
    }
  }

  function startTicker() {
    if (ticker) return;
    ticker = setInterval(tick, TICK_MS);
  }

  function safePlay() {
    if (!el) return;
    const played = el.play();
    if (played?.catch) {
      played.catch(() => {
        // Browser blocked playback or the source was replaced mid-play.
        if (el && el.paused && wantPlaying) {
          wantPlaying = false;
          onEndedCb?.();
        }
      });
    }
  }

  function loadTrack(track) {
    loadToken += 1;
    if (!track) {
      currentId = null;
      pendingTrack = null;
      wantPlaying = false;
      stopTicker();
      if (el) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
      return;
    }
    const audio = ensureElement();
    const same = currentId === track.id && audio.getAttribute('src') === track.file;
    currentId = track.id;
    audio.loop = Boolean(track.loop);
    if (!same) {
      audio.pause();
      audio.src = track.file;
      audio.load();
      audio.volume = 0;
    }
  }

  function beginTrack(track) {
    loadTrack(track);
    wantPlaying = true;
    const audio = ensureElement();
    audio.volume = 0;
    safePlay();
    startTicker();
  }

  function tick() {
    if (!el) return;
    const target = wantPlaying ? targetVolume() : 0;
    const diff = target - el.volume;
    if (Math.abs(diff) <= STEP) el.volume = target;
    else el.volume = Math.max(0, Math.min(1, el.volume + Math.sign(diff) * STEP));

    if (!wantPlaying && el.volume <= 0.001) {
      el.pause();
      if (pendingTrack) {
        const next = pendingTrack;
        const resume = pendingWant;
        pendingTrack = null;
        pendingWant = false;
        if (resume) {
          beginTrack(next);
          return;
        }
        loadTrack(next);
      }
      if (!wantPlaying && !pendingTrack) stopTicker();
    }
  }

  function setTrack(track) {
    if (!track) {
      loadTrack(null);
      return;
    }
    if (track.id === currentId) {
      if (el) el.loop = Boolean(track.loop);
      return;
    }
    if (wantPlaying) {
      // Fade the old track out first, then start the new one.
      pendingTrack = track;
      pendingWant = true;
      wantPlaying = false;
      startTicker();
      return;
    }
    if (pendingTrack) {
      pendingTrack = track;
      return;
    }
    loadTrack(track);
  }

  function setPlaying(playing) {
    if (pendingTrack) {
      pendingWant = Boolean(playing);
      return;
    }
    if (playing) {
      if (!currentId) return;
      wantPlaying = true;
      ensureElement();
      if (el.volume === 0) el.volume = 0;
      safePlay();
      startTicker();
    } else {
      wantPlaying = false;
      startTicker();
    }
  }

  function setVolume(value) {
    const next = Math.max(0, Math.min(1, Number(value) || 0));
    if (next === volume) return;
    volume = next;
    if (wantPlaying) startTicker();
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (wantPlaying) startTicker();
  }

  function dispose() {
    loadToken += 1;
    stopTicker();
    pendingTrack = null;
    wantPlaying = false;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
      el.remove();
      el = null;
    }
    currentId = null;
  }

  return { setTrack, setPlaying, setVolume, setMuted, dispose, targetVolume, _debug: () => ({ currentId, wantPlaying, volume, muted, pending: pendingTrack?.id || null }) };
}
