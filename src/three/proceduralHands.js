import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { activeColor, getTheme } from '../theme.js';

// Procedural stylised hands for Keyscape (Phase H1-H5).
// Solid matte skin, separate fingers, real proportions in keyboard units
// (1 unit = 20 mm, one key pitch = 0.94 units = 19 mm), 3-joint planar IK with
// a palm-normal pole so fingers always bend toward the palm, and clamped joints.
// Public API matches the old riggedHands.js module.
export const HAND_SCALE = 38;
export const PAD_EXT = 0.013;
export const ROW_SHIFT = [-2.05, -1.02, 0, 0.4, 0.16];
export const WRIST_BASE = {
  left: new THREE.Vector3(-3.8, 2.46, 5.0),
  right: new THREE.Vector3(1.9, 2.46, 5.0),
};
export const ACTIVE_AMBER = 0xf5b544;
export const ACTIVE_CORAL = 0xff6b6b;

// Lengths in keyboard units: cm * 0.495 (metacarpal lengths set the knuckle arc).
const FINGERS_SPEC = {
  pinky: { len: [1.58, 0.89, 0.79], r: 0.255, local: { left: 0, right: 3 }, keyId: { left: 'l-pinky', right: 'r-pinky' } },
  ring: { len: [2.03, 1.24, 0.89], r: 0.28, local: { left: 1, right: 2 }, keyId: { left: 'l-ring', right: 'r-ring' } },
  middle: { len: [2.18, 1.29, 0.89], r: 0.3, local: { left: 2, right: 1 }, keyId: { left: 'l-middle', right: 'r-middle' } },
  index: { len: [1.93, 1.09, 0.84], r: 0.295, local: { left: 3, right: 0 }, keyId: { left: 'l-index', right: 'r-index' } },
  thumb: { len: [1.9, 1.68, 1.34], r: 0.31, local: { left: 4, right: 4 }, keyId: { left: 'l-thumb', right: 'r-thumb' } },
};

// Knuckle positions relative to the wrist. Left hand: pinky on -x, thumb on +x.
const MCP_LOCAL = {
  left: { pinky: [-1.37, -0.72, -2.72], ring: [-0.43, -0.82, -2.95], middle: [0.51, -0.88, -3.17], index: [1.45, -0.8, -3.05] },
  right: { pinky: [1.39, -0.72, -2.72], ring: [0.45, -0.82, -2.95], middle: [-0.49, -0.88, -3.17], index: [-1.43, -0.8, -3.05] },
};

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _col = new THREE.Color();

function skinColor() {
  return new THREE.Color(getTheme() === 'day' ? 0xc98e66 : 0xa87554);
}

function makeSkinMat() {
  return new THREE.MeshStandardMaterial({
    color: skinColor(),
    roughness: 0.72,
    metalness: 0,
    transparent: false,
    opacity: 1,
  });
}

function placeSegment(mesh, a, b, r) {
  _v1.copy(b).sub(a);
  const len = Math.max(1e-4, _v1.length());
  mesh.position.copy(a).addScaledVector(_v1, 0.5);
  _v1.divideScalar(len);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, _v1);
  mesh.scale.set(r, len, r);
}

function buildArm(side) {
  const day = getTheme() === 'day';
  const arm = new THREE.Group();
  const skin = makeSkinMat();
  const sleeveMat = new THREE.MeshPhysicalMaterial({ color: day ? 0x4c8fe0 : 0x233b35, roughness: 0.78, metalness: 0.02 });
  const cuffMat = new THREE.MeshPhysicalMaterial({ color: day ? 0x3b78cc : 0x1d322d, roughness: 0.62, metalness: 0.08 });

  // Short visible wrist and forearm, then a soft sleeve cuff. No dark rings.
  const forearmGeo = new THREE.CylinderGeometry(0.8, 0.93, 1.9, 20);
  forearmGeo.rotateX(Math.PI / 2);
  const forearm = new THREE.Mesh(forearmGeo, skin);
  forearm.position.set(0, -0.2, -0.15);
  forearm.castShadow = true;
  arm.add(forearm);

  const sleeveGeo = new THREE.CylinderGeometry(1.0, 1.28, 2.3, 24);
  sleeveGeo.rotateX(Math.PI / 2);
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.position.set(0, -0.3, 2.02);
  sleeve.castShadow = true;
  sleeve.receiveShadow = true;
  arm.add(sleeve);

  const cuffGeo = new THREE.CylinderGeometry(1.1, 1.08, 0.42, 24);
  cuffGeo.rotateX(Math.PI / 2);
  const cuff = new THREE.Mesh(cuffGeo, cuffMat);
  cuff.position.set(0, -0.26, 1.02);
  cuff.castShadow = true;
  arm.add(cuff);

  arm.rotation.x = 0.24;
  arm.userData.skin = skin;
  arm.userData.sleeveMat = sleeveMat;
  arm.userData.cuffMat = cuffMat;
  return arm;
}

