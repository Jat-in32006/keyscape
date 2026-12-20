import { useEffect, useState } from 'react';
import { LESSONS, SECTIONS } from '../data/lessons.js';
import { formatTime } from '../lib/scoring.js';
import { IconBolt, IconClock, IconStar, IconTarget, IconX } from './Icons.jsx';

const KEY_ORDER = "abcdefghijklmnopqrstuvwxyz1234567890;,./'";

function timeAgo(timestamp) {
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(timestamp).toLocaleDateString();
}

function summarize(progress, history) {
  const attempts = Array.isArray(history) ? history : [];
  const completed = LESSONS.filter((lesson) => (progress[lesson.id]?.stars || 0) > 0).length;
  const totalStars = LESSONS.reduce((sum, lesson) => sum + (progress[lesson.id]?.stars || 0), 0);
  const bestWpm = attempts.reduce((best, item) => Math.max(best, item.wpm || 0), 0);
  const bestAccuracy = attempts.reduce((best, item) => Math.max(best, item.accuracy || 0), 0);
  const totalMs = attempts.reduce((sum, item) => sum + (item.elapsedMs || 0), 0);
  const avgWpm = attempts.length
    ? Math.round(attempts.reduce((sum, item) => sum + (item.wpm || 0), 0) / attempts.length)
    : 0;
  return { attempts, completed, totalStars, bestWpm, bestAccuracy, totalMs, avgWpm };
}

// Turns saved per-key times into a red-to-green chart. Hidden when no times exist.
function buildKeySpeed(keyStats) {
  const source = keyStats && typeof keyStats === 'object' ? keyStats : {};
  const entries = Object.entries(source)
    .map(([ch, value]) => {
      const count = Math.max(0, Number(value?.count) || 0);
      const totalMs = Math.max(0, Number(value?.totalMs) || 0);
      return { ch, count, avgMs: count > 0 ? totalMs / count : 0 };
    })
    .filter((entry) => entry.count > 0 && entry.avgMs > 0);
  if (!entries.length) return null;
  const totalCount = entries.reduce((sum, entry) => sum + entry.count, 0);
  const totalMs = entries.reduce((sum, entry) => sum + entry.avgMs * entry.count, 0);
  const overall = totalCount > 0 ? totalMs / totalCount : 0;
  const orderOf = (ch) => {
    const index = KEY_ORDER.indexOf(ch);
    return index < 0 ? 99 : index;
  };
  const items = entries
    .sort((a, b) => orderOf(a.ch) - orderOf(b.ch) || a.ch.localeCompare(b.ch))
    .map((entry) => {
      const ratio = overall > 0 ? entry.avgMs / overall : 1;
      const spread = Math.max(0, Math.min(1, (ratio - 0.65) / 1.0));
      return { ch: entry.ch, avgMs: Math.round(entry.avgMs), hue: Math.round(120 * (1 - spread)) };
    });
  return { items, overall: Math.round(overall) };
}

function keyLabel(ch) {
  if (ch === ' ') return 'space';
  return ch;
}

