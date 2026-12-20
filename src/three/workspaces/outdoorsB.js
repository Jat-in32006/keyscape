// Elevated and sheltered green workspaces: mountain viewpoint and Japanese garden.
import * as THREE from 'three';
import {
  FLOOR_Y,
  addBox,
  addCylinder,
  addFloor,
  addGlow,
  addSphere,
  addWater,
  addClouds,
  buildPine,
  buildRoundTree,
  buildRock,
  buildSky,
  buildBamboo,
  buildWorkDesk,
  flickerLight,
  makeStars,
  seeded,
  swayObject,
  tile,
  windValue,
} from './kit.js';

/* ------------------------------------------------------------------ */
/* Mountain viewpoint                                                 */
/* ------------------------------------------------------------------ */

function addBrazier(group, lib, x, z, baseY, { day, light = 24 }) {
  const g = new THREE.Group();
  const metal = lib.plain('brazier-metal', { color: 0x2a2b2f, roughness: 0.42, metalness: 0.78 });
  addCylinder(g, metal, 0.55, 0.36, 0.7, 0, 1.0, 0, { segments: 18, open: true, cast: true });
  addCylinder(g, metal, 0.06, 0.3, 1.0, 0, 0.5, 0, { segments: 8 });
  const coals = lib.plain('brazier-coals', { color: 0x38180d, emissive: 0xff6a1e, emissiveIntensity: 1.4, roughness: 0.9 });
  addSphere(g, coals, 0.44, 0, 1.22, 0, { sy: 0.4, w: 14, h: 8 });
  const flames = [];
  [[0, 1.25, 0.28, 1.05], [-0.22, 1.25, 0.19, 0.75], [0.24, 1.25, 0.17, 0.68]].forEach(([ox, oy, r, peak], i) => {
    const geo = new THREE.ConeGeometry(r, peak, 6);
    geo.translate(0, peak / 2, 0);
    const flame = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i ? 0xffb02e : 0xff6a1a, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    flame.position.set(ox, oy, 0);
    flame.userData = { phase: i * 1.9, speed: 6 + i };
    g.add(flame);
    flames.push(flame);
  });
  const glow = addGlow(g, '#ffb35c', 0, 1.6, 0, 4.4, 0.55);
  const pl = new THREE.PointLight(0xffa64f, 0, 0, 2);
  pl.intensity = light;
  pl.distance = 24;
  pl.position.set(0, 1.7, 0.4);
  g.add(pl);
  g.position.set(x, baseY, z);
  group.add(g);
  return { group: g, light: pl, glow, flames, base: light, phase: x * 0.3 };
}

