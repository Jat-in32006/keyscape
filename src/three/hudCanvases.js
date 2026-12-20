// Canvas painters for the 3D HUD panels. Each function paints one panel.
import { getTheme } from '../theme.js';

export const UI = "'Figtree', 'Segoe UI', system-ui, -apple-system, sans-serif";
export const SERIF = "'Atkinson Hyperlegible', 'Figtree', system-ui, sans-serif";

// Sunlit desk tokens, repeated here because canvas paint code needs plain strings.
const EVENING_PALETTE = {
  bg: '#172A27',
  surface: '#1F3733',
  surface2: '#284540',
  upcoming: '#B7CBC4',
  typed: '#EAF4F1',
  muted: '#A9C2BC',
  dim: '#A9C2BC',
  highlight: '#FFD166',
  onHighlight: '#17302C',
  amber: '#FFD166',
  amberBright: '#FFD166',
  primary: '#4FD1B5',
  coral: '#FF8A98',
  green: '#6FD69A',
  dark: '#17302C',
  cardFill: '#1F3733',
  cardGlass: '#1F3733',
  cardStroke: '#35524C',
  sheen0: 'rgba(0,0,0,0)',
  sheen1: 'rgba(0,0,0,0)',
  mark0: '#284540',
  mark1: '#284540',
  markInk: '#EAF4F1',
  divider: '#35524C',
  timeText: '#EAF4F1',
  track: '#284540',
  bar0: '#4FD1B5',
  bar1: '#4FD1B5',
  pillBg: '#284540',
  pillStroke: '#35524C',
  pillText: '#4FD1B5',
  dotIdle: '#A9C2BC',
  liveText: '#EAF4F1',
  doneText: '#6FD69A',
  wrongBg: '#4A2A31',
  wrongBorder: '#FF8A98',
  wrongTextCurrent: '#FF8A98',
  shadowAmber: 'rgba(0,0,0,0)',
  wrongSoft: '#4A2A31',
  okLight: '#FFD166',
  okMid: '#FFD166',
  errLight: '#4A2A31',
  errMid: '#4A2A31',
  keyTextOk: '#17302C',
  keyTextErr: '#FF8A98',
  msgErr: '#FF8A98',
  msgRetry: '#A9C2BC',
  shadowOk: 'rgba(0,0,0,0)',
  shadowErr: 'rgba(0,0,0,0)',
  baseOk: '#284540',
  baseErr: '#4A2A31',
  fingerErr: '#FF8A98',
  divider2: '#284540',
  btn0: '#1F3733',
  btn1: '#1F3733',
  btnStroke: '#35524C',
  iconActive: '#EAF4F1',
  iconIdle: '#A9C2BC',
  iconOff: '#FF8A98',
  knobFill: '#1F3733',
  knobStroke: '#EAF4F1',
};

const DAY_PALETTE = {
  bg: '#F2F6F5',
  surface: '#FFFFFF',
  surface2: '#E4EDEB',
  upcoming: '#5F7873',
  typed: '#17302C',
  muted: '#4F6A65',
  dim: '#4F6A65',
  highlight: '#FFD166',
  onHighlight: '#17302C',
  amber: '#FFD166',
  amberBright: '#FFD166',
  primary: '#0E6B63',
  coral: '#C4283F',
  green: '#187A43',
  dark: '#17302C',
  cardFill: '#FFFFFF',
  cardGlass: '#FFFFFF',
  cardStroke: '#D3E0DD',
  sheen0: 'rgba(255,255,255,0)',
  sheen1: 'rgba(255,255,255,0)',
  mark0: '#E4EDEB',
  mark1: '#E4EDEB',
  markInk: '#17302C',
  divider: '#D3E0DD',
  timeText: '#17302C',
  track: '#E4EDEB',
  bar0: '#0E6B63',
  bar1: '#0E6B63',
  pillBg: '#E4EDEB',
  pillStroke: '#D3E0DD',
  pillText: '#0E6B63',
  dotIdle: '#5F7873',
  liveText: '#17302C',
  doneText: '#187A43',
  wrongBg: '#FBE4E8',
  wrongBorder: '#C4283F',
  wrongTextCurrent: '#17302C',
  shadowAmber: 'rgba(0,0,0,0)',
  wrongSoft: '#FBE4E8',
  okLight: '#FFD166',
  okMid: '#FFD166',
  errLight: '#FBE4E8',
  errMid: '#FBE4E8',
  keyTextOk: '#17302C',
  keyTextErr: '#C4283F',
  msgErr: '#C4283F',
  msgRetry: '#4F6A65',
  shadowOk: 'rgba(0,0,0,0)',
  shadowErr: 'rgba(0,0,0,0)',
  baseOk: '#E4EDEB',
  baseErr: '#FBE4E8',
  fingerErr: '#C4283F',
  divider2: '#E4EDEB',
  btn0: '#FFFFFF',
  btn1: '#FFFFFF',
  btnStroke: '#D3E0DD',
  iconActive: '#17302C',
  iconIdle: '#4F6A65',
  iconOff: '#C4283F',
  knobFill: '#FFFFFF',
  knobStroke: '#17302C',
};

