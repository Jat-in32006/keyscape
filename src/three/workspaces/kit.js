// Shared building blocks for the lazy-loaded 3D workspaces.
// Everything here returns plain Three.js objects that the caller owns.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const FLOOR_Y = -2.2;

export function tile(geometry, rx = 1, ry = 1) {
  if (rx === 1 && ry === 1) return geometry;
  const uv = geometry.attributes.uv;
  if (!uv) return geometry;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
  uv.needsUpdate = true;
  return geometry;
}

export function addBox(group, material, w, h, d, x, y, z, options = {}) {
  const { rx = 0, ry = 0, rz = 0, radius = 0.06, segments = 2, tileU = 1, tileV = 1, cast = false, receive = true, round = true } = options;
  const minDim = Math.min(w, h, d);
  const geo = round
    ? new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, minDim * 0.45))
    : new THREE.BoxGeometry(w, h, d);
  tile(geo, tileU, tileV);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  group.add(mesh);
  return mesh;
}

export function addPlane(group, material, w, h, x, y, z, options = {}) {
  const { rx = 0, ry = 0, rz = 0, tileU = 1, tileV = 1, receive = true, side } = options;
  const geo = tile(new THREE.PlaneGeometry(w, h), tileU, tileV);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.receiveShadow = receive;
  if (side) material.side = side;
  group.add(mesh);
  return mesh;
}

export function addCylinder(group, material, radiusTop, radiusBottom, height, x, y, z, options = {}) {
  const { rx = 0, ry = 0, rz = 0, segments = 20, open = false, cast = false, receive = true, tileU = 1, tileV = 1 } = options;
  const geo = tile(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments, 1, open), tileU, tileV);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  group.add(mesh);
  return mesh;
}

export function addSphere(group, material, radius, x, y, z, options = {}) {
  const { sx = 1, sy = 1, sz = 1, w = 20, h = 14, cast = false, receive = true } = options;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, w, h), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  group.add(mesh);
  return mesh;
}