export default function StatsPanel({
  open,
  progress,
  history,
  keyStats = {},
  badges = [],
  streak = 0,
  targetSpeed = 'auto',
  canCertificate = false,
  onOpenCertificate,
  onSelectLesson,
  onReset,
  onClose,
}) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!open) setConfirming(false);
  }, [open]);

  const { attempts, completed, totalStars, bestWpm, bestAccuracy, totalMs, avgWpm } = summarize(progress, history);
  const coursePct = Math.round((completed / LESSONS.length) * 100);
  const recent = attempts.slice(0, 8);
  const keySpeed = buildKeySpeed(keyStats);
  const earnedBadges = badges.filter((badge) => badge.earned).length;

  return (
    <aside className={`settings-panel stats-panel ${open ? 'open' : ''}`} aria-label="Your progress" aria-hidden={!open}>
      <div className="panel-head">
        <div>
          <h2>Stats &amp; history</h2>
          <p>See how far you have come.</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close progress">
          <IconX />
        </button>
      </div>

      <div className="stats-body">
        <div className="stats-summary">
          <div className="stats-tile">
            <span className="stats-tile-icon">
              <IconBolt width="16" height="16" />
            </span>
            <strong>{bestWpm}</strong>
            <span>Best WPM</span>
          </div>
          <div className="stats-tile">
            <span className="stats-tile-icon">
              <IconTarget width="16" height="16" />
            </span>
            <strong className={attempts.length ? (bestAccuracy >= 95 ? 'acc-success' : bestAccuracy >= 90 ? 'acc-neutral' : 'acc-error') : undefined}>
              {bestAccuracy}%
            </strong>
            <span>Best accuracy</span>
          </div>
          <div className="stats-tile">
            <span className="stats-tile-icon">
              <IconClock width="16" height="16" />
            </span>
            <strong>{formatTime(totalMs)}</strong>
            <span>Time practised</span>
          </div>
          <div className="stats-tile">
            <span className="stats-tile-icon">
              <IconStar width="16" height="16" />
            </span>
            <strong>{totalStars}</strong>
            <span>Stars earned</span>
          </div>
        </div>

        <div className="stats-card">
          <div className="stats-card-row">
            <span>
              <strong>{completed}</strong> of {LESSONS.length} lessons complete
            </span>
            <span className="drawer-stars">{coursePct}%</span>
          </div>
          <div className="progress-track wide">
            <div className="progress-fill" style={{ width: `${coursePct}%` }} />
          </div>
          <p className="stats-note">
            {attempts.length} {attempts.length === 1 ? 'attempt' : 'attempts'} saved, average {avgWpm} WPM
          </p>
          <p className="stats-note">
            Target speed:{' '}
            {targetSpeed && targetSpeed !== 'auto' ? `${targetSpeed} WPM` : 'Auto (8 to 25 WPM, one goal for each section)'}
          </p>
        </div>

        {keySpeed && (
          <div className="stats-card">
            <h3 className="stats-subtitle">Key speed</h3>
            <p className="stats-note">Average time for each key. Green keys are fast, red keys are slow.</p>
            <div className="key-speed-grid">
              {keySpeed.items.map((item) => (
                <span
                  key={item.ch}
                  className="key-speed"
                  title={`${keyLabel(item.ch)}: ${item.avgMs} ms on average`}
                  style={{
                    background: `hsl(${item.hue} 55% 24%)`,
                    borderColor: `hsl(${item.hue} 70% 48%)`,
                  }}
                >
                  <b>{keyLabel(item.ch)}</b>
                  <em>{item.avgMs}</em>
                </span>
              ))}
            </div>
            <div className="key-speed-legend" aria-hidden="true">
              <span>Slow</span>
              <i />
              <span>Fast</span>
              <span className="key-speed-avg">Your average: {keySpeed.overall} ms</span>
            </div>
          </div>
        )}

        <div className="stats-card">
          <h3 className="stats-subtitle">
            Rewards <span className="stats-count">{earnedBadges} of {badges.length}</span>
          </h3>
          <div className="badge-grid">
            {badges.map((badge) => (
              <div key={badge.id} className={`badge ${badge.earned ? 'is-earned' : ''}`}>
                <span className="badge-icon" aria-hidden="true">
                  {badge.earned ? '★' : '☆'}
                </span>
                <span className="badge-copy">
                  <strong>{badge.title}</strong>
                  <span>{badge.earned ? badge.detail || 'Earned' : badge.hint}</span>
                </span>
              </div>
            ))}
          </div>
          {streak > 0 && (
            <p className="stats-note">
              Current streak: {streak} {streak === 1 ? 'day' : 'days'} in a row.
            </p>
          )}
          {canCertificate && onOpenCertificate && (
            <button type="button" className="btn btn-secondary stats-cert" onClick={onOpenCertificate}>
              Get your certificate
            </button>
          )}
        </div>

        <div className="stats-card">
          <h3 className="stats-subtitle">Sections</h3>
          <div className="stats-sections">
            {SECTIONS.map((section) => {
              const lessons = LESSONS.filter((lesson) => lesson.id >= section.range[0] && lesson.id <= section.range[1]);
              const done = lessons.filter((lesson) => (progress[lesson.id]?.stars || 0) > 0).length;
              const pct = Math.round((done / lessons.length) * 100);
              return (
                <div className="stats-section" key={section.id}>
                  <div className="stats-section-head">
                    <span>{section.title}</span>
                    <span>
                      {done}/{lessons.length}
                    </span>
                  </div>
                  <div className="progress-track wide">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="stats-card">
          <h3 className="stats-subtitle">Recent attempts</h3>
          {recent.length === 0 ? (
            <p className="stats-empty">Finish a lesson and your results will show here.</p>
          ) : (
            <ul className="stats-history">
              {recent.map((item, index) => (
                <li key={`${item.at}-${index}`}>
                  <button
                    type="button"
                    className="stats-attempt"
                    onClick={() => onSelectLesson(item.lessonId)}
                    title="Practise this lesson again"
                  >
                    <span className="stats-attempt-main">
                      <strong>
                        {item.lessonId}. {item.lessonTitle}
                      </strong>
                      <span>
                        {timeAgo(item.at)}, {item.stars} <IconStar width="11" height="11" />, {item.accuracy}%
                      </span>
                    </span>
                    <span className="stats-attempt-wpm">{item.wpm} WPM</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="stats-card stats-danger">
          {confirming ? (
            <>
              <p className="stats-note">This clears your stars, best scores, badges, weak-key data and attempt history.</p>
              <div className="stats-danger-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onReset();
                    setConfirming(false);
                  }}
                >
                  Yes, reset progress
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="btn btn-secondary stats-reset" onClick={() => setConfirming(true)}>
              Reset all progress
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