export const PALETTE = new Proxy({}, { get: (_, key) => (getTheme() === 'day' ? DAY_PALETTE : EVENING_PALETTE)[key] });

export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function card(ctx, x, y, w, h, r, fill, stroke) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill || PALETTE.cardFill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function spacing(ctx, value) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${value}px`;
}

export function drawWavy(ctx, x0, x1, y, color, lineWidth = 4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const amp = 3.6;
  const wavelength = 13;
  for (let x = x0; x <= x1; x += 2) {
    const py = y + Math.sin(((x - x0) / wavelength) * Math.PI * 2) * amp;
    if (x === x0) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.stroke();
  ctx.restore();
}

function glassCard(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  card(ctx, 3, 3, w - 6, h - 6, 24, PALETTE.cardGlass, PALETTE.cardStroke);
}

/* ------------------------------------------------------------------ */
/* Brand / lesson panel                                                */
/* ------------------------------------------------------------------ */

export function drawBrandPanel(ctx, w, h, { lesson, totalLessons, courseTitle }) {
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);

  // Logo mark
  const markX = 40;
  const markY = h / 2 - 43;
  rr(ctx, markX, markY, 86, 86, 22);
  ctx.fillStyle = PALETTE.mark0;
  ctx.fill();
  ctx.strokeStyle = PALETTE.cardStroke;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.markInk;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  rr(ctx, markX + 19, markY + 27, 48, 32, 7);
  ctx.stroke();
  ctx.fillStyle = PALETTE.markInk;
  for (let i = 0; i < 4; i += 1) {
    rr(ctx, markX + 27 + i * 9.5, markY + 36, 5, 5, 1.5);
    ctx.fill();
  }
  rr(ctx, markX + 33, markY + 47, 20, 5, 2.5);
  ctx.fill();

  // Wordmark
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = `700 62px ${UI}`;
  const keyW = ctx.measureText('Key').width;
  ctx.fillStyle = PALETTE.typed;
  ctx.fillText('Key', 150, h / 2 + 22);
  ctx.fillStyle = PALETTE.primary;
  ctx.fillText('scape', 150 + keyW, h / 2 + 22);

  // Divider
  ctx.fillStyle = PALETTE.divider;
  ctx.fillRect(480, 46, 2, h - 92);

  // Lesson heading
  const tx = 516;
  ctx.font = `600 23px ${UI}`;
  ctx.fillStyle = PALETTE.muted;
  const kicker = lesson.practice ? courseTitle : `Lesson ${lesson.id} of ${totalLessons}`;
  ctx.fillText(kicker, tx, 92);
  ctx.font = `600 43px ${UI}`;
  ctx.fillStyle = PALETTE.typed;
  ctx.fillText(lesson.practice ? lesson.title : `${lesson.id}. ${lesson.title}`, tx, 156);
}

/* ------------------------------------------------------------------ */
/* Stats panel                                                         */
/* ------------------------------------------------------------------ */

export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function accuracyColor(accuracy, ready) {
  if (!ready) return PALETTE.dim;
  if (accuracy < 90) return PALETTE.coral;
  if (accuracy < 95) return PALETTE.typed;
  return PALETTE.green;
}

export function drawStatsPanel(ctx, w, h, { wpm, accuracy, elapsedMs, progress, accuracyReady }) {
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const label = (text, x) => {
    ctx.font = `600 24px ${UI}`;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(text, x, 62);
  };
  const value = (text, x, color, size = 60) => {
    ctx.font = `600 ${size}px ${UI}`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, 132);
  };

  label('Wpm', 42);
  value(String(wpm), 42, PALETTE.typed, 62);
  label('Accuracy', 240);
  value(accuracyReady ? `${accuracy}%` : '—', 240, accuracyColor(accuracy, accuracyReady), accuracyReady ? 56 : 46);
  label('Time', 520);
  value(formatClock(elapsedMs), 520, PALETTE.timeText, 58);

  label('Progress', 726);
  const barX = 726;
  const barY = 96;
  const barW = 430;
  rr(ctx, barX, barY, barW, 14, 7);
  ctx.fillStyle = PALETTE.track;
  ctx.fill();
  const pct = Math.max(0, Math.min(1, progress || 0));
  if (pct > 0.004) {
    rr(ctx, barX, barY, Math.max(14, barW * pct), 14, 7);
    ctx.fillStyle = PALETTE.primary;
    ctx.fill();
  }
  ctx.font = `500 25px ${UI}`;
  ctx.fillStyle = PALETTE.dim;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(pct * 100)}%`, 1160, 152);
  ctx.textAlign = 'left';
}

