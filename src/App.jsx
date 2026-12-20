import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CertificateModal from './components/CertificateModal.jsx';
import FocusAudioLibrary from './components/FocusAudioLibrary.jsx';
import FirstRunIntro from './components/FirstRunIntro.jsx';
import Header from './components/Header.jsx';
import Home from './components/Home.jsx';
import IntroOverlay from './components/IntroOverlay.jsx';
import LessonDrawer from './components/LessonDrawer.jsx';
import PhoneNotice from './components/PhoneNotice.jsx';
import PracticePanel from './components/PracticePanel.jsx';
import ResultModal from './components/ResultModal.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import StatsPanel from './components/StatsPanel.jsx';
import World3D from './components/World3D.jsx';
import WorkspaceExplorer from './components/WorkspaceExplorer.jsx';
import {
  COURSE_TITLE,
  LESSONS,
  WEAK_KEY_LESSON_ID,
  buildCustomLesson,
  buildTimedTest,
  getFirstIncompleteLesson,
  getWeakKeys,
  makeWeakKeyLesson,
} from './data/lessons.js';
import { BADGES_KEY, computeBadges } from './lib/badges.js';
import { TARGET_WPM_OPTIONS } from './lib/scoring.js';
import { getCourseSummary, isFirstRunDone, markFirstRunDone } from './lib/progress.js';
import { getAudioTrack, normalizeAudioTrack } from './audio/library.js';
import { useAmbience } from './hooks/useAmbience.js';
import { useFocusAudio } from './hooks/useFocusAudio.js';
import { useSound } from './hooks/useSound.js';
import { VIEW_LAYOUTS, WEATHER_LABELS, getWorkspace, normalizeWorkspace } from './three/workspaces/manifest.js';
import { useTypingEngine } from './hooks/useTypingEngine.js';
import { FINGERS, getGuideCopy, getKeyInfo } from './lib/keyboard.js';
import { normalizeLook, normalizeTheme, resolveTheme, setLook, setTheme } from './theme.js';

const PROGRESS_KEY = 'keyscape:progress:v1';
const SETTINGS_KEY = 'keyscape:settings:v1';
const HISTORY_KEY = 'keyscape:history:v1';
const LIBRARY_KEY = 'keyscape:workspaces:v1';
const AUDIO_KEY = 'keyscape:audio:v1';
const KEYS_KEY = 'keyscape:keys:v1';
const INTRO_KEY = 'keyscape:intro:v1';
const MAX_HISTORY = 40;

// Older builds stored data under "typeclub:". Copy it once to the new keys.
const LEGACY_STORAGE = {
  [PROGRESS_KEY]: 'typeclub:progress:v1',
  [SETTINGS_KEY]: 'typeclub:settings:v1',
  [HISTORY_KEY]: 'typeclub:history:v1',
  [LIBRARY_KEY]: 'typeclub:workspaces:v1',
  [AUDIO_KEY]: 'typeclub:audio:v1',
};
try {
  Object.entries(LEGACY_STORAGE).forEach(([key, legacyKey]) => {
    if (localStorage.getItem(key) == null && localStorage.getItem(legacyKey) != null) {
      localStorage.setItem(key, localStorage.getItem(legacyKey));
    }
  });
} catch {
  // Storage is optional.
}

function hasSeenIntro() {
  try {
    return localStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

function loadKeyStats() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEYS_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    const clean = {};
    Object.entries(parsed).forEach(([ch, value]) => {
      const errors = Math.max(0, Math.round(Number(value?.errors) || 0));
      const count = Math.max(0, Math.round(Number(value?.count) || 0));
      const totalMs = Math.max(0, Math.round(Number(value?.totalMs) || 0));
      if (errors > 0 || count > 0) clean[ch] = { errors, count, totalMs: count > 0 ? totalMs : 0 };
    });
    return clean;
  } catch {
    return {};
  }
}

function saveKeyStats(value) {
  try {
    localStorage.setItem(KEYS_KEY, JSON.stringify(value));
  } catch {
    // Storage is optional.
  }
}