function buildHand(side) {
  const root = new THREE.Group();
  root.name = `procedural-hand-${side}`;
  const palmMat = makeSkinMat();
  const thumbSide = side === 'left' ? 1 : -1;

  // Soft rounded palm with a slight arch, a knuckle ridge and a thenar pad.
  const palm = new THREE.Mesh(new RoundedBoxGeometry(3.7, 0.95, 2.5, 5, 0.47), palmMat);
  palm.position.set(thumbSide * 0.03, -0.34, -1.7);
  palm.rotation.x = 0.1;
  palm.castShadow = true;
  palm.receiveShadow = true;
  root.add(palm);

  const ridge = new THREE.Mesh(new RoundedBoxGeometry(3.85, 0.78, 0.92, 4, 0.37), palmMat);
  ridge.position.set(0, -0.6, -2.96);
  ridge.castShadow = true;
  root.add(ridge);

  const thenarGeo = new THREE.SphereGeometry(1, 20, 14);
  const thenar = new THREE.Mesh(thenarGeo, palmMat);
  thenar.position.set(thumbSide * 1.32, -0.42, -1.42);
  thenar.scale.set(0.86, 0.66, 1.18);
  thenar.castShadow = true;
  root.add(thenar);

  // Forearm and sleeve live on the root so they follow the wrist.
  const arm = buildArm(side);
  root.add(arm);

  const segGeo = new THREE.CylinderGeometry(0.82, 1, 1, 14, 1);
  const jointGeo = new THREE.SphereGeometry(1, 16, 12);
  const boneGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0x6b5430, emissiveIntensity: 0.3, roughness: 0.5 });
  const skeletonGroup = new THREE.Group();
  skeletonGroup.name = `procedural-skeleton-${side}`;

  const fingers = [];
  Object.entries(FINGERS_SPEC).forEach(([key, spec]) => {
    const isThumb = key === 'thumb';
    const material = makeSkinMat();
    const baseColor = skinColor();
    const base = isThumb
      ? new THREE.Vector3(thumbSide * 1.22, -0.38, -1.72)
      : new THREE.Vector3(...MCP_LOCAL[side][key]);
    const segs = [];
    const joints = [];
    for (let i = 0; i < 3; i += 1) {
      const seg = new THREE.Mesh(segGeo, material);
      seg.castShadow = true;
      root.add(seg);
      segs.push(seg);
      const joint = new THREE.Mesh(jointGeo, material);
      const jr = spec.r * (0.97 - i * 0.08);
      joint.scale.setScalar(jr);
      joint.castShadow = true;
      root.add(joint);
      joints.push(joint);
    }
    const tip = new THREE.Mesh(jointGeo, material);
    tip.scale.set(0.345 * 0.72, 0.345 * 0.72, 0.345 * 0.72);
    root.add(tip);
    joints.push(tip);

    const bones = [];
    for (let i = 0; i < 3; i += 1) {
      const bone = new THREE.Mesh(boneGeo, boneMat);
      bone.scale.set(0.034, 1, 0.034);
      skeletonGroup.add(bone);
      bones.push(bone);
    }

    fingers.push({
      key,
      keyId: spec.keyId[side],
      hand: side,
      localId: spec.local[side],
      isThumb,
      lengths: spec.len,
      radius: spec.r,
      base,
      segs,
      joints,
      bones,
      material,
      baseColor,
      target: new THREE.Vector3(),
      angles: [0.55, 0.85, 0.56],
      rest: isThumb ? [0.25, 0.5, 0.33] : [0.5, 0.75, 0.5],
      q: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
      padLift: 0,
      init: false,
      glow: 0,
    });
  });

  const hand = {
    kind: 'procedural',
    side,
    root,
    arm,
    skeleton: { group: skeletonGroup, bones: fingers.map((f) => f.bones) },
    fingers,
    fingerByKey: {},
    wrist: WRIST_BASE[side].clone(),
    base: WRIST_BASE[side].clone(),
    dt: 0.016,
    hl: 0,
    wantId: -99,
    wantGlow: 0,
    wantColor: new THREE.Color(activeColor('amber')),
  };
  fingers.forEach((finger) => {
    finger.owner = hand;
    hand.fingerByKey[finger.keyId] = finger;
  });
  skeletonGroup.visible = false;
  return hand;
}

