import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { activeColor, getTheme } from '../theme.js';

// Real rigged hands from the three.js WebXR generic-hand asset.
// Model units are metres; the hand is scaled to the keyboard's units.
export const HAND_SCALE = 38;
export const PAD_EXT = 0.013;

export const ROW_SHIFT = [-2.05, -1.02, 0, 0.4, 0.16];

export const WRIST_BASE = {
  left: new THREE.Vector3(-3.4, 2.72, 6.5),
  right: new THREE.Vector3(2.1, 2.72, 6.5),
};

export const ACTIVE_AMBER = 0xf5b544;
export const ACTIVE_CORAL = 0xff6b6b;

const FINGER_CHAINS = {
  pinky: {
    names: ['pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'],
    local: { left: 0, right: 3 },
    keyId: { left: 'l-pinky', right: 'r-pinky' },
  },
  ring: {
    names: ['ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
    local: { left: 1, right: 2 },
    keyId: { left: 'l-ring', right: 'r-ring' },
  },
  middle: {
    names: ['middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
    local: { left: 2, right: 1 },
    keyId: { left: 'l-middle', right: 'r-middle' },
  },
  index: {
    names: ['index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
    local: { left: 3, right: 0 },
    keyId: { left: 'l-index', right: 'r-index' },
  },
  thumb: {
    names: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
    local: { left: 4, right: 4 },
    keyId: { left: 'l-thumb', right: 'r-thumb' },
  },
};

const HAND_FILES = {
  left: '/models/hand-left.glb',
  right: '/models/hand-right.glb',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _m1 = new THREE.Matrix4();
const SCALE_VEC = new THREE.Vector3(HAND_SCALE, HAND_SCALE, HAND_SCALE);

function rotationFor(side) {
  // Bind pose: fingers -Y, palm normal +X (left) / -X (right), palm plane YZ.
  // Typing pose: fingers forward -Z, palm down -Y.
  const vx = side === 'left' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 1, 0);
  const vy = new THREE.Vector3(0, 0, 1);
  const vz = side === 'left' ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(1, 0, 0);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(vx, vy, vz));
}

function localIdForBone(side, name) {
  const m = name.match(/^(pinky|ring|middle|index)-finger-(.+)$/);
  if (m) {
    if (m[2] === 'metacarpal') return -1;
    return FINGER_CHAINS[m[1]].local[side];
  }
  if (name === 'thumb-phalanx-proximal' || name === 'thumb-phalanx-distal' || name === 'thumb-tip') return 4;
  return -1;
}

function makeSkinMaterial() {
  const day = getTheme() === 'day';
  const material = new THREE.MeshPhysicalMaterial({
    color: day ? 0xd99b73 : 0xb9825f,
    roughness: 0.64,
    metalness: 0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.5,
    sheen: 0.28,
    sheenColor: new THREE.Color(0xffd9c2),
    sheenRoughness: 0.7,
    // Slightly see-through so the bones and joints inside stay visible.
    transparent: true,
    opacity: 0.82,
    depthWrite: true,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uActiveId = { value: -99 };
    shader.uniforms.uActiveColor = { value: new THREE.Color(activeColor('amber')) };
    shader.uniforms.uGlow = { value: 0 };

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFingerId;\nvarying float vFingerId;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFingerId = aFingerId;');

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float vFingerId;\nuniform float uActiveId;\nuniform vec3 uActiveColor;\nuniform float uGlow;'
      )
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        'vec4 diffuseColor = vec4( diffuse, opacity );\nfloat fingerMatch = 1.0 - step(0.5, abs(vFingerId - uActiveId));\ndiffuseColor.rgb = mix(diffuseColor.rgb, uActiveColor, fingerMatch * 0.7);'
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uActiveColor * fingerMatch * uGlow;'
      );

    material.userData.shader = shader;
  };
  material.customProgramCacheKey = () => 'rigged-hand-skin';
  material.userData.shader = null;
  return material;
}

function fingerprintGeometry(mesh, side) {
  const geometry = mesh.geometry;
  const skinIndex = geometry.attributes.skinIndex;
  const skinWeight = geometry.attributes.skinWeight;
  if (!skinIndex || !skinWeight) return;
  const count = geometry.attributes.position.count;
  const ids = new Float32Array(count);
  const bones = mesh.skeleton.bones;
  for (let i = 0; i < count; i += 1) {
    let best = 0;
    let bestWeight = -1;
    const base = i * skinIndex.itemSize;
    for (let k = 0; k < skinIndex.itemSize; k += 1) {
      const w = skinWeight.getComponent ? skinWeight.getComponent(i, k) : skinWeight.array[base + k];
      if (w > bestWeight) {
        bestWeight = w;
        best = skinIndex.getComponent ? skinIndex.getComponent(i, k) : skinIndex.array[base + k];
      }
    }
    const bone = bones[best];
    ids[i] = bone ? localIdForBone(side, bone.name) : -1;
  }
  geometry.setAttribute('aFingerId', new THREE.BufferAttribute(ids, 1));
}

function buildArm(hand) {
  const day = getTheme() === 'day';
  const sleeveMat = new THREE.MeshPhysicalMaterial({
    color: day ? 0x4c9aff : 0x1c332e,
    roughness: 0.72,
    metalness: 0.04,
    clearcoat: 0.06,
  });
  const cuffMat = new THREE.MeshPhysicalMaterial({
    color: day ? 0x3d82ea : 0x203934,
    roughness: 0.52,
    metalness: 0.25,
    clearcoat: 0.15,
  });
  // Slim sleeve that wraps the wrist and runs off the bottom of the view.
  const arm = new THREE.Group();
  const direction = new THREE.Vector3(0, -0.28, 0.96).normalize();
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);

  const near = 0.56;
  const length = 2.9;
  const sleeveGeo = new THREE.CylinderGeometry(0.88, 1.22, length, 32, 1, true);
  sleeveGeo.rotateX(Math.PI / 2);
  sleeveGeo.translate(0, 0, near + length / 2);
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.scale.x = 1.15;
  sleeve.material.side = THREE.DoubleSide;
  sleeve.castShadow = true;
  sleeve.receiveShadow = true;
  arm.add(sleeve);

  const cuffGeo = new THREE.CylinderGeometry(1.23, 1.26, 0.32, 32, 1, true);
  cuffGeo.rotateX(Math.PI / 2);
  cuffGeo.translate(0, 0, 0.72);
  const cuff = new THREE.Mesh(cuffGeo, cuffMat);
  cuff.scale.x = 1.15;
  cuff.material.side = THREE.DoubleSide;
  cuff.castShadow = true;
  arm.add(cuff);

  const bandGeo = new THREE.TorusGeometry(1.28, 0.016, 10, 44);
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0xa48d5c,
    emissive: 0xa48d5c,
    emissiveIntensity: 0.12,
    roughness: 0.45,
    metalness: 0.18,
  });
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.scale.x = 1.15;
  band.position.z = 0.88;
  arm.add(band);

  arm.userData.sleeveMat = sleeveMat;
  arm.userData.cuffMat = cuffMat;
  arm.userData.bandMat = bandMat;
  return arm;
}

