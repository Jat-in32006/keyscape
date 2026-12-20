import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { getTheme } from '../theme.js';

function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  paint(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeFloorTexture() {
  return canvasTexture(1024, 1024, (ctx, w, h) => {
    const day = getTheme() === 'day';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, day ? '#f0ddc3' : '#13231f');
    g.addColorStop(1, day ? '#e6cfae' : '#0a1412');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = day ? 'rgba(140, 100, 60, 0.12)' : 'rgba(160, 200, 185, 0.07)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 10; i += 1) {
      ctx.beginPath();
      ctx.moveTo((i * w) / 10, 0);
      ctx.lineTo((i * w) / 10, h);
      ctx.stroke();
    }
    ctx.strokeStyle = day ? 'rgba(120, 90, 60, 0.10)' : 'rgba(0, 0, 0, 0.25)';
    for (let i = 0; i <= 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, (i * h) / 6);
      ctx.lineTo(w, (i * h) / 6);
      ctx.stroke();
    }
  });
}

function makeWallTexture() {
  return canvasTexture(1024, 1024, (ctx, w, h) => {
    const day = getTheme() === 'day';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, day ? '#fff8ec' : '#0c1a17');
    g.addColorStop(0.6, day ? '#fdf1e0' : '#122720');
    g.addColorStop(1, day ? '#f7e9d4' : '#0b1614');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = day ? 'rgba(150, 110, 70, 0.08)' : 'rgba(170, 205, 190, 0.06)';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo((i * w) / 8, 0);
      ctx.lineTo((i * w) / 8, h);
      ctx.stroke();
    }
    ctx.strokeStyle = day ? 'rgba(150, 110, 70, 0.10)' : 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.52);
    ctx.lineTo(w, h * 0.52);
    ctx.stroke();
  });
}

function makeWindowTexture() {
  return canvasTexture(512, 640, (ctx, w, h) => {
    const day = getTheme() === 'day';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, day ? '#6cc0ff' : '#08151f');
    g.addColorStop(0.55, day ? '#a5daff' : '#0e2a33');
    g.addColorStop(1, day ? '#e4f5ff' : '#153c3c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Moon glow
    const moon = ctx.createRadialGradient(w * 0.7, h * 0.24, 4, w * 0.7, h * 0.24, 150);
    moon.addColorStop(0, day ? 'rgba(255, 246, 190, 0.95)' : 'rgba(255, 238, 200, 0.95)');
    moon.addColorStop(0.16, day ? 'rgba(255, 240, 170, 0.6)' : 'rgba(255, 232, 185, 0.6)');
    moon.addColorStop(1, day ? 'rgba(255, 240, 170, 0)' : 'rgba(255, 232, 185, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(w * 0.7, h * 0.24, 30, 0, Math.PI * 2);
    ctx.fillStyle = day ? '#fff3b8' : '#ffefcd';
    ctx.fill();
    // Stars
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 70; i += 1) {
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h * 0.66, rnd() * 2.2 + 0.5, 0, Math.PI * 2);
      ctx.fillStyle = day ? `rgba(255, 255, 255, ${0.35 + rnd() * 0.55})` : `rgba(220, 240, 235, ${0.25 + rnd() * 0.55})`;
      ctx.fill();
    }
    // Soft skyline
    ctx.fillStyle = day ? 'rgba(72, 120, 170, 0.45)' : 'rgba(5, 14, 15, 0.85)';
    for (let i = 0; i < 9; i += 1) {
      const bw = 34 + ((i * 23) % 34);
      const bh = 60 + ((i * 53) % 150);
      ctx.fillRect(i * 62 - 10, h - bh, bw, bh);
      ctx.fillStyle = day ? 'rgba(255, 248, 220, 0.85)' : 'rgba(255, 200, 120, 0.55)';
      for (let k = 0; k < 5; k += 1) {
        if ((i + k) % 3 === 0) ctx.fillRect(i * 62 - 4 + (k % 2) * 14, h - bh + 12 + k * 16, 5, 7);
      }
      ctx.fillStyle = day ? 'rgba(72, 120, 170, 0.45)' : 'rgba(5, 14, 15, 0.85)';
    }
    // Mullions
    ctx.strokeStyle = day ? '#ffffff' : '#1c2c28';
    ctx.lineWidth = 16;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h * 0.46);
    ctx.lineTo(w, h * 0.46);
    ctx.stroke();
  });
}

