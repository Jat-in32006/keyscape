import { useMemo } from 'react';
import { WEAK_KEY_LESSON_ID, getNextLesson } from '../data/lessons.js';
import { formatTime, nextStarGoal } from '../lib/scoring.js';
import { IconArrowRight, IconClock, IconStar, IconTarget, IconBolt, IconX } from './Icons.jsx';

const MESSAGES = {
  5: {
    title: 'Beautifully typed!',
    text: 'Flawless rhythm and sharp accuracy. Your fingers know the way.',
  },
  4: {
    title: 'Great work!',
    text: 'Very accurate and confident typing.',
  },
  3: {
    title: 'Nicely done!',
    text: 'You finished the lesson. Slow down a little to raise your accuracy.',
  },
  2: {
    title: 'Lesson complete!',
    text: 'Good progress. Keep your fingers on the home row and try again.',
  },
  1: {
    title: 'Good effort!',
    text: 'Take your time. Focus on hitting the right key before you add speed.',
  },
};

const COLORS = ['#f5b544', '#ffd27a', '#eaf3ef', '#7fe0b0', '#ff6b6b', '#8fa89f'];

function keyLabel(ch) {
  if (ch === ' ') return 'space';
  return ch;
}

export default function ResultModal({
  result,
  practiceKeys = [],
  onRetry,
  onNext,
  onClose,
  onOpenLessons,
  onOpenPractice,
  onOpenCertificate,
}) {
  const nextLesson = result && !result.practice ? getNextLesson(result.lessonId) : null;

  const confetti = useMemo(() => {
    if (!result) return [];
    const seedBase = typeof result.lessonId === 'number' ? result.lessonId : 7;
    let seed = seedBase * 97 + result.stars * 13 + result.wpm;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    return Array.from({ length: 42 }, (_, index) => ({
      id: index,
      left: `${4 + random() * 92}%`,
      delay: `${random() * 0.5}s`,
      duration: `${1.7 + random() * 1.3}s`,
      color: COLORS[Math.floor(random() * COLORS.length)],
      rotate: `${random() * 360}deg`,
      drift: `${(random() - 0.5) * 160}px`,
      round: random() > 0.55,
      size: 6 + random() * 6,
    }));
  }, [result]);

  if (!result) return null;
  const isPractice = Boolean(result.practice);
  const copy = MESSAGES[result.stars] || MESSAGES[3];
  const accuracyTone = result.accuracy < 90 ? 'coral' : result.accuracy < 95 ? 'neutral' : 'green';
  const nextGoal = nextStarGoal({ stars: result.stars, section: result.section });
  const slowKeys = Array.isArray(result.slowKeys) ? result.slowKeys.slice(0, 4) : [];
  const weakKeys = Array.isArray(practiceKeys) ? practiceKeys : [];
  const showCertificate = !isPractice && Number(result.lessonId) === 30;
  const showPractice = !isPractice && Number(result.lessonId) === 30;
  const title = isPractice ? (result.stars >= 4 ? copy.title : 'Practice complete!') : copy.title;
  const text = isPractice
    ? 'Practice runs do not change lesson stars. Your key times and mistakes are saved on this device.'
    : copy.text;
  let nextLine = null;
  if (isPractice) {
    nextLine = result.timedOut ? 'Time is up — here is your result.' : 'Practice run complete.';
  } else if (nextGoal) {
    nextLine = `Next goal: ${nextGoal}.`;
  } else {
    nextLine = 'Top score reached.';
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="result-card" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className="confetti" aria-hidden="true">
          {confetti.map((piece) => (
            <i
              key={piece.id}
              style={{
                left: piece.left,
                width: piece.size,
                height: piece.round ? piece.size : piece.size * 1.8,
                background: piece.color,
                borderRadius: piece.round ? '50%' : '2px',
                '--delay': piece.delay,
                '--duration': piece.duration,
                '--rotate': piece.rotate,
                '--drift': piece.drift,
              }}
            />
          ))}
        </div>

        <button type="button" className="icon-btn result-close" onClick={onClose} aria-label="Close results">
          <IconX />
        </button>

        <div className="result-top">
          <span className="result-kicker">
            {isPractice ? `Practice complete: ${result.lessonTitle}` : `Lesson ${result.lessonNumber} complete: ${result.lessonTitle}`}
          </span>
          {!isPractice && (
            <div className="result-stars" aria-label={`${result.stars} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((index) => (
                <span
                  key={index}
                  className={`result-star ${index <= result.stars ? 'filled' : ''}`}
                  style={{ '--star-delay': `${0.25 + index * 0.11}s` }}
                >
                  <IconStar width="34" height="34" filled={index <= result.stars} />
                </span>
              ))}
            </div>
          )}
          <h2 id="result-title">{title}</h2>
          <p>{text}</p>
          <p className="result-next">{nextLine}</p>
        </div>

        <div className="result-stats">
          <div className="result-stat">
            <span className="result-stat-icon blue">
              <IconBolt width="18" height="18" />
            </span>
            <strong>{result.wpm}</strong>
            <span>Words per minute</span>
          </div>
          <div className="result-stat">
            <span className={`result-stat-icon ${accuracyTone}`}>
              <IconTarget width="18" height="18" />
            </span>
            <strong className={`accuracy-${accuracyTone}`}>{result.accuracy}%</strong>
            <span>Accuracy, {result.errors} {result.errors === 1 ? 'mistake' : 'mistakes'}</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-icon amber">
              <IconClock width="18" height="18" />
            </span>
            <strong>{formatTime(result.elapsedMs)}</strong>
            <span>{isPractice ? 'Time on practice' : 'Time on lesson'}</span>
          </div>
        </div>

        {slowKeys.length > 0 && (
          <div className="result-practice result-slow">
            <span>
              Keys that slowed you down:{' '}
              {slowKeys.map((item, index) => (
                <span key={item.ch}>
                  {index > 0 ? ', ' : ''}
                  <strong>{keyLabel(item.ch)}</strong> ({item.avgMs} ms)
                </span>
              ))}
            </span>
          </div>
        )}

        {weakKeys.length > 0 && (
          <div className="result-practice">
            <span>
              Keys to practice:{' '}
              {weakKeys.map((item, index) => (
                <span key={item.ch}>
                  {index > 0 ? ', ' : ''}
                  <strong>{keyLabel(item.ch)}</strong>
                  {item.errors > 0 ? ` (${item.errors} ${item.errors === 1 ? 'miss' : 'misses'}${item.avgMs ? `, ${item.avgMs} ms avg` : ''})` : ` (${item.avgMs} ms avg)`}
                </span>
              ))}
            </span>
            {result.lessonId !== WEAK_KEY_LESSON_ID && (
              <button type="button" className="result-link" onClick={() => onNext(WEAK_KEY_LESSON_ID)}>
                Practice weak keys
              </button>
            )}
          </div>
        )}

        {(showPractice || showCertificate) && (
          <div className="result-extra">
            {showPractice && (
              <button type="button" className="btn btn-secondary" onClick={onOpenPractice}>
                Open Practice
              </button>
            )}
            {showCertificate && (
              <button type="button" className="btn btn-secondary" onClick={onOpenCertificate}>
                Get certificate
              </button>
            )}
          </div>
        )}

        <div className="result-actions">
          {isPractice ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Close
              </button>
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                Practice again
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={onRetry}>
                Practice again
              </button>
              {nextLesson ? (
                <button type="button" className="btn btn-primary" onClick={() => onNext(nextLesson.id)}>
                  Next lesson <IconArrowRight width="17" height="17" />
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={onOpenLessons}>
                  Choose a lesson <IconArrowRight width="17" height="17" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