/* ------------------------------------------------------------------ */
/* Typing board                                                        */
/* ------------------------------------------------------------------ */

// Long practice texts (timed tests and pasted text) scroll in a three-line window.
function getLineWindow(lesson, cursor) {
  const all = lesson.lines;
  const totalLines = all.length;
  if (totalLines <= 6) return { lines: all, offset: 0, startLine: 0, totalLines };
  const maxVisible = 3;
  let acc = 0;
  let currentLine = totalLines - 1;
  for (let i = 0; i < totalLines; i += 1) {
    const len = all[i].length + (i < totalLines - 1 ? 1 : 0);
    if (cursor < acc + len) {
      currentLine = i;
      break;
    }
    acc += len;
  }
  const startLine = Math.max(0, Math.min(currentLine, totalLines - maxVisible));
  let offset = 0;
  for (let i = 0; i < startLine; i += 1) offset += all[i].length + 1;
  return { lines: all.slice(startLine, startLine + maxVisible), offset, startLine, totalLines };
}

function drawCompactLesson(ctx, w, h, { lesson, chars, cursor, finished, fontScale = 1 }) {
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);
  const startX = 70;
  const availW = w - startX * 2;
  const view = getLineWindow(lesson, cursor);
  const lines = view.lines;
  ctx.font = `600 96px ${SERIF}`;
  let maxW = 0;
  lines.forEach((line) => {
    maxW = Math.max(maxW, ctx.measureText(line).width);
  });
  let fontSize = 96 * Math.min(1.12, fontScale);
  if (maxW * (fontSize / 96) > availW) fontSize *= availW / (maxW * (fontSize / 96));
  const compactLines = Math.max(1, lines.length);
  if (compactLines > 1) {
    const maxByHeight = Math.floor((h - 80) / ((compactLines - 1) * 1.46 + 1.1));
    fontSize = Math.min(fontSize, Math.max(24, maxByHeight));
  }
  fontSize = Math.floor(fontSize);
  const lineH = Math.round(fontSize * 1.46);
  ctx.font = `600 ${fontSize}px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const firstBaseline = Math.round((h - (lines.length - 1) * lineH) / 2 + fontSize * 0.34);
  const spaceW = ctx.measureText(' ').width;
  let index = view.offset;
  lines.forEach((line, lineIndex) => {
    const baseline = firstBaseline + lineIndex * lineH;
    let x = startX;
    // Lines are joined by a real space in the lesson text, so draw that space
    // at the end of every line except the last.
    const trailing = view.startLine + lineIndex < view.totalLines - 1;
    const lineChars = trailing ? [...line, ' '] : [...line];
    for (let c = 0; c < lineChars.length; c += 1) {
      const ch = lineChars[c];
      const isLineEnd = trailing && c === lineChars.length - 1;
      const entry = chars[index] || { status: 'pending' };
      const current = index === cursor && !finished;
      const isSpace = ch === ' ';
      let display = isSpace ? ' ' : ch;
      if (entry.status === 'wrong') display = entry.typed === ' ' ? '␣' : entry.typed || ch;
      const charW = isSpace && entry.status !== 'wrong' ? spaceW : ctx.measureText(display).width;
      const adv = charW + 1.2;
      if (current) {
        if (entry.status === 'wrong') {
          rr(ctx, x - 9, baseline - fontSize * 0.82, adv + 10, fontSize * 1.06, 14);
          ctx.fillStyle = PALETTE.wrongBg;
          ctx.fill();
          ctx.strokeStyle = PALETTE.wrongBorder;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (isSpace) {
          rr(ctx, x, baseline + 6, Math.max(36, adv), 9, 4.5);
          ctx.fillStyle = PALETTE.highlight;
          ctx.fill();
        } else {
          rr(ctx, x - 9, baseline - fontSize * 0.84, adv + 10, fontSize * 1.08, 14);
          ctx.fillStyle = PALETTE.highlight;
          ctx.fill();
          ctx.restore();
        }
      }
      if (entry.status === 'wrong') {
        ctx.fillStyle = current ? PALETTE.wrongTextCurrent : PALETTE.coral;
        ctx.fillText(display, x, baseline);
        drawWavy(ctx, x - 4, x + charW + 4, baseline + 19, current ? PALETTE.wrongTextCurrent : PALETTE.coral, 5);
      } else {
        let color = PALETTE.upcoming;
        if (entry.status === 'correct' || entry.status === 'corrected') color = PALETTE.typed;
        if (current) color = PALETTE.dark;
        ctx.fillStyle = color;
        if (!(isSpace && entry.status !== 'wrong')) ctx.fillText(display, x, baseline);
        if (entry.status === 'corrected' && !current) {
          ctx.save();
          ctx.strokeStyle = PALETTE.primary;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x + 2, baseline + 17);
          ctx.lineTo(x + charW - 2, baseline + 17);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (isLineEnd && entry.status === 'pending') {
        ctx.beginPath();
        ctx.arc(x + spaceW / 2, baseline + 4, 4, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.upcoming;
        ctx.globalAlpha = 0.65;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      x += adv;
      index += 1;
    }
  });
}

export function drawTypingPanel(
  ctx,
  w,
  h,
  { lesson, chars, cursor, finished, fontScale = 1, focusText, statusText, statusTone, compact = false }
) {
  if (compact) {
    drawCompactLesson(ctx, w, h, { lesson, chars, cursor, finished, fontScale });
    return;
  }
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);

  // Top row: focus pill + live status
  const pillText = `Focus: ${focusText}`;
  ctx.font = `600 24px ${UI}`;
  const pillW = Math.min(760, ctx.measureText(pillText).width + 78);
  rr(ctx, 66, 40, pillW, 50, 25);
  ctx.fillStyle = PALETTE.pillBg;
  ctx.fill();
  ctx.strokeStyle = PALETTE.pillStroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 65, 7, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.fillStyle = PALETTE.pillText;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(pillText, 118, 66);

  if (statusText) {
    ctx.font = `500 25px ${UI}`;
    const tw = ctx.measureText(statusText).width;
    const sx = w - 70 - tw;
    let dot = PALETTE.dotIdle;
    let color = PALETTE.muted;
    if (statusTone === 'ready') dot = PALETTE.primary;
    else if (statusTone === 'live') {
      dot = PALETTE.green;
      color = PALETTE.liveText;
    } else if (statusTone === 'done') {
      dot = PALETTE.green;
      color = PALETTE.doneText;
    }
    ctx.beginPath();
    ctx.arc(sx - 22, 65, 6, 0, Math.PI * 2);
    ctx.fillStyle = dot;
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(statusText, sx, 66);
  }
  ctx.textBaseline = 'alphabetic';

  // Lesson text
  const startX = 78;
  const availW = w - startX * 2;
  const view = getLineWindow(lesson, cursor);
  const lines = view.lines;
  ctx.font = `600 82px ${SERIF}`;
  let maxW = 0;
  lines.forEach((line) => {
    maxW = Math.max(maxW, ctx.measureText(line).width);
  });
  let fontSize = 82 * fontScale;
  if (maxW * (fontSize / 82) > availW) fontSize *= availW / (maxW * (fontSize / 82));
  const panelLines = Math.max(1, lines.length);
  if (panelLines > 1) {
    const maxByHeight = Math.floor((h - 176 - 20) / ((panelLines - 1) * 1.57 + 0.25));
    fontSize = Math.min(fontSize, Math.max(28, maxByHeight));
  }
  fontSize = Math.floor(fontSize);
  const lineH = Math.round(fontSize * 1.57);
  ctx.font = `600 ${fontSize}px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const firstBaseline = 176;
  const spaceW = ctx.measureText(' ').width;

  let index = view.offset;
  lines.forEach((line, lineIndex) => {
    const baseline = firstBaseline + lineIndex * lineH;
    let x = startX;
    const trailing = view.startLine + lineIndex < view.totalLines - 1;
    const lineChars = trailing ? [...line, ' '] : [...line];
    for (let c = 0; c < lineChars.length; c += 1) {
      const ch = lineChars[c];
      const isLineEnd = trailing && c === lineChars.length - 1;
      const entry = chars[index] || { status: 'pending' };
      const current = index === cursor && !finished;
      const isSpace = ch === ' ';
      let display = isSpace ? ' ' : ch;
      if (entry.status === 'wrong') display = entry.typed === ' ' ? '␣' : entry.typed || ch;
      const charW = isSpace && entry.status !== 'wrong' ? spaceW : ctx.measureText(display).width;
      const adv = charW + 1.2;

      if (current) {
        if (entry.status === 'wrong') {
          rr(ctx, x - 9, baseline - fontSize * 0.82, adv + 10, fontSize * 1.06, 14);
          ctx.fillStyle = PALETTE.wrongBg;
          ctx.fill();
          ctx.strokeStyle = PALETTE.wrongBorder;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (isSpace) {
          rr(ctx, x, baseline + 6, Math.max(30, adv), 8, 4);
          ctx.fillStyle = PALETTE.highlight;
          ctx.fill();
        } else {
          rr(ctx, x - 9, baseline - fontSize * 0.84, adv + 10, fontSize * 1.08, 14);
          ctx.fillStyle = PALETTE.highlight;
          ctx.fill();
          ctx.restore();
        }
      }

      if (entry.status === 'wrong') {
        if (!current) {
          rr(ctx, x - 7, baseline - fontSize * 0.82, adv + 8, fontSize * 1.06, 12);
          ctx.fillStyle = PALETTE.wrongSoft;
          ctx.fill();
        }
        ctx.fillStyle = current ? PALETTE.wrongTextCurrent : PALETTE.coral;
        ctx.fillText(display, x, baseline);
        drawWavy(ctx, x - 4, x + charW + 4, baseline + 17, current ? PALETTE.wrongTextCurrent : PALETTE.coral, 4);
      } else {
        let color = PALETTE.upcoming;
        if (entry.status === 'correct' || entry.status === 'corrected') color = PALETTE.typed;
        if (current) color = PALETTE.dark;
        ctx.fillStyle = color;
        if (!(isSpace && entry.status !== 'wrong')) ctx.fillText(display, x, baseline);
        if (entry.status === 'corrected' && !current) {
          ctx.save();
          ctx.strokeStyle = PALETTE.primary;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x + 2, baseline + 15);
          ctx.lineTo(x + charW - 2, baseline + 15);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (isLineEnd && entry.status === 'pending') {
        ctx.beginPath();
        ctx.arc(x + spaceW / 2, baseline + 2, 5, 0, Math.PI * 2);
        ctx.fillStyle = PALETTE.upcoming;
        ctx.globalAlpha = 0.65;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      x += adv;
      index += 1;
    }
  });
}

/* ------------------------------------------------------------------ */
/* Hint / legend panel                                                 */
/* ------------------------------------------------------------------ */

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function drawHintCompact(ctx, w, h, { hintKey, hintFinger, hintMessage, hintTone, focusLost }) {
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);
  const isError = hintTone === 'is-error';
  const isRetry = hintTone === 'is-retry' || focusLost;
  const keyFill = isError ? [PALETTE.errLight, PALETTE.errMid] : [PALETTE.okLight, PALETTE.okMid];
  const keyText = isError ? PALETTE.keyTextErr : PALETTE.keyTextOk;
  const msgColor = isError ? PALETTE.msgErr : isRetry ? PALETTE.msgRetry : PALETTE.muted;

  const kx = 26;
  const ky = 34;
  const kw = 132;
  const kh = 102;
  rr(ctx, kx, ky, kw, kh, 24);
  ctx.fillStyle = keyFill[0];
  ctx.fill();
  ctx.strokeStyle = isError ? PALETTE.coral : PALETTE.cardStroke;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = keyText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const wide = hintKey.length > 2;
  ctx.font = wide ? `700 38px ${UI}` : `700 ${hintKey.length > 1 ? 52 : 64}px ${UI}`;
  ctx.fillText(hintKey, kx + kw / 2, ky + kh / 2 + (wide ? 1 : 2));

  const panelX = 184;
  ctx.textAlign = 'left';
  ctx.font = `600 38px ${UI}`;
  ctx.fillStyle = isError ? PALETTE.fingerErr : PALETTE.typed;
  ctx.fillText(hintFinger, panelX, 74);

  const maxW = w - panelX - 30;
  let fSize = 34;
  let lines = [];
  for (; fSize >= 24; fSize -= 2) {
    ctx.font = `500 ${fSize}px ${UI}`;
    lines = wrapLines(ctx, hintMessage, maxW);
    if (lines.length <= 3) break;
  }
  ctx.font = `500 ${fSize}px ${UI}`;
  ctx.fillStyle = msgColor;
  ctx.textBaseline = 'middle';
  const gap = fSize + 8;
  const startY = lines.length === 1 ? 168 : lines.length === 2 ? 148 - gap * 0.5 : 128 - gap;
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, panelX, startY + i * gap);
  });
  ctx.textAlign = 'left';
}

