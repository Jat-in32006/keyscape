import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { KEY_ROWS, getKeyInfo } from '../lib/keyboard.js';
import { makeLegendTexture } from './legend.js';
import { FINGERS, getLook, getPalette, getTheme } from '../theme.js';

export const UNIT = 0.94;
export const KEY_GAP = 0.09;
export const TOTAL_W = 15 * UNIT - KEY_GAP;
export const START_X = -TOTAL_W / 2;
export const ROW_Z = [-2.05, -1.04, -0.03, 0.98, 1.99];
export const CASE_TOP = 0.58;
export const PLATE_TOP = 0.63;
export const KEY_H = 0.4;
export const KEY_D = 0.86;
export const KEY_TOP = PLATE_TOP + KEY_H;
export const REST_TIP_Y = KEY_TOP + 0.05;
export const KEY_NEUTRAL = 0xfffaf0;
export const KEY_NEUTRAL_SPECIAL = 0xf3e7d3;

// Finger colours from the shared tokens. Colour teaches which finger owns a key.
// Space and the modifier keys use the neutral key colour instead.
export const ZONE_HEX = {
  'l-pinky': FINGERS['l-pinky'],
  'l-ring': FINGERS['l-ring'],
  'l-middle': FINGERS['l-middle'],
  'l-index': FINGERS['l-index'],
  'r-index': FINGERS['r-index'],
  'r-middle': FINGERS['r-middle'],
  'r-ring': FINGERS['r-ring'],
  'r-pinky': FINGERS['r-pinky'],
  'r-thumb': FINGERS['r-index'],
  'l-thumb': FINGERS['l-index'],
  special: 0xcbd8d5,
};

export function zoneFingerForDef(def) {
  if (typeof def.key !== 'string' || [...def.key].length !== 1) return 'special';
  if (def.key === ' ') return 'r-thumb';
  const info = getKeyInfo(def.key);
  return info ? info.finger : 'special';
}

export function buildKeyboard(anisotropy) {
  const day = getTheme() === 'day';
  const look = getLook();
  const palette = getPalette();
  const rig = new THREE.Group();
  const keys = [];
  const keyMap = new Map();
  const hitMeshes = [];

  const keyGeoCache = new Map();
  const getKeyGeo = (w) => {
    const id = w.toFixed(3);
    if (!keyGeoCache.has(id)) {
      keyGeoCache.set(id, new RoundedBoxGeometry(w, KEY_H, KEY_D, 4, 0.1));
    }
    return keyGeoCache.get(id);
  };

  KEY_ROWS.forEach((row, rowIndex) => {
    let cursor = START_X;
    row.forEach((def) => {
      const w = def.units * UNIT - KEY_GAP;
      const x = cursor + w / 2;
      cursor += def.units * UNIT;
      const z = ROW_Z[rowIndex];
      const typeable = typeof def.key === 'string' && [...def.key].length === 1;
      const finger = zoneFingerForDef(def);
      // Only single-character, non-space keys carry a finger colour.
      const colored = finger !== 'special' && def.key !== ' ';
      const zoneColor = new THREE.Color(colored ? ZONE_HEX[finger] ?? palette.keyNeutral : palette.keyNeutral);
      const baseColor = new THREE.Color(palette.keyNeutral);
      // Idle keys mix the finger colour into the neutral key (~30% by day, 20% in the evening so legends keep 4.5:1).
      if (colored) baseColor.lerp(zoneColor, day ? 0.3 : 0.2);
      const baseHex = baseColor.getHex();

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: baseHex,
        roughness: colored ? 0.42 : 0.5,
        metalness: colored ? 0.02 : 0.08,
        clearcoat: colored ? 0.25 : 0.1,
        clearcoatRoughness: 0.4,
        emissive: baseHex,
        emissiveIntensity: 0,
      });

      const body = new THREE.Mesh(getKeyGeo(w), bodyMat);
      body.position.y = PLATE_TOP + KEY_H / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData.keyDef = def;
      body.userData.keyChar = typeable ? def.key : null;
      group.add(body);
      hitMeshes.push(body);

      const legendTexture = makeLegendTexture(def, anisotropy);
      const legendMat = new THREE.MeshBasicMaterial({
        map: legendTexture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        color: 0xffffff,
      });
      const legend = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.2, w * 0.82), KEY_D * 0.7), legendMat);
      legend.rotation.x = -Math.PI / 2;
      legend.position.y = KEY_TOP + 0.008;
      legend.renderOrder = 2;
      group.add(legend);

      rig.add(group);

      const record = {
        def,
        code: def.code,
        key: def.key,
        typeable,
        row: rowIndex,
        x,
        z,
        w,
        group,
        body,
        bodyMat,
        legendMat,
        baseColor: baseColor.clone(),
        glowColor: zoneColor.clone(),
        glowBase: 0,
        colored,
        zoneColor: zoneColor.clone(),
        hover: 0,
        wrong: 0,
        press: 0,
        pressAge: 9,
        flash: 0,
        topY: KEY_TOP,
      };
      keys.push(record);
      keyMap.set(def.code, record);
    });
  });

  // Case and top plate
  const caseMat = new THREE.MeshPhysicalMaterial({
    color: look.case,
    roughness: 0.55,
    metalness: 0.08,
    clearcoat: 0.15,
    clearcoatRoughness: 0.4,
  });
  const plateMat = new THREE.MeshPhysicalMaterial({
    color: look.plate,
    roughness: 0.5,
    metalness: 0.06,
    clearcoat: 0.15,
    clearcoatRoughness: 0.4,
  });
  const caseMesh = new THREE.Mesh(new RoundedBoxGeometry(TOTAL_W + 0.64, 0.56, 5.42, 6, 0.2), caseMat);
  caseMesh.position.set(0, 0.3, -0.03);
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  rig.add(caseMesh);

  const plate = new THREE.Mesh(new RoundedBoxGeometry(TOTAL_W + 0.36, 0.1, 5.14, 4, 0.055), plateMat);
  plate.position.set(0, CASE_TOP + 0.05, -0.03);
  plate.receiveShadow = true;
  rig.add(plate);

  // Quiet status strip along the front edge. One colour, no rainbow.
  const ledZ = -0.03 + 5.42 / 2 + 0.015;
  const ledGeo = new RoundedBoxGeometry(1.38, 0.06, 0.06, 3, 0.025);
  const ledMat = new THREE.MeshStandardMaterial({
    color: look.led,
    emissive: look.ledEmissive,
    emissiveIntensity: day ? 0.2 : 0.5,
    roughness: 0.5,
    metalness: 0.1,
  });
  for (let index = 0; index < 8; index += 1) {
    const bar = new THREE.Mesh(ledGeo, ledMat);
    bar.position.set(-5.88 + index * 1.68, 0.2, ledZ);
    rig.add(bar);
  }

  return { rig, keys, keyMap, hitMeshes };
}