export async function loadRiggedHands() {
  const hands = [buildHand('left'), buildHand('right')];
  const fingerMap = new Map();
  const arms = [];
  hands.forEach((hand) => {
    hand.fingers.forEach((finger) => fingerMap.set(finger.keyId, finger));
    arms.push(hand.arm);
  });
  return { hands, fingerMap, arms };
}

export function disposeRiggedHands(rig) {
  if (!rig) return;
  const seenGeo = new Set();
  const seenMat = new Set();
  rig.hands.forEach((hand) => {
    hand.root.traverse((object) => {
      if (object.geometry && !seenGeo.has(object.geometry)) {
        seenGeo.add(object.geometry);
        object.geometry.dispose();
      }
      if (object.material && !seenMat.has(object.material)) {
        seenMat.add(object.material);
        object.material.dispose();
      }
      if (object.isMesh && object.parent === hand.skeleton?.group) {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      }
    });
    hand.skeleton?.group.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) object.material.dispose();
    });
  });
}

export function placeHand(hand, wristWorld, dt) {
  hand.wrist.copy(wristWorld);
  hand.dt = dt || 0.016;
  hand.root.position.copy(wristWorld);

  // Fade the highlight tint for the active finger only.
  hand.hl += (hand.wantGlow - hand.hl) * Math.min(1, hand.dt * 12);
  for (let i = 0; i < hand.fingers.length; i += 1) {
    const finger = hand.fingers[i];
    const want = finger.localId === hand.wantId ? hand.hl : 0;
    finger.glow += (want - finger.glow) * Math.min(1, hand.dt * 14);
    _col.copy(finger.baseColor).lerp(hand.wantColor, finger.glow * 0.36);
    finger.material.color.copy(_col);
    finger.material.emissive.copy(hand.wantColor);
    finger.material.emissiveIntensity = finger.glow * 0.16;
  }
}

export function setHandHighlight(hand, localId, colorHex, active) {
  hand.wantId = active ? localId : -99;
  hand.wantGlow = active ? 1 : 0;
  if (active) hand.wantColor.setHex(colorHex);
}

// Planar 3-link solver. Angles are measured from "straight forward" toward
// "down" (the palm normal), so every joint bends toward the palm and never
// sideways. Limits: MCP 0-90, PIP 0-110, DIP 0-80 and DIP = 0.66 x PIP.
function solveAngles(finger, target) {
  const isThumb = finger.isThumb;
  const base = finger.base;
  const dx = target.x - base.x;
  const dy = base.y - target.y;
  const dz = target.z - base.z;
  const hLen = Math.hypot(dx, dz);
  const forward = hLen > 1e-4 ? hLen : 1e-4;
  const ux = hLen > 1e-4 ? dx / hLen : 0;
  const uz = hLen > 1e-4 ? dz / hLen : -1;
  const L = finger.lengths;
  const total = L[0] + L[1] + L[2];
  let dist = Math.hypot(forward, dy);
  // Keep the target inside the reach sphere so the chain never snaps straight.
  let fx = forward;
  let fy = dy;
  const maxReach = total * 0.985;
  if (dist > maxReach) {
    const k = maxReach / dist;
    fx *= k;
    fy *= k;
    dist = maxReach;
  }

  const mcpLim = isThumb ? [-35 * DEG, 62 * DEG] : [-12 * DEG, 90 * DEG];
  const pipLim = isThumb ? [0, 58 * DEG] : [0, 110 * DEG];
  const dipLim = isThumb ? [0, 40 * DEG] : [0, 80 * DEG];

  let a1 = clamp(finger.init ? finger.angles[0] : 0.5, mcpLim[0], mcpLim[1]);
  let a2 = clamp(finger.init ? finger.angles[1] : 0.8, pipLim[0], pipLim[1]);
  const base2 = finger.rest ? null : null;
  void base2;

  const fk = (p, q) => {
    const dip = clamp(q * 0.66, dipLim[0], dipLim[1]);
    const t1 = a1;
    const t2 = p;
    const t3 = t2 + dip;
    const x1 = L[0] * Math.cos(t1);
    const y1 = L[0] * Math.sin(t1);
    const x2 = x1 + L[1] * Math.cos(t2);
    const y2 = y1 + L[1] * Math.sin(t2);
    const x3 = x2 + L[2] * Math.cos(t3);
    const y3 = y2 + L[2] * Math.sin(t3);
    return [x1, y1, x2, y2, x3, y3];
  };

  for (let iter = 0; iter < 24; iter += 1) {
    // Rotate the MCP joint.
    let P = fk(a2, a2);
    let angTip = Math.atan2(P[5] - P[1], P[4] - P[0]);
    let angTgt = Math.atan2(fy - P[1], fx - P[0]);
    let diff = angTgt - angTip;
    a1 = clamp(a1 + diff * 0.72, mcpLim[0], mcpLim[1]);

    // Rotate the PIP joint (DIP follows at 0.66 x PIP).
    P = fk(a2, a2);
    angTip = Math.atan2(P[5] - P[3], P[4] - P[2]);
    angTgt = Math.atan2(fy - P[3], fx - P[2]);
    diff = angTgt - angTip;
    // DIP rotates with PIP, so the PIP step is damped a little.
    a2 = clamp(a2 + diff * 0.62, pipLim[0], pipLim[1]);
  }

  // Pressing fingers curl a little more; keep the natural rest curl in limits.
  const dip = clamp(a2 * 0.66, dipLim[0], dipLim[1]);
  const out = [a1, a2, dip];
  return { angles: out, ux, uz, base };
}

