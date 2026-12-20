// Neon loft: the high-tech indoor workspace.
import * as THREE from 'three';
import {
  FLOOR_Y,
  addBox,
  addFloor,
  addGlow,
  addPlane,
  addWindowFrame,
  addClouds,
  buildRoomShell,
  buildSky,
  buildWorkDesk,
  flickerLight,
  makeCanvasTexture,
  makeStars,
  seeded,
  windValue,
} from './kit.js';
import { BACK_Z, addMonitor, addPoint, buildCity, makeScreenTexture } from './furniture.js';

function neonSignTexture(text, sub, color) {
  return makeCanvasTexture(640, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 34;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 22, w - 48, h - 44);
    ctx.fillStyle = color;
    ctx.font = "800 92px 'Inter', 'Segoe UI', sans-serif";
    ctx.fillText(text, w / 2, h / 2 - 14);
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#f4f7ff';
    ctx.font = "700 25px 'Inter', 'Segoe UI', sans-serif";
    ctx.fillText(sub, w / 2, h - 58);
  });
}

function verticalSignTexture(word, color) {
  return makeCanvasTexture(180, 520, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.fillStyle = '#eef6ff';
    ctx.font = "800 78px 'Inter', 'Segoe UI', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    [...word].forEach((ch, i) => ctx.fillText(ch, w / 2, 78 + i * 110));
  });
}

function glowBar(group, lib, color, w, h, d, x, y, z, opts = {}) {
  const hex = `#${new THREE.Color(color).getHexString()}`;
  const mat = lib.plain(`neon-${hex}`, { color, emissive: color, emissiveIntensity: 2.8, roughness: 0.3, toneMapped: false });
  return addBox(group, mat, w, h, d, x, y, z, { radius: 0.05, ...opts });
}

function addRack(group, lib, x, z) {
  const g = new THREE.Group();
  const metal = lib.get('dark_wooden_planks', { color: 0x1d2233, roughness: 0.55, metalness: 0.45 });
  addBox(g, metal, 3.2, 7.2, 1.6, 0, 3.6, 0, { radius: 0.12, tileU: 0.8, tileV: 1.8, cast: true });
  const rnd = seeded(Math.round(z * 13));
  const ledCols = [0x39e6ff, 0xff3fa4, 0x5cffc8, 0xffe36e];
  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 6; c += 1) {
      const hex = ledCols[Math.floor(rnd() * ledCols.length)];
      const mat = lib.plain(`rack-led-${hex}`, { color: hex, emissive: hex, emissiveIntensity: 2.2, toneMapped: false, roughness: 0.4 });
      addBox(g, mat, 0.18 + rnd() * 0.22, 0.09, 0.06, -1.2 + c * 0.46, 0.8 + r * 0.66, 0.83, { radius: 0.02, round: false });
    }
    addBox(g, lib.plain('rack-slot', { color: 0x0a0d18, roughness: 0.6, metalness: 0.4 }), 2.7, 0.06, 0.05, 0, 0.56 + r * 0.66, 0.82, { radius: 0.015, round: false });
  }
  g.position.set(x, FLOOR_Y, z);
  g.rotation.y = -Math.PI / 2;
  group.add(g);
}