export function drawHintPanel(
  ctx,
  w,
  h,
  {
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    focusLost,
    compact = false,
    showLegend = true,
    correctLabel = 'Correct',
    fixedLabel = 'Fixed',
    mistakeLabel = 'Mistake',
  }
) {
  if (compact) {
    drawHintCompact(ctx, w, h, { hintKey, hintFinger, hintMessage, hintTone, focusLost });
    return;
  }
  ctx.clearRect(0, 0, w, h);
  glassCard(ctx, w, h);

  const isError = hintTone === 'is-error';
  const isRetry = hintTone === 'is-retry' || focusLost;
  const keyFill = isError ? [PALETTE.errLight, PALETTE.errMid] : [PALETTE.okLight, PALETTE.okMid];
  const keyText = isError ? PALETTE.keyTextErr : PALETTE.keyTextOk;
  const msgColor = isError ? PALETTE.msgErr : isRetry ? PALETTE.msgRetry : PALETTE.muted;

  // Keycap
  const kx = 58;
  const ky = 48;
  const kw = 112;
  const kh = 90;
  rr(ctx, kx, ky, kw, kh, 20);
  ctx.fillStyle = keyFill[0];
  ctx.fill();
  ctx.strokeStyle = isError ? PALETTE.coral : PALETTE.cardStroke;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = keyText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const wide = hintKey.length > 2;
  ctx.font = wide ? `700 30px ${UI}` : `700 ${hintKey.length > 1 ? 40 : 50}px ${UI}`;
  ctx.fillText(hintKey, kx + kw / 2, ky + kh / 2 + (wide ? 1 : 2));

  // Finger label
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `600 34px ${UI}`;
  ctx.fillStyle = isError ? PALETTE.fingerErr : PALETTE.typed;
  ctx.fillText(hintFinger, 194, 94);

  // Focus pill border if this panel is carrying the error message
  const panelX = 552;
  const maxW = w - panelX - 70;
  let fSize = 31;
  let lines = [];
  for (; fSize >= 23; fSize -= 2) {
    ctx.font = `500 ${fSize}px ${UI}`;
    lines = wrapLines(ctx, hintMessage, maxW);
    if (lines.length <= 2) break;
  }
  ctx.font = `500 ${fSize}px ${UI}`;
  ctx.fillStyle = msgColor;
  ctx.textBaseline = 'middle';
  if (lines.length === 1) {
    ctx.fillText(lines[0], panelX, 96);
  } else {
    ctx.fillText(lines[0], panelX, 72);
    if (lines[1]) ctx.fillText(lines[1], panelX, 72 + fSize + 10);
  }

  // Divider
  ctx.fillStyle = PALETTE.divider2;
  ctx.fillRect(48, 166, w - 96, 2);

  ctx.textBaseline = 'middle';
  const ly = 220;
  // The legend appears only after the first mistake.
  if (showLegend) {
    ctx.font = `500 28px ${UI}`;
    ctx.textAlign = 'left';
    ctx.beginPath();
    ctx.arc(74, ly, 7, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.typed;
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(correctLabel, 94, ly + 1);

    ctx.strokeStyle = PALETTE.primary;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(246, ly + 9);
    ctx.lineTo(286, ly + 9);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(fixedLabel, 302, ly + 1);

    drawWavy(ctx, 490, 530, ly + 4, PALETTE.coral, 4);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(mistakeLabel, 546, ly + 1);

    // Orbit hint
    ctx.textAlign = 'right';
    ctx.font = `500 24px ${UI}`;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Drag to look around, or click a key to type', w - 58, ly + 1);
    ctx.textAlign = 'left';
  } else {
    ctx.textAlign = 'left';
    ctx.font = `500 25px ${UI}`;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Drag to look around, or click a key to type', 58, ly + 1);
  }
}

/* ------------------------------------------------------------------ */
/* Icon buttons                                                        */
/* ------------------------------------------------------------------ */

export function drawIconButton(ctx, size, icon, { active = true } = {}) {
  ctx.clearRect(0, 0, size, size);
  const pad = 6;
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, PALETTE.btn0);
  grad.addColorStop(1, PALETTE.btn1);
  rr(ctx, pad, pad, size - pad * 2, size - pad * 2, 26);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.btnStroke;
  ctx.lineWidth = 2;
  ctx.stroke();

  const c = size / 2;
  ctx.strokeStyle = active ? PALETTE.iconActive : PALETTE.iconIdle;
  ctx.fillStyle = active ? PALETTE.iconActive : PALETTE.iconIdle;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'menu') {
    [56, 80, 104].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(114, y);
      ctx.stroke();
    });
  } else if (icon === 'restart') {
    ctx.beginPath();
    ctx.arc(c, c, 30, -Math.PI * 0.35, Math.PI * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c + 20, c - 38);
    ctx.lineTo(c + 30, c - 16);
    ctx.lineTo(c + 6, c - 10);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'sound') {
    ctx.beginPath();
    ctx.moveTo(44, 66);
    ctx.lineTo(62, 66);
    ctx.lineTo(86, 46);
    ctx.lineTo(86, 114);
    ctx.lineTo(62, 94);
    ctx.lineTo(44, 94);
    ctx.closePath();
    ctx.fill();
    if (active) {
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(92, 80, 20, -Math.PI * 0.3, Math.PI * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(92, 80, 36, -Math.PI * 0.3, Math.PI * 0.3);
      ctx.stroke();
    } else {
      ctx.strokeStyle = PALETTE.iconOff;
      ctx.beginPath();
      ctx.moveTo(102, 62);
      ctx.lineTo(126, 98);
      ctx.moveTo(126, 62);
      ctx.lineTo(102, 98);
      ctx.stroke();
    }
  } else if (icon === 'settings') {
    [
      { y: 58, k: 98 },
      { y: 82, k: 62 },
      { y: 106, k: 88 },
    ].forEach(({ y, k }) => {
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(44, y);
      ctx.lineTo(116, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(k, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.knobFill;
      ctx.fill();
      ctx.strokeStyle = PALETTE.knobStroke;
      ctx.lineWidth = 8;
      ctx.stroke();
    });
  } else if (icon === 'theme') {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(c, c, 22, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * 36, c + Math.sin(a) * 36);
      ctx.lineTo(c + Math.cos(a) * 50, c + Math.sin(a) * 50);
      ctx.stroke();
    }
  } else if (icon === 'explore') {
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(c, c, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(c, c, 17, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c - 36, c);
    ctx.lineTo(c + 36, c);
    ctx.stroke();
  } else if (icon === 'audio') {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(88, 46);
    ctx.lineTo(88, 102);
    ctx.moveTo(88, 48);
    ctx.lineTo(118, 40);
    ctx.lineTo(118, 90);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(73, 104, 15, 11, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(103, 92, 15, 11, -0.32, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'stats') {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(46, 112);
    ctx.lineTo(114, 112);
    ctx.stroke();
    [
      { x: 58, top: 80 },
      { x: 80, top: 52 },
      { x: 102, top: 68 },
    ].forEach(({ x, top }) => {
      ctx.beginPath();
      ctx.moveTo(x, 104);
      ctx.lineTo(x, top);
      ctx.stroke();
    });
  }
}