// ---------------------------------------------------------------------------
// Anatomical skeleton: bones and joints inside the skinned hand.
// Every finger has three bones (thumb: metacarpal, proximal, distal) with a
// joint between each pair, plus a metacarpal bone from the wrist to the
// knuckle and a wrist joint. The bones follow the same positions that move
// the skin, so the skeleton and the skin always stay together.
// ---------------------------------------------------------------------------

const FINGER_RADIUS = { pinky: 0.098, ring: 0.112, middle: 0.118, index: 0.112, thumb: 0.128 };

const _segDir = new THREE.Vector3();
const _segMid = new THREE.Vector3();
const _segA = new THREE.Vector3();

function placeSegment(mesh, a, b, radius) {
  _segDir.copy(b).sub(a);
  const len = Math.max(1e-4, _segDir.length());
  _segMid.copy(a).addScaledVector(_segDir, 0.5);
  mesh.position.copy(_segMid);
  _segDir.divideScalar(len);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, _segDir);
  mesh.scale.set(radius, len, radius);
}

function buildSkeleton(side, fingers) {
  const group = new THREE.Group();
  group.name = `hand-skeleton-${side}`;
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xf2e6cf,
    roughness: 0.48,
    metalness: 0.02,
    emissive: 0x3b2c18,
    emissiveIntensity: 0.22,
  });
  const jointMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e6,
    roughness: 0.3,
    metalness: 0.02,
    emissive: 0x5a4226,
    emissiveIntensity: 0.32,
  });
  // Shared unit shapes; each part is scaled to its bone or joint size.
  const boneGeo = new THREE.CylinderGeometry(0.78, 1, 1, 10, 1);
  const jointGeo = new THREE.SphereGeometry(1, 14, 10);

  const wristJoint = new THREE.Mesh(jointGeo, jointMat);
  wristJoint.scale.setScalar(0.17);
  group.add(wristJoint);

  fingers.forEach((finger) => {
    const r = FINGER_RADIUS[finger.key] ?? 0.11;
    const bones = [];
    for (let i = 0; i < 3; i += 1) {
      const bone = new THREE.Mesh(boneGeo, boneMat);
      group.add(bone);
      bones.push(bone);
    }
    const metacarpal = new THREE.Mesh(boneGeo, boneMat);
    group.add(metacarpal);

    const jointScales = [r * 0.82, r * 0.68, r * 0.58, r * 0.46];
    const joints = jointScales.map((scale) => {
      const joint = new THREE.Mesh(jointGeo, jointMat);
      joint.scale.setScalar(scale);
      group.add(joint);
      return joint;
    });

    finger.skeleton = { bones, metacarpal, joints, boneR: r * 0.46, jointScales };
  });

  return { group, boneGeo, jointGeo, boneMat, jointMat, wristJoint };
}