function makeRadialCanvas(stops, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeUnderGlowCanvas() {
  const day = getTheme() === 'day';
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);
  const blob = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  blob(140, 150, 150, day ? 'rgba(14,107,99,0.08)' : 'rgba(79,209,181,0.07)');
  blob(256, 120, 175, day ? 'rgba(255,209,102,0.10)' : 'rgba(255,209,102,0.07)');
  blob(378, 150, 150, day ? 'rgba(93,196,214,0.08)' : 'rgba(93,196,214,0.06)');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function buildEnvironment(scene) {
  const day = getTheme() === 'day';
  const floorTex = makeRadialCanvas([
    [0, day ? 'rgba(23,48,44,0.16)' : 'rgba(8,20,18,0.5)'],
    [0.42, day ? 'rgba(23,48,44,0.10)' : 'rgba(10,24,22,0.36)'],
    [0.76, day ? 'rgba(23,48,44,0.04)' : 'rgba(10,24,22,0.16)'],
    [1, day ? 'rgba(23,48,44,0)' : 'rgba(8,12,12,0)'],
  ]);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 22),
    new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, toneMapped: false })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.2, 1.2);
  floor.renderOrder = 0;
  scene.add(floor);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 20),
    new THREE.ShadowMaterial({ opacity: day ? 0.2 : 0.4, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.19, 1.2);
  shadow.receiveShadow = true;
  shadow.renderOrder = 1;
  scene.add(shadow);

  const glowTex = makeUnderGlowCanvas();
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(18.4, 8.6),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: day ? 0.12 : 0.16,
      toneMapped: false,
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, -0.16, 0.25);
  glow.renderOrder = 2;
  scene.add(glow);

  scene.add(new THREE.HemisphereLight(day ? 0xffffff : 0xc9ded9, day ? 0xdfe9e6 : 0x1c2a28, day ? 1.05 : 0.6));

  const keyLight = new THREE.DirectionalLight(day ? 0xfff4e2 : 0xf2e6d6, day ? 2.15 : 1.75);
  keyLight.position.set(-4.5, 12, 8.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -9.5;
  keyLight.shadow.camera.right = 9.5;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -7.5;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 32;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  const fill = new THREE.DirectionalLight(day ? 0xd6ecff : 0xbfe0dc, day ? 0.75 : 0.55);
  fill.position.set(5, 6, 9);
  scene.add(fill);

  // Dim room lights set the mood without tinting the keys.
  const amber = new THREE.PointLight(day ? 0xffe2b8 : 0xffc98a, day ? 2.2 : 3.6, 24, 2);
  amber.position.set(-7.5, 3.4, 3.6);
  scene.add(amber);

  const teal = new THREE.PointLight(day ? 0xbfe8e2 : 0x4fd1b5, day ? 2.2 : 3.2, 24, 2);
  teal.position.set(6.8, 4.0, 3.0);
  scene.add(teal);

  return { floor, shadow, glow };
}