export function addIco(group, material, radius, x, y, z, options = {}) {
  const { detail = 1, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, cast = false } = options;
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function makeCanvasTexture(width, height, paint, { repeat = false, anisotropy = 4 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  paint(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  texture.needsUpdate = true;
  return texture;
}

export function seeded(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function glowSpriteTexture(color = '#ffd9a0') {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.22, `${color}bb`);
    g.addColorStop(0.55, `${color}33`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function addGlow(group, color, x, y, z, size = 2.4, opacity = 0.8) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTexture(color),
      color: 0xffffff,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  );
  sprite.position.set(x, y, z);
  sprite.scale.set(size, size, 1);
  group.add(sprite);
  return sprite;
}

/* ------------------------------------------------------------------ */
/* Desk, floor and room shell                                         */
/* ------------------------------------------------------------------ */

// Same footprint as the original TypeClub desk so the keyboard, hands and
// typing HUD keep their exact place in every workspace.
export function buildWorkDesk(group, lib, { day, asset = 'wood_table_001', color = 0xffffff, edgeColor, legColor, mat = null } = {}) {
  const deskMat = lib.get(asset, {
    color,
    roughness: 0.86,
    clearcoat: 0.22,
    clearcoatRoughness: 0.5,
    physical: true,
    env: 0.85,
  });
  const desk = addBox(group, deskMat, 27, 0.46, 12.4, 0, -0.245, 2.0, {
    radius: 0.18,
    segments: 5,
    tileU: 5.5,
    tileV: 2.6,
    cast: true,
  });
  const legMat = lib.plain(`desk-legs-${legColor ?? 'dark'}`, { color: legColor ?? (day ? 0x3a2a20 : 0x121b19), roughness: 0.5, metalness: 0.35 });
  [-11.8, 11.8].forEach((x) => {
    addBox(group, legMat, 0.72, 2.2, 10.5, x, -1.55, 2.0, { radius: 0.1, segments: 3, cast: true });
  });
  if (edgeColor) {
    const trimMat = lib.plain(`desk-trim-${edgeColor}`, { color: edgeColor, roughness: 0.35, metalness: 0.6, emissive: edgeColor, emissiveIntensity: day ? 0.06 : 0.22 });
    addBox(group, trimMat, 26.2, 0.035, 0.05, 0, -0.1, 8.18, { radius: 0.015, round: false });
  }
  let deskMatMesh = null;
  if (mat) {
    const matMat = lib.get(mat.asset, mat.options || {});
    deskMatMesh = addBox(group, matMat, 17.2, 0.035, 7.3, 0, -0.004, 2.1, {
      radius: 0.03,
      segments: 2,
      tileU: mat.tileU ?? 3.4,
      tileV: mat.tileV ?? 1.6,
    });
  }
  return { desk, mat: deskMatMesh };
}

export function addFloor(group, lib, asset, { day, color = 0xffffff, x = 0, y = FLOOR_Y, z = 4, width = 58, depth = 46, tileU = 14, tileV = 11, roughness = 0.92 } = {}) {
  const mat = lib.get(asset, { color, roughness, env: 0.8 });
  return addPlane(group, mat, width, depth, x, y, z, { rx: -Math.PI / 2, tileU, tileV });
}

// A back wall with real openings so the sky, HDRI and weather stay visible
// through the windows. Side walls and a ceiling close the room for 360° views.
export function buildRoomShell(group, lib, {
  day,
  backZ = -14.5,
  width = 48,
  depth = 38,
  height = 18,
  wallAsset = 'painted_plaster_wall',
  wallColor = 0xffffff,
  wallRepeatU = 2.4,
  wallRepeatV = 1.2,
  openings = [],
  wallRoughness = 0.92,
  sideWalls = true,
  ceiling = true,
  ceilingColor = 0x171a1a,
  glassColor = 0xbfe4ff,
} = {}) {
  const bottom = FLOOR_Y;
  const top = bottom + height;
  const wallMat = lib.get(wallAsset, { color: wallColor, roughness: wallRoughness, env: 0.65 });
  const wall = new THREE.Group();
  const pieces = [];
  const sorted = [...openings].sort((a, b) => a.x - b.x);
  let cursor = -width / 2;
  sorted.forEach((o) => {
    const left = o.x - o.w / 2;
    const right = o.x + o.w / 2;
    const low = o.y - o.h / 2;
    const high = o.y + o.h / 2;
    if (left > cursor) pieces.push({ x: (cursor + left) / 2, y: (bottom + top) / 2, w: left - cursor, h: height });
    if (low > bottom) pieces.push({ x: o.x, y: (bottom + low) / 2, w: o.w, h: low - bottom });
    if (high < top) pieces.push({ x: o.x, y: (high + top) / 2, w: o.w, h: top - high });
    cursor = right;
  });
  if (cursor < width / 2) pieces.push({ x: (cursor + width / 2) / 2, y: (bottom + top) / 2, w: width / 2 - cursor, h: height });
  pieces.forEach((p) => {
    addPlane(wall, wallMat, p.w, p.h, p.x, p.y, backZ, { tileU: Math.max(0.25, (p.w / 28) * wallRepeatU), tileV: Math.max(0.25, (p.h / 18) * wallRepeatV) });
  });

  const glassMat = lib.plain('window-glass', {
    color: glassColor,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 2,
  });
  openings.forEach((o) => {
    addPlane(wall, glassMat, o.w, o.h, o.x, o.y, backZ + 0.03, { receive: false });
  });

  if (sideWalls) {
    const sideMat = lib.get(wallAsset, { color: wallColor, roughness: wallRoughness, env: 0.55 });
    addPlane(wall, sideMat, depth, height, -width / 2, (bottom + top) / 2, backZ + depth / 2, { ry: Math.PI / 2, tileU: (depth / 28) * wallRepeatU, tileV: wallRepeatV });
    addPlane(wall, sideMat, depth, height, width / 2, (bottom + top) / 2, backZ + depth / 2, { ry: -Math.PI / 2, tileU: (depth / 28) * wallRepeatU, tileV: wallRepeatV });
    // Front wall sits behind the orbit camera.
    addPlane(wall, sideMat, width, height, 0, (bottom + top) / 2, backZ + depth, { ry: Math.PI, tileU: wallRepeatU, tileV: wallRepeatV });
  }
  if (ceiling) {
    const ceilMat = lib.plain(`ceiling-${ceilingColor}`, { color: ceilingColor, roughness: 0.95, metalness: 0.02 });
    addPlane(wall, ceilMat, width, depth, 0, top, backZ + depth / 2, { rx: Math.PI / 2, receive: false });
  }
  group.add(wall);
  return wall;
}

export function addWindowFrame(group, lib, { x, y, z, w, h, color = 0x222222, mullions = 1, depth = 0.22, thickness = 0.24 }) {
  const frameMat = lib.plain(`frame-${color}`, { color, roughness: 0.42, metalness: 0.42 });
  const zz = z + 0.11;
  addBox(group, frameMat, w + thickness * 2, thickness, depth, x, y + h / 2 + thickness / 2, zz, { radius: 0.04 });
  addBox(group, frameMat, w + thickness * 2, thickness, depth, x, y - h / 2 - thickness / 2, zz, { radius: 0.04 });
  addBox(group, frameMat, thickness, h, depth, x - w / 2 - thickness / 2, y, zz, { radius: 0.04 });
  addBox(group, frameMat, thickness, h, depth, x + w / 2 + thickness / 2, y, zz, { radius: 0.04 });
  for (let i = 1; i <= mullions; i += 1) {
    const mx = x - w / 2 + (w * i) / (mullions + 1);
    addBox(group, frameMat, thickness * 0.55, h, depth * 0.7, mx, y, zz, { radius: 0.03 });
  }
  if (h > 4) addBox(group, frameMat, w, thickness * 0.55, depth * 0.7, x, y + h * 0.12, zz, { radius: 0.03 });
}

/* ------------------------------------------------------------------ */
/* Sky, clouds, stars and water                                       */
/* ------------------------------------------------------------------ */

const SKY_DEFAULT_DAY = { top: '#3f8fd5', horizon: '#f7dfba', bottom: '#d8c5a2', sun: '#fff1c8', sunDir: [0.32, 0.34, -0.88] };
const SKY_DEFAULT_NIGHT = { top: '#050a1d', horizon: '#182b4b', bottom: '#0a1324', sun: '#d7e8ff', sunDir: [-0.34, 0.4, -0.85] };

export function buildSky(group, { day, palette = {} }) {
  const base = day ? SKY_DEFAULT_DAY : SKY_DEFAULT_NIGHT;
  const colors = { ...base, ...palette };
  const sunDir = new THREE.Vector3(...colors.sunDir).normalize();
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      topColor: { value: new THREE.Color(colors.top) },
      horizonColor: { value: new THREE.Color(colors.horizon) },
      bottomColor: { value: new THREE.Color(colors.bottom) },
      sunColor: { value: new THREE.Color(colors.sun) },
      sunDir: { value: sunDir },
      night: { value: day ? 0 : 1 },
      time: { value: 0 },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 bottomColor; uniform vec3 sunColor; uniform vec3 sunDir;
      uniform float night; uniform float time;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(bottomColor, horizonColor, smoothstep(0.0, 0.52, h));
        col = mix(col, topColor, smoothstep(0.42, 1.0, h));
        float sd = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (pow(sd, 420.0) * 2.4 + pow(sd, 9.0) * 0.22);
        if (night > 0.5) {
          vec2 cell = floor(d.xz * 420.0 / max(0.2, d.y + 0.55));
          float star = step(0.9968, hash(cell));
          float twinkle = 0.65 + 0.35 * sin(time * 1.7 + hash(cell + 3.1) * 30.0);
          col += vec3(0.75, 0.85, 1.0) * star * twinkle * smoothstep(0.0, 0.22, d.y) * 0.9;
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(88, 32, 20), material);
  dome.position.set(0, 0, -2);
  dome.renderOrder = -10;
  group.add(dome);
  return {
    dome,
    update(t) {
      material.uniforms.time.value = t;
    },
  };
}

function makeCloudTexture(color) {
  return makeCanvasTexture(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const blobs = [
      [0.28, 0.6, 0.23], [0.5, 0.48, 0.3], [0.7, 0.6, 0.22], [0.42, 0.64, 0.24], [0.6, 0.68, 0.22], [0.82, 0.68, 0.14], [0.18, 0.7, 0.13],
    ];
    blobs.forEach(([x, y, r]) => {
      const g = ctx.createRadialGradient(x * w, y * h, 2, x * w, y * h, r * w);
      g.addColorStop(0, color);
      g.addColorStop(0.55, `${color}88`);
      g.addColorStop(1, `${color}00`);
      ctx.fillStyle = g;
      ctx.fillRect(x * w - r * w, y * h - r * w, r * w * 2, r * w * 2);
    });
  });
}

export function addClouds(group, { day, count = 10, color, opacity, y = 13, z = -34, spread = 42, speed = 0.002, seed = 5 }) {
  const rnd = seeded(seed);
  const texture = makeCloudTexture(color || (day ? '#ffffff' : '#263959'));
  const cloudGroup = new THREE.Group();
  const clouds = [];
  for (let i = 0; i < count; i += 1) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: opacity ?? (day ? 0.72 : 0.36), depthWrite: false, fog: false, toneMapped: false })
    );
    const baseX = (rnd() - 0.5) * spread * 2;
    const baseY = y + rnd() * 7;
    const baseZ = z - rnd() * 22;
    const size = 12 + rnd() * 13;
    sprite.position.set(baseX, baseY, baseZ);
    sprite.scale.set(size * 1.7, size * 0.8, 1);
    cloudGroup.add(sprite);
    clouds.push({ sprite, baseX, speed: 0.45 + rnd() * 0.7 });
  }
  group.add(cloudGroup);
  return {
    update(dt, t, wind = 0.5) {
      clouds.forEach((c) => {
        c.baseX += dt * c.speed * speed * (0.5 + wind);
        let x = c.baseX;
        if (x > spread) x -= spread * 2;
        c.sprite.position.x = x;
      });
    },
  };
}