function makeCodeScreenTexture(seed) {
  return canvasTexture(512, 320, (ctx, w, h) => {
    const day = getTheme() === 'day';
    ctx.fillStyle = day ? '#fffdf6' : '#081412';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = day ? 'rgba(255, 107, 74, 0.9)' : 'rgba(245, 181, 68, 0.8)';
    ctx.fillRect(26, 22, 80, 8);
    ctx.fillStyle = day ? 'rgba(37, 51, 77, 0.25)' : 'rgba(143, 168, 159, 0.5)';
    ctx.fillRect(122, 22, 140, 8);
    let s = seed;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const colors = day ? ['#ff7a59', '#12a594', '#e09900', '#3d8bff', '#8a63d2', '#e5484d'] : ['#6c8f86', '#3d7468', '#d9a54a', '#8fa89f', '#2f5a50', '#b7d3ca'];
    for (let row = 0; row < 13; row += 1) {
      const y = 52 + row * 19;
      let x = 26 + (row % 3 === 0 ? 20 : row % 4 === 0 ? 40 : 0);
      const parts = 2 + Math.floor(rnd() * 3);
      for (let p = 0; p < parts; p += 1) {
        const pw = 24 + rnd() * 96;
        ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
        ctx.globalAlpha = 0.45 + rnd() * 0.4;
        ctx.fillRect(x, y, Math.min(pw, w - x - 24), 7);
        x += pw + 14;
        if (x > w - 60) break;
      }
    }
    ctx.globalAlpha = 1;
  });
}

function makePosterTexture() {
  return canvasTexture(512, 640, (ctx, w, h) => {
    const day = getTheme() === 'day';
    ctx.fillStyle = day ? '#ffe3d3' : '#12221e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = day ? '#ff6b4a' : 'rgba(245, 181, 68, 0.9)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = day ? '#ffe3d3' : '#12221e';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = day ? '#25334d' : '#eaf3ef';
    ctx.font = "600 54px 'Lora', Georgia, serif";
    ctx.textAlign = 'center';
    ctx.fillText('Key', w / 2, h * 0.72);
    ctx.fillStyle = day ? '#ff6b4a' : '#f5b544';
    ctx.fillText('scape', w / 2, h * 0.72 + 58);
    ctx.strokeStyle = day ? 'rgba(37, 51, 77, 0.2)' : 'rgba(234, 243, 239, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  });
}

function addWindow(group, x, y, z) {
  const day = getTheme() === 'day';
  const frameMat = new THREE.MeshPhysicalMaterial({ color: day ? 0xffffff : 0x1c2c28, roughness: 0.5, metalness: day ? 0.1 : 0.25 });
  const frame = new THREE.Mesh(new RoundedBoxGeometry(4.7, 5.6, 0.26, 4, 0.12), frameMat);
  frame.position.set(x, y, z);
  group.add(frame);
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(4.28, 5.18),
    new THREE.MeshBasicMaterial({ map: makeWindowTexture(), toneMapped: false })
  );
  sky.position.set(x, y, z + 0.15);
  group.add(sky);
  const sill = new THREE.Mesh(new RoundedBoxGeometry(5.1, 0.22, 0.55, 3, 0.08), frameMat);
  sill.position.set(x, y - 2.85, z + 0.16);
  group.add(sill);
}

function addShelf(group, x, y, z) {
  const day = getTheme() === 'day';
  const wood = new THREE.MeshPhysicalMaterial({ color: day ? 0xe2b07a : 0x263b35, roughness: 0.6, metalness: day ? 0.05 : 0.12 });
  const board = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.24, 0.85, 3, 0.08), wood);
  board.position.set(x, y, z);
  group.add(board);
  const colors = day ? [0xff7a59, 0xffc24b, 0x2fb8a6, 0x4c9aff, 0xd48be8, 0x7bd389, 0xf2a65a] : [0x3d6258, 0x7d6a4d, 0x9a6a3f, 0x31524f, 0x5c6f78, 0xa5854c, 0x486b5c];
  let cursor = -1.65;
  colors.forEach((hex, i) => {
    const hgt = 0.85 + ((i * 37) % 55) / 100;
    const thick = 0.2 + ((i * 13) % 10) / 100;
    const book = new THREE.Mesh(new RoundedBoxGeometry(thick, hgt, 0.62, 2, 0.04), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 }));
    book.position.set(x + cursor + thick / 2, y + 0.12 + hgt / 2, z + 0.04);
    book.rotation.z = i === 4 ? -0.12 : 0;
    group.add(book);
    cursor += thick + 0.06 + (i === 3 ? 0.18 : 0);
  });
  // Small trailing plant on the shelf
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.32, 16), new THREE.MeshStandardMaterial({ color: day ? 0xe07a5f : 0x2c463f, roughness: 0.7 }));
  pot.position.set(x + 1.72, y + 0.28, z + 0.05);
  group.add(pot);
  for (let i = 0; i < 4; i += 1) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshStandardMaterial({ color: day ? (i % 2 ? 0x3fbf82 : 0x2fa56c) : (i % 2 ? 0x3f6f5a : 0x305a49), roughness: 0.8 })
    );
    leaf.scale.set(0.7, 1.7, 0.45);
    leaf.position.set(x + 1.72 + Math.cos(i * 1.57) * 0.16, y + 0.68, z + 0.05 + Math.sin(i * 1.57) * 0.1);
    leaf.rotation.z = Math.cos(i * 1.57) * 0.5;
    group.add(leaf);
  }
}

