import { useEffect, useRef } from 'react';
import { COURSE_TITLE, LESSONS } from '../data/lessons.js';
import { getStartLessonId } from '../lib/progress.js';
import CourseMap from './CourseMap.jsx';
import { IconX } from './Icons.jsx';

// Slide-over course list. Reuses CourseMap so the home screen and the drawer
// show the same tiles, section rows and states.
export default function LessonDrawer({ open, currentLessonId, progress, onSelect, onClose, onShowIntro, onOpenPractice }) {
  const practiceUnlocked = (progress?.[30]?.stars || 0) > 0;
  const selectedRef = useRef(null);
  const safeProgress = progress && typeof progress === 'object' ? progress : {};

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      selectedRef.current?.scrollIntoView({ block: 'center' });
    }, 240);
    return () => clearTimeout(timer);
  }, [open]);

  const nextLessonId = getStartLessonId(safeProgress);
  const completedCount = LESSONS.filter((lesson) => (safeProgress[lesson.id]?.stars || 0) > 0).length;
  const coursePct = Math.round((completedCount / LESSONS.length) * 100);
  const totalStars = LESSONS.reduce((sum, lesson) => sum + (safeProgress[lesson.id]?.stars || 0), 0);

  return (
    <aside className={`drawer ${open ? 'open' : ''}`} aria-label="Lesson list" aria-hidden={!open}>
      <div className="drawer-head">
        <div>
          <span className="panel-kicker">Your course</span>
          <h2>{COURSE_TITLE}</h2>
          <p>{LESSONS.length} lessons for touch typing</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close lessons">
          <IconX />
        </button>
      </div>

      <div className="drawer-progress">
        <div className="drawer-progress-row">
          <span>
            <strong>{completedCount}</strong> of {LESSONS.length} lessons done
          </span>
          <span>{totalStars} stars</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${coursePct}%` }} />
        </div>
      </div>

      <div className="drawer-body" ref={selectedRef}>
        <CourseMap
          progress={safeProgress}
          currentLessonId={currentLessonId}
          nextLessonId={nextLessonId}
          onSelect={onSelect}
          compact
        />

        {practiceUnlocked && onOpenPractice && (
          <section className="drawer-section drawer-practice">
            <div className="drawer-section-head">
              <h3>Practice</h3>
              <span>Unlocked after lesson 30</span>
            </div>
            <button type="button" className="practice-launch" onClick={onOpenPractice}>
              <strong>Open Practice</strong>
              <span>1-minute test, 3-minute test and your own text</span>
            </button>
          </section>
        )}
      </div>

      <div className="drawer-foot">
        <span className="drawer-foot-icon" aria-hidden="true">
          ✦
        </span>
        <div>
          <p>
            <strong>Tip:</strong> Keep your eyes on the text, not your hands. The guide below will show you where to reach.
          </p>
          <p className="drawer-privacy">Keyscape is free and has no ads. No account is needed. Your progress, scores and settings stay only in this browser.</p>
          <button type="button" className="drawer-basics-btn" onClick={onShowIntro}>
            Show typing basics
          </button>
        </div>
      </div>
    </aside>
  );
}