export function makeStars(group, { day, count = 280, radius = 72, seed = 21 }) {
  if (day) return null;
  const rnd = seeded(seed);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(rnd() * 0.85);
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.cos(phi) * radius * 0.72 + 8;
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius - 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdfeaff, size: 0.34, sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false }));
  group.add(stars);
  return stars;
}

function makeWaterNormalTexture(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const height = (x, y) => {
    const u = (x / size) * Math.PI * 2;
    const v = (y / size) * Math.PI * 2;
    return (
      Math.sin(u * 2 + v * 1 + 0.4) * 0.42 +
      Math.sin(u * 3 - v * 2 + 1.7) * 0.28 +
      Math.sin(u * 5 + v * 3 + 0.2) * 0.16 +
      Math.sin(u * 7 - v * 5 + 2.2) * 0.09 +
      Math.sin(u * 11 + v * 8 + 1.1) * 0.05
    );
  };
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = height(x + 1, y) - height(x - 1, y);
      const dy = height(x, y + 1) - height(x, y - 1);
      const nx = -dx * 2.4;
      const ny = -dy * 2.4;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      data[i] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  texture.name = 'water-normal-procedural';
  return texture;
}

let sharedWaterNormal = null;

export function addWater(group, { day, x = 0, y = -1.35, z = -27, width = 64, depth = 44, colorDay = 0x2a7887, colorNight = 0x0c2740, wave = 0.5, roughness = 0.08 } = {}) {
  if (!sharedWaterNormal) sharedWaterNormal = makeWaterNormalTexture(256);
  const normalMap = sharedWaterNormal;
  const material = new THREE.MeshPhysicalMaterial({
    color: day ? colorDay : colorNight,
    roughness,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    normalMap,
    normalScale: new THREE.Vector2(wave, wave),
    envMapIntensity: 1.45,
  });
  material.userData.shared = true;
  const geo = tile(new THREE.PlaneGeometry(width, depth, 1, 1), 7, 5);
  const water = new THREE.Mesh(geo, material);
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, y, z);
  water.receiveShadow = false;
  group.add(water);
  return { water, material, offsetRef: material.userData };
}