function addPoster(group, x, y, z) {
  const day = getTheme() === 'day';
  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(3.1, 3.8, 0.18, 3, 0.08),
    new THREE.MeshPhysicalMaterial({ color: day ? 0xffffff : 0x162824, roughness: 0.4, metalness: day ? 0.1 : 0.35, clearcoat: 0.3 })
  );
  frame.position.set(x, y, z);
  group.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 3.4), new THREE.MeshBasicMaterial({ map: makePosterTexture(), toneMapped: false }));
  art.position.set(x, y, z + 0.11);
  group.add(art);
}

function addLamp(group) {
  const day = getTheme() === 'day';
  const lamp = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({ color: day ? 0xfff6e8 : 0x233c35, roughness: 0.35, metalness: day ? 0.2 : 0.6, clearcoat: 0.3 });
  const brass = new THREE.MeshPhysicalMaterial({ color: day ? 0xe6a23c : 0xb78b4d, roughness: 0.36, metalness: day ? 0.6 : 0.75 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.06, 0.18, 32), metal);
  base.position.y = 0.09;
  base.castShadow = true;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 3.9, 16), brass);
  pole.position.set(0, 2.05, 0);
  pole.rotation.z = -0.14;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 2.1, 16), brass);
  arm.position.set(0.62, 4.0, -0.1);
  arm.rotation.z = -1.12;
  lamp.add(arm);

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(1.15, 1.15, 32, 1, true),
    new THREE.MeshPhysicalMaterial({ color: day ? 0xff8a63 : 0x1d3430, roughness: 0.5, metalness: day ? 0.1 : 0.3, side: THREE.DoubleSide })
  );
  shade.position.set(1.55, 3.86, -0.1);
  shade.rotation.z = -0.28;
  lamp.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.055, 12, 40), brass);
  rim.position.set(1.72, 3.42, -0.1);
  rim.rotation.x = Math.PI / 2;
  rim.rotation.y = -0.28;
  lamp.add(rim);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 20, 14),
    new THREE.MeshBasicMaterial({ color: day ? 0xffe9a8 : 0xffd9a0, toneMapped: false })
  );
  bulb.position.set(1.62, 3.55, -0.1);
  lamp.add(bulb);

  const light = new THREE.PointLight(day ? 0xffd9a0 : 0xffc27a, day ? 10 : 24, 16, 2);
  light.position.set(1.62, 3.4, -0.1);
  lamp.add(light);

  lamp.position.set(-8.9, -0.02, 0.7);
  lamp.rotation.y = 0.35;
  group.add(lamp);
}

