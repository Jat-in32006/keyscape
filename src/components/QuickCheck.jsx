import { LESSONS } from '../data/lessons.js';
import { IconArrowRight, IconBolt, IconTarget } from './Icons.jsx';

// 1-minute typing check. While typing, only a slim bar is shown so the typing
// board stays visible. When the minute ends, the result and a suggested
// starting lesson are shown.
export default function QuickCheck({ status, result, recommendation, onCancel, onStart, onChooseAnother, onRetry }) {
  if (status === 'typing') {
    return (
      <div className="quickcheck-bar" role="dialog" aria-label="1-minute check">
        <div className="quickcheck-bar-copy">
          <strong>1-minute check</strong>
          <span>Type the words you see. The check ends after 1 minute.</span>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    );
  }

  if (status === 'done' && result && recommendation) {
    const suggested = LESSONS.find((lesson) => lesson.id === recommendation.lessonId);
    return (
      <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onChooseAnother()}>
        <div className="result-card quickcheck-card" role="dialog" aria-modal="true" aria-labelledby="qc-title">
          <span className="result-kicker">1-minute check</span>
          <h2 id="qc-title">
            {result.wpm} WPM, {result.accuracy}% accuracy
          </h2>
          <p>{recommendation.reason}</p>
          <div className="result-stats quickcheck-stats">
            <div className="result-stat">
              <span className="result-stat-icon blue">
                <IconBolt width="18" height="18" />
              </span>
              <strong>{result.wpm}</strong>
              <span>Words per minute</span>
            </div>
            <div className="result-stat">
              <span className={`result-stat-icon ${result.accuracy >= 95 ? 'green' : result.accuracy >= 90 ? '' : 'coral'}`}>
                <IconTarget width="18" height="18" />
              </span>
              <strong className={result.accuracy >= 95 ? 'accuracy-green' : result.accuracy >= 90 ? 'accuracy-neutral' : 'accuracy-coral'}>
                {result.accuracy}%
              </strong>
              <span>Accuracy</span>
            </div>
            <div className="result-stat">
              <span className="result-stat-icon amber">→</span>
              <strong>Lesson {suggested ? suggested.id : recommendation.lessonId}</strong>
              <span>{suggested ? suggested.title : 'Suggested start'}</span>
            </div>
          </div>
          <div className="result-actions quickcheck-actions">
            <button type="button" className="btn btn-secondary" onClick={onChooseAnother}>
              Choose another lesson
            </button>
            <button type="button" className="btn btn-secondary" onClick={onRetry}>
              Try again
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onStart(recommendation.lessonId)}>
              Start lesson {recommendation.lessonId} <IconArrowRight width="17" height="17" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
