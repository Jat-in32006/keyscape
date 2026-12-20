import * as THREE from 'three';
import { getLook } from '../theme.js';

const FONT = 'Figtree, "Segoe UI", Arial, sans-serif';

function fitFont(ctx, text, weight, maxWidth, startPx, minPx = 14) {
  let px = startPx;
  for (;;) {
    ctx.font = `${weight} ${px}px ${FONT}`;
    if (px <= minPx || ctx.measureText(text).width <= maxWidth) return px;
    px -= 2;
  }
}

function roundedBar(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

export function makeLegendTexture(def, anisotropy = 4) {
  const units = Math.max(1, Math.min(def.units || 1, 3.2));
  // Paint at 2x and scale the context down so legends stay sharp when the
  // camera moves close to the keys.
  const RES = 2;
  const width = Math.round(300 * units);
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width * RES;
  canvas.height = height * RES;
  const ctx = canvas.getContext('2d');
  ctx.scale(RES, RES);
  const look = getLook();
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const main = def.special ? def.label : def.key === ' ' ? '' : def.key;

  if (!main) {
    ctx.globalAlpha = 0.7;
    roundedBar(ctx, width * 0.34, height * 0.48, width * 0.32, 10, 5);
    ctx.globalAlpha = 1;
  } else if (def.special) {
    const px = fitFont(ctx, main, 700, width * 0.8, 66, 18);
    ctx.font = `700 ${px}px ${FONT}`;
    ctx.fillText(main, width / 2, height * 0.54);
  } else if (def.shift) {
    const shiftPx = fitFont(ctx, def.shift, 700, width * 0.46, 52, 18);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 0.82;
    ctx.font = `700 ${shiftPx}px ${FONT}`;
    ctx.fillText(def.shift, width * 0.17, height * 0.26);
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    const mainPx = fitFont(ctx, main, 700, width * 0.46, 122, 24);
    ctx.font = `700 ${mainPx}px ${FONT}`;
    ctx.fillText(main, width / 2, height * 0.62);
  } else {
    const px = fitFont(ctx, main, 700, width * 0.55, 138, 26);
    ctx.font = `700 ${px}px ${FONT}`;
    ctx.fillText(main, width / 2, height * 0.56);
    if (def.key === 'f' || def.key === 'j') {
      ctx.globalAlpha = 0.55;
      roundedBar(ctx, width / 2 - 22, height * 0.87, 44, 8, 4);
      ctx.globalAlpha = 1;
    }
  }

  // Starry keycaps: tiny gold sparkles in the corners.
  if (look.sparkles) {
    let seed = 7;
    for (const ch of def.code) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const sparkle = (sx, sy, r, color) => {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx + r * 0.16, sy - r * 0.16, sx + r, sy);
      ctx.quadraticCurveTo(sx + r * 0.16, sy + r * 0.16, sx, sy + r);
      ctx.quadraticCurveTo(sx - r * 0.16, sy + r * 0.16, sx - r, sy);
      ctx.quadraticCurveTo(sx - r * 0.16, sy - r * 0.16, sx, sy - r);
      ctx.fill();
      ctx.restore();
    };
    const count = 1 + Math.floor(rnd() * 2);
    for (let i = 0; i < count; i += 1) {
      const sx = 22 + rnd() * (width - 44);
      const sy = 24 + rnd() * (height - 48);
      sparkle(sx, sy, 6 + rnd() * 8, i === 0 ? '#ffd27a' : '#ffe2a8');
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}