function addMonitors(group) {
  const day = getTheme() === 'day';
  const rig = new THREE.Group();
  const frameMat = new THREE.MeshPhysicalMaterial({ color: day ? 0x2c3654 : 0x13201d, roughness: 0.35, metalness: day ? 0.4 : 0.55, clearcoat: 0.35 });
  const screenSpecs = [
    { x: -1.6, z: 0.15, w: 3.7, h: 2.25, rot: 0.4, seed: 12, y: 2.25 },
    { x: 1.55, z: -0.2, w: 3.1, h: 2.0, rot: -0.05, seed: 41, y: 2.05 },
  ];
  screenSpecs.forEach((spec) => {
    const screen = new THREE.Group();
    screen.position.set(spec.x, 0, spec.z);
    screen.rotation.y = spec.rot;
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(spec.w + 0.18, spec.h + 0.2, 0.18, 4, 0.08), frameMat);
    bezel.position.y = spec.y;
    screen.add(bezel);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w, spec.h),
      new THREE.MeshBasicMaterial({ map: makeCodeScreenTexture(spec.seed), toneMapped: false })
    );
    face.position.set(0, spec.y, 0.1);
    screen.add(face);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, spec.y - 0.55, 12), frameMat);
    neck.position.y = (spec.y - 0.55) / 2;
    screen.add(neck);
    const foot = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.14, 0.95, 3, 0.06), frameMat);
    foot.position.y = 0.07;
    screen.add(foot);
    rig.add(screen);
  });
  rig.position.set(8.6, -0.02, -1.25);
  rig.rotation.y = -0.42;
  group.add(rig);
}

function addPlant(group) {
  const day = getTheme() === 'day';
  const plant = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.62, 1.25, 28),
    new THREE.MeshPhysicalMaterial({ color: day ? 0xe07a5f : 0x263a35, roughness: 0.65, metalness: day ? 0.05 : 0.1 })
  );
  pot.position.y = 0.63;
  pot.castShadow = true;
  plant.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 28), new THREE.MeshStandardMaterial({ color: day ? 0x6b4a36 : 0x1b1510, roughness: 0.95 }));
  soil.position.y = 1.26;
  plant.add(soil);
  const leafColors = day ? [0x3fbf82, 0x57c98e, 0x2fa56c, 0x48b97f] : [0x2f5848, 0x3d6c57, 0x497a62, 0x274a3e];
  for (let i = 0; i < 9; i += 1) {
    const ang = (i / 9) * Math.PI * 2 + 0.3;
    const len = 1.5 + (i % 3) * 0.45;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, len, 8), new THREE.MeshStandardMaterial({ color: day ? 0x3a9e6a : 0x2f5848, roughness: 0.8 }));
    stem.position.set(Math.cos(ang) * 0.22, 1.25 + len / 2, Math.sin(ang) * 0.22);
    stem.rotation.set(Math.sin(ang) * 0.45, 0, -Math.cos(ang) * 0.45);
    plant.add(stem);
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 12),
      new THREE.MeshStandardMaterial({ color: leafColors[i % leafColors.length], roughness: 0.75 })
    );
    leaf.scale.set(0.42, 1.55, 0.1);
    leaf.position.set(Math.cos(ang) * (0.35 + len * 0.34), 1.2 + len * 0.92, Math.sin(ang) * (0.35 + len * 0.34));
    leaf.rotation.set(Math.sin(ang) * 0.7, -ang, -Math.cos(ang) * 0.7);
    leaf.castShadow = true;
    plant.add(leaf);
  }
  plant.position.set(8.6, -0.02, 2.6);
  plant.scale.setScalar(0.95);
  group.add(plant);
}

function addMug(group) {
  const day = getTheme() === 'day';
  const mug = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: day ? 0xff7a59 : 0xc6b190, roughness: 0.45, metalness: 0.05, clearcoat: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.5, 1.0, 28, 1, true), bodyMat);
  body.material.side = THREE.DoubleSide;
  body.position.y = 0.52;
  body.castShadow = true;
  mug.add(body);
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 28), bodyMat);
  bottom.position.y = 0.03;
  mug.add(bottom);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.52, 28), new THREE.MeshStandardMaterial({ color: day ? 0x6b4028 : 0x2a1a10, roughness: 0.35 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.92;
  mug.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 12, 24, Math.PI * 1.35), bodyMat);
  handle.position.set(0.62, 0.56, 0);
  handle.rotation.z = -0.8;
  handle.castShadow = true;
  mug.add(handle);
  mug.position.set(-9.75, -0.02, 1.15);
  mug.rotation.y = 0.5;
  mug.scale.setScalar(0.68);
  group.add(mug);
}

