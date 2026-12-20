import { IconArrowRight } from './Icons.jsx';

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

export default function IntroOverlay({ open, onStart, onClose }) {
  if (!open) return null;
  return (
    <div className="intro-backdrop" role="presentation">
      <div className="intro-card" role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <span className="intro-kicker">Before you start</span>
        <h2 id="intro-title">How to touch type</h2>
        <div className="intro-keys" aria-hidden="true">
          {HOME_KEYS.map((item, index) => (
            <span key={item.key} className={`intro-key ${item.bump ? 'has-bump' : ''} ${index === 3 ? 'split-left' : ''}`}>
              <b>{item.key}</b>
              <em>{item.finger}</em>
              {item.bump && <i />}
            </span>
          ))}
        </div>
        <ol className="intro-steps">
          <li>
            <strong>Rest on the home row.</strong> Put your fingers on A S D F and J K L ; as shown above.
          </li>
          <li>
            <strong>Feel the bumps.</strong> The F and J keys have a small bar. They are also underlined on the 3D keyboard.
          </li>
          <li>
            <strong>Use your right thumb</strong> for the space bar.
          </li>
          <li>
            <strong>Look at the text, not your hands.</strong> The guide shows the next key and the finger to use.
          </li>
        </ol>
        <p className="intro-privacy">
          <strong>Free. No ads.</strong> No account is needed, and your progress, scores and settings stay only in this browser.
        </p>
        <div className="intro-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={onStart}>
            Start lesson 1 <IconArrowRight width="17" height="17" />
          </button>
        </div>
      </div>
    </div>
  );
}
