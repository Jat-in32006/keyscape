export const KEY_ROWS = [
  [
    { key: '`', code: 'Backquote', shift: '~', units: 1 },
    { key: '1', code: 'Digit1', shift: '!', units: 1 },
    { key: '2', code: 'Digit2', shift: '@', units: 1 },
    { key: '3', code: 'Digit3', shift: '#', units: 1 },
    { key: '4', code: 'Digit4', shift: '$', units: 1 },
    { key: '5', code: 'Digit5', shift: '%', units: 1 },
    { key: '6', code: 'Digit6', shift: '^', units: 1 },
    { key: '7', code: 'Digit7', shift: '&', units: 1 },
    { key: '8', code: 'Digit8', shift: '*', units: 1 },
    { key: '9', code: 'Digit9', shift: '(', units: 1 },
    { key: '0', code: 'Digit0', shift: ')', units: 1 },
    { key: '-', code: 'Minus', shift: '_', units: 1 },
    { key: '=', code: 'Equal', shift: '+', units: 1 },
    { code: 'Backspace', special: true, units: 2, label: 'backspace' },
  ],
  [
    { code: 'Tab', special: true, units: 1.5, label: 'tab' },
    { key: 'q', code: 'KeyQ', units: 1 },
    { key: 'w', code: 'KeyW', units: 1 },
    { key: 'e', code: 'KeyE', units: 1 },
    { key: 'r', code: 'KeyR', units: 1 },
    { key: 't', code: 'KeyT', units: 1 },
    { key: 'y', code: 'KeyY', units: 1 },
    { key: 'u', code: 'KeyU', units: 1 },
    { key: 'i', code: 'KeyI', units: 1 },
    { key: 'o', code: 'KeyO', units: 1 },
    { key: 'p', code: 'KeyP', units: 1 },
    { key: '[', code: 'BracketLeft', shift: '{', units: 1 },
    { key: ']', code: 'BracketRight', shift: '}', units: 1 },
    { key: '\\', code: 'Backslash', shift: '|', units: 1.5 },
  ],
  [
    { code: 'CapsLock', special: true, units: 1.75, label: 'caps lock' },
    { key: 'a', code: 'KeyA', units: 1 },
    { key: 's', code: 'KeyS', units: 1 },
    { key: 'd', code: 'KeyD', units: 1 },
    { key: 'f', code: 'KeyF', units: 1 },
    { key: 'g', code: 'KeyG', units: 1 },
    { key: 'h', code: 'KeyH', units: 1 },
    { key: 'j', code: 'KeyJ', units: 1 },
    { key: 'k', code: 'KeyK', units: 1 },
    { key: 'l', code: 'KeyL', units: 1 },
    { key: ';', code: 'Semicolon', shift: ':', units: 1 },
    { key: "'", code: 'Quote', shift: '"', units: 1 },
    { code: 'Enter', special: true, units: 2.25, label: 'enter' },
  ],
  [
    { code: 'ShiftLeft', special: true, units: 2.25, label: 'shift' },
    { key: 'z', code: 'KeyZ', units: 1 },
    { key: 'x', code: 'KeyX', units: 1 },
    { key: 'c', code: 'KeyC', units: 1 },
    { key: 'v', code: 'KeyV', units: 1 },
    { key: 'b', code: 'KeyB', units: 1 },
    { key: 'n', code: 'KeyN', units: 1 },
    { key: 'm', code: 'KeyM', units: 1 },
    { key: ',', code: 'Comma', shift: '<', units: 1 },
    { key: '.', code: 'Period', shift: '>', units: 1 },
    { key: '/', code: 'Slash', shift: '?', units: 1 },
    { code: 'ShiftRight', special: true, units: 2.75, label: 'shift' },
  ],
  [
    { code: 'ControlLeft', special: true, units: 1.5, label: 'ctrl' },
    { code: 'AltLeft', special: true, units: 1.5, label: 'opt' },
    { code: 'MetaLeft', special: true, units: 1.6, label: 'cmd' },
    { key: ' ', code: 'Space', units: 5.8, label: '' },
    { code: 'MetaRight', special: true, units: 1.6, label: 'cmd' },
    { code: 'AltRight', special: true, units: 1.5, label: 'opt' },
    { code: 'ControlRight', special: true, units: 1.5, label: 'ctrl' },
  ],
];