/* ------------------------------------------------------------------ */
/* Vegetation and rocks                                               */
/* ------------------------------------------------------------------ */

export function buildPine(group, materials, x, y, z, height = 7, seed = 1) {
  const rnd = seeded(seed);
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(tile(new THREE.CylinderGeometry(height * 0.035, height * 0.07, height * 0.55, 9), 1, 2), materials.bark);
  trunk.position.y = height * 0.27;
  trunk.castShadow = true;
  tree.add(trunk);
  const layers = 5;
  for (let i = 0; i < layers; i += 1) {
    const t = i / (layers - 1);
    const r = height * (0.3 - t * 0.2) * (0.9 + rnd() * 0.2);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, height * 0.32, 9), i % 2 ? materials.pine : materials.pineDark);
    cone.position.y = height * (0.36 + t * 0.52);
    cone.rotation.y = rnd() * Math.PI;
    cone.castShadow = true;
    tree.add(cone);
  }
  tree.position.set(x, y, z);
  tree.userData.sway = { phase: rnd() * 6.28, amount: 0.018 + rnd() * 0.012 };
  group.add(tree);
  return tree;
}

export function buildRoundTree(group, materials, x, y, z, height = 7, seed = 3, tone = 0) {
  const rnd = seeded(seed);
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(tile(new THREE.CylinderGeometry(height * 0.04, height * 0.075, height * 0.55, 9), 1, 2), materials.bark);
  trunk.position.y = height * 0.27;
  trunk.castShadow = true;
  tree.add(trunk);
  const leafMats = [materials.leaf, materials.leafDark, materials.leafLight];
  for (let i = 0; i < 6; i += 1) {
    const r = height * (0.2 + rnd() * 0.1);
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMats[(i + tone) % 3]);
    const a = (i / 6) * Math.PI * 2 + rnd();
    blob.position.set(Math.cos(a) * r * 0.7, height * (0.62 + rnd() * 0.28), Math.sin(a) * r * 0.7);
    blob.scale.set(1.15, 0.85, 1.0);
    blob.castShadow = true;
    tree.add(blob);
  }
  tree.position.set(x, y, z);
  tree.userData.sway = { phase: rnd() * 6.28, amount: 0.026 + rnd() * 0.016 };
  group.add(tree);
  return tree;
}