function loadBadgeRecords() {
  try {
    const parsed = JSON.parse(localStorage.getItem(BADGES_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveBadgeRecords(value) {
  try {
    localStorage.setItem(BADGES_KEY, JSON.stringify(value));
  } catch {
    // Storage is optional.
  }
}

const DEFAULT_SETTINGS = {
  targetWpm: 'auto',
  sound: true,
  soundVolume: 0.3,
  hands: true,
  bones: true,
  calm: false,
  keyboard: true,
  fontScale: 'medium',
  theme: 'auto',
  look: 'desk',
  workspace: 'bedroom',
  weather: 'auto',
  layout: 'standard',
  quality: 'balanced',
  ambience: true,
  audioTrack: '',
  musicVolume: 0.5,
  envVolume: 0.7,
  musicMuted: false,
};
const LAYOUT_IDS = ['standard', 'immersive', 'focus'];
const QUALITY_IDS = ['low', 'balanced', 'high'];
const WEATHER_IDS = Object.keys(WEATHER_LABELS);

const FONT_SCALES = {
  small: 0.86,
  medium: 1,
  large: 1.16,
};

function loadProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    const safe = parsed && typeof parsed === 'object' ? parsed : {};
    return {
      ...DEFAULT_SETTINGS,
      ...safe,
      fontScale: FONT_SCALES[safe.fontScale] ? safe.fontScale : 'medium',
      theme: normalizeTheme(safe.theme),
      look: normalizeLook(safe.look),
      workspace: normalizeWorkspace(safe.workspace),
      weather: WEATHER_IDS.includes(safe.weather) ? safe.weather : 'auto',
      layout: LAYOUT_IDS.includes(safe.layout) ? safe.layout : 'standard',
      quality: QUALITY_IDS.includes(safe.quality) ? safe.quality : 'balanced',
      targetWpm: TARGET_WPM_OPTIONS.some((item) => item.id === safe.targetWpm) ? safe.targetWpm : 'auto',
      sound: safe.sound !== false,
      soundVolume: clampUnit(safe.soundVolume, 0.3),
      ambience: safe.ambience !== false,
      bones: safe.bones !== false,
      calm: Boolean(safe.calm),
      audioTrack: normalizeAudioTrack(safe.audioTrack),
      musicVolume: clampUnit(safe.musicVolume, 0.5),
      envVolume: clampUnit(safe.envVolume, 0.7),
      musicMuted: Boolean(safe.musicMuted),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function clampUnit(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(1, number));
}

function loadAudioLibrary() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUDIO_KEY) || '{}');
    const favorites = Array.isArray(parsed?.favorites) ? parsed.favorites.filter((id) => Boolean(getAudioTrack(id))) : [];
    return { favorites };
  } catch {
    return { favorites: [] };
  }
}

function saveAudioLibrary(value) {
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(value));
  } catch {
    // Storage is optional.
  }
}

function loadLibrary() {
  const empty = { current: 'bedroom', favorites: [], recent: [] };
  try {
    const parsed = JSON.parse(localStorage.getItem(LIBRARY_KEY) || '{}');
    const clean = (list) => (Array.isArray(list) ? list.filter((id) => typeof id === 'string').slice(0, 12) : []);
    return { current: normalizeWorkspace(parsed?.current), favorites: clean(parsed?.favorites), recent: clean(parsed?.recent).slice(0, 6) };
  } catch {
    return empty;
  }
}

function saveLibrary(value) {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(value));
  } catch {
    // Storage is optional.
  }
}

