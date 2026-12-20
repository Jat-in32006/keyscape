import * as THREE from 'three';

export const KNUCKLE_Y = 2.05;
export const KNUCKLE_Z = 2.05;
export const PALM_X_LEFT = -3.48;
export const PALM_X_RIGHT = 2.16;

const SKIN_HEX = 0xe8b68c;
const NAIL_BASE = 0xf7ddcf;

const HAND_LAYOUT = [
  {
    side: 'left',
    palmX: PALM_X_LEFT,
    inner: 1,
    accent: 0xffb24a,
    fingers: [
      { id: 'l-pinky', kx: -1.41, radius: 0.145, lens: [1.35, 1.25, 1.15] },
      { id: 'l-ring', kx: -0.47, radius: 0.17, lens: [1.38, 1.27, 1.17] },
      { id: 'l-middle', kx: 0.47, radius: 0.18, lens: [1.4, 1.29, 1.19] },
      { id: 'l-index', kx: 1.41, radius: 0.176, lens: [1.39, 1.28, 1.18] },
    ],
    thumb: { id: 'l-thumb', kx: 1.34, radius: 0.2, lens: [1.05, 0.88, 0.78] },
  },
  {
    side: 'right',
    palmX: PALM_X_RIGHT,
    inner: -1,
    accent: 0x5dbaff,
    fingers: [
      { id: 'r-index', kx: -1.41, radius: 0.176, lens: [1.39, 1.28, 1.18] },
      { id: 'r-middle', kx: -0.47, radius: 0.18, lens: [1.4, 1.29, 1.19] },
      { id: 'r-ring', kx: 0.47, radius: 0.17, lens: [1.38, 1.27, 1.17] },
      { id: 'r-pinky', kx: 1.41, radius: 0.145, lens: [1.35, 1.25, 1.15] },
    ],
    thumb: { id: 'r-thumb', kx: -1.34, radius: 0.2, lens: [1.05, 0.88, 0.78] },
  },
];

const FINGER_TINTS = {
  'l-pinky': 0xff8a73,
  'l-ring': 0xffb45c,
  'l-middle': 0xb2dd73,
  'l-index': 0x5fe0cb,
  'r-index': 0x6cc0ff,
  'r-middle': 0x9d95ff,
  'r-ring': 0xd79bff,
  'r-pinky': 0xff9bc2,
  'r-thumb': 0x8fd9f2,
  'l-thumb': 0x8fd9f2,
};

function taperedBone(length, radiusStart, radiusEnd) {
  const geo = new THREE.CylinderGeometry(radiusStart, radiusEnd, length, 22, 1, false);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -length / 2);
  return geo;
}

function makeFinger(spec, hand, isThumb, shared) {
  const [l1, l2, l3] = spec.lens;
  const R = spec.radius;
  const r1 = R;
  const r2 = R * 0.92;
  const r3 = R * 0.84;
  const r4 = R * 0.73;
  const tipInset = r4;
  const tipLen = Math.max(0.1, l3 - tipInset);

  const tint = new THREE.Color(FINGER_TINTS[spec.id] || 0xffc28a);
  const nailColor = tint.clone().lerp(new THREE.Color(NAIL_BASE), 0.58);

  const mat = new THREE.MeshPhysicalMaterial({
    color: shared.skinColor,
    roughness: 0.4,
    metalness: 0.0,
    clearcoat: 0.42,
    clearcoatRoughness: 0.36,
    sheen: 0.65,
    sheenColor: 0xffe3cc,
    sheenRoughness: 0.5,
    emissive: shared.idleEmissive,
    emissiveIntensity: 0.05,
  });

  const nailMat = new THREE.MeshPhysicalMaterial({
    color: nailColor,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
    emissive: tint,
    emissiveIntensity: 0.06,
  });

  const root = new THREE.Group();
  const ky = isThumb ? 1.96 : KNUCKLE_Y;
  const kz = isThumb ? 2.54 : KNUCKLE_Z;
  root.position.set(spec.kx, ky, kz);

  // Base knuckle blends the finger into the palm.
  const knuckle = new THREE.Mesh(new THREE.SphereGeometry(r1 * 1.06, 24, 18), mat);
  knuckle.castShadow = true;
  knuckle.receiveShadow = true;
  root.add(knuckle);

  const seg1 = new THREE.Mesh(taperedBone(l1, r1, r2), mat);
  seg1.castShadow = true;
  seg1.receiveShadow = true;
  root.add(seg1);

  const joint1 = new THREE.Group();
  joint1.position.set(0, 0, -l1);
  const ball1 = new THREE.Mesh(new THREE.SphereGeometry(r2, 22, 16), mat);
  ball1.castShadow = true;
  joint1.add(ball1);
  const seg2 = new THREE.Mesh(taperedBone(l2, r2, r3), mat);
  seg2.castShadow = true;
  seg2.receiveShadow = true;
  joint1.add(seg2);

  const joint2 = new THREE.Group();
  joint2.position.set(0, 0, -l2);
  const ball2 = new THREE.Mesh(new THREE.SphereGeometry(r3, 22, 16), mat);
  ball2.castShadow = true;
  joint2.add(ball2);
  const seg3 = new THREE.Mesh(taperedBone(tipLen, r3, r4), mat);
  seg3.castShadow = true;
  seg3.receiveShadow = true;
  joint2.add(seg3);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(r4, 22, 16), mat);
  tip.position.set(0, 0, -tipLen);
  tip.castShadow = true;
  joint2.add(tip);

  const nail = new THREE.Mesh(new THREE.SphereGeometry(r4 * 0.66, 18, 12), nailMat);
  nail.scale.set(0.86, 0.24, 1.2);
  nail.position.set(0, r4 * 0.82, -tipLen + r4 * 0.12);
  joint2.add(nail);

  joint1.add(joint2);
  root.add(joint1);
  hand.group.add(root);

  return {
    id: spec.id,
    hand: hand.side,
    isThumb,
    root,
    joint1,
    joint2,
    mat,
    nailMat,
    tint,
    idleEmissive: shared.idleEmissive,
    lengths: [l1, l2, l3],
    kx: spec.kx,
    ky,
    kz,
    glow: 0,
  };
}

