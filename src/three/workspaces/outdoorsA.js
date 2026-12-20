// Open-water workspaces: lakeside bench and beachside desk.
import * as THREE from 'three';
import {
  FLOOR_Y,
  addBox,
  addCylinder,
  addFloor,
  addGlow,
  addPlane,
  addSphere,
  addWater,
  addClouds,
  buildPine,
  buildPalm,
  buildRock,
  buildSky,
  buildWorkDesk,
  flickerLight,
  makeCanvasTexture,
  makeStars,
  seeded,
  swayObject,
  windValue,
} from './kit.js';

/* ------------------------------------------------------------------ */
/* Shared deck lantern                                                */
/* ------------------------------------------------------------------ */

function addPostLantern(group, lib, x, z, baseY, { postColor = 0x3b2a1e, light = 24, day = true, height = 4.4 } = {}) {
  const g = new THREE.Group();
  const wood = lib.plain(`lantern-wood-${postColor}`, { color: postColor, roughness: 0.82 });
  addBox(g, wood, 0.24, height, 0.24, 0, height / 2, 0, { radius: 0.05, cast: true });
  addBox(g, wood, 0.9, 0.16, 0.9, 0, height + 0.08, 0, { radius: 0.05 });
  const glass = lib.plain('lantern-glass', { color: 0xffe6b0, emissive: 0xffb34f, emissiveIntensity: 2.4, roughness: 0.3, transparent: true, opacity: 0.92 });
  addBox(g, glass, 0.62, 0.8, 0.62, 0, height + 0.56, 0, { radius: 0.06 });
  addCylinder(g, wood, 0.08, 0.72, 0.38, 0, height + 1.13, 0, { segments: 4, ry: Math.PI / 4 });
  const glow = addGlow(g, '#ffc27a', 0, height + 0.56, 0, 3.0, 0.55);
  const pl = new THREE.PointLight(0xffb866, light, 22, 2);
  pl.position.set(0, height + 0.6, 0);
  g.add(pl);
  g.position.set(x, baseY, z);
  group.add(g);
  return { group: g, light: pl, glow, base: light, phase: x * 0.4 + z };
}

/* ------------------------------------------------------------------ */
/* Lakeside bench                                                     */
/* ------------------------------------------------------------------ */

