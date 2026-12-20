// Shared theme state and colour tokens for the "sunlit desk" design.
// Two themes: "day" (default, light) and "evening" (dark). The setting can
// also be "auto", which picks evening only when the system prefers dark.
// The 3D world reads these when it builds. Changing the theme remounts it.

export const FINGERS = {
  'l-pinky': 0xf08a9b,
  'l-ring': 0xf2a65a,
  'l-middle': 0xebcb55,
  'l-index': 0x7bcb8b,
  'r-index': 0x5dc4d6,
  'r-middle': 0x7c9cf0,
  'r-ring': 0xa98be8,
  'r-pinky': 0xe58bc8,
};

export const FINGER_TOKENS = {
  'l-pinky': '#F08A9B',
  'l-ring': '#F2A65A',
  'l-middle': '#EBCB55',
  'l-index': '#7BCB8B',
  'r-index': '#5DC4D6',
  'r-middle': '#7C9CF0',
  'r-ring': '#A98BE8',
  'r-pinky': '#E58BC8',
};

export const PALETTES = {
  // Veluwe palette (stayveluwe.com tokens v2). Day = cream page, blue ink,
  // orange accent, deep green text. Evening = deep forest green with cream ink.
  day: {
    bg: '#F3E5C8',
    surface: '#FBF3E0',
    surface2: '#EADBB9',
    line: '#D6C39C',
    text: '#012E19',
    muted: '#3F5B4A',
    upcoming: '#4F6A58',
    primary: '#0145A6',
    onPrimary: '#F3E5C8',
    highlight: '#F2501F',
    onHighlight: '#FFF3DD',
    error: '#B3261E',
    errorBg: '#F7DED2',
    success: '#1C6B3A',
    keyNeutral: 0xe9d9b8,
    caseColor: 0xd4c19b,
    plateColor: 0xe7d7b5,
    keyLegend: 0x012e19,
    keyLegendHover: 0x012e19,
    keyLegendErr: 0xb3261e,
    led: 0xf2501f,
    ledEmissive: 0xf2501f,
  },
  evening: {
    bg: '#012E19',
    surface: '#0A3D26',
    surface2: '#124A31',
    line: '#235B40',
    text: '#F3E5C8',
    muted: '#B9C9AE',
    upcoming: '#A8BBA0',
    primary: '#F2501F',
    onPrimary: '#FFF3DD',
    highlight: '#F6B24C',
    onHighlight: '#012E19',
    error: '#FF9B85',
    errorBg: '#5A2218',
    success: '#7ED99B',
    keyNeutral: 0x1b4630,
    caseColor: 0x123a24,
    plateColor: 0x18432c,
    keyLegend: 0xf3e5c8,
    keyLegendHover: 0x10251a,
    keyLegendErr: 0x2a0d0d,
    led: 0xf2501f,
    ledEmissive: 0xf2501f,
  },
};

function prefersDark() {
  try {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch {
    return false;
  }
}

// "auto" stays auto. "night" from older saves becomes "evening".
export function normalizeTheme(value) {
  if (value === 'day' || value === 'evening') return value;
  if (value === 'night') return 'evening';
  return 'auto';
}

export function resolveTheme(setting) {
  const normalized = normalizeTheme(setting);
  if (normalized === 'auto') return prefersDark() ? 'evening' : 'day';
  return normalized;
}

let theme = 'day';

export function getTheme() {
  return theme;
}

export function setTheme(value) {
  theme = resolveTheme(value);
}

export function getPalette() {
  return PALETTES[theme] || PALETTES.day;
}

// The keycap look picker was removed. One keyboard look is built from the
// finger tokens: neutral keys, finger-coloured letter keys.
export const LOOKS = [{ id: 'desk', label: 'Sunlit desk', swatch: ['#0E6B63', '#FFD166', '#E4EDEB'] }];

export function normalizeLook() {
  return 'desk';
}

export function getLook() {
  const palette = getPalette();
  return {
    id: 'desk',
    label: 'Sunlit desk',
    keys: {
      'l-pinky': FINGERS['l-pinky'],
      'l-ring': FINGERS['l-ring'],
      'l-middle': FINGERS['l-middle'],
      'l-index': FINGERS['l-index'],
      'r-index': FINGERS['r-index'],
      'r-middle': FINGERS['r-middle'],
      'r-ring': FINGERS['r-ring'],
      'r-pinky': FINGERS['r-pinky'],
      special: palette.keyNeutral,
    },
    accents: {},
    accentEmissive: 0xffd166,
    accentGlow: 0,
    case: palette.caseColor,
    plate: palette.plateColor,
    led: palette.led,
    ledEmissive: palette.ledEmissive,
    legend: palette.keyLegend,
    legendHover: palette.keyLegendHover,
    legendErr: palette.keyLegendErr,
    sparkles: false,
  };
}

export function setLook() {}

export function activeColor(kind) {
  const palette = getPalette();
  return kind === 'error' ? palette.error : palette.highlight;
}
