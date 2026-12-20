// Warm, quiet workspaces: forest cabin and grand library.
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
  buildPine,
  flickerLight,
  makeStars,
  seeded,
  windValue,
} from './kit.js';
import { BACK_Z, addChair, addMonitor, addPendant, addPoint, animatePendant } from './furniture.js';

/* ------------------------------------------------------------------ */
/* Forest cabin                                                        */
/* ------------------------------------------------------------------ */

async function buildCabin({ lib, day }) {
  await lib.need(['dark_wooden_planks', 'wood_floor', 'wood_table_001', 'dark_rock', 'brown_leather', 'rough_linen', 'snow_02', 'bark_brown_02']);
  const group = new THREE.Group();
  const openings = [{ x: 9.2, y: 3.4, w: 6.4, h: 5.6 }];
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'dark_wooden_planks',
    wallColor: day ? 0xffe9d2 : 0xcdb29d,
    wallRepeatU: 3.4,
    wallRepeatV: 1.6,
    openings,
    wallRoughness: 0.86,
    ceilingColor: day ? 0xe2c6a4 : 0x1a120d,
    glassColor: 0xa8d4ee,
  });
  addFloor(group, lib, 'wood_floor', { day, color: day ? 0xe7cbaa : 0xb59d86, tileU: 15, tileV: 11 });
  addWindowFrame(group, lib, { x: 9.2, y: 3.4, z: BACK_Z, w: 6.4, h: 5.6, color: day ? 0x4a2e1d : 0x23150d, mullions: 2, thickness: 0.3 });

  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#5c97cb', horizon: '#ffe6c9', bottom: '#ead3b6', sun: '#fff0d2', sunDir: [0.5, 0.28, -0.82] }
      : { top: '#060d20', horizon: '#24364f', bottom: '#111a26', sun: '#e4ecff', sunDir: [0.42, 0.34, -0.84] },
  });
  const clouds = addClouds(group, { day, count: 7, y: 10.5, z: -46, spread: 34, seed: 23, opacity: day ? 0.62 : 0.3 });
  makeStars(group, { day, count: 220, radius: 70, seed: 12 });

  // Snowy clearing and pines outside the right window.
  const snow = addPlane(group, lib.get('snow_02', { color: day ? 0xffffff : 0xa9bdd4, roughness: 0.88 }), 30, 22, 9, FLOOR_Y - 0.02, -24.5, { rx: -Math.PI / 2, tileU: 6, tileV: 4.5 });
  snow.receiveShadow = false;
  const trees = new THREE.Group();
  const treeMats = {
    bark: lib.get('bark_brown_02', { color: day ? 0x9a7e68 : 0x7a7068, roughness: 0.95 }),
    pine: lib.plain(`cabin-pine-${day ? 'd' : 'n'}`, { color: day ? 0x2f6653 : 0x1b3a3d, roughness: 0.9 }),
    pineDark: lib.plain(`cabin-pine-dark-${day ? 'd' : 'n'}`, { color: day ? 0x245344 : 0x142d32, roughness: 0.92 }),
  };
  const pineSpecs = [[7.2, -20.5, 8.5, 2], [11.8, -22.5, 10.5, 3], [14.5, -19.5, 7.4, 4], [5.8, -25.5, 12, 5], [15.8, -26, 11.5, 6]];
  pineSpecs.forEach(([x, z, h, s]) => trees.add(buildPine(trees, treeMats, x, FLOOR_Y, z, h, s)));
  group.add(trees);

  // Stone fireplace on the left back wall.
  const stone = lib.get('dark_rock', { color: day ? 0xd8c2ad : 0xc3b3a6, roughness: 0.95 });
  const fx = -10.0;
  const fz = BACK_Z + 0.72;
  addBox(group, stone, 7.4, 0.55, 2.6, fx, FLOOR_Y + 0.275, fz + 0.55, { radius: 0.1, tileU: 2.4, tileV: 0.8, cast: true });
  addBox(group, stone, 1.25, 6.1, 1.75, fx - 2.35, FLOOR_Y + 3.3, fz, { radius: 0.16, tileU: 0.8, tileV: 2.2, cast: true });
  addBox(group, stone, 1.25, 6.1, 1.75, fx + 2.35, FLOOR_Y + 3.3, fz, { radius: 0.16, tileU: 0.8, tileV: 2.2, cast: true });
  addBox(group, stone, 6.4, 1.0, 1.85, fx, FLOOR_Y + 6.85, fz, { radius: 0.16, tileU: 2.2, tileV: 0.5, cast: true });
  addBox(group, stone, 4.5, 9.6, 1.5, fx, FLOOR_Y + 12.05, fz - 0.05, { radius: 0.16, tileU: 1.6, tileV: 2.8 });
  addBox(group, stone, 3.5, 5.3, 0.35, fx, FLOOR_Y + 2.9, fz - 0.62, { radius: 0.06, tileU: 1.2, tileV: 1.8, round: false });
  const hearthWood = lib.get('wood_table_001', { color: day ? 0x93643f : 0x7a5a45, roughness: 0.82 });
  addBox(group, hearthWood, 7.9, 0.34, 2.2, fx, FLOOR_Y + 7.55, fz + 0.25, { radius: 0.1, tileU: 2.4, tileV: 0.5, cast: true });
  const soot = lib.plain('soot', { color: 0x090706, roughness: 1 });
  addBox(group, soot, 3.5, 5.2, 0.2, fx, FLOOR_Y + 2.9, fz - 0.8, { radius: 0.02, round: false });
  const logMat = lib.get('bark_brown_02', { color: day ? 0x7a5b45 : 0x8a7668, roughness: 0.95 });
  addCylinder(group, logMat, 0.28, 0.3, 2.6, fx - 0.2, FLOOR_Y + 0.82, fz - 0.1, { rz: Math.PI / 2, segments: 12, cast: true });
  addCylinder(group, logMat, 0.25, 0.27, 2.4, fx + 0.3, FLOOR_Y + 1.25, fz - 0.25, { rz: Math.PI / 2 + 0.2, segments: 12, cast: true });

  const flames = [];
  const flameSpecs = [[-0.9, 0.95, 0.42, 1.55], [-0.2, 1.3, 0.55, 2.1], [0.55, 1.0, 0.38, 1.6], [1.0, 0.8, 0.28, 1.15], [0.1, 1.65, 0.3, 1.5]];
  flameSpecs.forEach(([ox, h, r, peak], i) => {
    const geo = new THREE.ConeGeometry(r, peak, 6);
    geo.translate(0, peak / 2, 0);
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffb02e : 0xff6a1a, transparent: true, opacity: 0.86, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const flame = new THREE.Mesh(geo, mat);
    flame.position.set(fx + ox, FLOOR_Y + 1.0, fz + 0.05 + (i % 2) * 0.15);
    flame.userData = { baseY: h, phase: i * 1.7, speed: 5.5 + i * 0.8 };
    group.add(flame);
    flames.push(flame);
  });
  const fireGlow = addGlow(group, '#ff8a3d', fx, 0.4, fz + 0.55, 7.5, 0.55);
  const fireLight = addPoint(group, 0xff8a3d, day ? 42 : 86, 30, fx, 0.6, fz + 1.7);

  // Stack of firewood beside the hearth.
  const logStack = new THREE.Group();
  for (let r = 0; r < 3; r += 1) {
    for (let i = 0; i < 4 - r; i += 1) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 3.0, 10), logMat);
      log.rotation.x = Math.PI / 2;
      log.position.set(-0.6 + i * 0.52 + r * 0.25, 0.26 + r * 0.44, 0);
      log.castShadow = true;
      logStack.add(log);
    }
  }
  logStack.position.set(fx + 4.55, FLOOR_Y, fz + 0.25);
  group.add(logStack);

  // Leather armchairs and a woven rug.
  addBox(group, lib.get('rough_linen', { color: day ? 0x9b5a42 : 0x5c3d32, roughness: 0.96 }), 10.8, 0.08, 8.2, -15.2, FLOOR_Y + 0.04, -6.5, { radius: 0.04, tileU: 2.4, tileV: 1.8 });
  addChair(group, lib, 'brown_leather', { x: -17.2, z: -7.5, rot: 0.92, color: day ? 0x9a5a36 : 0xb08365, day, legs: 0x2b1a10 });
  addChair(group, lib, 'brown_leather', { x: 16.4, z: -8.6, rot: -1.05, color: day ? 0x9a5a36 : 0xb08365, day, legs: 0x2b1a10 });
  addBox(group, hearthWood, 3.8, 0.22, 2.2, -14.8, -0.25, -7.0, { radius: 0.08, tileU: 1.4, tileV: 0.8, cast: true });
  addBox(group, stone, 2.8, 1.2, 1.4, -14.8, -1.0, -7.0, { radius: 0.1, tileU: 1, tileV: 0.5 });

  // Pendant lanterns and a small shelf on the centre wall.
  const pendants = [
    addPendant(group, lib, { x: -2.4, y: 7.3, z: -8.2, color: 0xffb970, shade: day ? 0x5a3a24 : 0x1c1814, light: 26, distance: 24 }),
    addPendant(group, lib, { x: 7.0, y: 7.6, z: -6.2, color: 0xffb970, shade: day ? 0x5a3a24 : 0x1c1814, light: 20, distance: 22 }),
  ];
  addBox(group, hearthWood, 5.2, 0.2, 0.72, 0.9, 5.2, BACK_Z + 0.4, { radius: 0.07, tileU: 1.6, tileV: 0.4 });
  const jarCols = [0xb7773f, 0x6f8b6a, 0xd9c09b, 0x8d5c3a, 0xc8a05b];
  jarCols.forEach((hex, i) => {
    addCylinder(group, lib.plain(`cabin-jar-${hex}`, { color: hex, roughness: 0.35, physical: true, clearcoat: 0.4 }), 0.22, 0.25, 0.58 + (i % 2) * 0.2, -0.9 + i * 0.85, 5.65 + (i % 2) * 0.08, BACK_Z + 0.4, { segments: 14 });
  });

  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0xe3bf96 : 0xb08d71,
    edgeColor: day ? 0xe1a45a : 0xb98952,
    legColor: day ? 0x4a3020 : 0x1c130e,
    mat: { asset: 'brown_leather', options: { color: day ? 0x8a5a3c : 0x5a4032, roughness: 0.86 }, tileU: 2.2, tileV: 1.1 },
  });
  // Enamel mug on the desk.
  const mugMat = lib.plain('cabin-mug', { color: day ? 0xd9e3df : 0x8a9b99, roughness: 0.3, metalness: 0.35, physical: true, clearcoat: 0.3 });
  addCylinder(group, mugMat, 0.4, 0.36, 0.7, 10.2, 0.36, 0.6, { segments: 22, cast: true });
  addCylinder(group, lib.plain('cabin-coffee', { color: 0x24130b, roughness: 0.3 }), 0.34, 0.34, 0.03, 10.2, 0.72, 0.6, { segments: 18 });

  return {
    group,
    weatherRegion: { min: [5.7, -2.2, -16.8], max: [12.7, 6.6, -14.86] },
    fog: { day: { color: 0xe7d3bd, density: 0.007 }, night: { color: 0x0e0b0a, density: 0.011 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.35);
      sky.update(t);
      clouds.update(dt, t, wind * 0.45);
      trees.children.forEach((tree) => {
        if (!tree.userData.sway) return;
        tree.rotation.z = Math.sin(t * 0.8 + tree.userData.sway.phase) * tree.userData.sway.amount * (0.5 + wind);
      });
      flames.forEach((flame) => {
        const d = flame.userData;
        flame.scale.y = 0.78 + 0.28 * Math.sin(t * d.speed + d.phase) + 0.12 * Math.sin(t * d.speed * 2.3 + d.phase);
        flame.scale.x = 0.88 + 0.16 * Math.sin(t * d.speed * 1.4 + d.phase * 2);
        flame.rotation.y = t * 0.6 + d.phase;
      });
      fireGlow.material.opacity = 0.48 + 0.1 * Math.sin(t * 6.3) + 0.04 * Math.sin(t * 13.1);
      flickerLight(fireLight, day ? 42 : 86, t, 7.2, 0.13);
      pendants.forEach((p) => animatePendant(p, t, wind));
    },
  };
}