async function buildCyberpunk({ lib, day }) {
  await lib.need(['concrete_floor_worn_001', 'wood_table_001', 'brown_leather', 'dark_wooden_planks']);
  const group = new THREE.Group();
  const opening = { x: 0, y: 3.45, w: 24, h: 10.6 };
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'concrete_floor_worn_001',
    wallColor: day ? 0x8e8aa8 : 0x50536d,
    wallRepeatU: 3.2,
    wallRepeatV: 1.5,
    openings: [opening],
    ceilingColor: day ? 0x17182a : 0x06070f,
    glassColor: 0x7b8cff,
    wallRoughness: 0.76,
  });
  addFloor(group, lib, 'concrete_floor_worn_001', { day, color: day ? 0x8b92ab : 0x586078, tileU: 12, tileV: 10, roughness: 0.42 });
  addWindowFrame(group, lib, { ...opening, z: BACK_Z, color: day ? 0x171a2c : 0x090b16, mullions: 6, thickness: 0.26 });

  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#2e2a6b', horizon: '#ff8ecb', bottom: '#38235a', sun: '#ffe3f4', sunDir: [0.1, 0.24, -0.96] }
      : { top: '#030416', horizon: '#3a1552', bottom: '#090414', sun: '#ff7ad0', sunDir: [0.1, 0.2, -0.97] },
  });
  const clouds = addClouds(group, { day, count: 10, y: 11, z: -48, spread: 42, seed: 47, color: day ? '#d6b6ef' : '#40255f', opacity: 0.34 });
  makeStars(group, { day, count: 260, radius: 72, seed: 18 });
  buildCity(group, lib, { day, seed: 53, count: 24, zNear: -22, zFar: -50, xSpread: 42, minH: 14, maxH: 40, neon: true, palette: 'neon', yBase: FLOOR_Y - 4 });
  // Extra glow behind the skyline.
  addGlow(group, '#ff3fa4', -18, 7, -34, 26, 0.28);
  addGlow(group, '#39e6ff', 16, 3, -36, 28, 0.25);

  // Neon tubes on the ceiling and sills.
  glowBar(group, lib, 0xff3fa4, 23, 0.16, 0.16, 0, 8.55, BACK_Z + 0.34);
  glowBar(group, lib, 0x39e6ff, 23, 0.16, 0.16, 0, -1.78, BACK_Z + 0.34);
  glowBar(group, lib, 0xff3fa4, 0.18, 0.18, 20, -23.3, 8.2, -4.0);
  glowBar(group, lib, 0x39e6ff, 0.18, 0.18, 20, 23.3, 8.2, -4.0);
  const magentaLight = addPoint(group, 0xff3fa4, day ? 34 : 58, 36, -13.5, 4.6, -8.0);
  const cyanLight = addPoint(group, 0x39e6ff, day ? 34 : 54, 36, 13.0, 4.4, -8.0);
  addPoint(group, 0x7b6bff, 22, 26, 0, 8.6, -7.0);

  // Holographic signs.
  const holoMatA = new THREE.MeshBasicMaterial({ map: neonSignTexture('KEY//SCAPE', 'NIGHT SESSION · 24H', '#ff3fa4'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const holoA = addPlane(group, holoMatA, 6.4, 2.56, -9.3, 6.25, -12.4, { ry: 0.26, receive: false });
  holoA.renderOrder = 3;
  const holoMatB = new THREE.MeshBasicMaterial({ map: verticalSignTexture('NEON', '#39e6ff'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const holoB = addPlane(group, holoMatB, 1.75, 5.05, 10.6, 5.9, -11.6, { ry: -0.3, receive: false });
  holoB.renderOrder = 3;
  const holoGlowA = addGlow(group, '#ff3fa4', -9.3, 6.25, -12.1, 8.2, 0.32);
  const holoGlowB = addGlow(group, '#39e6ff', 10.6, 5.9, -11.3, 5.2, 0.28);

  // Glossy puddles that catch the neon light.
  const puddleMat = lib.plain('neon-puddle', { color: 0x10142c, roughness: 0.04, metalness: 0.45, transparent: true, opacity: 0.58, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2 }, true);
  [[5.4, -5.0, 3.4, 1.9], [-7.4, -2.8, 2.3, 1.2], [12.5, -8.0, 2.8, 1.4]].forEach(([x, z, sx, sz]) => {
    const geo = new THREE.CircleGeometry(1, 28);
    const puddle = new THREE.Mesh(geo, puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.set(sx, sz, 1);
    puddle.position.set(x, FLOOR_Y + 0.025, z);
    group.add(puddle);
  });

  // Server racks along the right wall and a dark credenza with monitors.
  addRack(group, lib, 22.9, -10.3);
  addRack(group, lib, 22.9, -6.9);
  const consoleMat = lib.get('dark_wooden_planks', { color: day ? 0x56506f : 0x25243d, roughness: 0.5, metalness: 0.35 });
  addBox(group, consoleMat, 9.2, 2.3, 2.2, 9.0, -1.05, -12.8, { radius: 0.1, tileU: 2.2, tileV: 0.7, cast: true });
  const consoleTrim = glowBar(group, lib, 0xff3fa4, 9.0, 0.07, 0.07, 9.0, 0.13, -11.68);
  consoleTrim.castShadow = false;
  addMonitor(group, lib, { x: 7.9, y: 2.45, z: -12.85, w: 3.9, h: 2.3, rot: 0.16, seed: 33, day, neon: true, standY: 0.6 });
  addMonitor(group, lib, { x: 11.75, y: 2.62, z: -12.95, w: 3.25, h: 2.05, rot: -0.13, seed: 57, day, neon: true, standY: 0.6 });
  addMonitor(group, lib, { x: 9.85, y: 5.05, z: -13.3, w: 3.2, h: 1.85, rot: 0.02, seed: 81, day, neon: true, standY: 0.1 });
  addPoint(group, 0x39e6ff, day ? 16 : 26, 22, 9.6, 2.7, -11.4);

  // Black desk with a cyan edge and dark leather mat.
  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0x9b93b8 : 0x56516f,
    edgeColor: 0x39e6ff,
    legColor: 0x0b0d1a,
    mat: { asset: 'brown_leather', options: { color: day ? 0x2a2742 : 0x161528, roughness: 0.72, physical: true, clearcoat: 0.22 }, tileU: 2.2, tileV: 1.1 },
  });

  // Desk hologram keypad and a glowing cup.
  const holoPadMat = new THREE.MeshBasicMaterial({ map: makeScreenTexture(123, { day, neon: true }), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const holoPad = addPlane(group, holoPadMat, 3.0, 1.35, 9.7, 0.5, -0.4, { rx: -Math.PI / 2, receive: false });
  holoPad.renderOrder = 3;
  glowBar(group, lib, 0xff3fa4, 2.9, 0.045, 0.045, 9.7, 0.08, -1.1);
  const cupMat = lib.plain('neon-cup', { color: day ? 0xe9e6ff : 0x7a7fa6, roughness: 0.25, metalness: 0.55, physical: true, clearcoat: 0.5, emissive: 0x39e6ff, emissiveIntensity: 0.12 });
  addBox(group, cupMat, 0.75, 0.85, 0.75, -10.2, 0.42, 0.4, { radius: 0.12, cast: true });

  return {
    group,
    weatherRegion: { min: [-11.9, -2.1, -17.0], max: [11.9, 8.6, -14.86] },
    fog: { day: { color: 0x201b38, density: 0.008 }, night: { color: 0x080612, density: 0.012 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.3);
      sky.update(t);
      clouds.update(dt, t, wind * 0.4);
      const flickerA = 0.72 + 0.2 * Math.sin(t * 9.3) * Math.sin(t * 1.7);
      const flickerB = 0.7 + 0.22 * Math.sin(t * 11.1 + 1.2) * Math.sin(t * 2.3 + 0.5);
      holoMatA.opacity = Math.max(0.25, flickerA);
      holoMatB.opacity = Math.max(0.25, flickerB);
      holoPadMat.opacity = 0.42 + 0.12 * Math.sin(t * 3.1);
      holoA.position.y = 6.25 + Math.sin(t * 0.9) * 0.08;
      holoB.position.y = 5.9 + Math.sin(t * 0.8 + 1.4) * 0.07;
      holoGlowA.material.opacity = 0.24 + flickerA * 0.12;
      holoGlowB.material.opacity = 0.2 + flickerB * 0.12;
      flickerLight(magentaLight, day ? 34 : 58, t, 3.3, 0.1);
      flickerLight(cyanLight, day ? 34 : 54, t, 2.9, 0.1);
    },
  };
}

export const INTERIORS_C = { cyberpunk: buildCyberpunk };
