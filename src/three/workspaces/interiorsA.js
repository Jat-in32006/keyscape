// Bright, social workspaces: cozy bedroom, corner coffee shop, modern office.
import * as THREE from 'three';
import {
  FLOOR_Y,
  addBox,
  addCylinder,
  addFloor,
  addGlow,
  addPlane,
  addSphere,
  addWindowFrame,
  addClouds,
  buildRoomShell,
  buildSky,
  buildWorkDesk,
  flickerLight,
  glowSpriteTexture,
  makeCanvasTexture,
  makeStars,
  tile,
  windValue,
} from './kit.js';
import {
  BACK_Z,
  addChair,
  addMonitor,
  addPendant,
  addPlant,
  addPoint,
  animatePendant,
  buildCity,
  makeBoardTexture,
  makePosterTexture,
} from './furniture.js';

function addCurtain(group, lib, x, y, z, side, mat) {
  const strips = [];
  for (let i = 0; i < 3; i += 1) {
    const strip = addBox(group, mat, 0.52, 6.1 - i * 0.12, 0.3, x + side * i * 0.46, y, z, {
      radius: 0.16,
      segments: 2,
      tileU: 0.5,
      tileV: 2.2,
      cast: true,
    });
    strips.push(strip);
  }
  return strips;
}

function addCurtainRod(group, lib, x, y, z, width) {
  const brass = lib.plain('curtain-rod', { color: 0xb78b4d, roughness: 0.32, metalness: 0.8 });
  addCylinder(group, brass, 0.06, 0.06, width, x, y, z, { rz: Math.PI / 2, segments: 10 });
  addSphere(group, brass, 0.13, x - width / 2, y, z);
  addSphere(group, brass, 0.13, x + width / 2, y, z);
}

/* ------------------------------------------------------------------ */
/* Cozy bedroom                                                        */
/* ------------------------------------------------------------------ */