function updateFingerSkeleton(finger) {
  const fs = finger.skeleton;
  const hand = finger.owner;
  if (!fs || !hand?.skeleton) return;
  rigidPoint(hand, hand.wristBind, _segA);
  hand.skeleton.wristJoint.position.copy(_segA);
  placeSegment(fs.metacarpal, _segA, finger.q[0], fs.boneR * 1.1);
  for (let i = 0; i < 3; i += 1) {
    placeSegment(fs.bones[i], finger.q[i], finger.q[i + 1], fs.boneR * (1 - i * 0.1));
  }
  for (let i = 0; i < 4; i += 1) {
    fs.joints[i].position.copy(finger.q[i]);
    fs.joints[i].scale.setScalar(fs.jointScales[i]);
  }
}

async function buildHand(side, gltf, loader) {
  const root = gltf.scene;
  root.updateMatrixWorld(true);

  const boneMap = new Map();
  root.traverse((object) => {
    if (object.isBone) boneMap.set(object.name, object);
  });

  const wrist = boneMap.get('wrist');
  if (!wrist) throw new Error(`Hand rig has no wrist bone (${side})`);

  const R = rotationFor(side);
  const wristBind = wrist.getWorldPosition(new THREE.Vector3());
  const wristQuat = wrist.getWorldQuaternion(new THREE.Quaternion());
  const wristRestQuat = R.clone().multiply(wristQuat);

  const rigidBones = [];
  const addRigid = (name) => {
    const bone = boneMap.get(name);
    if (!bone) return;
    bone.matrixAutoUpdate = false;
    rigidBones.push({
      bone,
      bindPos: bone.getWorldPosition(new THREE.Vector3()),
      restQuat: R.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion())),
    });
  };
  addRigid('wrist');
  addRigid('pinky-finger-metacarpal');
  addRigid('ring-finger-metacarpal');
  addRigid('middle-finger-metacarpal');
  addRigid('index-finger-metacarpal');

  let mesh = null;
  const material = makeSkinMaterial();
  root.traverse((object) => {
    if (!object.isSkinnedMesh) return;
    mesh = object;
    material.skinning = true;
    object.material = material;
    object.castShadow = true;
    object.receiveShadow = true;
    object.frustumCulled = false;
    fingerprintGeometry(object, side);
  });

  const fingers = [];
  const chained = new Set();
  Object.entries(FINGER_CHAINS).forEach(([key, spec]) => {
    const chain = spec.names.map((name) => boneMap.get(name));
    if (chain.some((bone) => !bone)) return;
    const bindPos = chain.map((bone) => bone.getWorldPosition(new THREE.Vector3()));
    const bindQuat = chain.map((bone) => bone.getWorldQuaternion(new THREE.Quaternion()));
    const lengths = [
      bindPos[1].clone().sub(bindPos[0]).length() * HAND_SCALE,
      bindPos[2].clone().sub(bindPos[1]).length() * HAND_SCALE,
      bindPos[3].clone().sub(bindPos[2]).length() * HAND_SCALE,
    ];
    const restDirs = [0, 1, 2].map((i) =>
      bindPos[i + 1].clone().sub(bindPos[i]).normalize().applyQuaternion(R).normalize()
    );
    const restQuats = bindQuat.map((q) => R.clone().multiply(q));
    chain.forEach((bone) => {
      bone.matrixAutoUpdate = false;
      chained.add(bone);
    });
    fingers.push({
      key,
      keyId: spec.keyId[side],
      hand: side,
      localId: spec.local[side],
      isThumb: key === 'thumb',
      chain,
      lengths,
      restDirs,
      restQuats,
      bindStart: bindPos[0].clone(),
      padLift: (key === 'thumb' ? 0.011 : PAD_EXT) * HAND_SCALE,
      mcp: new THREE.Vector3(),
      q: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
      glow: 0,
    });
  });

  // Any bone in a finger chain is controlled by the solver.
  chained.forEach((bone) => {
    bone.matrixAutoUpdate = false;
  });

  const hand = {
    side,
    root,
    mesh,
    material,
    R,
    wristBind,
    wristRestQuat,
    rigidBones,
    fingers,
    fingerByKey: {},
    wrist: WRIST_BASE[side].clone(),
    base: WRIST_BASE[side].clone(),
    hl: 0,
    wantId: -99,
    wantGlow: 0,
    wantColor: new THREE.Color(activeColor('amber')),
    arm: buildArm(side),
    skeleton: null,
    activeGlow: 0,
  };
  fingers.forEach((finger) => {
    finger.owner = hand;
    hand.fingerByKey[finger.keyId] = finger;
  });
  hand.skeleton = buildSkeleton(side, fingers);

  return hand;
}