export function solveRiggedFinger(finger, padX, padY, padZ) {
  const hand = finger.owner;
  // The fingertip pad rests on the key top: lift the joint centre by the pad radius.
  const lift = finger.radius * 0.9;
  // Finger joints are in hand-root local space; the root sits at the wrist.
  _v2.set(padX - hand.wrist.x, padY + lift - hand.wrist.y, padZ - hand.wrist.z);
  if (finger.isThumb && !finger.init) {
    finger.angles = [0.2, 0.45, 0.3];
  }
  const solved = solveAngles(finger, _v2);
  const dt = hand ? hand.dt : 0.016;
  // Ease in and out; pressing is faster than release. Critically damped spring.
  const k = finger.isThumb ? 110 : 190;
  const c = 2 * Math.sqrt(k);
  for (let i = 0; i < 3; i += 1) {
    const target = solved.angles[i];
    if (!finger.init) {
      finger.angles[i] = target;
    } else {
      const acc = k * (target - finger.angles[i]) - c * (finger.vel?.[i] || 0);
      if (!finger.vel) finger.vel = [0, 0, 0];
      finger.vel[i] += acc * dt;
      finger.angles[i] += finger.vel[i] * dt;
    }
  }
  finger.init = true;
  const [a1, a2, dip] = finger.angles;
  const [l1, l2, l3] = finger.lengths;
  const ux = solved.ux;
  const uz = solved.uz;
  const b = finger.base;
  const p1 = [l1 * Math.cos(a1), l1 * Math.sin(a1)];
  const p2 = [p1[0] + l2 * Math.cos(a2), p1[1] + l2 * Math.sin(a2)];
  const p3 = [p2[0] + l3 * Math.cos(a2 + dip), p2[1] + l3 * Math.sin(a2 + dip)];
  const q = finger.q;
  q[0].set(b.x, b.y, b.z);
  q[1].set(b.x + ux * p1[0], b.y - p1[1], b.z + uz * p1[0]);
  q[2].set(b.x + ux * p2[0], b.y - p2[1], b.z + uz * p2[0]);
  q[3].set(b.x + ux * p3[0], b.y - p3[1], b.z + uz * p3[0]);

  // Draw the finger segments and joints in hand-root local space.
  const r = finger.radius;
  for (let i = 0; i < 3; i += 1) {
    const rr = r * (1 - i * 0.08);
    placeSegment(finger.segs[i], q[i], q[i + 1], rr);
    finger.joints[i].position.copy(q[i]);
  }
  // Tip sphere sits on the last joint.
  finger.joints[3].position.copy(q[3]);

  // Thin skeleton lines on top of the solid hand (optional overlay).
  if (hand?.skeleton?.group.visible) {
    for (let i = 0; i < 3; i += 1) {
      _v1.copy(q[i + 1]).add(hand.wrist);
      _v2.copy(q[i]).add(hand.wrist);
      placeSegment(finger.bones[i], _v2, _v1, 0.035);
    }
  }
}