function addPalm(group, layout, shared) {
  const skin = shared.palmMat;

  // Soft organic palm made from overlapping smooth volumes.
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 30), skin);
  palm.scale.set(1.76, 0.46, 1.24);
  palm.position.set(layout.palmX, 2.04, 2.72);
  palm.castShadow = true;
  palm.receiveShadow = true;
  group.add(palm);

  const heel = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 26), skin);
  heel.scale.set(1.26, 0.4, 0.9);
  heel.position.set(layout.palmX, 1.94, 3.46);
  heel.castShadow = true;
  heel.receiveShadow = true;
  group.add(heel);

  const thenar = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), skin);
  thenar.scale.set(0.66, 0.37, 0.92);
  thenar.position.set(layout.palmX + layout.inner * 1.16, 1.98, 2.74);
  thenar.castShadow = true;
  group.add(thenar);

  // Subtle knuckle ridge across the front of the palm.
  layout.fingers.forEach((spec) => {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(spec.radius * 1.22, 22, 16), skin);
    bump.scale.set(1.05, 0.92, 1.1);
    bump.position.set(layout.palmX + spec.kx, KNUCKLE_Y - 0.02, KNUCKLE_Z - 0.06);
    bump.castShadow = true;
    group.add(bump);
  });

  // Thumb pad blends the thumb into the side of the palm.
  const pad = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 18), skin);
  pad.scale.set(0.95, 0.8, 1.12);
  pad.position.set(layout.palmX + layout.inner * 1.34, 1.96, 2.54);
  pad.castShadow = true;
  group.add(pad);
}

function addSleeve(group, layout, shared) {
  const sleeveGeo = new THREE.CylinderGeometry(0.7, 0.88, 2.35, 36, 1, false);
  sleeveGeo.rotateX(Math.PI / 2);
  const sleeve = new THREE.Mesh(sleeveGeo, shared.sleeveMat);
  sleeve.scale.x = 1.26;
  sleeve.position.set(layout.palmX, 1.86, 4.68);
  sleeve.castShadow = true;
  sleeve.receiveShadow = true;
  group.add(sleeve);

  const cuffGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.3, 36, 1, false);
  cuffGeo.rotateX(Math.PI / 2);
  const cuff = new THREE.Mesh(cuffGeo, shared.cuffMat);
  cuff.scale.x = 1.26;
  cuff.position.set(layout.palmX, 1.87, 3.64);
  cuff.castShadow = true;
  group.add(cuff);

  // Thin glowing band on the cuff ties the hands to the keyboard colours.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.845, 0.032, 12, 48), shared.ringMat);
  ring.scale.x = 1.26;
  ring.position.set(layout.palmX, 1.87, 3.5);
  group.add(ring);
}

