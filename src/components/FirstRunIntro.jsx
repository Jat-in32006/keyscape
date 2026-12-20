import { useEffect, useRef, useState } from 'react';
import { IconArrowRight } from './Icons.jsx';

const STEPS = [
  {
    title: 'Sit comfortably',
    text: 'Keep your elbows near your sides, your wrists floating, and your screen at eye level.',
  },
  {
    title: 'Find the home row',
    text: 'Feel the bumps on F and J, and rest your index fingers there. The other fingers rest next to them on A S D F and J K L ;.',
  },
  {
    title: 'Look at the text, not your hands',
    text: "If you make a mistake, you'll see which finger to use. Keep your eyes on the words and let your fingers learn the way.",
  },
];

const HOME_KEYS = [
  { key: 'a', finger: 'little' },
  { key: 's', finger: 'ring' },
  { key: 'd', finger: 'middle' },
  { key: 'f', finger: 'index', bump: true },
  { key: 'j', finger: 'index', bump: true },
  { key: 'k', finger: 'middle' },
  { key: 'l', finger: 'ring' },
  { key: ';', finger: 'little' },
];

// First-run intro before lesson 1. Three screens, skippable, keyboard accessible.
// The home-row step leaves the 3D hands resting on the home row behind it.
export default function FirstRunIntro({ open, onFinish, onSkip }) {
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open, step]);

  if (!open) return null;
  const item = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onSkip()}>
      <div className="intro-card firstrun-card" role="dialog" aria-modal="true" aria-labelledby="firstrun-title">
        <span className="panel-kicker">
          Step {step + 1} of {STEPS.length}
        </span>
        <h2 id="firstrun-title" tabIndex={-1} ref={headingRef}>
          {item.title}
        </h2>
        <p className="firstrun-text">{item.text}</p>
        {step === 1 && (
          <div className="firstrun-keys" aria-hidden="true">
            {HOME_KEYS.map((homeKey, index) => (
              <span key={homeKey.key} className={`firstrun-key ${homeKey.bump ? 'has-bump' : ''} ${index === 3 ? 'split-left' : ''}`}>
                <b>{homeKey.key}</b>
                <em>{homeKey.finger}</em>
              </span>
            ))}
          </div>
        )}
        <div className="firstrun-dots" aria-hidden="true">
          {STEPS.map((entry, index) => (
            <span key={entry.title} className={index === step ? 'is-on' : ''} />
          ))}
        </div>
        <div className="intro-actions">
          <button type="button" className="btn btn-secondary" onClick={onSkip}>
            Skip intro
          </button>
          <button type="button" className="btn btn-primary" onClick={() => (isLast ? onFinish() : setStep(step + 1))}>
            Next <IconArrowRight width="17" height="17" />
          </button>
        </div>
      </div>
    </div>
  );
}