export function buildPalm(group, materials, x, y, z, height = 8, seed = 8) {
  const rnd = seeded(seed);
  const tree = new THREE.Group();
  let px = 0;
  let py = 0;
  const lean = 0.1 + rnd() * 0.08;
  for (let i = 0; i < 6; i += 1) {
    const r0 = 0.24 - i * 0.025;
    const r1 = r0 - 0.025;
    const seg = new THREE.Mesh(tile(new THREE.CylinderGeometry(r1, r0, height / 6 + 0.12, 10), 1, 2), materials.bark);
    seg.position.set(px, py + height / 12, 0);
    seg.rotation.z = -lean * (i / 6 + 0.15);
    px += lean * (height / 6) * (0.35 + i * 0.16);
    py += (height / 6) * 0.97;
    tree.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(px, py + 0.1, 0);
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + rnd() * 0.4;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.36, 3.3, 5, 1, true), i % 2 ? materials.palm : materials.palmDark);
    frond.material.side = THREE.DoubleSide;
    frond.scale.set(1, 1, 0.24);
    frond.position.set(Math.cos(a) * 1.35, 0.15, Math.sin(a) * 1.35);
    frond.rotation.set(0, -a + Math.PI / 2, -1.18 + rnd() * 0.25);
    frond.rotation.z = -1.22;
    frond.rotation.x = Math.sin(a) * 1.18;
    frond.rotation.y = Math.cos(a) * 1.18;
    crown.add(frond);
  }
  tree.add(crown);
  tree.position.set(x, y, z);
  tree.userData.sway = { phase: rnd() * 6.28, amount: 0.05 };
  tree.userData.crown = crown;
  group.add(tree);
  return tree;
}