export function buildHands() {
  const hands = [];
  const allFingers = [];
  const fingerMap = new Map();

  HAND_LAYOUT.forEach((layout) => {
    const group = new THREE.Group();
    const skinColor = new THREE.Color(SKIN_HEX);
    const idleEmissive = new THREE.Color(0x1c0f08);

    const palmMat = new THREE.MeshPhysicalMaterial({
      color: skinColor,
      roughness: 0.4,
      metalness: 0.0,
      clearcoat: 0.42,
      clearcoatRoughness: 0.36,
      sheen: 0.65,
      sheenColor: 0xffe3cc,
      sheenRoughness: 0.5,
      emissive: idleEmissive,
      emissiveIntensity: 0.05,
    });

    const sleeveMat = new THREE.MeshPhysicalMaterial({
      color: 0x123b3b,
      roughness: 0.62,
      metalness: 0.18,
      clearcoat: 0.22,
      clearcoatRoughness: 0.6,
    });

    const cuffMat = new THREE.MeshPhysicalMaterial({
      color: 0x2d756d,
      roughness: 0.28,
      metalness: 0.72,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
      emissive: 0x0c3430,
      emissiveIntensity: 0.22,
    });

    const ringMat = new THREE.MeshStandardMaterial({
      color: layout.accent,
      emissive: layout.accent,
      emissiveIntensity: 1.55,
      roughness: 0.3,
      metalness: 0.2,
      toneMapped: false,
    });

    const shared = {
      skinColor,
      skinColorObj: skinColor,
      idleEmissive,
      palmMat,
      sleeveMat,
      cuffMat,
      ringMat,
    };

    addSleeve(group, layout, shared);
    addPalm(group, layout, shared);

    const hand = { side: layout.side, group, palmX: layout.palmX, fingers: [], thumb: null };
    layout.fingers.forEach((spec) => {
      const finger = makeFinger(spec, hand, false, shared);
      hand.fingers.push(finger);
      allFingers.push(finger);
      fingerMap.set(finger.id, finger);
    });
    const thumb = makeFinger(layout.thumb, hand, true, shared);
    hand.thumb = thumb;
    hand.fingers.push(thumb);
    allFingers.push(thumb);
    fingerMap.set(thumb.id, thumb);

    hands.push(hand);
  });

  return { hands, allFingers, fingerMap };
}

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const _qYaw = new THREE.Quaternion();
const _qTilt = new THREE.Quaternion();

function remAt(phi, l1, forward, down) {
  const remF = forward - l1 * Math.cos(phi);
  const remD = down - l1 * Math.sin(phi);
  return { remF, remD, R: Math.hypot(remF, remD) };
}

// Natural three-joint finger solve: the base points slightly above the target
// line, then the middle and tip joints curl down toward the key.
export function solveFinger(finger, targetLocal) {
  const { root, joint1, joint2, kx, ky, kz } = finger;
  const [l1, l2, l3] = finger.lengths;
  const dx = targetLocal.x - kx;
  const dz = targetLocal.z - kz;
  const down = ky - targetLocal.y;
  const forward = Math.hypot(dx, dz);
  const gamma = forward > 1e-4 ? Math.atan2(down, forward) : Math.PI / 2;
  const maxR = l2 + l3 - 0.005;
  const minR = Math.abs(l2 - l3) + 0.005;

  let phi = gamma - 0.5;
  phi = Math.min(0.85, Math.max(-0.7, phi));
  let rem = remAt(phi, l1, forward, down);

  if (rem.R > maxR) {
    // Too far: point the base closer to the target until the rest can reach.
    const atGamma = remAt(gamma, l1, forward, down);
    if (atGamma.R <= maxR) {
      let lo = phi;
      let hi = gamma;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (remAt(mid, l1, forward, down).R > maxR) lo = mid;
        else hi = mid;
      }
      phi = hi;
    } else {
      phi = gamma;
    }
    rem = remAt(phi, l1, forward, down);
  } else if (rem.R < minR) {
    let lo = phi - 1.35;
    let hi = phi;
    if (remAt(lo, l1, forward, down).R >= minR) {
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (remAt(mid, l1, forward, down).R < minR) hi = mid;
        else lo = mid;
      }
      phi = lo;
    } else {
      phi = lo;
    }
    rem = remAt(phi, l1, forward, down);
  }

  const cosC2 = Math.min(1, Math.max(-1, (rem.R * rem.R - l2 * l2 - l3 * l3) / (2 * l2 * l3)));
  const c2 = Math.acos(cosC2);
  const delta = Math.atan2(l3 * Math.sin(c2), l2 + l3 * Math.cos(c2));
  const alpha = Math.atan2(rem.remD, rem.remF);
  let theta2 = alpha - delta;
  let c1 = theta2 - phi;
  c1 = Math.min(2.15, Math.max(-0.45, c1));
  if (c1 < 0) theta2 = phi + c1;
  const yaw = forward > 1e-4 ? Math.atan2(-dx, -dz) : 0;

  _qYaw.setFromAxisAngle(Y_AXIS, yaw);
  _qTilt.setFromAxisAngle(X_AXIS, -phi);
  root.quaternion.copy(_qYaw).multiply(_qTilt);
  joint1.rotation.set(-c1, 0, 0);
  joint2.rotation.set(-c2, 0, 0);
}