async function buildBedroom({ lib, day }) {
  await lib.need(['wood_floor', 'wood_table_001', 'painted_plaster_wall', 'rough_linen', 'brown_leather']);
  const group = new THREE.Group();
  const wallColor = day ? 0xf4e8d8 : 0x5d8175;
  const floorTint = day ? 0xf8ebda : 0xa9c2b6;
  const openings = [{ x: -9.2, y: 3.45, w: 4.6, h: 5.3 }];
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'painted_plaster_wall',
    wallColor,
    wallRepeatU: 2.2,
    wallRepeatV: 1.2,
    openings,
    ceilingColor: day ? 0xf2e4d0 : 0x0b1614,
    glassColor: 0xa8def0,
  });
  addFloor(group, lib, 'wood_floor', { day, color: floorTint, tileU: 15, tileV: 12 });
  addWindowFrame(group, lib, { x: -9.2, y: 3.45, z: BACK_Z, w: 4.6, h: 5.3, color: day ? 0xf5f0e8 : 0x1a2b27, mullions: 1, thickness: 0.28 });
  addCurtainRod(group, lib, -9.2, 6.45, BACK_Z + 0.48, 7.4);
  const linenMat = lib.get('rough_linen', { color: day ? 0xcfe6d8 : 0x386156, roughness: 0.96, physical: true, sheen: 0.45, sheenColor: 0xdfeee6, sheenRoughness: 0.8 });
  const curtainL = addCurtain(group, lib, -12.8, 3.35, BACK_Z + 0.42, 1, linenMat);
  const curtainR = addCurtain(group, lib, -6.25, 3.35, BACK_Z + 0.42, -1, linenMat);

  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#4a9bd8', horizon: '#ffe5c0', bottom: '#efd4ad', sun: '#fff0c4', sunDir: [0.42, 0.34, -0.84] }
      : { top: '#061126', horizon: '#19354a', bottom: '#0a1a1d', sun: '#e8f0ff', sunDir: [-0.46, 0.32, -0.82] },
  });
  const clouds = addClouds(group, { day, count: 8, y: 9.5, z: -40, spread: 34, seed: 4, opacity: day ? 0.7 : 0.3 });
  const stars = makeStars(group, { day, count: 220, radius: 70 });

  // Soft four-poster bed on the left, visible while exploring.
  const bed = new THREE.Group();
  const bedWood = lib.get('wood_table_001', { color: day ? 0xf2e2cf : 0x9aa99e, roughness: 0.8 });
  addBox(bed, bedWood, 6.5, 1.0, 8.4, 0, 0.5, 4.3, { radius: 0.16, tileU: 1.4, tileV: 1.8, cast: true });
  addBox(bed, bedWood, 6.8, 3.8, 0.5, 0, 1.9, 0, { radius: 0.18, tileU: 1.5, tileV: 0.8, cast: true });
  const sheetMat = lib.get('rough_linen', { color: day ? 0xfff4e5 : 0xc5d8d3, roughness: 0.95, physical: true, sheen: 0.4, sheenColor: 0xffffff, sheenRoughness: 0.8 });
  addBox(bed, sheetMat, 6.05, 0.72, 7.7, 0, 1.36, 4.3, { radius: 0.28, tileU: 2.2, tileV: 2.8, cast: true });
  const duvetMat = lib.get('rough_linen', { color: day ? 0xe7b49f : 0x49685e, roughness: 0.95, physical: true, sheen: 0.5, sheenColor: 0xf2d8cc, sheenRoughness: 0.8 });
  addBox(bed, duvetMat, 6.12, 0.24, 5.2, 0, 1.82, 5.55, { radius: 0.11, tileU: 2.2, tileV: 2.0, cast: true });
  [-1.5, 1.5].forEach((px) => {
    addBox(bed, sheetMat, 1.55, 0.34, 1.75, px, 1.93, 1.45, { radius: 0.16, tileU: 0.6, tileV: 0.6, cast: true });
  });
  const leatherStrap = lib.get('brown_leather', { color: 0x7a4a2e, roughness: 0.8 });
  addBox(bed, leatherStrap, 6.14, 0.12, 0.5, 0, 1.9, 8.25, { radius: 0.06 });
  bed.position.set(-18.4, FLOOR_Y, -8.2);
  group.add(bed);

  // Wall poster.
  const posterFrame = lib.plain('poster-frame', { color: day ? 0xffffff : 0x162824, roughness: 0.4, metalness: 0.35 });
  addBox(group, posterFrame, 3.1, 3.88, 0.2, 0.8, 4.2, BACK_Z + 0.12, { radius: 0.07, cast: false });
  const poster = addPlane(group, new THREE.MeshBasicMaterial({ map: makePosterTexture(), toneMapped: false }), 2.74, 3.45, 0.8, 4.2, BACK_Z + 0.24, { receive: false });

  // Shelf with books and trailing plant.
  const shelfWood = lib.get('wood_table_001', { color: day ? 0xe3b27c : 0x5d766c, roughness: 0.76 });
  addBox(group, shelfWood, 7.4, 0.24, 0.9, 11.2, 6.7, BACK_Z + 0.52, { radius: 0.07, tileU: 2.2, tileV: 0.4, cast: true });
  const bookColors = day ? [0xff8a66, 0xffc35c, 0x3ab8a6, 0x5a9bff, 0xd48be8, 0x7bd389] : [0x3f6a60, 0x8a7454, 0x9a6a3f, 0x345a55, 0x596f78, 0xa5854c];
  let bx = 8.25;
  bookColors.forEach((hex, i) => {
    const bw = 0.28 + ((i * 7) % 4) * 0.05;
    const bh = 1.0 + ((i * 37) % 45) / 100;
    const book = addBox(group, lib.plain(`book-${hex}`, { color: hex, roughness: 0.78 }), bw, bh, 0.66, bx + bw / 2, 6.84 + bh / 2, BACK_Z + 0.5, { rx: i === 4 ? -0.1 : 0, radius: 0.035 });
    book.rotation.z = i === 4 ? -0.11 : 0;
    bx += bw + 0.055 + (i === 3 ? 0.18 : 0);
  });
  addBox(group, shelfWood, 7.4, 0.3, 0.5, 11.2, 5.9, BACK_Z + 0.35, { radius: 0.06, tileU: 2.2, tileV: 0.5 });

  // Console + monitors on the right.
  const consoleMat = lib.get('wood_table_001', { color: day ? 0xd9a772 : 0x344a43, roughness: 0.78 });
  addBox(group, consoleMat, 9.8, 2.2, 2.3, 11.1, -1.08, -12.9, { radius: 0.12, tileU: 2.6, tileV: 0.8, cast: true });
  addBox(group, lib.plain('console-top', { color: day ? 0xf4eadc : 0x1c2b27, roughness: 0.5, metalness: 0.15 }), 10.2, 0.16, 2.55, 11.1, 0.1, -12.85, { radius: 0.06 });
  addMonitor(group, lib, { x: 9.65, y: 2.35, z: -12.9, w: 3.6, h: 2.2, rot: 0.2, seed: 12, day, standY: 0.55 });
  addMonitor(group, lib, { x: 13.05, y: 2.12, z: -13.0, w: 3.05, h: 1.95, rot: -0.12, seed: 41, day, standY: 0.55 });
  const tealLight = addPoint(group, day ? 0x9bd8ff : 0x4c9a8c, day ? 16 : 22, 24, 11.2, 2.7, -11.8);

  // Floor lamp on the left side of the desk.
  const brass = lib.plain('lamp-brass', { color: day ? 0xe6a23c : 0xb78b4d, roughness: 0.34, metalness: 0.78 });
  const lampBody = lib.plain('lamp-body', { color: day ? 0xfff6e8 : 0x233c35, roughness: 0.36, metalness: 0.55 });
  const lamp = new THREE.Group();
  addCylinder(lamp, lampBody, 0.95, 1.06, 0.18, 0, 0.09, 0, { segments: 30, cast: true });
  addCylinder(lamp, brass, 0.075, 0.09, 4.3, 0, 2.2, 0, { rz: -0.14, segments: 14 });
  addCylinder(lamp, brass, 0.065, 0.07, 2.3, 0.74, 4.36, 0, { rz: -1.12, segments: 14 });
  const shade = addCylinder(lamp, lib.plain('lamp-shade', { color: day ? 0xff8a63 : 0x1f3b35, roughness: 0.5, metalness: 0.25, side: THREE.DoubleSide }), 0.62, 1.28, 1.2, 1.86, 4.16, 0, { segments: 30, open: true, cast: true });
  addSphere(lamp, lib.plain('lamp-bulb', { color: 0xffe3a8, emissive: 0xffc27a, emissiveIntensity: 2.6, roughness: 0.3 }), 0.25, 1.88, 3.82, 0);
  const lampGlow = addGlow(lamp, day ? '#ffd9a0' : '#ffc27a', 1.88, 3.75, 0, 3.6, 0.55);
  const lampLight = new THREE.PointLight(day ? 0xffd9a0 : 0xffc27a, day ? 34 : 46, 22, 2);
  lampLight.position.set(1.88, 3.55, 0);
  lamp.add(lampLight);
  lamp.position.set(-10.2, -0.02, 0.7);
  lamp.rotation.y = 0.3;
  group.add(lamp);

  // Desk, mat and small props.
  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0xf2e2cf : 0x93a89e,
    edgeColor: day ? 0xffc98a : 0x9a7a45,
    mat: { asset: 'rough_linen', options: { color: day ? 0xf3dfd0 : 0x304b44, roughness: 0.95 }, tileU: 3.2, tileV: 1.5 },
  });

  // Mug and books on the desk.
  const mugMat = lib.plain('mug-ceramic', { color: day ? 0xff7a59 : 0xd8c5a4, roughness: 0.35, clearcoat: 0.45, physical: true });
  addCylinder(group, mugMat, 0.38, 0.34, 0.68, 10.3, 0.35, 0.9, { segments: 22, cast: true });
  const coffee = lib.plain('mug-coffee', { color: 0x2a180e, roughness: 0.3 });
  addCylinder(group, coffee, 0.33, 0.33, 0.03, 10.3, 0.7, 0.9, { segments: 20 });
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.05, 10, 20, Math.PI * 1.4), mugMat);
  handle.position.set(10.72, 0.38, 0.9);
  handle.rotation.z = -0.8;
  group.add(handle);
  let stackY = 0.02;
  [[3.0, 0.28, 2.0, 0x36564d], [2.65, 0.25, 1.8, 0x7a6547], [2.3, 0.22, 1.6, 0x44586a]].forEach(([w, h, d, color], i) => {
    addBox(group, lib.plain(`desk-book-${color}`, { color: day ? [0xff7a59, 0xffc24b, 0x4c9aff][i] : color, roughness: 0.74 }), w, h, d, -10.6, stackY + h / 2, -2.7, {
      radius: 0.05,
      ry: 0.25 - i * 0.14,
      cast: true,
    });
    stackY += h;
  });

  const plant = addPlant(group, lib, { x: 14.6, y: FLOOR_Y, z: -9.8, scale: 1.05, potColor: day ? 0xe07a5f : 0x263a35, day, phase: 0.4 });
  // A second plant on the shelf.
  const shelfPlant = addPlant(group, lib, { x: 13.55, y: 6.82, z: BACK_Z + 0.55, scale: 0.36, potColor: day ? 0xe07a5f : 0x2c463f, day, phase: 2.1 });

  return {
    group,
    weatherRegion: { min: [-12.1, -2.1, -16.7], max: [-6.2, 6.7, -14.85] },
    fog: { day: { color: 0xe7dccb, density: 0.006 }, night: { color: 0x071311, density: 0.01 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.35);
      sky.update(t);
      clouds.update(dt, t, wind * 0.5);
      flickerLight(lampLight, day ? 34 : 46, t, 2.6, 0.03);
      lampGlow.material.opacity = 0.5 + Math.sin(t * 2.2) * 0.04;
      curtainL.forEach((strip, i) => {
        strip.rotation.z = Math.sin(t * 0.9 + i * 0.5) * 0.018 * (0.4 + wind);
      });
      curtainR.forEach((strip, i) => {
        strip.rotation.z = -Math.sin(t * 0.85 + i * 0.5 + 0.6) * 0.018 * (0.4 + wind);
      });
      plant.update(t, wind);
      shelfPlant.update(t, wind);
      flickerLight(tealLight, day ? 16 : 22, t, 1.7, 0.04);
      if (stars) stars.rotation.y = Math.sin(t * 0.02) * 0.02;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Corner coffee shop                                                  */
/* ------------------------------------------------------------------ */

async function buildCafe({ lib, day }) {
  await lib.need(['brick_wall_001', 'wood_floor', 'wood_table_001', 'marble_01', 'brown_leather', 'rough_linen']);
  const group = new THREE.Group();
  const openings = [
    { x: -8.2, y: 2.55, w: 9.4, h: 6.1 },
    { x: -19.2, y: 2.55, w: 4.6, h: 6.1 },
  ];
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'brick_wall_001',
    wallColor: day ? 0xffeedd : 0xd09c7c,
    wallRepeatU: 3.2,
    wallRepeatV: 1.6,
    openings,
    wallRoughness: 0.95,
    ceilingColor: day ? 0xf0dfcb : 0x1c120d,
    glassColor: 0xe6edf0,
  });
  addFloor(group, lib, 'wood_floor', { day, color: day ? 0xfff0dd : 0xb18f76, tileU: 16, tileV: 13 });
  openings.forEach((o, i) => addWindowFrame(group, lib, { ...o, z: BACK_Z, color: day ? 0x4a2e20 : 0x21130d, mullions: i === 0 ? 3 : 1, thickness: 0.26 }));
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#5b9dd3', horizon: '#ffe3c4', bottom: '#e9c9a6', sun: '#fff0d0', sunDir: [0.5, 0.34, -0.8] }
      : { top: '#081224', horizon: '#382b3b', bottom: '#12101a', sun: '#ffe2b0', sunDir: [-0.52, 0.28, -0.8] },
  });
  buildCity(group, lib, { day, seed: 17, count: 12, zNear: -22, zFar: -44, xSpread: 28, minH: 7, maxH: 18, yBase: FLOOR_Y, palette: 'dusk' });
  const clouds = addClouds(group, { day, count: 7, y: 11, z: -46, spread: 34, seed: 9, opacity: day ? 0.65 : 0.3 });

  // Window-side reading table.
  const tableTop = lib.get('wood_table_001', { color: day ? 0xa86536 : 0x6c4632, roughness: 0.7, physical: true, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  addCylinder(group, tableTop, 2.65, 2.65, 0.22, -13.4, 0.62, -7.6, { segments: 36, tileU: 3, tileV: 1, cast: true });
  const iron = lib.plain('iron-dark', { color: 0x1e1b19, roughness: 0.45, metalness: 0.7 });
  addCylinder(group, iron, 0.14, 0.2, 2.7, -13.4, -0.86, -7.6, { segments: 12 });
  addCylinder(group, iron, 1.2, 1.35, 0.12, -13.4, -2.12, -7.6, { segments: 26 });
  addChair(group, lib, 'brown_leather', { x: -16.3, z: -7.5, rot: 1.25, color: day ? 0xffffff : 0xb07a5e, day });
  addChair(group, lib, 'brown_leather', { x: -11.2, z: -9.7, rot: -0.55, color: day ? 0xffffff : 0xb07a5e, day });
  const marbleMat = lib.get('marble_01', { color: day ? 0xffffff : 0xd9cec3, roughness: 0.34, physical: true, clearcoat: 0.55, clearcoatRoughness: 0.2, env: 1.1 });
  addCylinder(group, marbleMat, 0.9, 0.9, 0.12, -13.4, 0.8, -7.6, { segments: 28, tileU: 1, tileV: 1 });
  // Coffee cup on table.
  const cupMat = lib.plain('cafe-cup', { color: 0xfff6e8, roughness: 0.28, physical: true, clearcoat: 0.6 });
  addCylinder(group, cupMat, 0.34, 0.28, 0.48, -13.1, 1.1, -7.5, { segments: 20 });
  addCylinder(group, lib.plain('cafe-coffee', { color: 0x3a2012, roughness: 0.25 }), 0.29, 0.29, 0.03, -13.1, 1.35, -7.5, { segments: 20 });

  // Back counter with marble top.
  const counterX = 15.2;
  const counterZ = -11.4;
  const counterWood = lib.get('wood_table_001', { color: day ? 0x7a4a2d : 0x452a1d, roughness: 0.8 });
  addBox(group, counterWood, 6.6, 3.5, 2.6, counterX, FLOOR_Y + 1.75, counterZ, { radius: 0.1, tileU: 2.2, tileV: 1.4, cast: true });
  addBox(group, marbleMat, 7.0, 0.26, 2.95, counterX, 1.36, counterZ, { radius: 0.08, tileU: 2.6, tileV: 1.1, cast: true });
  const slatMat = lib.get('wood_table_001', { color: day ? 0x9a623c : 0x5e3a28, roughness: 0.82 });
  for (let i = 0; i < 9; i += 1) {
    addBox(group, slatMat, 0.12, 3.1, 0.12, counterX - 2.9 + i * 0.72, FLOOR_Y + 1.7, counterZ + 1.34, { radius: 0.03, tileU: 0.2, tileV: 0.7 });
  }
  // Espresso machine.
  const steel = lib.plain('steel-brushed', { color: day ? 0xd8dde1 : 0xaab4bb, roughness: 0.26, metalness: 0.92, envMapIntensity: 1.3 });
  addBox(group, steel, 2.0, 1.15, 1.25, counterX - 1.35, 2.08, counterZ - 0.1, { radius: 0.14, cast: true });
  addBox(group, lib.plain('espresso-top', { color: day ? 0x8c2f22 : 0x75271d, roughness: 0.35, metalness: 0.4 }), 2.08, 0.22, 1.32, counterX - 1.35, 2.76, counterZ - 0.1, { radius: 0.08 });
  addBox(group, iron, 0.16, 0.36, 0.5, counterX - 1.35, 1.78, counterZ + 0.62, { radius: 0.05, rx: 0.4 });
  addCylinder(group, iron, 0.24, 0.24, 0.16, counterX - 1.8, 1.68, counterZ + 0.46, { segments: 18 });
  addCylinder(group, iron, 0.24, 0.24, 0.16, counterX - 0.9, 1.68, counterZ + 0.46, { segments: 18 });
  for (let i = 0; i < 5; i += 1) {
    addCylinder(group, cupMat, 0.24, 0.19, 0.32, counterX - 2.05 + i * 0.13, 2.86, counterZ - 0.5 + (i % 2) * 0.22, { segments: 14 });
  }
  // Pastry display.
  const glassCaseMat = lib.plain('pastry-glass', { color: 0xd8f0ff, roughness: 0.05, metalness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2 });
  addBox(group, glassCaseMat, 2.3, 1.55, 1.1, counterX + 1.65, 2.26, counterZ - 0.05, { radius: 0.06, round: false });
  const shelfGlass = lib.plain('pastry-shelf', { color: 0x1e2326, roughness: 0.35, metalness: 0.7 });
  addBox(group, shelfGlass, 2.2, 0.07, 1.0, counterX + 1.65, 2.14, counterZ - 0.05, { radius: 0.02 });
  const pastryColors = [0xe4a154, 0xc57b3d, 0xf0c78b, 0x9a5b34, 0xf4d9a6];
  for (let i = 0; i < 6; i += 1) {
    const pastry = addSphere(group, lib.plain(`pastry-${pastryColors[i % 5]}`, { color: pastryColors[i % 5], roughness: 0.8 }), 0.24, counterX + 0.8 + i * 0.32, 1.71 + (i % 2) * 0.6, counterZ + 0.02, { sx: 1.25, sy: 0.6, sz: 0.85, w: 12, h: 8 });
    pastry.rotation.y = i * 0.6;
  }
  // Shelves and jars behind the counter.
  const shelfBack = lib.get('wood_table_001', { color: day ? 0x6e432a : 0x3a2418, roughness: 0.8 });
  [4.9, 6.7].forEach((sy) => addBox(group, shelfBack, 6.2, 0.22, 0.75, counterX, sy, BACK_Z + 0.42, { radius: 0.06, tileU: 1.8, tileV: 0.4 }));
  const jarColors = [0xd6a55a, 0x9b5b31, 0xe6d2b1, 0x6e8a65, 0xb7734b];
  for (let r = 0; r < 2; r += 1) {
    for (let i = 0; i < 8; i += 1) {
      const hex = jarColors[(i + r * 2) % jarColors.length];
      addCylinder(group, lib.plain(`jar-${hex}`, { color: hex, roughness: 0.3, metalness: 0.05, physical: true, clearcoat: 0.5 }), 0.25, 0.27, 0.72, counterX - 2.45 + i * 0.7, (r === 0 ? 4.9 : 6.7) + 0.48, BACK_Z + 0.45, { segments: 14 });
    }
  }

  // Chalkboard menu.
  const menuTex = makeBoardTexture('KEYSCAPE COFFEE', [['Espresso', '3.0'], ['Flat white', '4.5'], ['Oat latte', '5.0'], ['Cold brew', '4.5'], ['Butter croissant', '3.5']], { bg: '#14211d', ink: '#efe3cf', accent: '#f5b544' });
  addBox(group, lib.plain('menu-frame', { color: 0x3a2417, roughness: 0.6 }), 4.15, 2.85, 0.15, 1.9, 5.65, BACK_Z + 0.12, { radius: 0.05 });
  addPlane(group, new THREE.MeshBasicMaterial({ map: menuTex, toneMapped: false }), 3.85, 2.52, 1.9, 5.65, BACK_Z + 0.21, { receive: false });

  // Pendant lamps over the tables and counter.
  const pendants = [
    addPendant(group, lib, { x: -12.2, y: 6.9, z: -6.6, color: 0xffc06a, shade: day ? 0xd9653d : 0x23342f, light: 32, distance: 24 }),
    addPendant(group, lib, { x: -5.0, y: 7.1, z: -8.6, color: 0xffc06a, shade: day ? 0xd9653d : 0x23342f, light: 26, distance: 24 }),
    addPendant(group, lib, { x: 0.8, y: 6.6, z: -11.6, size: 0.9 }),
    addPendant(group, lib, { x: 13.5, y: 6.2, z: -10.0, color: 0xffc06a, shade: day ? 0xd9653d : 0x23342f, light: 30, distance: 24 }),
    addPendant(group, lib, { x: 16.9, y: 6.2, z: -10.0, color: 0xffc06a, shade: day ? 0xd9653d : 0x23342f, light: 22, distance: 22 }),
    addPendant(group, lib, { x: 5.2, y: 6.9, z: -3.2, size: 0.9 }),
  ];
  addPoint(group, day ? 0xffd6a0 : 0xffb56c, day ? 28 : 40, 26, counterX, 3.6, counterZ + 1.2);

  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0xeac7a2 : 0x8e725d,
    edgeColor: day ? 0xffc98a : 0xb98952,
    mat: { asset: 'brown_leather', options: { color: day ? 0x8e5a3c : 0x5e3d2c, roughness: 0.82, physical: true, clearcoat: 0.12 }, tileU: 2.2, tileV: 1.1 },
  });
  // Cup, saucer and a small vase on the desk.
  addCylinder(group, cupMat, 0.42, 0.34, 0.55, 10.0, 0.28, 0.4, { segments: 22, cast: true });
  addCylinder(group, cupMat, 0.68, 0.62, 0.06, 10.0, 0.02, 0.4, { segments: 24 });
  addCylinder(group, lib.plain('cafe-coffee', { color: 0x3a2012, roughness: 0.25 }), 0.36, 0.36, 0.03, 10.0, 0.56, 0.4, { segments: 20 });
  const vaseMat = lib.plain('vase-ceramic', { color: day ? 0x7fb6b0 : 0x537a76, roughness: 0.3, physical: true, clearcoat: 0.6 });
  addCylinder(group, vaseMat, 0.28, 0.42, 1.25, -10.2, 0.63, -2.2, { segments: 20, cast: true });
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    addSphere(group, lib.plain(`flower-${i % 2}`, { color: i % 2 ? 0xffd27a : 0xff9c8a, roughness: 0.75 }), 0.22, -10.2 + Math.cos(a) * 0.25, 1.45 + (i % 2) * 0.25, -2.2 + Math.sin(a) * 0.2, { sx: 1.1, sy: 0.9, sz: 1.1, w: 10, h: 8 });
  }
  const plant = addPlant(group, lib, { x: 19.6, y: FLOOR_Y, z: -8.2, scale: 1.15, potColor: day ? 0xe07a5f : 0x5a3a2b, day, phase: 1.2 });

  return {
    group,
    weatherRegion: { min: [-21.6, -2.1, -16.8], max: [-2.6, 6.8, -14.85] },
    fog: { day: { color: 0xe9d9c5, density: 0.0065 }, night: { color: 0x130d0a, density: 0.01 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.3);
      sky.update(t);
      clouds.update(dt, t, wind * 0.45);
      pendants.forEach((p) => animatePendant(p, t, wind));
      plant.update(t, wind);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Modern office                                                       */
/* ------------------------------------------------------------------ */

async function buildOffice({ lib, day }) {
  await lib.need(['concrete_floor_worn_001', 'marble_01', 'wood_table_001', 'rough_linen', 'painted_plaster_wall']);
  const group = new THREE.Group();
  const openings = [
    { x: -8.4, y: 3.15, w: 12.6, h: 11.2 },
    { x: 8.4, y: 3.15, w: 12.6, h: 11.2 },
  ];
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'concrete_floor_worn_001',
    wallColor: day ? 0xe4e8e8 : 0x5a6b73,
    wallRepeatU: 2.4,
    wallRepeatV: 1.2,
    openings,
    ceilingColor: day ? 0xe9e7e2 : 0x152026,
    glassColor: 0xc3e4f2,
    wallRoughness: 0.82,
  });
  addFloor(group, lib, 'concrete_floor_worn_001', { day, color: day ? 0xeff2f0 : 0x84949b, tileU: 12, tileV: 10, roughness: 0.62 });
  openings.forEach((o) => addWindowFrame(group, lib, { ...o, z: BACK_Z, color: day ? 0xccd6db : 0x223038, mullions: 4, thickness: 0.3 }));
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#3d86c9', horizon: '#cfe5f4', bottom: '#d7e1e1', sun: '#fff5dd', sunDir: [0.3, 0.5, -0.81] }
      : { top: '#050b1c', horizon: '#22314d', bottom: '#0e1826', sun: '#e6efff', sunDir: [-0.4, 0.36, -0.84] },
  });
  buildCity(group, lib, { day, seed: 31, count: 19, zNear: -24, zFar: -52, xSpread: 40, minH: 12, maxH: 36, yBase: FLOOR_Y - 3, palette: 'city' });
  const clouds = addClouds(group, { day, count: 8, y: 14, z: -48, spread: 40, seed: 13, opacity: day ? 0.7 : 0.28 });

  // Linear ceiling lights.
  const lightBarMat = lib.plain('office-lightbar', { color: 0xffffff, emissive: day ? 0xfff2db : 0xcbeeff, emissiveIntensity: 2.2, roughness: 0.4 });
  [-10.5, 0, 10.5].forEach((x, i) => {
    addBox(group, lightBarMat, 8.2, 0.16, 0.42, x, 11.2, -7.4, { radius: 0.06, cast: false });
    addBox(group, lightBarMat, 8.2, 0.16, 0.42, x, 11.2, -1.2, { radius: 0.06, cast: false });
    if (i !== 1) addPoint(group, day ? 0xf4fbff : 0x9fdfff, day ? 20 : 30, 28, x, 9.8, -5.0);
  });

  buildWorkDesk(group, lib, {
    day,
    asset: 'marble_01',
    color: day ? 0xffffff : 0xc4d2d9,
    edgeColor: day ? 0x9ed8dd : 0x5fcfe0,
    legColor: day ? 0x33424b : 0x17242b,
    mat: { asset: 'rough_linen', options: { color: day ? 0x39506a : 0x18262f, roughness: 0.95 }, tileU: 3.2, tileV: 1.5 },
  });

  // Credenza and monitors.
  const credenzaMat = lib.get('wood_table_001', { color: day ? 0xe4d6c3 : 0x70828a, roughness: 0.78 });
  addBox(group, credenzaMat, 10.4, 2.2, 2.3, 10.2, -1.06, -12.8, { radius: 0.12, tileU: 2.8, tileV: 0.8, cast: true });
  addBox(group, lib.plain('office-credenza-top', { color: day ? 0xf7f7f2 : 0x26353e, roughness: 0.35, metalness: 0.2 }), 10.8, 0.14, 2.55, 10.2, 0.12, -12.8, { radius: 0.05 });
  addMonitor(group, lib, { x: 8.8, y: 2.58, z: -12.9, w: 4.0, h: 2.35, rot: 0.15, seed: 77, day, standY: 0.55 });
  addMonitor(group, lib, { x: 13.1, y: 2.42, z: -13.0, w: 3.4, h: 2.05, rot: -0.13, seed: 91, day, standY: 0.55 });
  addPoint(group, day ? 0xbfefff : 0x6fd8f0, day ? 14 : 20, 22, 11.0, 2.6, -11.5);

  // Wall clock and credenza left.
  addBox(group, credenzaMat, 8.2, 2.1, 2.2, -11.2, -1.1, -12.9, { radius: 0.12, tileU: 2.2, tileV: 0.8, cast: true });
  const clockRim = lib.plain('clock-rim', { color: day ? 0x2e3d45 : 0x131c21, roughness: 0.35, metalness: 0.6 });
  const clock = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.11, 12, 36), clockRim);
  clock.position.set(-1.9, 6.1, BACK_Z + 0.2);
  group.add(clock);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), lib.plain('clock-face', { color: day ? 0xffffff : 0x1b2b34, roughness: 0.45 }));
  clockFace.position.set(-1.9, 6.1, BACK_Z + 0.24);
  group.add(clockFace);
  const handMat = lib.plain('clock-hand', { color: day ? 0x1f2a30 : 0xd7e9ef, roughness: 0.4 });
  const minuteHand = addBox(group, handMat, 0.08, 0.8, 0.04, -1.9, 6.48, BACK_Z + 0.3, { radius: 0.03, round: false });
  const hourHand = addBox(group, handMat, 0.1, 0.55, 0.04, -1.61, 6.27, BACK_Z + 0.31, { radius: 0.03, round: false });
  minuteHand.geometry.translate(0, -0.4, 0);
  hourHand.geometry.translate(0, -0.275, 0);

  // Lounge corner on the right.
  addChair(group, lib, 'rough_linen', { x: 16.2, z: -6.2, rot: -0.9, color: day ? 0x6f8ea6 : 0x395766, day, legs: 0x182328 });
  addChair(group, lib, 'rough_linen', { x: 18.5, z: -8.6, rot: -1.7, color: day ? 0x6f8ea6 : 0x395766, day, legs: 0x182328 });
  addCylinder(group, lib.plain('lounge-table-top', { color: day ? 0xf2ede4 : 0x26343b, roughness: 0.4 }), 1.1, 1.1, 0.14, 16.2, -0.35, -8.5, { segments: 24, cast: true });
  addCylinder(group, lib.plain('lounge-table-base', { color: 0x1f2c33, roughness: 0.35, metalness: 0.65 }), 0.12, 0.5, 1.7, 16.2, -1.38, -8.5, { segments: 14 });
  const plantA = addPlant(group, lib, { x: 15.4, y: FLOOR_Y, z: -11.3, scale: 1.2, potColor: day ? 0xf1eee8 : 0x3c515b, day, phase: 0.8 });
  const plantB = addPlant(group, lib, { x: -15.2, y: FLOOR_Y, z: -10.8, scale: 1.25, potColor: day ? 0xf1eee8 : 0x3c515b, day, phase: 2.8 });

  return {
    group,
    weatherRegion: { min: [-15.3, -2.2, -17.0], max: [15.3, 9.4, -14.86] },
    fog: { day: { color: 0xdfe8eb, density: 0.0045 }, night: { color: 0x0a141c, density: 0.0075 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.3);
      sky.update(t);
      clouds.update(dt, t, wind * 0.4);
      plantA.update(t, wind);
      plantB.update(t, wind);
      minuteHand.rotation.z = -t * 0.05;
      hourHand.rotation.z = -t * 0.004;
    },
  };
}

export const INTERIORS_A = { bedroom: buildBedroom, cafe: buildCafe, office: buildOffice };
