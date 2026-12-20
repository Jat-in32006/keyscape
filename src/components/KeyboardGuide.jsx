import { useEffect, useRef } from 'react';
import { FINGERS, KEY_ROWS, displayChar, getKeyInfo } from '../lib/keyboard.js';

const VIEW_W = 1000;
const VIEW_H = 550;

function mapPoint(rect, stageRect) {
  return {
    x: ((rect.left + rect.width / 2 - stageRect.left) / stageRect.width) * VIEW_W,
    y: ((rect.top + rect.height / 2 - stageRect.top) / stageRect.height) * VIEW_H,
  };
}

const HAND_SHAPES = {
  palmLeft: 'M 144 552 C 120 482 120 410 152 378 C 190 352 245 360 276 364 C 325 345 372 350 397 383 C 424 422 419 486 404 552 Z',
  palmRight: 'M 856 552 C 880 482 880 410 848 378 C 810 352 755 360 724 364 C 675 345 628 350 603 383 C 576 422 581 486 596 552 Z',
  thumbLeft: 'M 308 552 C 336 478 382 404 410 330 C 424 292 432 258 417 248 C 399 238 383 262 373 292 C 351 358 314 452 276 552 Z',
  thumbRight: 'M 692 552 C 664 478 618 404 590 330 C 576 292 565 258 580 248 C 598 238 614 262 624 292 C 646 358 686 452 724 552 Z',
};

function fingerPath(x, tipY, baseY, width) {
  const half = width / 2;
  const shoulder = tipY + width * 0.52;
  return `M ${x - half} ${baseY} L ${x - half} ${shoulder} Q ${x - half} ${tipY} ${x} ${tipY} Q ${x + half} ${tipY} ${x + half} ${shoulder} L ${x + half} ${baseY} Z`;
}

const FINGER_SPECS = [
  { finger: 'l-pinky', x: 179.4, tip: 122, base: 472, width: 32 },
  { finger: 'l-ring', x: 240.5, tip: 112, base: 454, width: 36 },
  { finger: 'l-middle', x: 301.6, tip: 104, base: 444, width: 38 },
  { finger: 'l-index', x: 362.6, tip: 112, base: 436, width: 38 },
  { finger: 'r-index', x: 545.9, tip: 112, base: 436, width: 38 },
  { finger: 'r-middle', x: 607, tip: 104, base: 444, width: 38 },
  { finger: 'r-ring', x: 668.1, tip: 112, base: 454, width: 36 },
  { finger: 'r-pinky', x: 729.2, tip: 122, base: 472, width: 32 },
];

function HandSvg({ svgRef }) {
  return (
    <svg
      ref={svgRef}
      className="hands-svg"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="handGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dcebe6" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#9bb8b1" stopOpacity="0.15" />
          <stop offset="1" stopColor="#55736d" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="handActive" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8f4ff" stopOpacity="0.72" />
          <stop offset="0.6" stopColor="#83bdf7" stopOpacity="0.4" />
          <stop offset="1" stopColor="#4c8cd6" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="handError" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe4e4" stopOpacity="0.76" />
          <stop offset="0.6" stopColor="#ff8d8d" stopOpacity="0.44" />
          <stop offset="1" stopColor="#cf4444" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <g className="hand hand-left">
        <path className="palm" d={HAND_SHAPES.palmLeft} />
        <g className="finger finger-thumb-left" data-finger="l-thumb">
          <path d={HAND_SHAPES.thumbLeft} />
        </g>
        {FINGER_SPECS.filter((spec) => spec.finger.startsWith('l-')).map((spec) => (
          <g className="finger" data-finger={spec.finger} key={spec.finger}>
            <path d={fingerPath(spec.x, spec.tip, spec.base, spec.width)} />
          </g>
        ))}
      </g>

      <g className="hand hand-right">
        <path className="palm" d={HAND_SHAPES.palmRight} />
        <g className="finger finger-thumb-right" data-finger="r-thumb">
          <path d={HAND_SHAPES.thumbRight} />
        </g>
        {FINGER_SPECS.filter((spec) => spec.finger.startsWith('r-')).map((spec) => (
          <g className="finger" data-finger={spec.finger} key={spec.finger}>
            <path d={fingerPath(spec.x, spec.tip, spec.base, spec.width)} />
          </g>
        ))}
      </g>
    </svg>
  );
}

