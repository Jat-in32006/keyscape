import { formatTime } from '../lib/scoring.js';
import { COURSE_TITLE, LESSONS } from '../data/lessons.js';
import {
  IconChart,
  IconKeyboard,
  IconMenu,
  IconRestart,
  IconSettings,
  IconVolume,
  IconVolumeOff,
} from './Icons.jsx';

export default function Header({
  lesson,
  wpm,
  accuracy,
  elapsedMs,
  progress,
  soundOn,
  onToggleSound,
  onOpenLessons,
  onOpenSettings,
  onOpenStats,
  onRestart,
  onGoHome,
}) {
  const progressPct = Math.round(progress * 100);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-btn" onClick={onOpenLessons} aria-label="Open lessons" title="Lessons">
          <IconMenu />
        </button>

        <button type="button" className="brand" onClick={onGoHome} aria-label="Keyscape home">
          <span className="brand-mark">
            <IconKeyboard width="19" height="19" />
          </span>
          <span className="brand-name">
            Key<span>scape</span>
          </span>
        </button>

        <span className="crumb-divider" aria-hidden="true" />

        <div className="lesson-heading">
          <span className="eyebrow">{lesson.practice ? `${COURSE_TITLE}, practice` : `Lesson ${lesson.id} of ${LESSONS.length}`}</span>
          <h1>{lesson.title}</h1>
        </div>
      </div>

      <div className="topbar-center" aria-label="Live lesson stats">
        <div className="stat-chip">
          <span>WPM</span>
          <strong>{wpm}</strong>
        </div>
        <div className="stat-chip acc">
          <span>Accuracy</span>
          <strong>{accuracy}%</strong>
        </div>
        <div className="stat-chip time-chip">
          <span>Time</span>
          <strong>{formatTime(elapsedMs)}</strong>
        </div>
        <div className="progress-wrap" aria-label={`Lesson progress ${progressPct}%`}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="progress-pct">{progressPct}%</span>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn"
          onClick={onRestart}
          aria-label="Restart lesson"
          title="Restart lesson"
        >
          <IconRestart />
        </button>
        <button
          type="button"
          className={`icon-btn ${soundOn ? '' : 'is-off'}`}
          onClick={onToggleSound}
          aria-label={soundOn ? 'Turn key sounds off' : 'Turn key sounds on'}
          aria-pressed={soundOn}
          title={soundOn ? 'Key sounds on' : 'Key sounds off'}
        >
          {soundOn ? <IconVolume /> : <IconVolumeOff />}
        </button>
        <button type="button" className="icon-btn" onClick={onOpenStats} aria-label="Open progress and stats" title="Progress">
          <IconChart />
        </button>
        <button type="button" className="icon-btn" onClick={onOpenSettings} aria-label="Open settings" title="Settings">
          <IconSettings />
        </button>
      </div>
    </header>
  );
}
