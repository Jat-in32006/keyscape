import { useState } from 'react';
import AuthControls from './AuthControls.jsx';
import AuthDialog from './AuthDialog.jsx';
import CourseMap from './CourseMap.jsx';
import { useAuth } from '../lib/auth.js';
import { IconArrowRight, IconKeyboard, IconStar } from './Icons.jsx';

// Front door for Keyscape: a sunlit desk on a deep forest stage, then the
// course laid out like a calm paper sheet. All real HTML text and landmarks.
export default function Home({
  summary,
  progress,
  nextLessonId,
  weakKeys = [],
  theme,
  visual,
  onStart,
  onQuickCheck,
  onPracticeWeak,
  onSelectLesson,
  onToggleTheme,
  onOpenSettings,
}) {
  const auth = useAuth();
  const [authMode, setAuthMode] = useState(null);
  const nextLesson = summary.nextLesson;
  const pct = Math.round((summary.completed / Math.max(1, summary.total)) * 100);

  return (
    <div className="home">
      <header className="home-top">
        <a className="home-brand" href="#home" aria-label="Keyscape home">
          <span className="home-brand-mark" aria-hidden="true">
            <IconKeyboard width="19" height="19" />
          </span>
          <span className="home-brand-name">
            Key<span>scape</span>
          </span>
        </a>
        <nav className="home-nav" aria-label="Main">
          <a href="#course">Course</a>
          <a href="#practice">Practice</a>
          <AuthControls
            onSignIn={() => setAuthMode('signin')}
            onCreateAccount={() => setAuthMode('create')}
            onOpenProgress={() => {
              window.location.hash = '#account';
            }}
            onOpenSettings={onOpenSettings}
          />
          <button
            type="button"
            className="home-theme"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'day' ? 'evening' : 'day'} theme`}
          >
            {theme === 'day' ? 'Evening' : 'Day'} theme
          </button>
        </nav>
      </header>

      <main className="home-main" id="home-main">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-inner">
            <div className="home-copy">
              <h1 id="home-title" tabIndex={-1}>
                Learn to type without looking.
              </h1>
              <p className="home-sub">30 short lessons. A guided 3D hand shows which finger presses every key.</p>

              {summary.returning && (
                <div className="home-progress">
                  <div className="home-progress-row">
                    <span>
                      <strong>{summary.completed}</strong> of {summary.total} lessons done
                    </span>
                    <span>
                      <IconStar width="13" height="13" /> {summary.totalStars} stars
                    </span>
                    {summary.bestWpm > 0 && <span>{summary.bestWpm} WPM best</span>}
                  </div>
                  <div className="progress-track wide" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} aria-label="Course progress">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )}

              <div className="home-actions">
                <button type="button" className="home-primary" onClick={onStart}>
                  <span>{summary.returning ? `Continue lesson ${nextLesson.id}: ${nextLesson.title}` : 'Start lesson 1'}</span>
                  <IconArrowRight width="18" height="18" />
                </button>
                {onQuickCheck && (
                  <button type="button" className="home-link-btn" onClick={onQuickCheck}>
                    I already type: take a 1-minute check
                  </button>
                )}
              </div>

              {summary.returning && weakKeys.length > 0 && (
                <button type="button" className="result-link home-weak" onClick={onPracticeWeak}>
                  Practice weak keys
                </button>
              )}

              <p className="home-trust">
                {auth.enabled
                  ? 'Free. No ads. Create an account to sync your progress, or use Keyscape as a guest.'
                  : 'Free, no ads, no account. Progress is saved in this browser.'}
              </p>
              {auth.enabled && auth.status === 'guest' && <p className="home-guest-status">Guest · saved on this device</p>}
            </div>

            {visual && (
              <div className="home-visual" aria-hidden="true">
                {visual}
              </div>
            )}
          </div>
        </section>

        <p className="home-phone-note">Keyscape needs a keyboard. Open it on a computer or a tablet with a keyboard.</p>

        <section className="home-how" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="home-steps">
            <li>
              <span className="home-step-num" aria-hidden="true">
                1
              </span>
              <div>
                <strong>Find the home row</strong>
                <p>Rest your fingers on A S D F and J K L ;. Feel the small bumps on F and J.</p>
              </div>
            </li>
            <li>
              <span className="home-step-num" aria-hidden="true">
                2
              </span>
              <div>
                <strong>Follow the guide</strong>
                <p>The 3D hands and keyboard show which finger presses each key.</p>
              </div>
            </li>
            <li>
              <span className="home-step-num" aria-hidden="true">
                3
              </span>
              <div>
                <strong>Build speed with accuracy</strong>
                <p>Short lessons add keys one step at a time. Stars reward calm, clean typing.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className="home-course" aria-labelledby="course-title">
          <div className="home-course-head">
            <h2 id="course-title">The course</h2>
            <a href="#course">Open the course list</a>
          </div>
          <CourseMap progress={progress} nextLessonId={nextLessonId} onSelect={onSelectLesson} />
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-cols">
          <div>
            <h3>Learn</h3>
            <a href="#home">Home</a>
            <a href="#course">Course</a>
            <a href="#practice">Practice</a>
          </div>
          <div>
            <h3>Your data</h3>
            <a href="#home">Saved in this browser</a>
            <a href="#account">Your progress</a>
          </div>
          <div>
            <h3>Keyscape</h3>
            <a href="#explore">Worlds</a>
            <a href="#audio">Focus audio</a>
          </div>
        </div>
        <p className="home-footer-word" aria-hidden="true">
          Keyscape
        </p>
      </footer>

      <AuthDialog
        open={authMode !== null}
        mode={authMode || 'signin'}
        onModeChange={(next) => setAuthMode(next)}
        onClose={() => setAuthMode(null)}
      />
    </div>
  );
}
