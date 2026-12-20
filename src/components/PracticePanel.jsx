import { useEffect, useState } from 'react';
import { MAX_CUSTOM_PRACTICE_CHARS, MIN_CUSTOM_PRACTICE_CHARS, sanitizePracticeText } from '../data/lessons.js';
import { IconX } from './Icons.jsx';

function GuideSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-knob" />
    </button>
  );
}

export default function PracticePanel({ open, settings, onChange, onStartTest, onStartText, onClose }) {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!open) setText('');
  }, [open]);

  if (!open) return null;

  const clean = sanitizePracticeText(text);
  const tooShort = clean.length > 0 && clean.length < MIN_CUSTOM_PRACTICE_CHARS;
  const keyboardOn = settings.keyboard !== false;
  const handsOn = settings.hands !== false;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="practice-card" role="dialog" aria-modal="true" aria-labelledby="practice-title">
        <button type="button" className="icon-btn practice-close" onClick={onClose} aria-label="Close practice">
          <IconX />
        </button>
        <span className="panel-kicker">Practice</span>
        <h2 id="practice-title">Practice</h2>
        <p className="practice-lead">
          Extra typing practice with the 3D room on. Practice results do not change lesson stars. Slow keys and mistakes are
          saved on this device to improve your weak-key lesson.
        </p>

        <div className="practice-modes">
          <button type="button" className="practice-mode" onClick={() => onStartTest(1)}>
            <strong>1-minute test</strong>
            <span>Type as many words as you can in 60 seconds.</span>
          </button>
          <button type="button" className="practice-mode" onClick={() => onStartTest(3)}>
            <strong>3-minute test</strong>
            <span>A longer run for steady rhythm and focus.</span>
          </button>
        </div>

        <div className="practice-custom">
          <label htmlFor="practice-text">
            <strong>Type your own text</strong>
          </label>
          <textarea
            id="practice-text"
            value={text}
            rows={4}
            spellCheck="false"
            placeholder="Paste or type a passage here. Use at least 20 characters."
            onChange={(event) => setText(event.target.value)}
          />
          <div className="practice-custom-row">
            <span>
              {clean.length} of {MAX_CUSTOM_PRACTICE_CHARS} characters{tooShort ? ', too short' : ''}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              disabled={clean.length < MIN_CUSTOM_PRACTICE_CHARS}
              onClick={() => onStartText(text)}
            >
              Start with my text
            </button>
          </div>
        </div>

        <div className="practice-guides">
          <p className="practice-guides-lead">Hide the keyboard guide here if you want to practise without it. The 3D room stays.</p>
          <div className="practice-guide-row">
            <span>
              <strong>Keyboard guidance</strong>
              <em>Show the next key on the 3D keyboard.</em>
            </span>
            <GuideSwitch checked={keyboardOn} onChange={(value) => onChange({ keyboard: value })} label="Keyboard guidance" />
          </div>
          <div className="practice-guide-row">
            <span>
              <strong>Hand guide</strong>
              <em>Show the animated hands and finger bones.</em>
            </span>
            <GuideSwitch
              checked={handsOn}
              onChange={(value) => onChange({ hands: value, bones: value ? settings.bones !== false : false })}
              label="Hand guide"
            />
          </div>
        </div>

        <div className="practice-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
