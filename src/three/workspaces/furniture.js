// Reusable indoor props and canvas art for the workspace builders.
import * as THREE from 'three';
import {
  addBox,
  addCylinder,
  addGlow,
  addPlane,
  addSphere,
  makeCanvasTexture,
  seeded,
  flickerLight,
} from './kit.js';

export const BACK_Z = -14.5;

export function addPoint(group, color, intensity, distance, x, y, z) {
  const light = new THREE.PointLight(color, intensity, distance, 2);
  light.position.set(x, y, z);
  group.add(light);
  return light;
}

export function addPendant(group, lib, { x, y, z, cordTop = 12.5, color = 0xffc27a, shade = 0x26342f, size = 1, light = 0, distance = 20 }) {
  const g = new THREE.Group();
  const cordMat = lib.plain('pendant-cord', { color: 0x16110d, roughness: 0.7 });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, Math.max(0.2, cordTop - y), 6), cordMat);
  cord.position.set(0, (cordTop - y) / 2, 0);
  g.add(cord);
  const shadeMat = lib.plain(`pendant-shade-${shade}`, { color: shade, roughness: 0.42, metalness: 0.45 });
  const shadeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * size, 0.82 * size, 0.72 * size, 24, 1, true), shadeMat);
  shadeMesh.material.side = THREE.DoubleSide;
  shadeMesh.position.y = 0.1 * size;
  g.add(shadeMesh);
  const bulbMat = lib.plain(`pendant-bulb-${color}`, { color, emissive: color, emissiveIntensity: 2.2, roughness: 0.3 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24 * size, 16, 10), bulbMat);
  bulb.position.y = -0.18 * size;
  g.add(bulb);
  const glow = addGlow(g, `#${new THREE.Color(color).getHexString()}`, 0, -0.16 * size, 0, 2.8 * size, 0.6);
  const pLight = light > 0 ? new THREE.PointLight(color, light, distance, 2) : null;
  if (pLight) {
    pLight.position.y = -0.55 * size;
    g.add(pLight);
  }
  g.position.set(x, y, z);
  group.add(g);
  return { group: g, glow, bulb, light: pLight, phase: x * 0.7 + z * 0.3, base: light };
}

export function addChair(group, lib, asset, { x, z, y = -2.2, rot = 0, color = 0xffffff, day = true, legs = 0x2c1b11 }) {
  const chair = new THREE.Group();
  const mat = lib.get(asset, {
    color,
    roughness: 0.9,
    physical: true,
    clearcoat: 0.08,
    clearcoatRoughness: 0.6,
    sheen: 0.3,
    sheenColor: new THREE.Color(day ? 0xffe6cc : 0x93a6a0),
    sheenRoughness: 0.65,
  });
  addBox(chair, mat, 2.6, 0.55, 2.5, 0, 0.8, 0, { radius: 0.28, tileU: 1.2, tileV: 1.1, cast: true });
  addBox(chair, mat, 2.6, 2.5, 0.55, 0, 2.05, -1.06, { radius: 0.28, rx: -0.1, tileU: 1.2, tileV: 1.2, cast: true });
  addBox(chair, mat, 0.55, 1.25, 2.35, -1.28, 1.32, 0.02, { radius: 0.24, tileU: 0.4, tileV: 0.9, cast: true });
  addBox(chair, mat, 0.55, 1.25, 2.35, 1.28, 1.32, 0.02, { radius: 0.24, tileU: 0.4, tileV: 0.9, cast: true });
  const legMat = lib.plain(`chair-legs-${legs}`, { color: legs, roughness: 0.55, metalness: 0.25 });
  [-1.05, 1.05].forEach((lx) => {
    [-0.95, 0.95].forEach((lz) => addBox(chair, legMat, 0.2, 0.62, 0.2, lx, 0.3, lz, { radius: 0.04 }));
  });
  chair.position.set(x, y, z);
  chair.rotation.y = rot;
  group.add(chair);
  return chair;
}