export async function loadRiggedHands() {
  const loader = new GLTFLoader();
  const [leftGltf, rightGltf] = await Promise.all([
    loader.loadAsync(HAND_FILES.left),
    loader.loadAsync(HAND_FILES.right),
  ]);
  const hands = [await buildHand('left', leftGltf, loader), await buildHand('right', rightGltf, loader)];
  const fingerMap = new Map();
  const arms = [];
  hands.forEach((hand) => {
    hand.fingers.forEach((finger) => fingerMap.set(finger.keyId, finger));
    arms.push(hand.arm);
    hand.root.visible = false;
    hand.arm.visible = false;
    hand.skeleton.group.visible = false;
  });
  return { hands, fingerMap, arms };
}

export function disposeRiggedHands(rig) {
  if (!rig) return;
  rig.hands.forEach((hand) => {
    hand.root.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
    });
    hand.material.dispose();
    hand.arm.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
    });
    ['sleeveMat', 'cuffMat', 'bandMat'].forEach((key) => hand.arm.userData[key]?.dispose());
    if (hand.skeleton) {
      hand.skeleton.boneGeo.dispose();
      hand.skeleton.jointGeo.dispose();
      hand.skeleton.boneMat.dispose();
      hand.skeleton.jointMat.dispose();
    }
  });
}

function setBoneMatrix(bone, position, quaternion) {
  _m1.compose(position, quaternion, SCALE_VEC);
  bone.matrix.copy(_m1);
  bone.matrixWorldNeedsUpdate = true;
}

function rigidPoint(hand, bindPos, out) {
  return out.copy(bindPos).sub(hand.wristBind).applyQuaternion(hand.R).multiplyScalar(HAND_SCALE).add(hand.wrist);
}

export function placeHand(hand, wristWorld, dt) {
  hand.wrist.copy(wristWorld);
  hand.arm.position.copy(wristWorld);

  for (let i = 0; i < hand.rigidBones.length; i += 1) {
    const entry = hand.rigidBones[i];
    rigidPoint(hand, entry.bindPos, _v1);
    setBoneMatrix(entry.bone, _v1, entry.restQuat);
  }

  for (let i = 0; i < hand.fingers.length; i += 1) {
    const finger = hand.fingers[i];
    rigidPoint(hand, finger.bindStart, finger.mcp);
  }

  // Smooth highlight fade for the hand's active finger.
  hand.hl += (hand.wantGlow - hand.hl) * Math.min(1, dt * 12);
  const shader = hand.material.userData.shader;
  if (shader) {
    shader.uniforms.uActiveId.value = hand.wantId;
    shader.uniforms.uActiveColor.value.copy(hand.wantColor);
    shader.uniforms.uGlow.value = hand.hl * 0.22;
  }
}