/* ------------------------------------------------------------------ */
/* Grand library                                                       */
/* ------------------------------------------------------------------ */

async function buildLibrary({ lib, day }) {
  await lib.need(['wood_floor', 'dark_wooden_planks', 'wood_table_001', 'brown_leather', 'marble_01', 'snow_02']);
  const group = new THREE.Group();
  const windowX = -0.8;
  const windowW = 6.4;
  const windowH = 10.2;
  const windowY = 4.15;
  buildRoomShell(group, lib, {
    day,
    wallAsset: 'dark_wooden_planks',
    wallColor: day ? 0xe2c09d : 0xa38268,
    wallRepeatU: 3.2,
    wallRepeatV: 1.6,
    openings: [{ x: windowX, y: windowY, w: windowW, h: windowH }],
    ceilingColor: day ? 0x3d291b : 0x150e0a,
    glassColor: 0xdccfb4,
    wallRoughness: 0.82,
  });
  addFloor(group, lib, 'wood_floor', { day, color: day ? 0xd9b083 : 0x98745c, tileU: 15, tileV: 11 });
  addWindowFrame(group, lib, { x: windowX, y: windowY, z: BACK_Z, w: windowW, h: windowH, color: day ? 0x3a2518 : 0x1e120b, mullions: 2, thickness: 0.34 });
  // Decorative arch and transom over the tall window.
  const wood = lib.get('dark_wooden_planks', { color: day ? 0x6f4a2e : 0x4a3223, roughness: 0.8 });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(windowW / 2 + 0.2, 0.28, 10, 28, Math.PI), wood);
  arch.position.set(windowX, windowY + windowH / 2 + 0.2, BACK_Z + 0.14);
  group.add(arch);
  addBox(group, wood, 0.8, 1.25, 0.4, windowX, windowY + windowH / 2 + windowW / 2 + 0.45, BACK_Z + 0.16, { radius: 0.08, tileU: 0.4, tileV: 0.4, cast: false });

  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#4d8bc4', horizon: '#ffe1bd', bottom: '#e3c7a5', sun: '#fff0ce', sunDir: [0.2, 0.36, -0.9] }
      : { top: '#070e22', horizon: '#26344e', bottom: '#121521', sun: '#eaf0ff', sunDir: [-0.22, 0.42, -0.86] },
  });
  const clouds = addClouds(group, { day, count: 7, y: 11.5, z: -48, spread: 34, seed: 33, opacity: day ? 0.6 : 0.28 });

  // Bookshelf units and one instanced mesh for every book.
  const shelfMat = lib.get('dark_wooden_planks', { color: day ? 0x74492e : 0x5c4031, roughness: 0.78 });
  const unitXs = [-19.2, -13.4, -7.6, 6.2, 12.0, 17.8];
  const unitW = 5.4;
  const unitTop = 10.6;
  const shelfYs = [-1.15, 1.05, 3.25, 5.45, 7.65, 9.75];
  const unitZ = -13.55;
  const bookData = [];
  const rnd = seeded(74);
  const palette = day
    ? [0x8c2f2f, 0x2f4d6a, 0x365a3f, 0x8a652e, 0x5a3566, 0xa15a37, 0x26434f, 0xb08a5a]
    : [0x7a3434, 0x355274, 0x3e6148, 0x8c6c3b, 0x5a3d68, 0x8b5a42, 0x2f4b52, 0x9c7f5f];
  unitXs.forEach((ux) => {
    addBox(group, shelfMat, 0.34, 12.8, 1.65, ux - unitW / 2, FLOOR_Y + 6.4, unitZ, { radius: 0.06, tileU: 0.4, tileV: 2.8, cast: false });
    addBox(group, shelfMat, 0.34, 12.8, 1.65, ux + unitW / 2, FLOOR_Y + 6.4, unitZ, { radius: 0.06, tileU: 0.4, tileV: 2.8, cast: false });
    addBox(group, shelfMat, unitW + 0.7, 0.5, 1.95, ux, unitTop + 0.2, unitZ + 0.08, { radius: 0.1, tileU: 1.8, tileV: 0.5, cast: true });
    addBox(group, shelfMat, unitW, 12.5, 0.22, ux, FLOOR_Y + 6.25, BACK_Z + 0.24, { radius: 0.04, tileU: 1.8, tileV: 2.8, round: false });
    shelfYs.forEach((sy) => {
      addBox(group, shelfMat, unitW - 0.2, 0.22, 1.52, ux, sy - 0.11, unitZ, { radius: 0.05, tileU: 1.8, tileV: 0.4, cast: true });
    });
    shelfYs.forEach((sy, row) => {
      let cursor = ux - 2.28;
      while (cursor < ux + 2.08) {
        const w = 0.2 + rnd() * 0.24;
        if (cursor + w > ux + 2.3) break;
        if (rnd() < 0.05) {
          cursor += 0.45;
          continue;
        }
        const h = 1.05 + rnd() * 0.58;
        const d = 0.62 + rnd() * 0.2;
        const lean = rnd() < 0.09 ? (rnd() - 0.5) * 0.34 : 0;
        bookData.push({ x: cursor + w / 2, y: sy + h / 2, z: unitZ + 0.16 - rnd() * 0.12, w, h, d, lean, color: palette[Math.floor(rnd() * palette.length)] });
        cursor += w + 0.035 + (rnd() < 0.08 ? 0.22 : 0);
      }
    });
  });
  const bookGeo = new THREE.BoxGeometry(1, 1, 1);
  const bookMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0.02 });
  const books = new THREE.InstancedMesh(bookGeo, bookMat, bookData.length);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  bookData.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(0, 0, b.lean);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.updateMatrix();
    books.setMatrixAt(i, dummy.matrix);
    books.setColorAt(i, color.setHex(b.color));
  });
  books.instanceMatrix.needsUpdate = true;
  if (books.instanceColor) books.instanceColor.needsUpdate = true;
  group.add(books);

  // Gallery balcony with railings along both side walls.
  const brass = lib.plain('library-brass', { color: day ? 0xc7964e : 0xb78b4d, roughness: 0.32, metalness: 0.8 });
  [-1, 1].forEach((side) => {
    const bx = side * 22.75;
    const railX = side * 21.6;
    addBox(group, shelfMat, 2.5, 0.32, 33, bx, 3.55, -2.0, { radius: 0.08, tileU: 4, tileV: 0.4, cast: true });
    addCylinder(group, brass, 0.075, 0.075, 30, railX, 5.35, -2.0, { rx: Math.PI / 2, segments: 10 });
    addCylinder(group, brass, 0.045, 0.045, 30, railX, 4.35, -2.0, { rx: Math.PI / 2, segments: 8 });
    for (let i = 0; i < 16; i += 1) {
      const z = -16 + i * 1.85;
      addCylinder(group, brass, 0.035, 0.035, 1.75, railX, 4.38, z, { segments: 6 });
    }
  });

  // Rolling ladder against the right shelves.
  const ladder = new THREE.Group();
  [-0.45, 0.45].forEach((lx) => addBox(ladder, shelfMat, 0.16, 11.8, 0.2, lx, 5.9, 0, { radius: 0.04, tileU: 0.2, tileV: 2.2, cast: true }));
  for (let i = 0; i < 11; i += 1) addCylinder(ladder, brass, 0.055, 0.055, 1.05, 0, 0.85 + i * 1.0, 0, { rz: Math.PI / 2, segments: 8 });
  [-0.45, 0.45].forEach((lx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16), brass);
    wheel.position.set(lx, 0.18, 0);
    ladder.add(wheel);
  });
  ladder.position.set(6.2, FLOOR_Y, -12.25);
  ladder.rotation.x = -0.14;
  group.add(ladder);

  // Chandelier: brass ring with warm bulbs.
  const chandelier = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.09, 10, 40), brass);
  ring.rotation.x = Math.PI / 2;
  chandelier.add(ring);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    addCylinder(chandelier, brass, 0.025, 0.025, 4.6, Math.cos(a) * 1.1, 2.3, Math.sin(a) * 1.1, { rz: Math.cos(a) * 0.45, rx: Math.sin(a) * 0.45, segments: 6 });
  }
  const bulbMat = lib.plain('library-bulb', { color: 0xffe3ac, emissive: 0xffc778, emissiveIntensity: 2.3, roughness: 0.3 });
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    addSphere(chandelier, bulbMat, 0.17, Math.cos(a) * 2.3, -0.12, Math.sin(a) * 2.3, { w: 12, h: 8 });
  }
  const chandGlow = addGlow(chandelier, '#ffc778', 0, -0.1, 0, 6.2, 0.35);
  const chandLight = new THREE.PointLight(0xffc27a, day ? 38 : 52, 30, 2);
  chandLight.position.set(0, -0.35, 0);
  chandelier.add(chandLight);
  chandelier.position.set(0, 9.8, -4.8);
  group.add(chandelier);

  // Reading desk with green leather inlay and leather armchair.
  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0xe0bb92 : 0x8a6852,
    edgeColor: 0xc79a55,
    legColor: day ? 0x3a2418 : 0x1b110c,
    mat: { asset: 'brown_leather', options: { color: day ? 0x42634f : 0x2f473a, roughness: 0.84, physical: true, clearcoat: 0.1 }, tileU: 2.2, tileV: 1.1 },
  });
  addBox(group, lib.get('brown_leather', { color: day ? 0x6b332c : 0x4d2925, roughness: 0.9 }), 11.6, 0.07, 8.6, 6.4, FLOOR_Y + 0.04, -8.2, { radius: 0.04, tileU: 2.4, tileV: 1.8 });
  addChair(group, lib, 'brown_leather', { x: 8.2, z: -9.8, rot: -0.62, color: day ? 0x7a3b2b : 0x7a4937, day, legs: 0x261710 });

  // Banker lamps on both sides of the desk.
  const bankerLights = [];
  [-8.5, 8.6].forEach((x, i) => {
    const g = new THREE.Group();
    addCylinder(g, brass, 0.56, 0.66, 0.14, 0, 0.07, 0, { segments: 22, cast: true });
    addCylinder(g, brass, 0.055, 0.07, 1.55, 0, 0.9, 0, { segments: 10 });
    addCylinder(g, lib.plain('banker-shade', { color: 0x1f6b52, emissive: 0x1a5a40, emissiveIntensity: 0.45, roughness: 0.4, side: THREE.DoubleSide, physical: true, clearcoat: 0.35 }), 0.3, 0.78, 0.33, 0, 1.72, 0, { segments: 22, open: true, cast: true });
    addCylinder(g, bulbMat, 0.12, 0.12, 0.45, 0, 1.62, 0, { rz: Math.PI / 2, segments: 10 });
    const glow = addGlow(g, '#ffd28a', 0, 1.6, 0, 2.0, 0.5);
    const pl = new THREE.PointLight(0xffcf8a, day ? 22 : 30, 18, 2);
    pl.position.set(0, 1.5, 0.1);
    g.add(pl);
    g.position.set(x, 0.02 + (i ? 0 : 0), 0.7);
    g.rotation.y = 0.35;
    group.add(g);
    bankerLights.push({ pl, glow, base: day ? 22 : 30, phase: i * 2.2 });
  });

  // Small book stack on the desk.
  let sy = 0.02;
  [[2.9, 0.26, 1.9, 0x6f2f2f], [2.55, 0.24, 1.7, 0x2f4d6a], [2.2, 0.22, 1.5, 0x8a652e]].forEach(([w, h, d, hex], i) => {
    addBox(group, lib.plain(`lib-desk-book-${hex}`, { color: hex, roughness: 0.76 }), w, h, d, -10.6, sy + h / 2, -2.4, { radius: 0.04, ry: 0.22 - i * 0.12, cast: true });
    sy += h;
  });

  return {
    group,
    weatherRegion: { min: [-4.2, -1.0, -16.8], max: [2.6, 9.4, -14.86] },
    fog: { day: { color: 0xe4d1b8, density: 0.006 }, night: { color: 0x0d0906, density: 0.0095 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.25);
      sky.update(t);
      clouds.update(dt, t, wind * 0.35);
      flickerLight(chandLight, day ? 38 : 52, t, 2.2, 0.025);
      chandGlow.material.opacity = 0.32 + 0.03 * Math.sin(t * 2.4);
      chandelier.rotation.y = Math.sin(t * 0.18) * 0.04;
      bankerLights.forEach((b) => {
        flickerLight(b.pl, b.base, t, 4.1, 0.025);
        b.glow.material.opacity = 0.46 + 0.04 * Math.sin(t * 2.7 + b.phase);
      });
    },
  };
}

export const INTERIORS_B = { cabin: buildCabin, library: buildLibrary };