function addBooks(group) {
  const day = getTheme() === 'day';
  const stack = new THREE.Group();
  const specs = [
    { w: 3.0, h: 0.34, d: 2.1, color: day ? 0xff7a59 : 0x36564d, rot: 0.1 },
    { w: 2.7, h: 0.3, d: 1.9, color: day ? 0xffc24b : 0x7a6547, rot: -0.12 },
    { w: 2.4, h: 0.26, d: 1.7, color: day ? 0x4c9aff : 0x4b5e66, rot: 0.06 },
  ];
  let y = 0.17;
  specs.forEach((spec) => {
    const book = new THREE.Mesh(
      new RoundedBoxGeometry(spec.w, spec.h, spec.d, 3, 0.07),
      new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.72 })
    );
    book.position.y = y;
    book.rotation.y = spec.rot;
    book.castShadow = true;
    stack.add(book);
    y += spec.h;
  });
  stack.position.set(-8.35, -0.02, -2.55);
  stack.rotation.y = 0.35;
  group.add(stack);
}

function addDust(group) {
  const day = getTheme() === 'day';
  const count = 110;
  const positions = new Float32Array(count * 3);
  let seed = 19;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (rnd() - 0.5) * 24;
    positions[i * 3 + 1] = 0.6 + rnd() * 5.6;
    positions[i * 3 + 2] = -6 + rnd() * 12;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: day ? 0xfff2d0 : 0xffd9a0,
    size: 0.055,
    transparent: true,
    opacity: day ? 0.35 : 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const dust = new THREE.Points(geo, mat);
  group.add(dust);
  return dust;
}

export function buildRoom(scene) {
  const day = getTheme() === 'day';
  const group = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 34),
    new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.85, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.2, 3);
  floor.receiveShadow = true;
  group.add(floor);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 18),
    new THREE.MeshStandardMaterial({ map: makeWallTexture(), roughness: 0.9, metalness: 0.02 })
  );
  wall.position.set(0, 5.8, -7.25);
  group.add(wall);

  const baseboard = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.14, 0.12),
    new THREE.MeshBasicMaterial({ color: day ? 0xe6cfae : 0x3a5f55, toneMapped: false })
  );
  baseboard.position.set(0, -2.05, -7.12);
  group.add(baseboard);

  // Desk
  const deskMat = new THREE.MeshPhysicalMaterial({
    color: day ? 0xe0a970 : 0x192b25,
    roughness: 0.5,
    metalness: day ? 0.05 : 0.16,
    clearcoat: 0.28,
    clearcoatRoughness: 0.45,
  });
  const desk = new THREE.Mesh(new RoundedBoxGeometry(27, 0.46, 12.4, 6, 0.18), deskMat);
  desk.position.set(0, -0.245, 2.0);
  desk.receiveShadow = true;
  desk.castShadow = true;
  group.add(desk);

  const deskTrim = new THREE.Mesh(
    new THREE.BoxGeometry(26.2, 0.035, 0.05),
    new THREE.MeshStandardMaterial({ color: day ? 0xffc98a : 0x9a7a45, roughness: 0.4, metalness: day ? 0.4 : 0.6, emissive: day ? 0xff9a5c : 0x5c4520, emissiveIntensity: day ? 0.3 : 0.25 })
  );
  deskTrim.position.set(0, -0.1, 8.18);
  group.add(deskTrim);

  const mat = new THREE.Mesh(
    new RoundedBoxGeometry(17.2, 0.035, 7.3, 4, 0.12),
    new THREE.MeshPhysicalMaterial({ color: day ? 0xffe4d6 : 0x0e1a17, roughness: 0.68, metalness: day ? 0.02 : 0.05, clearcoat: 0.12 })
  );
  mat.position.set(0, -0.004, 2.1);
  mat.receiveShadow = true;
  group.add(mat);

  // Legs (visible at very bottom edge on wide screens)
  const legMat = new THREE.MeshStandardMaterial({ color: day ? 0xc98f5e : 0x111d1a, roughness: 0.6, metalness: day ? 0.1 : 0.3 });
  [-11.8, 11.8].forEach((x) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.7, 2.2, 10.5, 3, 0.1), legMat);
    leg.position.set(x, -1.55, 2.0);
    group.add(leg);
  });

  addWindow(group, -9.2, 3.5, -7.05);
  addShelf(group, 9.0, 3.15, -7.05);
  addPoster(group, 0.4, 3.1, -7.08);
  addLamp(group);
  addMonitors(group);
  addPlant(group);
  addMug(group);
  addBooks(group);
  const dust = addDust(group);

  scene.add(group);
  return { group, dust };
}