export function setHandHighlight(hand, localId, colorHex, active) {
  hand.wantId = active ? localId : -99;
  hand.wantGlow = active ? 1 : 0;
  if (active) hand.wantColor.setHex(colorHex);
}

function solveChain(finger, targetX, targetY, targetZ) {
  const p0 = finger.mcp;
  const dx = targetX - p0.x;
  const dz = targetZ - p0.z;
  const hLen = Math.hypot(dx, dz);
  const forward = hLen;
  const down = p0.y - targetY;
  const ux = hLen > 1e-5 ? dx / hLen : 0;
  const uz = hLen > 1e-5 ? dz / hLen : -1;
  const [l1, l2, l3] = finger.lengths;

  const fk = (a, b, c) => {
    const a2 = a + b;
    const a3 = a2 + c;
    const f1 = l1 * Math.cos(a);
    const d1 = l1 * Math.sin(a);
    const f2 = f1 + l2 * Math.cos(a2);
    const d2 = d1 + l2 * Math.sin(a2);
    const f3 = f2 + l3 * Math.cos(a3);
    const d3 = d2 + l3 * Math.sin(a3);
    return [0, d1, d2, d3, f1, f2, f3];
  };

  let t1 = clamp(Math.atan2(down, forward) - 0.55, -0.55, 1.25);
  let t2 = 1.05;
  let t3 = 0.68;

  for (let iter = 0; iter < 16; iter += 1) {
    let P = fk(t1, t2, t3);
    for (let j = 2; j >= 0; j -= 1) {
      const jf = P[4 + j];
      const jd = P[j];
      const tf = P[6];
      const td = P[3];
      const aTip = Math.atan2(td - jd, tf - jf);
      const aTgt = Math.atan2(down - jd, forward - jf);
      let diff = aTgt - aTip;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      diff *= 0.82;
      if (j === 2) {
        const maxDip = Math.min(1.5, 0.85 * t2 + 0.14);
        t3 = clamp(t3 + diff, 0, maxDip);
      } else if (j === 1) {
        t2 = clamp(t2 + diff * 0.9, 0, 1.9);
      } else {
        t1 = clamp(t1 + diff * 0.85, -0.7, 1.55);
      }
      t3 += (0.65 * t2 - t3) * 0.1;
      t3 = clamp(t3, 0, Math.min(1.5, 0.85 * t2 + 0.14));
      P = fk(t1, t2, t3);
    }
  }

  const P = fk(t1, t2, t3);
  const q = finger.q;
  q[0].copy(p0);
  q[1].set(p0.x + ux * P[4], p0.y - P[1], p0.z + uz * P[4]);
  q[2].set(p0.x + ux * P[5], p0.y - P[2], p0.z + uz * P[5]);
  q[3].set(p0.x + ux * P[6], p0.y - P[3], p0.z + uz * P[6]);

  let prevDelta = _q1.identity();
  let prevSet = false;
  for (let i = 0; i < 4; i += 1) {
    const bone = finger.chain[i];
    if (i < 3) {
      _v2.copy(q[i + 1]).sub(q[i]).normalize();
      const delta = new THREE.Quaternion().setFromUnitVectors(finger.restDirs[i], _v2);
      _q1.copy(delta);
      prevDelta.copy(delta);
      prevSet = true;
      const quat = delta.multiply(finger.restQuats[i]);
      setBoneMatrix(bone, q[i], quat);
    } else {
      // Tip follows the distal bone's rotation.
      const quat = (prevSet ? prevDelta.clone() : new THREE.Quaternion()).multiply(finger.restQuats[i]);
      setBoneMatrix(bone, q[i], quat);
    }
  }
  updateFingerSkeleton(finger);
}

// Put the fingertip pad at (padX, padY, padZ) in world units.
export function solveRiggedFinger(finger, padX, padY, padZ) {
  const lift = finger.padLift;
  // The mesh pad extends a little past the tip joint, forward and down.
  solveChain(finger, padX, padY + lift * 0.82, padZ + lift * 0.24);
}
