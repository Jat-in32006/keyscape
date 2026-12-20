// Lightweight GPU-friendly weather particles: rain streaks and snowflakes.
// One system is reused by every workspace. Interior scenes pass a small
// region behind their windows; outdoor scenes pass a wide region.
import * as THREE from 'three';
import { makeCanvasTexture, seeded } from './workspaces/kit.js';

const RAIN_COUNT = 900;
const SNOW_COUNT = 650;
const DEFAULT_REGION = { min: [-22, -2, -28], max: [22, 16, 10] };

function makeSnowTexture() {
  return makeCanvasTexture(32, 32, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export function createWeather(scene) {
  const group = new THREE.Group();
  group.name = 'weather';
  scene.add(group);

  const region = { ...DEFAULT_REGION, min: [...DEFAULT_REGION.min], max: [...DEFAULT_REGION.max] };
  const rnd = seeded(207);

  // Rain streaks.
  const rainData = Array.from({ length: RAIN_COUNT }, () => ({
    x: rnd(),
    y: rnd(),
    z: rnd(),
    fall: 14 + rnd() * 10,
    len: 0.5 + rnd() * 0.85,
    drift: 0.04 + rnd() * 0.06,
  }));
  const rainPos = new Float32Array(RAIN_COUNT * 6);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xb6d8ff, transparent: true, opacity: 0.42, depthWrite: false, fog: false });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  group.add(rain);

  // Snowflakes.
  const snowData = Array.from({ length: SNOW_COUNT }, () => ({
    x: rnd(),
    y: rnd(),
    z: rnd(),
    fall: 1.2 + rnd() * 1.9,
    phase: rnd() * 6.28,
    sway: 0.2 + rnd() * 0.55,
  }));
  const snowPos = new Float32Array(SNOW_COUNT * 3);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowTex = makeSnowTexture();
  const snowMat = new THREE.PointsMaterial({ map: snowTex, color: 0xffffff, size: 0.24, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  const snow = new THREE.Points(snowGeo, snowMat);
  snow.frustumCulled = false;
  snow.visible = false;
  group.add(snow);

  let rainAmt = 0;
  let snowAmt = 0;
  let snowClock = 0;

  function setRegion(next) {
    const r = next || DEFAULT_REGION;
    region.min = [...r.min];
    region.max = [...r.max];
    const sx = region.max[0] - region.min[0];
    const sy = region.max[1] - region.min[1];
    const sz = region.max[2] - region.min[2];
    const volume = Math.max(1, sx * sy * sz);
    const density = Math.min(1, Math.max(0.16, volume / 14000));
    rainGeo.setDrawRange(0, Math.max(20, Math.floor(RAIN_COUNT * density)) * 2);
    snowGeo.setDrawRange(0, Math.max(20, Math.floor(SNOW_COUNT * density)));
  }
  setRegion(DEFAULT_REGION);

  function writeSnow(dt, wind, t) {
    const [x0, y0, z0] = region.min;
    const [x1, y1, z1] = region.max;
    const sx = x1 - x0;
    const sy = y1 - y0;
    const sz = z1 - z0;
    const count = snowGeo.drawRange.count;
    for (let i = 0; i < count; i += 1) {
      const d = snowData[i];
      d.y -= (d.fall / sy) * dt;
      if (d.y < 0) d.y += 1;
      const wx = (d.x + Math.sin(t * 0.7 + d.phase) * 0.018 + wind * dt * d.sway * 0.02) % 1;
      snowPos[i * 3] = x0 + ((wx + 1) % 1) * sx;
      snowPos[i * 3 + 1] = y0 + d.y * sy;
      snowPos[i * 3 + 2] = z0 + ((d.z + Math.sin(t * 0.45 + d.phase * 1.7) * 0.01) % 1 + 1) % 1 * sz;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  function writeRain(dt, wind) {
    const [x0, y0, z0] = region.min;
    const [x1, y1, z1] = region.max;
    const sx = x1 - x0;
    const sy = y1 - y0;
    const sz = z1 - z0;
    const count = rainGeo.drawRange.count / 2;
    for (let i = 0; i < count; i += 1) {
      const d = rainData[i];
      d.y -= (d.fall / sy) * dt;
      if (d.y < 0) d.y += 1;
      d.x += d.drift * wind * dt * 0.06;
      if (d.x > 1) d.x -= 1;
      const wx = x0 + d.x * sx;
      const wy = y0 + d.y * sy;
      const wz = z0 + d.z * sz;
      const k = i * 6;
      rainPos[k] = wx;
      rainPos[k + 1] = wy;
      rainPos[k + 2] = wz;
      rainPos[k + 3] = wx - d.drift * wind * 0.9;
      rainPos[k + 4] = wy + d.len;
      rainPos[k + 5] = wz;
    }
    rainGeo.attributes.position.needsUpdate = true;
  }

  function update(dt, t, { weather = 'clear', wind = 0.5 }) {
    const wantRain = weather === 'rain' ? 1 : 0;
    const wantSnow = weather === 'snow' ? 1 : 0;
    const k = Math.min(1, dt * 3.5);
    rainAmt += (wantRain - rainAmt) * k;
    snowAmt += (wantSnow - snowAmt) * k;
    rain.visible = rainAmt > 0.02;
    snow.visible = snowAmt > 0.02;
    if (rain.visible) {
      rainMat.opacity = 0.44 * rainAmt;
      writeRain(dt, wind);
    }
    if (snow.visible) {
      snowMat.opacity = 0.86 * snowAmt;
      writeSnow(dt, wind, t);
    }
  }

  return {
    group,
    setRegion,
    update,
    dispose() {
      rainGeo.dispose();
      rainMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      snowTex.dispose();
      scene.remove(group);
    },
  };
}