export function buildBamboo(group, materials, x, y, z, height = 7.5, seed = 11) {
  const rnd = seeded(seed);
  const cluster = new THREE.Group();
  for (let i = 0; i < 6; i += 1) {
    const h = height * (0.72 + rnd() * 0.35);
    const stalk = new THREE.Mesh(tile(new THREE.CylinderGeometry(0.045, 0.06, h, 8), 1, 3), materials.bamboo);
    const sx = (rnd() - 0.5) * 0.8;
    const sz = (rnd() - 0.5) * 0.8;
    stalk.position.set(sx, h / 2, sz);
    stalk.rotation.z = (rnd() - 0.5) * 0.12;
    cluster.add(stalk);
    for (let k = 0; k < 4; k += 1) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.1, 4, 1, true), k % 2 ? materials.leafLight : materials.bambooLeaf);
      leaf.material.side = THREE.DoubleSide;
      leaf.scale.set(0.45, 1, 0.08);
      leaf.position.set(sx + (rnd() - 0.5) * 0.8, h * (0.6 + k * 0.1), sz + (rnd() - 0.5) * 0.8);
      leaf.rotation.set((rnd() - 0.5) * 1.4, rnd() * 6, 0.9 + rnd() * 0.5);
      cluster.add(leaf);
    }
  }
  cluster.position.set(x, y, z);
  cluster.userData.sway = { phase: rnd() * 6.28, amount: 0.022 };
  group.add(cluster);
  return cluster;
}

export function buildRock(group, materials, x, y, z, size = 1.5, seed = 4, mossy = false) {
  const rnd = seeded(seed);
  const mat = mossy && materials.moss ? materials.moss : materials.rock;
  const geo = tile(new THREE.IcosahedronGeometry(size, 2), 1.6, 1.2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const f = 0.86 + 0.24 * Math.sin(pos.getX(i) * 3.1 + seed) * Math.cos(pos.getZ(i) * 2.7 + i);
    pos.setXYZ(i, pos.getX(i) * f, pos.getY(i) * f, pos.getZ(i) * f);
  }
  geo.computeVertexNormals();
  const rock = new THREE.Mesh(geo, mat);
  rock.position.set(x, y + size * 0.34, z);
  rock.scale.set(1 + rnd() * 0.5, 0.72 + rnd() * 0.4, 1 + rnd() * 0.3);
  rock.rotation.set(rnd() * 0.4, rnd() * 6.28, rnd() * 0.25);
  rock.castShadow = true;
  rock.receiveShadow = true;
  group.add(rock);
  return rock;
}

/* ------------------------------------------------------------------ */
/* Small animated helpers                                             */
/* ------------------------------------------------------------------ */

export function flickerLight(light, base, t, speed = 9, amount = 0.14) {
  light.intensity = base * (1 + Math.sin(t * speed) * amount + Math.sin(t * speed * 2.31 + 1.3) * amount * 0.55);
}

export function swayObject(object, t, wind = 1, base = 0) {
  const data = object.userData.sway;
  if (!data) return;
  object.rotation.z = base + Math.sin(t * 0.85 + data.phase) * data.amount * (0.55 + wind * 0.7) + Math.sin(t * 2.1 + data.phase) * data.amount * 0.25 * wind;
}

export function windValue(weather, calm = 0.45) {
  if (weather === 'wind') return 2.2;
  if (weather === 'rain') return 1.15;
  if (weather === 'snow') return 0.35;
  if (weather === 'fog') return 0.25;
  return calm;
}