export function makeScreenTexture(seed, { day, neon = false } = {}) {
  return makeCanvasTexture(512, 320, (ctx, w, h) => {
    const rnd = seeded(seed);
    ctx.fillStyle = neon ? '#070b1c' : day ? '#fffdf6' : '#081412';
    ctx.fillRect(0, 0, w, h);
    const colors = neon
      ? ['#39e6ff', '#ff3fa4', '#a988ff', '#ffe36e', '#5cffc8']
      : day
        ? ['#ff7a59', '#12a594', '#e09900', '#3d8bff', '#8a63d2', '#e5484d']
        : ['#6c8f86', '#3d7468', '#d9a54a', '#8fa89f', '#2f5a50', '#b7d3ca'];
    ctx.fillStyle = colors[0];
    ctx.fillRect(24, 20, 26, 26);
    ctx.fillStyle = colors[2];
    ctx.fillRect(62, 22, 70, 7);
    ctx.fillStyle = colors[3];
    ctx.fillRect(142, 22, 48, 7);
    ctx.fillStyle = colors[1];
    ctx.fillRect(24, 62, 100, 7);
    for (let row = 0; row < 12; row += 1) {
      const y = 86 + row * 17;
      let x = 28 + (row % 3) * 18;
      const parts = 2 + Math.floor(rnd() * 3);
      for (let p = 0; p < parts; p += 1) {
        const pw = 24 + rnd() * 86;
        ctx.globalAlpha = 0.42 + rnd() * 0.45;
        ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
        ctx.fillRect(x, y, Math.min(pw, w - x - 22), 6);
        x += pw + 12;
        if (x > w - 56) break;
      }
    }
    ctx.globalAlpha = 1;
  });
}

export function addMonitor(group, lib, { x, y, z, w = 3.3, h = 2.05, rot = 0, seed = 12, day = true, neon = false, standY = -0.6 }) {
  const g = new THREE.Group();
  const frameMat = lib.plain(neon ? 'monitor-frame-neon' : 'monitor-frame', {
    color: neon ? 0x0b0d18 : day ? 0x2c3654 : 0x13201d,
    roughness: 0.35,
    metalness: 0.55,
  });
  addBox(g, frameMat, w + 0.2, h + 0.2, 0.16, 0, 0, 0, { radius: 0.08, cast: true });
  const tex = makeScreenTexture(seed, { day, neon });
  const face = addPlane(g, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), w, h, 0, 0, 0.085, { receive: false });
  face.renderOrder = 1;
  addBox(g, frameMat, 0.14, Math.max(0.2, standY), 0.14, 0, -h / 2 - standY / 2, -0.05, { radius: 0.04 });
  addBox(g, frameMat, 1.45, 0.12, 0.85, 0, -h / 2 - standY + 0.02, 0.05, { radius: 0.05 });
  g.position.set(x, y, z);
  g.rotation.y = rot;
  group.add(g);
  return g;
}

function makeTowerTexture(seed, { day, palette = 'city', neon = false }) {
  return makeCanvasTexture(160, 320, (ctx, w, h) => {
    const rnd = seeded(seed);
    const palettes = {
      city: day ? ['#8fa8c0', '#6d88a4', '#b7c8d9'] : ['#0a1624', '#0d1d2f', '#13263a'],
      neon: ['#090b1c', '#101033', '#0d0a24'],
      dusk: day ? ['#9b8f8f', '#7b7f93', '#b9a18d'] : ['#111524', '#161a2f', '#0c1220'],
    };
    const tones = palettes[neon ? 'neon' : palette] || palettes.city;
    ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
    ctx.fillRect(0, 0, w, h);
    const cols = 5;
    const rows = 12;
    const lit = neon ? ['#ff3fa4', '#39e6ff', '#ffe36e', '#b78bff'] : ['#ffd27a', '#ffe6b0', '#ffb85c', '#bfe3ff'];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const wx = 10 + c * 29;
        const wy = 12 + r * 25;
        const on = rnd() < (day ? 0.26 : 0.44);
        ctx.fillStyle = on ? lit[Math.floor(rnd() * lit.length)] : day ? 'rgba(40,60,84,0.35)' : 'rgba(4,8,16,0.75)';
        ctx.globalAlpha = on ? 0.62 + rnd() * 0.36 : 1;
        ctx.fillRect(wx, wy, 16, 12);
      }
    }
    ctx.globalAlpha = 1;
    if (neon) {
      ctx.fillStyle = rnd() > 0.5 ? '#ff3fa4' : '#39e6ff';
      ctx.fillRect(0, 40 + rnd() * 120, 5, 100 + rnd() * 80);
    }
  });
}