export const FINGERS = {
  'l-pinky': { label: 'left little finger', short: 'left pinky', hand: 'left', homeKey: 'a', homeCode: 'KeyA', homeRow: 2 },
  'l-ring': { label: 'left ring finger', short: 'left ring', hand: 'left', homeKey: 's', homeCode: 'KeyS', homeRow: 2 },
  'l-middle': { label: 'left middle finger', short: 'left middle', hand: 'left', homeKey: 'd', homeCode: 'KeyD', homeRow: 2 },
  'l-index': { label: 'left index finger', short: 'left index', hand: 'left', homeKey: 'f', homeCode: 'KeyF', homeRow: 2 },
  'r-index': { label: 'right index finger', short: 'right index', hand: 'right', homeKey: 'j', homeCode: 'KeyJ', homeRow: 2 },
  'r-middle': { label: 'right middle finger', short: 'right middle', hand: 'right', homeKey: 'k', homeCode: 'KeyK', homeRow: 2 },
  'r-ring': { label: 'right ring finger', short: 'right ring', hand: 'right', homeKey: 'l', homeCode: 'KeyL', homeRow: 2 },
  'r-pinky': { label: 'right little finger', short: 'right pinky', hand: 'right', homeKey: ';', homeCode: 'Semicolon', homeRow: 2 },
  'r-thumb': { label: 'right thumb', short: 'right thumb', hand: 'right', homeKey: ' ', homeCode: 'Space', homeRow: 4 },
  'l-thumb': { label: 'left thumb', short: 'left thumb', hand: 'left', homeKey: ' ', homeCode: 'Space', homeRow: 4 },
};

const FINGER_CHARS = {
  'l-pinky': '`1qaz',
  'l-ring': '2wsx',
  'l-middle': '3edc',
  'l-index': '45rtfgvb',
  'r-index': '67yuhjnm',
  'r-middle': '8ik,',
  'r-ring': '9ol.',
  'r-pinky': "0-=p[]\\;'/",
};

const FINGER_OF_CHAR = {};
Object.entries(FINGER_CHARS).forEach(([finger, chars]) => {
  [...chars].forEach((char) => {
    FINGER_OF_CHAR[char] = finger;
  });
});

const BASE_INFO = new Map();
const SHIFT_INFO = new Map();

KEY_ROWS.forEach((row, rowIndex) => {
  row.forEach((def) => {
    if (typeof def.key !== 'string' || [...def.key].length !== 1) return;
    BASE_INFO.set(def.key, { key: def.key, code: def.code, row: rowIndex, shift: def.shift || null });
    if (def.shift) SHIFT_INFO.set(def.shift, { key: def.key, code: def.code, row: rowIndex });
  });
});

const CHAR_INFO = new Map();
const shiftForBase = (baseChar) => {
  const finger = baseChar === ' ' ? 'r-thumb' : FINGER_OF_CHAR[baseChar];
  return finger && finger.startsWith('l-') ? 'ShiftRight' : 'ShiftLeft';
};

BASE_INFO.forEach((base, char) => {
  const finger = char === ' ' ? 'r-thumb' : FINGER_OF_CHAR[char];
  if (!finger) return;
  CHAR_INFO.set(char, {
    char,
    key: base.key,
    code: base.code,
    shiftCode: null,
    needShift: false,
    row: base.row,
    finger,
    homeRow: FINGERS[finger].homeRow,
    label: char === ' ' ? 'space' : char,
  });
});

SHIFT_INFO.forEach((shift, char) => {
  const baseFinger = FINGER_OF_CHAR[shift.key];
  CHAR_INFO.set(char, {
    char,
    key: shift.key,
    code: shift.code,
    shiftCode: shiftForBase(shift.key),
    needShift: true,
    row: shift.row,
    finger: baseFinger,
    homeRow: FINGERS[baseFinger].homeRow,
    label: char,
  });
});

for (let i = 0; i < 26; i += 1) {
  const lower = String.fromCharCode(97 + i);
  const upper = lower.toUpperCase();
  const base = BASE_INFO.get(lower);
  const finger = FINGER_OF_CHAR[lower];
  CHAR_INFO.set(upper, {
    char: upper,
    key: lower,
    code: base.code,
    shiftCode: shiftForBase(lower),
    needShift: true,
    row: base.row,
    finger,
    homeRow: FINGERS[finger].homeRow,
    label: upper,
  });
}

export function getKeyInfo(char) {
  return CHAR_INFO.get(char) || null;
}

export function displayChar(char) {
  if (char === ' ') return 'space';
  if (char === '\n') return 'enter';
  return char;
}

export function getGuideCopy(char) {
  const info = getKeyInfo(char);
  if (!info) {
    return {
      info: null,
      keyLabel: '—',
      fingerLabel: 'your fingers',
      message: 'Rest your fingers on the home row and press the highlighted key.',
      isSpace: false,
    };
  }
  const finger = FINGERS[info.finger];
  const keyLabel = displayChar(char);
  const isSpace = char === ' ';
  let message;
  if (isSpace) {
    message = 'Press the space bar with your right thumb, then settle back on the home row.';
  } else if (info.needShift) {
    const shiftSide = info.shiftCode === 'ShiftRight' ? 'right' : 'left';
    message = `Hold ${shiftSide} shift and press ${keyLabel} with your ${finger.label}.`;
  } else if (info.row < info.homeRow) {
    message = `Reach up with your ${finger.label} to press ${keyLabel}.`;
  } else if (info.row > info.homeRow) {
    message = `Curl down with your ${finger.label} to press ${keyLabel}.`;
  } else if (info.key === finger.homeKey) {
    message = `Tap ${keyLabel} with your ${finger.label}, then rest on the home row.`;
  } else {
    message = `Stretch your ${finger.label} across to press ${keyLabel}.`;
  }
  return { info, keyLabel, fingerLabel: finger.label, message, isSpace };
}