export default function App() {
  const [progress, setProgress] = useState(loadProgress);
  const [history, setHistory] = useState(loadHistory);
  const [settings, setSettings] = useState(loadSettings);
  const theme = resolveTheme(settings.theme);
  const look = normalizeLook(settings.look);
  setTheme(theme);
  setLook(look);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [inputFocused, setInputFocused] = useState(true);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [audioLibraryOpen, setAudioLibraryOpen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [workspaceStatus, setWorkspaceStatus] = useState({ loading: true, id: settings.workspace, error: null });
  const [exploreCmd, setExploreCmd] = useState(null);
  const [library, setLibrary] = useState(loadLibrary);
  const [audioLibrary, setAudioLibrary] = useState(loadAudioLibrary);
  const [keyStats, setKeyStats] = useState(loadKeyStats);
  const [badgeRecords, setBadgeRecords] = useState(loadBadgeRecords);
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());
  const [view, setView] = useState(() => {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    return !raw || raw === 'home' || raw === 'course' || raw === 'practice' ? 'home' : 'lesson';
  });
  const [introOpen, setIntroOpen] = useState(false);
  const focusInput = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
  }, []);
  const closeHomeOverlay = useCallback(() => {
    if (window.location.hash && window.location.hash !== '#home') {
      window.location.hash = '#home';
    } else {
      setDrawerOpen(false);
      setPracticeOpen(false);
    }
  }, []);
  const keyStatsRef = useRef(keyStats);
  keyStatsRef.current = keyStats;
  const initialLessonIdRef = useRef(null);
  if (initialLessonIdRef.current == null) {
    const rawId = Number((window.location.hash || '').replace(/^#lesson\//, ''));
    initialLessonIdRef.current = Number.isFinite(rawId) && rawId > 0 ? rawId : getFirstIncompleteLesson(progress);
  }
  const workspace = getWorkspace(normalizeWorkspace(settings.workspace));
  const audioTrack = getAudioTrack(settings.audioTrack);
  const resolvedWeather =
    settings.weather === 'auto' || !workspace.weather.options.includes(settings.weather)
      ? workspace.weather.default
      : settings.weather;

  const textareaRef = useRef(null);
  const focusTimerRef = useRef(null);
  const soundOn = settings.sound !== false;
  const playSound = useSound(soundOn, settings.soundVolume ?? 0.3);

  const handleFinish = useCallback((finishResult) => {
    // Practice runs do not change lesson stars or the attempt history.
    if (!finishResult.practice) {
      setProgress((previous) => {
        const old = previous[finishResult.lessonId] || { stars: 0, bestWpm: 0, bestAccuracy: 0 };
        const next = {
          ...previous,
          [finishResult.lessonId]: {
            stars: Math.max(old.stars || 0, finishResult.stars),
            bestWpm: Math.max(old.bestWpm || 0, finishResult.wpm),
            bestAccuracy: Math.max(old.bestAccuracy || 0, finishResult.accuracy),
          },
        };
        try {
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
        } catch {
          // Storage is optional.
        }
        return next;
      });
      const attempt = {
        lessonId: finishResult.lessonId,
        lessonTitle: finishResult.lessonTitle,
        wpm: finishResult.wpm,
        accuracy: finishResult.accuracy,
        errors: finishResult.errors,
        stars: finishResult.stars,
        elapsedMs: finishResult.elapsedMs,
        at: Date.now(),
      };
      setHistory((previous) => {
        const next = [attempt, ...previous].slice(0, MAX_HISTORY);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Storage is optional.
        }
        return next;
      });
    }
    // Learn per-key errors and press times from every run, practice included.
    const finishErrors = finishResult.errorKeys || {};
    const finishTimes = finishResult.keyTimes || {};
    const touched = Array.from(new Set([...Object.keys(finishErrors), ...Object.keys(finishTimes)]));
    if (touched.length) {
      const nextStats = { ...keyStatsRef.current };
      touched.forEach((ch) => {
        const old = nextStats[ch] || { errors: 0, count: 0, totalMs: 0 };
        const errors = (old.errors || 0) + (finishErrors[ch] || 0);
        const count = (old.count || 0) + (finishTimes[ch]?.count || 0);
        const totalMs = Math.round((old.totalMs || 0) + (finishTimes[ch]?.totalMs || 0));
        if (errors > 0 || count > 0) nextStats[ch] = { errors, count, totalMs };
      });
      keyStatsRef.current = nextStats;
      setKeyStats(nextStats);
      saveKeyStats(nextStats);
    }
    setResult(finishResult);
    setInputFocused(false);
  }, []);

  const engine = useTypingEngine({
    playSound,
    onFinish: handleFinish,
    initialLessonId: initialLessonIdRef.current,
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage is optional.
    }
  }, [settings]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'evening' ? '#172A27' : '#F2F6F5');
  }, [theme]);

  const weakKeys = useMemo(() => getWeakKeys(keyStats, 4), [keyStats]);
  const badgeInfo = useMemo(() => computeBadges({ progress, history }), [progress, history]);
  const badges = useMemo(
    () => badgeInfo.badges.map((badge) => ({ ...badge, earnedAt: badgeRecords[badge.id]?.earnedAt || null })),
    [badgeInfo, badgeRecords]
  );
  const certificateScores = useMemo(() => {
    const records = Object.values(progress || {});
    return {
      wpm: Math.max(history.reduce((best, item) => Math.max(best, item.wpm || 0), 0), ...records.map((item) => item?.bestWpm || 0), 0),
      accuracy: Math.max(history.reduce((best, item) => Math.max(best, item.accuracy || 0), 0), ...records.map((item) => item?.bestAccuracy || 0), 0),
    };
  }, [history, progress]);

  // Save the first time each badge is earned. Badges stay on this device.
  useEffect(() => {
    const now = Date.now();
    const next = { ...badgeRecords };
    let changed = false;
    badgeInfo.badges.forEach((badge) => {
      if (badge.earned && !next[badge.id]) {
        next[badge.id] = { earnedAt: now };
        changed = true;
      }
    });
    if (changed) {
      setBadgeRecords(next);
      saveBadgeRecords(next);
    }
  }, [badgeInfo, badgeRecords]);

  const paused = view === 'home' || drawerOpen || settingsOpen || statsOpen || explorerOpen || audioLibraryOpen || practiceOpen || certificateOpen || Boolean(result) || showIntro || introOpen;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  // Freeze the lesson timer while overlays are open and keep ambience in sync
  // with the active workspace, weather, theme and mute switch.
  useEffect(() => {
    engine.setPaused(paused);
  }, [engine.setPaused, paused]);

  // Hash routes: "#home" (default), "#course" and "#practice" open overlays on
  // the home screen; "#lesson/<id>" opens that lesson. Browser Back works.
  useEffect(() => {
    const onHash = () => {
      const raw = (window.location.hash || '#home').replace(/^#/, '');
      const next =
        !raw || raw === 'home' || raw === 'course' || raw === 'practice'
          ? 'home'
          : raw.startsWith('lesson/')
            ? 'lesson'
            : 'home';
      setView(next);
      setShowIntro(false);
      setSettingsOpen(false);
      setStatsOpen(false);
      if (next === 'home') {
        setDrawerOpen(raw === 'course');
        setPracticeOpen(raw === 'practice');
        setResult(null);
        setIntroOpen(false);
      } else {
        setDrawerOpen(false);
        setPracticeOpen(false);
        setCertificateOpen(false);
        const id = Number(raw.split('/')[1]);
        if (Number.isFinite(id) && id > 0 && id !== engine.lesson.id) {
          const custom = id === WEAK_KEY_LESSON_ID ? makeWeakKeyLesson(keyStatsRef.current) : null;
          engine.loadLesson(id, custom);
        }
        setTimeout(() => focusInput(), 90);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [engine.loadLesson, engine.lesson.id, focusInput]);
  useAmbience({
    enabled: settings.ambience !== false,
    workspace,
    weather: resolvedWeather,
    theme,
    volume: settings.envVolume ?? 0.7,
  });
  useFocusAudio({
    track: audioTrack,
    playing: audioPlaying && Boolean(audioTrack),
    volume: settings.musicVolume ?? 0.5,
    muted: Boolean(settings.musicMuted),
    onEnded: () => setAudioPlaying(false),
  });

  useEffect(() => {
    const timer = setTimeout(() => focusInput(), 180);
    return () => {
      clearTimeout(timer);
      clearTimeout(focusTimerRef.current);
    };
  }, [focusInput]);

  const selectLesson = useCallback(
    (id) => {
      clearTimeout(focusTimerRef.current);
      setResult(null);
      setDrawerOpen(false);
      setSettingsOpen(false);
      setPracticeOpen(false);
      setCertificateOpen(false);
      setShowIntro(false);
      const custom = Number(id) === WEAK_KEY_LESSON_ID ? makeWeakKeyLesson(keyStatsRef.current) : null;
      engine.loadLesson(id, custom);
      if (window.location.hash !== `#lesson/${id}`) window.location.hash = `#lesson/${id}`;
      focusTimerRef.current = setTimeout(() => focusInput(), 90);
    },
    [engine.loadLesson, focusInput]
  );

  const dismissIntro = useCallback(() => {
    setShowIntro(false);
    try {
      localStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Storage is optional.
    }
    focusTimerRef.current = setTimeout(() => focusInput(), 90);
  }, [focusInput]);

  const startFromIntro = useCallback(() => {
    dismissIntro();
    selectLesson(getFirstIncompleteLesson(progress));
  }, [dismissIntro, selectLesson, progress]);

  const openIntro = useCallback(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    setStatsOpen(false);
    setExplorerOpen(false);
    setShowIntro(true);
  }, []);

  const restartLesson = useCallback(() => {
    setResult(null);
    engine.restart();
    focusInput();
  }, [engine.restart, focusInput]);

  const openPractice = useCallback(() => {
    setDrawerOpen(false);
    setStatsOpen(false);
    setSettingsOpen(false);
    setExplorerOpen(false);
    setAudioLibraryOpen(false);
    setResult(null);
    setPracticeOpen(true);
  }, []);

  const closePractice = useCallback(() => {
    setPracticeOpen(false);
    setTimeout(() => focusInput(), 90);
  }, [focusInput]);

  const startPracticeTest = useCallback(
    (minutes) => {
      clearTimeout(focusTimerRef.current);
      setResult(null);
      setPracticeOpen(false);
      setDrawerOpen(false);
      const practiceLesson = buildTimedTest(minutes);
      engine.loadLesson(practiceLesson.id, practiceLesson);
      focusTimerRef.current = setTimeout(() => focusInput(), 90);
    },
    [engine.loadLesson, focusInput]
  );

  const startPracticeText = useCallback(
    (text) => {
      const practiceLesson = buildCustomLesson(text);
      if (!practiceLesson) return;
      clearTimeout(focusTimerRef.current);
      setResult(null);
      setPracticeOpen(false);
      setDrawerOpen(false);
      engine.loadLesson(practiceLesson.id, practiceLesson);
      focusTimerRef.current = setTimeout(() => focusInput(), 90);
    },
    [engine.loadLesson, focusInput]
  );

  const openCertificate = useCallback(() => {
    setResult(null);
    setStatsOpen(false);
    setPracticeOpen(false);
    setCertificateOpen(true);
  }, []);

  const closeCertificate = useCallback(() => {
    setCertificateOpen(false);
    setTimeout(() => focusInput(), 90);
  }, [focusInput]);

  const closePanels = useCallback(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    setStatsOpen(false);
    setAudioLibraryOpen(false);
    setTimeout(() => focusInput(), 90);
  }, [focusInput]);

  const openDrawer = useCallback(() => {
    setSettingsOpen(false);
    setStatsOpen(false);
    setAudioLibraryOpen(false);
    setDrawerOpen(true);
  }, []);

  const openSettings = useCallback(() => {
    setDrawerOpen(false);
    setStatsOpen(false);
    setExplorerOpen(false);
    setAudioLibraryOpen(false);
    setSettingsOpen(true);
  }, []);

  const openStats = useCallback(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    setAudioLibraryOpen(false);
    setStatsOpen(true);
  }, []);

  const openExplorer = useCallback(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    setStatsOpen(false);
    setAudioLibraryOpen(false);
    setExplorerOpen(true);
  }, []);

  const closeExplorer = useCallback(() => {
    setExplorerOpen(false);
    setTimeout(() => focusInput(), 110);
  }, [focusInput]);

  const openAudioLibrary = useCallback(() => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    setStatsOpen(false);
    setExplorerOpen(false);
    setAudioLibraryOpen(true);
  }, []);

  const closeAudioLibrary = useCallback(() => {
    setAudioLibraryOpen(false);
    setTimeout(() => focusInput(), 110);
  }, [focusInput]);

  const sendExploreCmd = useCallback((cmd) => {
    setExploreCmd({ ...cmd, id: `${Date.now()}-${Math.random()}` });
  }, []);

  const selectWorkspace = useCallback(
    (id) => {
      const next = getWorkspace(normalizeWorkspace(id));
      if (next.id === workspace.id) {
        setWorkspaceStatus((previous) =>
          previous.id === next.id && previous.loading ? previous : { loading: false, id: next.id, error: null }
        );
        return;
      }
      setSettings((previous) => ({
        ...previous,
        workspace: next.id,
        weather:
          previous.weather !== 'auto' && !next.weather.options.includes(previous.weather)
            ? 'auto'
            : previous.weather,
      }));
      setWorkspaceStatus({ loading: true, id: next.id, error: null });
      setLibrary((previous) => {
        const nextLibrary = {
          ...previous,
          current: next.id,
          recent: [next.id, ...previous.recent.filter((item) => item !== next.id)].slice(0, 6),
        };
        saveLibrary(nextLibrary);
        return nextLibrary;
      });
    },
    [workspace.id]
  );

  const toggleFavorite = useCallback((id) => {
    const key = normalizeWorkspace(id);
    setLibrary((previous) => {
      const favorites = previous.favorites.includes(key)
        ? previous.favorites.filter((item) => item !== key)
        : [key, ...previous.favorites];
      const nextLibrary = { ...previous, favorites };
      saveLibrary(nextLibrary);
      return nextLibrary;
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({});
    setHistory([]);
    setKeyStats({});
    setBadgeRecords({});
    saveKeyStats({});
    saveBadgeRecords({});
    try {
      localStorage.removeItem(PROGRESS_KEY);
      localStorage.removeItem(HISTORY_KEY);
      localStorage.removeItem(KEYS_KEY);
      localStorage.removeItem(BADGES_KEY);
    } catch {
      // Storage is optional.
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSettings((previous) => ({ ...previous, sound: previous.sound === false }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((previous) => ({ ...previous, theme: resolveTheme(previous.theme) === 'day' ? 'evening' : 'day' }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((previous) => ({ ...previous, ...patch }));
  }, []);

  const handlePlayTrack = useCallback(
    (track) => {
      if (!track) return;
      if (audioTrack?.id === track.id && audioPlaying) {
        setAudioPlaying(false);
        return;
      }
      if (audioTrack?.id !== track.id) updateSettings({ audioTrack: track.id });
      setAudioPlaying(true);
    },
    [audioTrack?.id, audioPlaying, updateSettings]
  );

  const toggleAudioPlay = useCallback(() => {
    if (!audioTrack) return;
    setAudioPlaying((previous) => !previous);
  }, [audioTrack]);

  const toggleAudioFavorite = useCallback((id) => {
    const key = normalizeAudioTrack(id);
    if (!key) return;
    setAudioLibrary((previous) => {
      const favorites = previous.favorites.includes(key)
        ? previous.favorites.filter((item) => item !== key)
        : [key, ...previous.favorites];
      const nextLibrary = { ...previous, favorites };
      saveAudioLibrary(nextLibrary);
      return nextLibrary;
    });
  }, []);

  const handleVirtualKey = useCallback(
    (key) => {
      if (pausedRef.current) return;
      engine.typeChar(key);
      focusInput();
    },
    [engine.typeChar, focusInput]
  );

  // Physical keyboard input.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (pausedRef.current) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key;
      if (key === 'Backspace') {
        event.preventDefault();
        engine.backspace();
        focusInput();
        return;
      }
      if (key === 'Tab' || key === 'Enter' || key === 'Escape') {
        if (key !== 'Escape') event.preventDefault();
        return;
      }
      if ([...key].length === 1) {
        event.preventDefault();
        engine.typeChar(key);
        focusInput();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engine.backspace, engine.typeChar, focusInput]);

  // Escape closes the topmost overlay.
  useEffect(() => {
    const onEscape = (event) => {
      if (event.key !== 'Escape') return;
      if (introOpen) {
        setIntroOpen(false);
        return;
      }
      if (view === 'home' && (drawerOpen || practiceOpen)) {
        closeHomeOverlay();
        return;
      }
      if (showIntro) {
        dismissIntro();
        return;
      }
      if (certificateOpen) {
        closeCertificate();
        return;
      }
      if (practiceOpen) {
        closePractice();
        return;
      }
      if (result) {
        setResult(null);
        return;
      }
      if (explorerOpen) {
        setExplorerOpen(false);
        setTimeout(() => focusInput(), 90);
        return;
      }
      if (audioLibraryOpen) {
        setAudioLibraryOpen(false);
        setTimeout(() => focusInput(), 90);
        return;
      }
      if (drawerOpen) {
        setDrawerOpen(false);
        setTimeout(() => focusInput(), 90);
        return;
      }
      if (statsOpen) {
        setStatsOpen(false);
        setTimeout(() => focusInput(), 90);
        return;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        setTimeout(() => focusInput(), 90);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [result, drawerOpen, settingsOpen, statsOpen, explorerOpen, audioLibraryOpen, practiceOpen, certificateOpen, showIntro, introOpen, view, closeHomeOverlay, dismissIntro, closePractice, closeCertificate, focusInput]);

  // Mobile virtual keyboards send text through beforeinput.
  const handleBeforeInput = (event) => {
    if (pausedRef.current) return;
    const native = event.nativeEvent || event;
    const inputType = native.inputType || '';
    if (inputType === 'deleteContentBackward') {
      event.preventDefault();
      engine.backspace();
      return;
    }
    if (inputType === 'insertLineBreak' || inputType === 'insertParagraph') {
      event.preventDefault();
      return;
    }
    if (inputType.startsWith('insert') && native.data) {
      event.preventDefault();
      [...native.data].forEach((char) => engine.typeChar(char));
    }
  };

  const { lesson } = engine;
  const courseSummary = useMemo(() => getCourseSummary(progress), [progress]);
  const startFromHome = useCallback(() => {
    if (!courseSummary.returning && !isFirstRunDone()) {
      setIntroOpen(true);
      return;
    }
    selectLesson(courseSummary.nextLesson.id);
  }, [courseSummary, selectLesson]);
  const finishIntro = useCallback(() => {
    markFirstRunDone();
    setIntroOpen(false);
    selectLesson(courseSummary.returning ? courseSummary.nextLesson.id : 1);
  }, [courseSummary, selectLesson]);
  const guide = useMemo(() => getGuideCopy(engine.expectedChar), [engine.expectedChar]);
  // Hint fading: full guide in the first two sections, key highlight only in
  // the next two, and the strip appears after a mistake during mastery.
  const hintMode =
    lesson.section === 'home' || lesson.section === 'top'
      ? 'full'
      : lesson.section === 'bottom' || lesson.section === 'caps'
        ? 'key'
        : 'mistake';

  let hintKey = guide.keyLabel;
  let hintFinger = guide.fingerLabel;
  let hintMessage = guide.message;
  let hintTone = '';
  const isErrorPhase = Boolean(engine.wrongOverride);
  const isRetryPhase = engine.wrongPending && !engine.wrongOverride;

  if (isErrorPhase) {
    const pressedChar = engine.wrongOverride.char;
    const pressedInfo = getKeyInfo(pressedChar);
    const pressedCopy = getGuideCopy(pressedChar);
    hintKey = pressedCopy.keyLabel;
    hintTone = 'is-error';
    if (pressedInfo) {
      hintFinger = FINGERS[pressedInfo.finger].label;
      hintMessage = `Wrong key — you pressed ${pressedCopy.keyLabel} with your ${hintFinger}. You need ${guide.keyLabel} with your ${guide.fingerLabel}.`;
    } else {
      hintFinger = 'different key';
      hintMessage = `Wrong key — you need ${guide.keyLabel} with your ${guide.fingerLabel}.`;
    }
  } else if (isRetryPhase) {
    hintTone = 'is-retry';
    hintMessage = `Not quite — press ${guide.keyLabel} with your ${guide.fingerLabel}, or use Backspace to clear it.`;
  } else if (engine.finished) {
    hintKey = '✓';
    hintFinger = 'all fingers';
    hintMessage = 'Press Restart to try again, or open Lessons for the next one.';
    hintTone = '';
  } else if (hintMode === 'key') {
    hintMessage = 'Press the highlighted key.';
  }
  const showHint = hintMode !== 'mistake' || isErrorPhase || isRetryPhase || engine.finished || !inputFocused;
  const legendVisible = engine.errors > 0 || Boolean(engine.wrongPending);

  let statusText = '';
  let statusTone = '';
  if (engine.finished) {
    statusText = lesson.practice ? 'Practice complete' : 'Lesson complete — beautifully done';
    statusTone = 'done';
  } else if (isErrorPhase || isRetryPhase) {
    statusText = '';
    statusTone = 'error';
  } else if (!engine.started) {
    statusText = 'Press any key to begin';
    statusTone = 'ready';
  } else if (lesson.practice && lesson.timeLimitMs > 0 && engine.remainingMs != null) {
    const secs = Math.max(0, Math.ceil(engine.remainingMs / 1000));
    statusText = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left`;
    statusTone = 'live';
  } else {
    statusText = 'Keep going — eyes on the text';
    statusTone = 'live';
  }

  // The engine mutates chars in place, so count typed letters on every render.
  const typedCount = engine.chars.reduce(
    (count, entry) => count + (entry.status !== 'pending' || entry.typed ? 1 : 0),
    0
  );

  let a11yStatus;
  if (engine.finished) a11yStatus = 'Lesson complete.';
  else if (isErrorPhase || isRetryPhase) a11yStatus = hintMessage;
  else a11yStatus = `${guide.keyLabel} with your ${guide.fingerLabel}. ${guide.message}`;

  if (view === 'home') {
    const homeWorld = (
      <World3D
        key={`home:${theme}:${look}`}
        homeMode
        lesson={lesson}
        totalLessons={LESSONS.length}
        courseTitle={COURSE_TITLE}
        chars={engine.chars}
        cursor={engine.cursor}
        finished={false}
        started={false}
        expectedChar={null}
        wrongOverride={null}
        wrongPending={false}
        press={null}
        wpm={0}
        accuracy={100}
        elapsedMs={0}
        progress={0}
        typedCount={0}
        soundOn={soundOn}
        inputFocused={false}
        fontScale={settings.fontScale}
        showHands={settings.hands}
        showKeyboard={settings.keyboard}
        hintKey=""
        hintFinger=""
        hintMessage=""
        hintTone=""
        showHint={false}
        legendVisible={false}
        calm={Boolean(settings.calm)}
        showBones={settings.bones !== false}
        focusText={lesson.focus}
        statusText=""
        statusTone=""
        workspaceId={workspace.id}
        weather="clear"
        layout="standard"
        explore={false}
        quality={settings.quality}
        onWorldStatus={setWorkspaceStatus}
      />
    );
    return (
      <div className={`app app-home ${settings.calm ? 'is-calm' : ''}`}>
        <Home
          summary={courseSummary}
          progress={progress}
          nextLessonId={courseSummary.nextLesson.id}
          weakKeys={weakKeys}
          theme={theme}
          visual={homeWorld}
          onStart={startFromHome}
          onPracticeWeak={() => selectLesson(WEAK_KEY_LESSON_ID)}
          onSelectLesson={selectLesson}
          onToggleTheme={toggleTheme}
        />
        <div className={`scrim ${drawerOpen || practiceOpen ? 'show' : ''}`} onClick={closeHomeOverlay} aria-hidden="true" />
        <LessonDrawer
          open={drawerOpen}
          currentLessonId={null}
          progress={progress}
          onSelect={selectLesson}
          onClose={closeHomeOverlay}
          onShowIntro={() => {
            setDrawerOpen(false);
            setIntroOpen(true);
          }}
          onOpenPractice={openPractice}
        />
        <PracticePanel
          open={practiceOpen}
          settings={settings}
          onChange={updateSettings}
          onStartTest={startPracticeTest}
          onStartText={startPracticeText}
          onClose={closeHomeOverlay}
        />
        <FirstRunIntro open={introOpen} onFinish={finishIntro} onSkip={finishIntro} />
      </div>
    );
  }

  return (
    <div className={`app app-3d ${settings.calm ? 'is-calm' : ''}`} style={{ '--text-scale': FONT_SCALES[settings.fontScale] || 1 }}>
      <World3D
        key={`${theme}:${look}`}
        lesson={lesson}
        totalLessons={LESSONS.length}
        courseTitle={COURSE_TITLE}
        chars={engine.chars}
        cursor={engine.cursor}
        finished={engine.finished}
        started={engine.started}
        expectedChar={engine.expectedChar}
        wrongOverride={engine.wrongOverride}
        wrongPending={engine.wrongPending}
        press={engine.press}
        retryPulse={engine.retryPulse}
        wpm={engine.wpm}
        accuracy={engine.accuracy}
        elapsedMs={engine.elapsedMs}
        progress={engine.progress}
        typedCount={typedCount}
        soundOn={soundOn}
        inputFocused={inputFocused}
        fontScale={settings.fontScale}
        showHands={settings.hands}
        showKeyboard={settings.keyboard}
        hintKey={hintKey}
        hintFinger={hintFinger}
        hintMessage={hintMessage}
        hintTone={hintTone}
        showHint={showHint}
        legendVisible={legendVisible}
        calm={Boolean(settings.calm)}
        showBones={settings.bones !== false}
        focusText={lesson.focus}
        statusText={statusText}
        statusTone={statusTone}
        onKeyPress={handleVirtualKey}
        onFocusRequest={focusInput}
        onOpenLessons={openDrawer}
        onOpenSettings={openSettings}
        onOpenStats={openStats}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onRestart={restartLesson}
        onOpenExplorer={openExplorer}
        onOpenAudio={openAudioLibrary}
        workspaceId={workspace.id}
        weather={resolvedWeather}
        layout={settings.layout}
        explore={explorerOpen}
        quality={settings.quality}
        exploreCmd={exploreCmd}
        onWorldStatus={setWorkspaceStatus}
      />

      <div className="a11y-topbar">
        <Header
          lesson={lesson}
          wpm={engine.wpm}
          accuracy={engine.accuracy}
          elapsedMs={engine.elapsedMs}
          progress={engine.progress}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onOpenLessons={openDrawer}
          onOpenSettings={openSettings}
          onOpenStats={openStats}
          onRestart={restartLesson}
          onGoHome={() => {
            window.location.hash = '#home';
          }}
        />
      </div>

      <main className="sr-only" aria-label={lesson.practice ? `Practice: ${lesson.title}` : `Typing lesson ${lesson.id}: ${lesson.title}`}>
        <p role="status" aria-live="polite">
          {a11yStatus}
        </p>
        <p>Lesson text: {lesson.lines.join(' ').slice(0, 2000)}</p>
      </main>

      <textarea
        ref={textareaRef}
        className="typing-capture"
        aria-label="Typing input"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck="false"
        tabIndex={-1}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        onBeforeInput={handleBeforeInput}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
      />

      <div className={`scrim ${drawerOpen || settingsOpen || statsOpen ? 'show' : ''}`} onClick={closePanels} aria-hidden="true" />

      <LessonDrawer
        open={drawerOpen}
        currentLessonId={lesson.id}
        progress={progress}
        onSelect={selectLesson}
        onClose={closePanels}
        onShowIntro={openIntro}
        onOpenPractice={openPractice}
      />

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={closePanels}
        onOpenExplorer={openExplorer}
        onOpenAudio={openAudioLibrary}
      />

      <StatsPanel
        open={statsOpen}
        progress={progress}
        history={history}
        keyStats={keyStats}
        badges={badges}
        streak={badgeInfo.streak}
        targetSpeed={settings.targetWpm || 'auto'}
        canCertificate={Boolean(progress?.[30]?.stars)}
        onOpenCertificate={openCertificate}
        onSelectLesson={selectLesson}
        onReset={resetProgress}
        onClose={closePanels}
      />

      <WorkspaceExplorer
        open={explorerOpen}
        workspace={workspace}
        settings={settings}
        resolvedWeather={resolvedWeather}
        library={library}
        status={workspaceStatus}
        onSelect={selectWorkspace}
        onToggleFavorite={toggleFavorite}
        onChange={updateSettings}
        onCamera={sendExploreCmd}
        onClose={closeExplorer}
      />

      <FocusAudioLibrary
        open={audioLibraryOpen}
        settings={settings}
        track={audioTrack}
        playing={audioPlaying && Boolean(audioTrack)}
        favorites={audioLibrary.favorites}
        workspace={workspace}
        theme={theme}
        onChange={updateSettings}
        onPlayTrack={handlePlayTrack}
        onTogglePlay={toggleAudioPlay}
        onToggleFavorite={toggleAudioFavorite}
        onClose={closeAudioLibrary}
      />

      {settings.layout !== 'standard' && !explorerOpen && !audioLibraryOpen && (
        <button type="button" className="layout-exit" onClick={() => updateSettings({ layout: 'standard' })}>
          Exit {(VIEW_LAYOUTS.find((item) => item.id === settings.layout) || VIEW_LAYOUTS[1]).label.toLowerCase()} view
        </button>
      )}

      <PhoneNotice onOpenLessons={openDrawer} onOpenStats={openStats} />

      <IntroOverlay open={showIntro} onStart={startFromIntro} onClose={dismissIntro} />

      <PracticePanel
        open={practiceOpen}
        settings={settings}
        onChange={updateSettings}
        onStartTest={startPracticeTest}
        onStartText={startPracticeText}
        onClose={closePractice}
      />

      <CertificateModal
        open={certificateOpen}
        bestWpm={certificateScores.wpm}
        bestAccuracy={certificateScores.accuracy}
        onClose={closeCertificate}
      />

      <ResultModal
        result={result}
        practiceKeys={weakKeys}
        onRetry={restartLesson}
        onNext={selectLesson}
        onOpenPractice={openPractice}
        onOpenCertificate={openCertificate}
        onClose={() => {
          setResult(null);
          focusInput();
        }}
        onOpenLessons={() => {
          setResult(null);
          openDrawer();
        }}
      />
    </div>
  );
}