export function buildCity(group, lib, { day, seed = 5, count = 16, zNear = -22, zFar = -48, xSpread = 34, minH = 10, maxH = 30, neon = false, palette = 'city', yBase = -2.2 }) {
  const rnd = seeded(seed);
  const materials = [];
  for (let i = 0; i < 5; i += 1) {
    const tex = makeTowerTexture(seed * 13 + i * 7, { day, neon, palette });
    materials.push(new THREE.MeshBasicMaterial({ map: tex, toneMapped: !neon, fog: false }));
  }
  for (let i = 0; i < count; i += 1) {
    const w = 3.5 + rnd() * 6;
    const h = minH + rnd() * (maxH - minH);
    const d = 3 + rnd() * 4;
    const x = (rnd() - 0.5) * xSpread * 2;
    const z = zNear - rnd() * (zNear - zFar);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials[i % materials.length]);
    mesh.position.set(x, yBase + h / 2, z);
    group.add(mesh);
    if (neon && rnd() > 0.55) {
      const stripMat = new THREE.MeshBasicMaterial({ color: rnd() > 0.5 ? 0xff3fa4 : 0x39e6ff, toneMapped: false, fog: false });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, h * (0.3 + rnd() * 0.4), 0.22), stripMat);
      strip.position.set(x + (rnd() - 0.5) * w * 0.7, yBase + h * 0.6, z + d / 2 + 0.14);
      group.add(strip);
    }
  }
}

export function makePosterTexture() {
  return makeCanvasTexture(512, 640, (ctx, w, h) => {
    ctx.fillStyle = '#122a25';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f5b544';
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.36, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#122a25';
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.36, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaf3ef';
    ctx.textAlign = 'center';
    ctx.font = "600 58px 'Lora', Georgia, serif";
    ctx.fillText('Key', w / 2, h * 0.72);
    ctx.fillStyle = '#f5b544';
    ctx.fillText('scape', w / 2, h * 0.72 + 60);
    ctx.strokeStyle = 'rgba(234,243,239,0.32)';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  });
}

export function makeBoardTexture(title, lines, { bg = '#15221e', ink = '#f1e6d2', accent = '#f5b544' } = {}) {
  return makeCanvasTexture(640, 420, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = accent;
    ctx.font = "700 46px Georgia, serif";
    ctx.textAlign = 'center';
    ctx.fillText(title, w / 2, 84);
    ctx.strokeStyle = 'rgba(241,230,210,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(120, 108);
    ctx.lineTo(w - 120, 108);
    ctx.stroke();
    ctx.font = "500 34px Georgia, serif";
    lines.forEach((line, i) => {
      const y = 166 + i * 52;
      ctx.fillStyle = ink;
      ctx.textAlign = 'left';
      ctx.fillText(line[0], 72, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = accent;
      ctx.fillText(line[1], w - 72, y);
    });
  });
}

export function addPlant(group, lib, { x, y = -2.2, z, scale = 1, potColor = 0x263a35, day = true, phase = 0 }) {
  const g = new THREE.Group();
  const potMat = lib.plain(`plant-pot-${potColor}`, { color: potColor, roughness: 0.72, metalness: 0.08 });
  addCylinder(g, potMat, 0.7 * scale, 0.52 * scale, 1.05 * scale, 0, 0.52 * scale, 0, { segments: 24, cast: true });
  const soil = lib.plain('plant-soil', { color: 0x1c140e, roughness: 1 });
  addCylinder(g, soil, 0.63 * scale, 0.63 * scale, 0.06 * scale, 0, 1.05 * scale, 0, { segments: 20 });
  const leafMats = [0x2f6a52, 0x47886b, 0x20503f, 0x5a9a78].map((hex, i) => lib.plain(`plant-leaf-${hex}`, { color: day ? hex : new THREE.Color(hex).multiplyScalar(0.72).getHex(), roughness: 0.8 }));
  const leaves = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const len = (1.3 + (i % 3) * 0.36) * scale;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 12, 9), leafMats[i % leafMats.length]);
    leaf.scale.set(0.42, 1.55, 0.1);
    leaf.position.set(Math.cos(a) * (0.42 + len * 0.34), 1.05 * scale + len * 0.82, Math.sin(a) * (0.42 + len * 0.34));
    leaf.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7);
    leaf.castShadow = true;
    g.add(leaf);
    leaves.push(leaf);
  }
  g.position.set(x, y, z);
  group.add(g);
  return {
    group: g,
    update(t, wind = 1) {
      leaves.forEach((leaf, i) => {
        leaf.rotation.z += Math.sin(t * 1.25 + phase + i) * 0.0009 * (0.4 + wind);
      });
    },
  };
}

export function animatePendant(p, t, wind = 1) {
  p.group.rotation.z = Math.sin(t * 0.8 + p.phase) * 0.018 * (0.4 + wind);
  p.group.rotation.x = Math.cos(t * 0.63 + p.phase) * 0.012 * (0.4 + wind);
  if (p.glow) p.glow.material.opacity = 0.55 + 0.08 * Math.sin(t * 3.2 + p.phase);
  if (p.light && p.base > 0) flickerLight(p.light, p.base, t, 5.2, 0.035);
}

export { flickerLight };