export default function KeyboardGuide({
  expectedChar,
  wrongOverride,
  wrongPending,
  press,
  retryPulse,
  onKeyPress,
}) {
  const stageRef = useRef(null);
  const keyboardRef = useRef(null);
  const svgRef = useRef(null);

  // Flash the key that was just pressed and give its finger a quick tap.
  useEffect(() => {
    if (!press) return undefined;
    const keyboard = keyboardRef.current;
    const svg = svgRef.current;
    if (!keyboard || !svg) return undefined;
    const info = getKeyInfo(press.char);
    if (!info) return undefined;

    const keyEl = keyboard.querySelector(`.key[data-code="${info.code}"]`);
    const fingerEl = svg.querySelector(`.finger[data-finger="${info.finger}"]`);
    const timers = [];

    if (keyEl) {
      keyEl.classList.remove('is-flash', 'is-flash-wrong');
      void keyEl.offsetWidth;
      keyEl.classList.add(press.wrong ? 'is-flash-wrong' : 'is-flash');
      timers.push(setTimeout(() => keyEl.classList.remove('is-flash', 'is-flash-wrong'), 190));
    }
    if (fingerEl) {
      fingerEl.classList.remove('is-pressing');
      void fingerEl.getBoundingClientRect();
      fingerEl.classList.add('is-pressing');
      timers.push(setTimeout(() => fingerEl.classList.remove('is-pressing'), 150));
    }

    return () => {
      timers.forEach(clearTimeout);
      keyEl?.classList.remove('is-flash', 'is-flash-wrong');
      fingerEl?.classList.remove('is-pressing');
    };
  }, [press]);

  // Move the active finger to the key that is needed next (or to the wrong key after a mistake).
  useEffect(() => {
    const stage = stageRef.current;
    const keyboard = keyboardRef.current;
    const svg = svgRef.current;
    if (!stage || !keyboard || !svg) return undefined;

    const applyGuide = () => {
      const activeKey = keyboard.querySelector('.key.is-next, .key.is-wrong-target');
      if (activeKey) activeKey.classList.remove('is-next', 'is-wrong-target');
      const activeShift = keyboard.querySelector('.key.is-next-shift');
      if (activeShift) activeShift.classList.remove('is-next-shift');

      svg.querySelectorAll('.hand').forEach((hand) => hand.classList.remove('has-error'));
      svg.querySelectorAll('.finger').forEach((finger) => {
        finger.classList.remove('is-active', 'is-error');
        finger.style.setProperty('--dx', '0px');
        finger.style.setProperty('--dy', '0px');
      });

      const targetChar = wrongOverride ? wrongOverride.char : expectedChar;
      if (!targetChar) return;
      const info = getKeyInfo(targetChar);
      if (!info) return;
      const isError = Boolean(wrongOverride);

      const keyEl = keyboard.querySelector(`.key[data-code="${info.code}"]`);
      if (keyEl) keyEl.classList.add(isError ? 'is-wrong-target' : 'is-next');

      if (info.shiftCode && !isError) {
        const shiftEl = keyboard.querySelector(`.key[data-code="${info.shiftCode}"]`);
        if (shiftEl) shiftEl.classList.add('is-next-shift');
      }

      const stageRect = stage.getBoundingClientRect();
      if (!keyEl || !stageRect.width || !stageRect.height) return;
      const targetRect = keyEl.getBoundingClientRect();
      const target = mapPoint(targetRect, stageRect);

      let dx = 0;
      let dy = 0;
      if (info.finger === 'r-thumb') {
        dx = (target.x - 578) * 0.55;
        dy = target.y - 252 - 4;
      } else {
        const homeEl = keyboard.querySelector(`.key[data-code="${FINGERS[info.finger].homeCode}"]`);
        if (homeEl) {
          const homeRect = homeEl.getBoundingClientRect();
          const home = mapPoint(homeRect, stageRect);
          dx = target.x - home.x;
          dy = target.y - home.y - 6;
        }
      }

      const fingerEl = svg.querySelector(`.finger[data-finger="${info.finger}"]`);
      if (fingerEl) {
        fingerEl.style.setProperty('--dx', `${dx.toFixed(2)}px`);
        fingerEl.style.setProperty('--dy', `${dy.toFixed(2)}px`);
        fingerEl.classList.add('is-active');
        if (isError) {
          fingerEl.classList.add('is-error');
          const handEl = fingerEl.closest('.hand');
          if (handEl) handEl.classList.add('has-error');
        }
      }
    };

    applyGuide();
    const observer = new ResizeObserver(applyGuide);
    observer.observe(stage);
    window.addEventListener('resize', applyGuide);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', applyGuide);
    };
  }, [expectedChar, wrongOverride, retryPulse]);

  const guideTarget = wrongOverride ? wrongOverride.char : expectedChar;
  const guideInfo = guideTarget ? getKeyInfo(guideTarget) : null;
  const nextLabel = guideInfo
    ? `${displayChar(guideTarget)}, ${FINGERS[guideInfo.finger].short}`
    : 'Lesson complete';

  return (
    <section className="keyboard-zone" aria-label="On-screen keyboard and animated hand guide">
      <div className="keyboard-stage" ref={stageRef}>
        <div className="keyboard" ref={keyboardRef} aria-hidden="true">
          {KEY_ROWS.map((row, rowIndex) => (
            <div className="kb-row" key={rowIndex}>
              {row.map((def, keyIndex) => {
                const typeable = typeof def.key === 'string' && [...def.key].length === 1;
                const isSpace = def.key === ' ';
                const classes = ['key'];
                if (def.special) classes.push('special');
                if (def.shift) classes.push('has-shift');
                if (isSpace) classes.push('space-key');
                if (typeable) classes.push('typeable');
                return (
                  <button
                    type="button"
                    tabIndex={-1}
                    key={`${def.code}-${keyIndex}`}
                    data-code={def.code}
                    className={classes.join(' ')}
                    style={{ flexGrow: def.units, flexBasis: 0 }}
                    onPointerDown={(event) => {
                      if (!typeable) return;
                      event.preventDefault();
                      onKeyPress?.(def.key);
                    }}
                  >
                    {def.shift && <span className="key-shift">{def.shift}</span>}
                    <span className="key-main">{def.special ? def.label : isSpace ? '' : def.key}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <HandSvg svgRef={svgRef} />
      </div>

      <div className="keyboard-caption">
        <span className="caption-item">
          <span className="mini-key">⌫</span> Backspace fixes a mistake
        </span>
        <span className="caption-dot" aria-hidden="true">
          ·
        </span>
        <span className="caption-item caption-next">
          <span className={`next-swatch ${wrongOverride ? 'is-error' : ''}`} aria-hidden="true" />
          {wrongPending && !wrongOverride ? 'Your turn — fix the red letter' : `Next key: ${nextLabel}`}
        </span>
      </div>
    </section>
  );
}