async function buildLakeside({ lib, day }) {
  await lib.need(['old_wood_floor', 'leafy_grass', 'dark_rock', 'bark_brown_02']);
  const group = new THREE.Group();
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#3f86c4', horizon: '#ffe0b1', bottom: '#d7c5a5', sun: '#ffebbd', sunDir: [0.45, 0.3, -0.84] }
      : { top: '#050c22', horizon: '#17304d', bottom: '#091425', sun: '#dfeaff', sunDir: [-0.45, 0.34, -0.82] },
  });
  const clouds = addClouds(group, { day, count: 12, y: 12, z: -48, spread: 48, seed: 7, opacity: day ? 0.74 : 0.32 });
  makeStars(group, { day, count: 300, radius: 74, seed: 9 });

  addFloor(group, lib, 'leafy_grass', { day, x: 0, y: FLOOR_Y, z: -18, width: 140, depth: 112, tileU: 32, tileV: 26, roughness: 0.98, color: day ? 0xc9d8a8 : 0x5d776f });

  // Still lake with a gently scrolling wave normal and HDRI reflections.
  const water = addWater(group, { day, y: -1.28, z: -37, width: 124, depth: 56, colorDay: 0x36818e, colorNight: 0x0c2438, wave: 0.52 });

  // Distant hills on the far shore.
  const hillMat = lib.get('leafy_grass', { color: day ? 0x6f8f88 : 0x243f48, roughness: 1 });
  const hills = new THREE.Group();
  [[-40, -68, 30, 15], [-8, -72, 28, 12], [24, -68, 32, 17], [56, -70, 28, 12]].forEach(([x, z, r, h], i) => {
    const geo = new THREE.ConeGeometry(r, h, 8);
    const hill = new THREE.Mesh(geo, hillMat);
    hill.position.set(x, FLOOR_Y + h / 2 - 0.8, z);
    hill.rotation.y = i * 0.7;
    hills.add(hill);
  });
  group.add(hills);

  // Trees: pines along the shore and two framing trees beside the deck.
  const treeMats = {
    bark: lib.get('bark_brown_02', { color: day ? 0x9b8068 : 0x6f6d68, roughness: 0.95 }),
    pine: lib.plain(`lake-pine-${day ? 'd' : 'n'}`, { color: day ? 0x2f6a55 : 0x1c3d44, roughness: 0.92 }),
    pineDark: lib.plain(`lake-pine-dark-${day ? 'd' : 'n'}`, { color: day ? 0x235142 : 0x14303a, roughness: 0.94 }),
  };
  const trees = [];
  [[-18.2, -9.5, 9.6, 2], [17.8, -10.5, 10.2, 3], [-25, -18, 8.4, 4], [26, -19, 9.0, 5], [-14, -34, 6.2, 6], [-7, -37, 7.2, 7], [1, -35, 5.8, 8], [9, -38, 7.0, 9], [18, -36, 6.4, 10], [28, -34, 7.6, 11], [-30, -37, 7.4, 12]].forEach(([x, z, h, s]) => {
    const tree = buildPine(group, treeMats, x, FLOOR_Y, z, h, s);
    trees.push(tree);
  });
  trees.forEach((tree) => group.add(tree));

  // Rocky banks and reeds.
  const rockMat = lib.get('dark_rock', { color: day ? 0xc9c2bb : 0x7f8596, roughness: 0.95 });
  const rockMats = { rock: rockMat, moss: lib.get('leafy_grass', { color: day ? 0x6f8f5e : 0x3c5f55, roughness: 1 }) };
  [[-15.8, -5.6, 2.4, 1], [15.2, -6.0, 2.0, 2], [-24, -16, 4.2, 3], [25, -22, 4.6, 4], [-9, -31, 2.8, 5], [11, -30, 2.4, 6]].forEach(([x, z, s, seed]) => buildRock(group, rockMats, x, FLOOR_Y, z, s, seed, seed % 2 === 0));
  const reedMatA = lib.plain('reed-a', { color: day ? 0x6d8a4c : 0x3d5b54, roughness: 0.9 });
  const reedMatB = lib.plain('reed-b', { color: day ? 0x9a8b55 : 0x5a6554, roughness: 0.9 });
  const rnd = seeded(15);
  const reeds = [];
  for (let i = 0; i < 28; i += 1) {
    const side = i % 2 ? 1 : -1;
    const x = side * (12.8 + rnd() * 7.5);
    const z = -7.8 + rnd() * 5.6;
    const h = 1.5 + rnd() * 1.6;
    const reed = addCylinder(group, i % 3 ? reedMatA : reedMatB, 0.025, 0.04, h, x, FLOOR_Y + h / 2, z, { segments: 5, rx: (rnd() - 0.5) * 0.15 });
    reed.userData.sway = { phase: rnd() * 6.28, amount: 0.04 + rnd() * 0.03 };
    reeds.push(reed);
  }

  // Weathered timber deck.
  const deckMat = lib.get('old_wood_floor', { color: day ? 0xe8d2b8 : 0xa9b3b0, roughness: 0.9 });
  addBox(group, deckMat, 33, 0.42, 18.6, 0, -0.36, 2.2, { radius: 0.08, tileU: 9, tileV: 5.2, cast: true });
  addBox(group, deckMat, 33.2, 0.5, 0.36, 0, -0.5, 11.45, { radius: 0.06, tileU: 9, tileV: 0.2 });
  const pierWood = lib.get('old_wood_floor', { color: day ? 0xd2b697 : 0x8e9a9c, roughness: 0.94 });
  [-15.8, 15.8].forEach((x) => {
    addBox(group, pierWood, 0.55, 2.2, 0.55, x, -1.35, -6.9, { radius: 0.06, tileU: 0.2, tileV: 0.8, cast: true });
    addBox(group, pierWood, 0.55, 2.2, 0.55, x, -1.35, 7.5, { radius: 0.06, tileU: 0.2, tileV: 0.8 });
  });

  // Little pier out over the water.
  addBox(group, pierWood, 4.4, 0.24, 9.6, 2.8, -0.68, -11.3, { radius: 0.06, tileU: 1.5, tileV: 3.2, cast: true });
  [[1.0, -7.3], [4.6, -7.3], [1.0, -11.3], [4.6, -11.3], [1.0, -15.6], [4.6, -15.6]].forEach(([x, z]) => {
    addCylinder(group, pierWood, 0.18, 0.22, 2.6, x, -1.55, z, { segments: 9, tileU: 0.4, tileV: 1, cast: true });
  });

  buildWorkDesk(group, lib, {
    day,
    asset: 'old_wood_floor',
    color: day ? 0xe7cfb2 : 0xabb5b2,
    edgeColor: 0xc09a66,
    legColor: day ? 0x3e2d20 : 0x1a2424,
    mat: { asset: 'old_wood_floor', options: { color: day ? 0x66766a : 0x2f4542, roughness: 0.96 }, tileU: 3, tileV: 1.4 },
  });

  const lanterns = [
    addPostLantern(group, lib, -13.4, -5.4, -0.15, { light: day ? 16 : 28, day, height: 4.1 }),
    addPostLantern(group, lib, 13.4, -5.4, -0.15, { light: day ? 16 : 28, day, height: 4.1 }),
  ];
  // A small stack of crates on the right.
  addBox(group, pierWood, 2.2, 1.6, 2.2, 15.2, 0.65, -1.8, { radius: 0.08, tileU: 0.8, tileV: 0.6, cast: true, ry: 0.22 });
  addBox(group, pierWood, 1.7, 1.2, 1.7, 15.0, 2.05, -1.9, { radius: 0.08, tileU: 0.6, tileV: 0.5, cast: true, ry: -0.18 });

  return {
    group,
    weatherRegion: { min: [-25, -2.0, -29], max: [25, 17, 10] },
    fog: { day: { color: 0xdde5e1, density: 0.0048 }, night: { color: 0x081220, density: 0.0068 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.55);
      sky.update(t);
      clouds.update(dt, t, wind);
      water.material.normalMap.offset.x += dt * 0.009 * (0.55 + wind * 0.75);
      water.material.normalMap.offset.y -= dt * 0.005 * (0.55 + wind * 0.6);
      water.material.normalScale.setScalar(0.46 + wind * 0.18);
      trees.forEach((tree) => swayObject(tree, t, wind));
      reeds.forEach((reed) => swayObject(reed, t, wind));
      lanterns.forEach((l) => {
        flickerLight(l.light, l.base, t, 5.4, 0.05);
        l.glow.material.opacity = 0.5 + 0.06 * Math.sin(t * 3.2 + l.phase);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Beachside workspace                                                */
/* ------------------------------------------------------------------ */

function makeFoamTexture() {
  return makeCanvasTexture(512, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const rnd = seeded(41);
    for (let i = 0; i < 60; i += 1) {
      const x = rnd() * w;
      const y = 16 + rnd() * (h - 32);
      const len = 20 + rnd() * 90;
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + rnd() * 0.55})`;
      ctx.lineWidth = 1.5 + rnd() * 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + len / 2, y + (rnd() - 0.5) * 10, x + len, y);
      ctx.stroke();
    }
  });
}

async function buildBeach({ lib, day }) {
  await lib.need(['old_wood_floor', 'coast_sand_01', 'dark_rock', 'bark_brown_02']);
  const group = new THREE.Group();
  const sky = buildSky(group, {
    day,
    palette: day
      ? { top: '#3c8fce', horizon: '#ffd9a8', bottom: '#f2c9a0', sun: '#fff0c0', sunDir: [0.5, 0.22, -0.84] }
      : { top: '#061026', horizon: '#2d2b4c', bottom: '#0d1525', sun: '#ffe8c4', sunDir: [-0.46, 0.22, -0.86] },
  });
  const clouds = addClouds(group, { day, count: 11, y: 12, z: -48, spread: 50, seed: 19, opacity: day ? 0.72 : 0.3 });
  makeStars(group, { day, count: 280, radius: 74, seed: 5 });
  addGlow(group, '#ffcf9a', day ? 33 : 20, 7.5, -62, 34, day ? 0.42 : 0.2);

  addFloor(group, lib, 'coast_sand_01', { day, x: 0, y: FLOOR_Y, z: -12, width: 150, depth: 108, tileU: 30, tileV: 22, roughness: 0.96, color: day ? 0xffe3c3 : 0x8f8b99 });

  const water = addWater(group, { day, y: -1.5, z: -37, width: 160, depth: 62, colorDay: 0x21879c, colorNight: 0x0a2742, wave: 0.92, roughness: 0.075 });

  // Moving foam lines at the shoreline.
  const foamTex = makeFoamTexture();
  const foams = [];
  [-7.6, -9.4, -11.8].forEach((z, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.55 - i * 0.1, depthWrite: false, toneMapped: false });
    const foam = addPlane(group, mat, 34 + i * 7, 1.5, (i - 1) * 3, -1.455, z, { rx: -Math.PI / 2, receive: false });
    foam.renderOrder = 2;
    foams.push({ foam, baseZ: z, phase: i * 1.7, baseOpacity: 0.55 - i * 0.1 });
  });

  // Warm timber deck above the sand.
  const deckMat = lib.get('old_wood_floor', { color: day ? 0xf0d6b6 : 0xa9aea8, roughness: 0.9 });
  addBox(group, deckMat, 32.5, 0.4, 18, 0, -0.35, 2.4, { radius: 0.08, tileU: 9, tileV: 5, cast: true });
  addBox(group, deckMat, 32.7, 0.46, 0.34, 0, -0.48, 11.4, { radius: 0.06, tileU: 9, tileV: 0.2 });
  const deckPost = lib.get('old_wood_floor', { color: day ? 0xd9bd9a : 0x8d9697, roughness: 0.94 });
  [-15.6, 15.6].forEach((x) => {
    addBox(group, deckPost, 0.5, 2.3, 0.5, x, -1.4, -6.2, { radius: 0.05, tileU: 0.2, tileV: 0.8, cast: true });
    addBox(group, deckPost, 0.5, 2.3, 0.5, x, -1.4, 7.8, { radius: 0.05, tileU: 0.2, tileV: 0.8 });
  });

  buildWorkDesk(group, lib, {
    day,
    asset: 'old_wood_floor',
    color: day ? 0xf0d8ba : 0xacb3b2,
    edgeColor: 0xffc98a,
    legColor: day ? 0x4a3626 : 0x1a2526,
    mat: { asset: 'old_wood_floor', options: { color: day ? 0x7b8a80 : 0x33484a, roughness: 0.95 }, tileU: 3, tileV: 1.4 },
  });

  const treeMats = {
    bark: lib.get('bark_brown_02', { color: day ? 0xb59a7f : 0x77716c, roughness: 0.95 }),
    palm: lib.plain(`palm-${day ? 'd' : 'n'}`, { color: day ? 0x3f8a5a : 0x244c45, roughness: 0.86, side: THREE.DoubleSide }),
    palmDark: lib.plain(`palm-dark-${day ? 'd' : 'n'}`, { color: day ? 0x2e6c49 : 0x183834, roughness: 0.88, side: THREE.DoubleSide }),
  };
  const palms = [];
  [[-17.5, -8.2, 9.2, 2], [16.8, -9.0, 10.0, 3], [21.5, -14.5, 8.6, 4], [-23, -15.5, 8.2, 5], [-8.5, -15.5, 6.8, 6]].forEach(([x, z, h, s]) => {
    const palm = buildPalm(group, treeMats, x, FLOOR_Y, z, h, s);
    palms.push(palm);
  });

  const rockMat = lib.get('dark_rock', { color: day ? 0xd9c6b7 : 0x858594, roughness: 0.95 });
  const rockMats = { rock: rockMat };
  [[-14.0, -6.2, 2.6, 21], [14.4, -6.5, 2.2, 22], [-25, -11, 4.6, 23], [26, -15, 5.4, 24], [-6, -15, 2.2, 25], [7, -14.5, 1.8, 26]].forEach(([x, z, s, seed]) => buildRock(group, rockMats, x, FLOOR_Y, z, s, seed, false));

  // Surfboard leaning on the right rock.
  const board = new THREE.Group();
  const boardMat = lib.plain('surfboard', { color: day ? 0xffd37a : 0xd8b477, roughness: 0.35, physical: true, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  addSphere(board, boardMat, 1, 0, 2.45, 0, { sx: 0.56, sy: 2.65, sz: 0.1, w: 20, h: 16, cast: true });
  addBox(board, lib.plain('surfboard-stripe', { color: 0xff7a59, roughness: 0.4 }), 0.12, 4.2, 0.035, 0, 2.45, 0.1, { radius: 0.02, round: false });
  board.position.set(13.2, -0.12, -4.7);
  board.rotation.set(-0.12, 0.35, 0.16);
  group.add(board);

  // Striped beach umbrella on the left.
  const umbrella = new THREE.Group();
  addCylinder(umbrella, lib.plain('umbrella-pole', { color: 0xe9dcc8, roughness: 0.5 }), 0.07, 0.09, 4.8, 0, 2.4, 0, { segments: 8 });
  const canopyMat = lib.plain('umbrella-canopy', { color: day ? 0xff8a6a : 0x9a5f6a, roughness: 0.82, side: THREE.DoubleSide });
  addCylinder(umbrella, canopyMat, 0.2, 3.4, 1.0, 0, 4.8, 0, { segments: 12, open: true, cast: true });
  addCylinder(umbrella, lib.plain('umbrella-band', { color: day ? 0xfff0dd : 0xb8a59c, roughness: 0.85, side: THREE.DoubleSide }), 0.55, 1.45, 0.42, 0, 4.48, 0, { segments: 12, open: true });
  umbrella.position.set(-18.0, -0.14, -3.6);
  umbrella.rotation.z = -0.08;
  group.add(umbrella);

  const lanterns = [
    addPostLantern(group, lib, -13.6, -5.2, -0.15, { postColor: 0x5a4030, light: day ? 16 : 28, day, height: 4.0 }),
    addPostLantern(group, lib, 13.6, -5.2, -0.15, { postColor: 0x5a4030, light: day ? 16 : 28, day, height: 4.0 }),
  ];

  return {
    group,
    weatherRegion: { min: [-26, -2.0, -30], max: [26, 17, 10] },
    fog: { day: { color: 0xe6dccd, density: 0.0052 }, night: { color: 0x0a1424, density: 0.0074 } },
    update(t, dt, state) {
      const wind = windValue(state.weather, 0.6);
      sky.update(t);
      clouds.update(dt, t, wind);
      water.material.normalMap.offset.x += dt * 0.013 * (0.55 + wind * 0.9);
      water.material.normalMap.offset.y -= dt * 0.008 * (0.55 + wind * 0.7);
      water.material.normalScale.setScalar(0.8 + wind * 0.3);
      foams.forEach((f) => {
        f.foam.position.z = f.baseZ + Math.sin(t * 0.55 + f.phase) * 0.9;
        f.foam.material.opacity = f.baseOpacity * (0.72 + 0.28 * Math.sin(t * 0.8 + f.phase));
        f.foam.position.x = (f.phase - 1.7) * 2.4 * Math.sin(t * 0.12 + f.phase * 0.3);
      });
      palms.forEach((palm, i) => {
        swayObject(palm, t, wind, 0);
        const crown = palm.userData.crown;
        if (crown) crown.rotation.z = Math.sin(t * 0.7 + i * 1.4) * 0.05 * (0.4 + wind);
      });
      umbrella.rotation.z = -0.08 + Math.sin(t * 0.8) * 0.015 * (0.4 + wind);
      lanterns.forEach((l) => {
        flickerLight(l.light, l.base, t, 5.1, 0.05);
        l.glow.material.opacity = 0.5 + 0.06 * Math.sin(t * 3 + l.phase);
      });
    },
  };
}

export const OUTDOORS_A = { lakeside: buildLakeside, beach: buildBeach };