function addFlag(group, lib, x, y, z, { day, color = 0xff7a59, darkColor = 0x23343f }) {
  const poleMat = lib.plain('flagpole', { color: day ? 0xb8c2c9 : 0x5d6a76, roughness: 0.32, metalness: 0.82 });
  addCylinder(group, poleMat, 0.07, 0.11, 8.4, x, y + 4.2, z, { segments: 10, cast: true });
  addSphere(group, lib.plain('flagpole-cap', { color: 0xd8b46a, roughness: 0.3, metalness: 0.8 }), 0.16, x, y + 8.45, z, { w: 10, h: 8 });
  const geo = new THREE.PlaneGeometry(3.8, 2.25, 14, 5);
  geo.translate(1.9, 0, 0);
  const base = geo.attributes.position.array.slice();
  const mat = lib.plain(`flag-cloth-${day ? 'd' : 'n'}`, { color: day ? color : darkColor, roughness: 0.86, side: THREE.DoubleSide });
  const flag = new THREE.Mesh(geo, mat);
  flag.position.set(x + 0.08, y + 7.15, z);
  flag.castShadow = true;
  group.add(flag);
  return {
    flag,
    update(t, wind = 1) {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const k = Math.max(0, bx / 3.8);
        pos.setZ(i, Math.sin(bx * 2.1 - t * (2.4 + wind * 1.6)) * 0.28 * k * (0.5 + wind * 0.6) + Math.sin(by * 1.3 + t * 1.3) * 0.06 * k);
        pos.setY(i, by - k * k * 0.28 * (0.4 + wind * 0.35));
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}

async function buildMountain({ lib, day }) {
  await lib.need(['dark_rock', 'snow_02', 'bark_brown_02', 'leafy_grass', 'wood_table_001']);
  const group = new THREE.Group();
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#2f6fb3', horizon: '#ffd9ab', bottom: '#c6d9e6', sun: '#fff0c8', sunDir: [0.35, 0.28, -0.9] }
      : { top: '#040a1c', horizon: '#1d2f4d', bottom: '#0c1626', sun: '#e8efff', sunDir: [-0.34, 0.36, -0.87] },
  });
  const clouds = addClouds(group, { day, count: 16, y: 11, z: -44, spread: 54, seed: 15, opacity: day ? 0.72 : 0.3 });
  const mist = addClouds(group, { day, count: 9, y: 5.0, z: -31, spread: 42, seed: 29, color: day ? '#ffffff' : '#5a6b88', opacity: day ? 0.36 : 0.2, speed: 0.0035 });
  makeStars(group, { day, count: 320, radius: 76, seed: 8 });
  addGlow(group, '#ffe0b0', day ? 34 : 16, 10.5, -66, 38, day ? 0.38 : 0.16);

  // Deep valley floor, far below the lookout.
  addFloor(group, lib, 'leafy_grass', { day, x: 0, y: -12.5, z: -44, width: 190, depth: 82, tileU: 32, tileV: 16, roughness: 1, color: day ? 0x839b88 : 0x263e4c });

  // Distant mountain range with separate snow caps.
  const rockMat = lib.get('dark_rock', { color: day ? 0xa9b6c8 : 0x52648a, roughness: 0.94 });
  const snowMat = lib.get('snow_02', { color: day ? 0xffffff : 0xa9c1df, roughness: 0.82 });
  const peakSpecs = [
    [-72, -72, 24, 28], [-46, -63, 26, 33], [-18, -68, 24, 40], [14, -66, 27, 37],
    [44, -64, 25, 32], [72, -72, 26, 30], [0, -82, 30, 45], [-30, -78, 20, 34], [30, -78, 21, 35],
  ];
  peakSpecs.forEach(([x, z, r, h], i) => {
    const baseY = -14;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rockMat);
    peak.position.set(x, baseY + h / 2, z);
    peak.rotation.y = i * 0.6;
    peak.receiveShadow = false;
    group.add(peak);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.365, h * 0.34, 7), snowMat);
    cap.position.set(x, baseY + h - h * 0.17 + 0.08, z);
    cap.rotation.y = i * 0.6;
    group.add(cap);
  });

  // Mid ridge with pines and the foreground ledge.
  const ridgeMat = lib.get('leafy_grass', { color: day ? 0x5d7b68 : 0x1d3442, roughness: 1 });
  addBox(group, ridgeMat, 72, 4.2, 12, 0, -7.5, -20.5, { radius: 0.8, tileU: 8, tileV: 2 });
  const treeMats = {
    bark: lib.get('bark_brown_02', { color: day ? 0x8d7a68 : 0x667078, roughness: 0.95 }),
    pine: lib.plain(`mtn-pine-${day ? 'd' : 'n'}`, { color: day ? 0x2f5f56 : 0x173640, roughness: 0.92 }),
    pineDark: lib.plain(`mtn-pine-dark-${day ? 'd' : 'n'}`, { color: day ? 0x244c47 : 0x102b38, roughness: 0.94 }),
  };
  const pines = [];
  const prnd = seeded(31);
  for (let i = 0; i < 12; i += 1) {
    const x = -28 + i * 5.1 + (prnd() - 0.5) * 2.4;
    const z = -17.2 - prnd() * 4.8;
    const h = 5.2 + prnd() * 2.8;
    pines.push(buildPine(group, treeMats, x, -5.4, z, h, 40 + i));
  }

  const ledgeMat = lib.get('dark_rock', { color: day ? 0xb6b4b2 : 0x6f7b8f, roughness: 0.94 });
  addBox(group, ledgeMat, 39, 2.0, 25, 0, -1.15, 1.2, { radius: 0.35, segments: 3, tileU: 7, tileV: 5, cast: true });
  const rockMats = { rock: ledgeMat, moss: lib.get('leafy_grass', { color: day ? 0x70866a : 0x355065, roughness: 1 }) };
  [[-17.2, -4.0, 3.4, 51], [16.8, -4.8, 4.0, 52], [-12.8, -6.9, 2.1, 53], [11.8, -7.4, 1.8, 54], [20.6, -9.8, 5.2, 55], [-22.5, -11.2, 5.4, 56], [-7.8, -21, 3.2, 57], [8.5, -22, 3.6, 58]].forEach(([x, z, s, seed]) => buildRock(group, rockMats, x, z < -10 ? -5.4 : -0.15, z, s, seed, seed % 2 === 0));

  // Timber lookout desk.
  buildWorkDesk(group, lib, {
    day,
    asset: 'wood_table_001',
    color: day ? 0xe5c49e : 0xa4978f,
    edgeColor: day ? 0xe2a75c : 0x9c825c,
    legColor: day ? 0x3a2a1f : 0x18222a,
    mat: { asset: 'wood_table_001', options: { color: day ? 0x53636a : 0x273742, roughness: 0.9 }, tileU: 2.6, tileV: 1.2 },
  });

  // Lookout flag and braziers.
  const flag = addFlag(group, lib, 13.1, -0.15, -5.1, { day });
  const braziers = [
    addBrazier(group, lib, -13.6, -5.0, -0.15, { day, light: day ? 14 : 30 }),
    addBrazier(group, lib, 13.6, -4.8, -0.15, { day, light: day ? 14 : 30 }),
  ];

  // Coin-operated-style viewing telescope near the left edge.
  const scope = new THREE.Group();
  const darkMetal = lib.plain('scope-metal', { color: day ? 0x2a3138 : 0x151c25, roughness: 0.35, metalness: 0.78 });
  [0, 2.094, 4.189].forEach((a) => addCylinder(scope, darkMetal, 0.06, 0.08, 2.25, Math.cos(a) * 0.52, 1.02, Math.sin(a) * 0.52, { rz: Math.cos(a) * 0.34, rx: -Math.sin(a) * 0.34, segments: 8 }));
  addCylinder(scope, darkMetal, 0.15, 0.15, 0.55, 0, 2.2, 0, { segments: 12 });
  addCylinder(scope, darkMetal, 0.2, 0.28, 1.6, 0, 2.62, -0.35, { rx: 0.9, segments: 16, cast: true });
  scope.position.set(-15.0, -0.14, -3.4);
  scope.rotation.y = 0.45;
  group.add(scope);

  return {
    group,
    weatherRegion: { min: [-28, -2.0, -31], max: [28, 18, 10] },
    fog: { day: { color: 0xd9e2ea, density: 0.004 }, night: { color: 0x081120, density: 0.0052 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.65);
      sky.update(t);
      clouds.update(dt, t, wind);
      mist.update(dt, t, wind);
      pines.forEach((tree) => swayObject(tree, t, wind));
      flag.update(t, wind);
      braziers.forEach((b) => {
        flickerLight(b.light, b.base, t, 7.0, 0.12);
        b.glow.material.opacity = 0.45 + 0.12 * Math.sin(t * 6.1 + b.phase);
        b.flames.forEach((f, i) => {
          f.scale.y = 0.8 + 0.3 * Math.sin(t * f.userData.speed + f.userData.phase) + 0.1 * Math.sin(t * 13 + i);
          f.rotation.y = t * 0.8 + i;
        });
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Japanese garden                                                    */
/* ------------------------------------------------------------------ */

function addStoneLantern(group, lib, x, z, { day, light = 18 }) {
  const g = new THREE.Group();
  const stone = lib.get('dark_rock', { color: day ? 0xc5c3b9 : 0x87919d, roughness: 0.95 });
  addBox(g, stone, 1.35, 0.34, 1.35, 0, 0.17, 0, { radius: 0.1, tileU: 0.7, tileV: 0.3, cast: true });
  addCylinder(g, stone, 0.28, 0.38, 2.3, 0, 1.45, 0, { segments: 12, tileU: 1, tileV: 1, cast: true });
  addBox(g, stone, 1.2, 0.22, 1.2, 0, 2.7, 0, { radius: 0.08, tileU: 0.6, tileV: 0.2 });
  const lampMat = lib.plain('lantern-paper', { color: 0xffe7b8, emissive: 0xffb45c, emissiveIntensity: 2.1, roughness: 0.5, transparent: true, opacity: 0.94 });
  addBox(g, lampMat, 0.78, 0.74, 0.78, 0, 3.2, 0, { radius: 0.06 });
  [[-0.43, 0], [0.43, 0], [0, -0.43], [0, 0.43]].forEach(([ox, oz]) => addBox(g, stone, 0.09, 0.82, 0.09, ox, 3.2, oz, { radius: 0.02, tileU: 0.2, tileV: 0.4 }));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.62, 4), stone);
  roof.position.y = 3.9;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  addSphere(g, stone, 0.17, 0, 4.28, 0, { w: 10, h: 8 });
  const glow = addGlow(g, '#ffbe6a', 0, 3.2, 0, 2.6, 0.48);
  const pl = new THREE.PointLight(0xffb45c, light, 17, 2);
  pl.position.set(0, 3.2, 0.3);
  g.add(pl);
  g.position.set(x, FLOOR_Y, z);
  group.add(g);
  return { light: pl, glow, base: light, phase: x * 0.5 };
}

async function buildGarden({ lib, day }) {
  await lib.need(['old_wood_floor', 'leafy_grass', 'dark_rock', 'coast_sand_01', 'bark_brown_02', 'wood_table_001']);
  const group = new THREE.Group();
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#6fa9d3', horizon: '#ffe6c4', bottom: '#d8d0b8', sun: '#fff1d3', sunDir: [0.34, 0.3, -0.89] }
      : { top: '#071028', horizon: '#24364b', bottom: '#0e1b22', sun: '#e6efff', sunDir: [-0.3, 0.36, -0.88] },
  });
  const clouds = addClouds(group, { day, count: 10, y: 12, z: -48, spread: 44, seed: 37, opacity: day ? 0.68 : 0.28 });
  makeStars(group, { day, count: 280, radius: 74, seed: 6 });

  addFloor(group, lib, 'leafy_grass', { day, x: 0, y: FLOOR_Y, z: -15, width: 120, depth: 90, tileU: 26, tileV: 19, roughness: 1, color: day ? 0xa8b57c : 0x4d6a5d });
  addFloor(group, lib, 'coast_sand_01', { day, x: -16.5, y: FLOOR_Y + 0.025, z: -11.6, width: 18.5, depth: 15, tileU: 5, tileV: 4, roughness: 0.95, color: day ? 0xe9d9bd : 0x979d97 });
  // Raked lines in the dry garden.
  const lineMat = lib.plain('rake-line', { color: day ? 0xcbb998 : 0x7f8785, roughness: 0.95 });
  for (let i = 0; i < 11; i += 1) {
    addBox(group, lineMat, 12.2, 0.025, 0.1, -17.8, FLOOR_Y + 0.06, -17.8 + i * 1.25, { radius: 0.04, round: false, receive: false, ry: 0.02 });
  }

  // Koi pond with a warm-toned rock border.
  const water = addWater(group, { day, x: 1.5, y: -1.99, z: -13.5, width: 22.5, depth: 12.2, colorDay: 0x2d7770, colorNight: 0x0d2c35, wave: 0.3, roughness: 0.06 });
  water.material.transparent = true;
  water.material.opacity = 0.86;
  water.material.depthWrite = false;
  const rockMat = lib.get('dark_rock', { color: day ? 0xb7b3aa : 0x7e8895, roughness: 0.95 });
  const mossMat = lib.get('leafy_grass', { color: day ? 0x6f8a5a : 0x3f5f53, roughness: 1 });
  const rockMats = { rock: rockMat, moss: mossMat };
  const rnd = seeded(61);
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2 + rnd() * 0.12;
    const rx = 11.9 + (rnd() - 0.5) * 0.7;
    const rz = 6.7 + (rnd() - 0.5) * 0.5;
    buildRock(group, rockMats, 1.5 + Math.cos(a) * rx, FLOOR_Y, -13.5 + Math.sin(a) * rz, 0.8 + rnd() * 0.8, 100 + i, i % 3 === 0);
  }
  // Koi drifting under the surface.
  const koi = [];
  const koiCols = [0xff7a33, 0xffffff, 0xffa84a, 0xf2ece0, 0xe8552e];
  for (let i = 0; i < 6; i += 1) {
    const koiColor = koiCols[i % koiCols.length];
    const mat = lib.plain(`koi-${koiColor}-${i}`, { color: koiColor, roughness: 0.55, emissive: koiColor, emissiveIntensity: 0.1 });
    const fish = addSphere(group, mat, 0.28, 0, -2.07, 0, { sx: 1.9, sy: 0.38, sz: 0.72, w: 12, h: 8 });
    koi.push({ fish, radius: 3.6 + i * 0.72, speed: (i % 2 ? 1 : -1) * (0.16 + i * 0.025), phase: i * 1.15, depth: -2.1 + (i % 3) * 0.035 });
  }

  // Bamboo grove, red maple and a tall pine.
  const bambooMats = {
    bamboo: lib.plain(`bamboo-stem-${day ? 'd' : 'n'}`, { color: day ? 0x8ea65a : 0x49674d, roughness: 0.7 }),
    bambooLeaf: lib.plain(`bamboo-leaf-${day ? 'd' : 'n'}`, { color: day ? 0x5d8a4d : 0x2f5348, roughness: 0.86, side: THREE.DoubleSide }),
    leafLight: lib.plain(`bamboo-light-${day ? 'd' : 'n'}`, { color: day ? 0x87a860 : 0x3e6453, roughness: 0.86, side: THREE.DoubleSide }),
  };
  const bamboos = [];
  [[-18.2, -9.6, 8.0, 2], [-20.6, -12.2, 9.0, 3], [-16.6, -13.8, 7.4, 4], [-21.8, -16, 8.8, 5], [20.2, -12, 8.2, 6], [22.0, -15.5, 8.8, 7], [19.6, -9.2, 7.4, 8], [-23.2, -8.2, 7.6, 9]].forEach(([x, z, h, seed]) => {
    bamboos.push(buildBamboo(group, bambooMats, x, FLOOR_Y, z, h, seed));
  });
  const barkMat = lib.get('bark_brown_02', { color: day ? 0x8f7661 : 0x6b6560, roughness: 0.95 });
  const maple = buildRoundTree(group, {
    bark: barkMat,
    leaf: lib.plain(`maple-red-${day ? 'd' : 'n'}`, { color: day ? 0xc94a32 : 0x7d3f45, roughness: 0.85 }),
    leafDark: lib.plain(`maple-deep-${day ? 'd' : 'n'}`, { color: day ? 0xa4352a : 0x5e303c, roughness: 0.87 }),
    leafLight: lib.plain(`maple-orange-${day ? 'd' : 'n'}`, { color: day ? 0xe57a3e : 0x9a5545, roughness: 0.83 }),
  }, 14.4, FLOOR_Y, -8.6, 8.2, 5, 1);
  const greenTree = buildRoundTree(group, {
    bark: barkMat,
    leaf: lib.plain(`garden-green-${day ? 'd' : 'n'}`, { color: day ? 0x4a7d58 : 0x284b48, roughness: 0.88 }),
    leafDark: lib.plain(`garden-green-dark-${day ? 'd' : 'n'}`, { color: day ? 0x38664a : 0x1e3b3d, roughness: 0.9 }),
    leafLight: lib.plain(`garden-green-light-${day ? 'd' : 'n'}`, { color: day ? 0x6d9565 : 0x365e53, roughness: 0.86 }),
  }, 22.5, FLOOR_Y, -19.5, 9.4, 9, 0);
  const pines = [];
  const gardenPines = {
    bark: barkMat,
    pine: lib.plain(`garden-pine-${day ? 'd' : 'n'}`, { color: day ? 0x3e6b51 : 0x234346, roughness: 0.9 }),
    pineDark: lib.plain(`garden-pine-dark-${day ? 'd' : 'n'}`, { color: day ? 0x2f5744 : 0x18343b, roughness: 0.92 }),
  };
  [[-13.5, -20.5, 8.8, 2], [6.5, -24, 10.2, 3], [-4, -25.5, 9.4, 4], [24.5, -24.5, 9.8, 5]].forEach(([x, z, h, s]) => pines.push(buildPine(group, gardenPines, x, FLOOR_Y, z, h, s)));

  // Vermilion torii gate beyond the pond.
  const torii = new THREE.Group();
  const vermilion = lib.plain(`torii-red-${day ? 'd' : 'n'}`, { color: day ? 0xc94a32 : 0x8f3e38, roughness: 0.62, metalness: 0.05 });
  const toriiDark = lib.plain('torii-black', { color: 0x1f1a19, roughness: 0.55 });
  [-2.15, 2.15].forEach((x) => {
    addCylinder(torii, vermilion, 0.34, 0.42, 8.0, x, 4.0, 0, { segments: 18, cast: true, rx: 0.02 });
    addCylinder(torii, toriiDark, 0.5, 0.52, 0.5, x, 0.25, 0, { segments: 18 });
  });
  addBox(torii, vermilion, 5.8, 0.38, 0.62, 0, 6.65, 0, { radius: 0.1, cast: true });
  const topBeam = addBox(torii, vermilion, 7.8, 0.55, 0.95, 0, 8.05, 0, { radius: 0.12, cast: true });
  topBeam.rotation.z = 0.0;
  addBox(torii, toriiDark, 8.3, 0.25, 1.12, 0, 8.38, 0, { radius: 0.1, cast: true });
  addBox(torii, vermilion, 0.62, 1.05, 0.35, 0, 7.32, 0.28, { radius: 0.06 });
  torii.position.set(8.8, FLOOR_Y, -19.4);
  torii.rotation.y = -0.16;
  group.add(torii);

  // Engawa veranda and desk.
  const deckMat = lib.get('old_wood_floor', { color: day ? 0xe5ceb1 : 0xa9b1ad, roughness: 0.88 });
  addBox(group, deckMat, 33, 0.42, 17.2, 0, -0.36, 2.7, { radius: 0.07, tileU: 9, tileV: 4.8, cast: true });
  const deckEdge = lib.get('wood_table_001', { color: day ? 0x6f4a30 : 0x4a3830, roughness: 0.8 });
  addBox(group, deckEdge, 33.2, 0.42, 0.34, 0, -0.38, -5.72, { radius: 0.06, tileU: 7, tileV: 0.2 });
  [-15.9, 15.9].forEach((x) => addBox(group, deckEdge, 0.5, 2.1, 0.5, x, -1.35, -5.4, { radius: 0.06, tileU: 0.2, tileV: 0.8 }));

  buildWorkDesk(group, lib, {
    day,
    asset: 'old_wood_floor',
    color: day ? 0xdec5a5 : 0x9ca7a4,
    edgeColor: day ? 0xcba36a : 0x9a8767,
    legColor: day ? 0x3a2a20 : 0x1b2524,
    mat: { asset: 'wood_table_001', options: { color: day ? 0x4e6255 : 0x2d453e, roughness: 0.9 }, tileU: 2.6, tileV: 1.2 },
  });
  // Tea cup on the desk.
  const cupMat = lib.plain('tea-cup', { color: day ? 0x7a9a86 : 0x506c66, roughness: 0.3, physical: true, clearcoat: 0.55 });
  addCylinder(group, cupMat, 0.36, 0.28, 0.46, 10.1, 0.25, 0.4, { segments: 20, cast: true });
  addCylinder(group, lib.plain('tea', { color: 0x6e8f4a, roughness: 0.25 }), 0.3, 0.3, 0.03, 10.1, 0.49, 0.4, { segments: 18 });

  const lanterns = [
    addStoneLantern(group, lib, -10.8, -7.2, { day, light: day ? 12 : 22 }),
    addStoneLantern(group, lib, 12.8, -7.0, { day, light: day ? 12 : 22 }),
  ];

  return {
    group,
    weatherRegion: { min: [-25, -2.0, -28], max: [25, 17, 10] },
    fog: { day: { color: 0xdde0d2, density: 0.0055 }, night: { color: 0x09141a, density: 0.0075 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.4);
      sky.update(t);
      clouds.update(dt, t, wind);
      water.material.normalMap.offset.x += dt * 0.006 * (0.5 + wind);
      water.material.normalMap.offset.y -= dt * 0.004 * (0.5 + wind);
      water.material.normalScale.setScalar(0.28 + wind * 0.1);
      koi.forEach((k, i) => {
        const a = t * k.speed + k.phase;
        k.fish.position.set(1.5 + Math.cos(a) * k.radius, k.depth + Math.sin(t * 0.7 + i) * 0.015, -13.5 + Math.sin(a) * k.radius * 0.42);
        k.fish.rotation.y = -a + (k.speed > 0 ? 0 : Math.PI);
      });
      bamboos.forEach((b) => swayObject(b, t, wind));
      swayObject(maple, t, wind);
      swayObject(greenTree, t, wind);
      pines.forEach((p) => swayObject(p, t, wind));
      lanterns.forEach((l) => {
        flickerLight(l.light, l.base, t, 3.8, 0.045);
        l.glow.material.opacity = 0.44 + 0.05 * Math.sin(t * 2.9 + l.phase);
      });
    },
  };
}

export const OUTDOORS_B = { mountain: buildMountain, garden: buildGarden };
