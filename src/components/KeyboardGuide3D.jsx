import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FINGERS, displayChar, getKeyInfo } from '../lib/keyboard.js';
import {
  ACTIVE_AMBER,
  ACTIVE_CORAL,
  ROW_SHIFT,
  WRIST_BASE,
  disposeRiggedHands,
  loadRiggedHands,
  placeHand,
  setHandHighlight,
  solveRiggedFinger,
} from '../three/riggedHands.js';
import { KEY_TOP, buildEnvironment, buildKeyboard } from '../three/sceneParts.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function disposeScene(scene) {
  const seenMaterials = new Set();
  scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => {
      if (seenMaterials.has(material)) return;
      seenMaterials.add(material);
      Object.keys(material).forEach((key) => {
        const value = material[key];
        if (value && value.isTexture) value.dispose();
      });
      material.dispose();
    });
  });
}

export default function KeyboardGuide3D({
  expectedChar,
  wrongOverride,
  wrongPending,
  press,
  retryPulse,
  showHands,
  showKeyboard,
  onKeyPress,
  onFocusRequest,
}) {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const onKeyPressRef = useRef(onKeyPress);
  const onFocusRequestRef = useRef(onFocusRequest);
  onKeyPressRef.current = onKeyPress;
  onFocusRequestRef.current = onFocusRequest;

  const targetChar = wrongOverride ? wrongOverride.char : expectedChar;
  const guideInfo = targetChar ? getKeyInfo(targetChar) : null;
  const shiftCode = guideInfo && !wrongOverride ? guideInfo.shiftCode : null;
  const mode = wrongOverride ? 'error' : wrongPending ? 'retry' : 'normal';

  const controlRef = useRef({});
  controlRef.current = {
    guideInfo,
    shiftCode,
    mode,
    isError: Boolean(wrongOverride),
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
  };

  useEffect(() => {
    if (!press || !apiRef.current) return;
    apiRef.current.press(press.char);
  }, [press]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.className = 'webgl-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 90);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.4;
    envScene.dispose?.();

    const env = buildEnvironment(scene);
    const { rig, keys, keyMap, hitMeshes } = buildKeyboard(renderer.capabilities.getMaxAnisotropy());
    scene.add(rig);

    let handRig = null;
    let cancelled = false;
    loadRiggedHands()
      .then((loaded) => {
        if (cancelled) {
          disposeRiggedHands(loaded);
          return;
        }
        handRig = loaded;
        handRig.hands.forEach((hand) => {
          scene.add(hand.root);
          scene.add(hand.arm);
          scene.add(hand.skeleton.group);
        });
      })
      .catch((error) => {
        console.error('Could not load the hand model', error);
      });

    const homeKeyByFinger = {};
    Object.values(FINGERS).forEach((finger) => {
      homeKeyByFinger[finger.id] = keyMap.get(finger.homeCode) || null;
    });

    // Camera orbit state
    const view = {
      target: new THREE.Vector3(0, 1.1, 2.05),
      radius: 19.3,
      baseEl: 1.08,
      userYaw: 0,
      userPitch: 0,
      yaw: 0,
      el: 1.08,
      pointerX: 0,
      pointerY: 0,
      hovering: false,
      hoverKey: null,
    };

    const COLOR_AMBER = new THREE.Color(ACTIVE_AMBER);
    const COLOR_CORAL = new THREE.Color(ACTIVE_CORAL);
    const COLOR_FLASH = new THREE.Color(0xfff3dc);
    const COLOR_LEGEND = new THREE.Color(0xeaf3ef);
    const COLOR_LEGEND_DARK = new THREE.Color(0x1b1408);
    const COLOR_LEGEND_ERR = new THREE.Color(0x2a0d0d);
    const colTmp = new THREE.Color();
    const emTmp = new THREE.Color();
    const hovTmp = new THREE.Color();
    const legTmp = new THREE.Color();

    const canvas = renderer.domElement;
    const pointer = new THREE.Vector2(-2, -2);
    const raycaster = new THREE.Raycaster();
    let dragging = false;
    let moved = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let hoverDirty = false;

    const updatePointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickKey = () => {
      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (!hits.length) return null;
      const def = hits[0].object.userData.keyDef;
      return def ? keyMap.get(def.code) || null : null;
    };

    const refreshHover = () => {
      if (!controlRef.current.showKeyboard || dragging) {
        view.hoverKey = null;
        canvas.classList.remove('is-key-hover');
        return;
      }
      const key = pickKey();
      view.hoverKey = key;
      canvas.classList.toggle('is-key-hover', Boolean(key && key.typeable));
    };

    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      moved = false;
      downX = lastX = event.clientX;
      downY = lastY = event.clientY;
      updatePointer(event);
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is optional.
      }
      canvas.classList.add('is-grabbing');
      canvas.classList.remove('is-key-hover');
    };

    const onPointerMove = (event) => {
      updatePointer(event);
      view.pointerX = pointer.x;
      view.pointerY = pointer.y;
      view.hovering = true;
      if (dragging) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        if (!moved && Math.hypot(event.clientX - downX, event.clientY - downY) > 5) moved = true;
        if (moved) {
          view.userYaw = clamp(view.userYaw - dx * 0.0055, -0.62, 0.62);
          view.userPitch = clamp(view.userPitch + dy * 0.004, -0.24, 0.36);
        }
      }
      hoverDirty = true;
    };

    const endDrag = (event, cancelledDrag) => {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove('is-grabbing');
      try {
        if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore pointer capture errors.
      }
      if (!cancelledDrag && !moved) {
        updatePointer(event);
        const key = pickKey();
        if (key && key.typeable && controlRef.current.showKeyboard) {
          onKeyPressRef.current?.(key.key);
        }
      }
      onFocusRequestRef.current?.();
      hoverDirty = true;
    };

    const onPointerUp = (event) => endDrag(event, false);
    const onPointerCancel = (event) => endDrag(event, true);
    const onPointerLeave = () => {
      if (dragging) return;
      view.hovering = false;
      view.hoverKey = null;
      hoverDirty = false;
      canvas.classList.remove('is-key-hover');
    };
    const onDoubleClick = () => {
      view.userYaw = 0;
      view.userPitch = 0;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('dblclick', onDoubleClick);

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    apiRef.current = {
      press(char) {
        const info = getKeyInfo(char);
        if (!info) return;
        const key = keyMap.get(info.code);
        if (!key) return;
        key.pressAge = 0;
        key.flash = 1;
      },
    };

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    const wristTmp = new THREE.Vector3();

    const update = (dt, t) => {
      const ctrl = controlRef.current;
      rig.visible = ctrl.showKeyboard;
      env.glow.visible = ctrl.showKeyboard;
      if (handRig) {
        handRig.hands.forEach((hand) => {
          hand.root.visible = ctrl.showHands;
          hand.arm.visible = ctrl.showHands;
          hand.skeleton.group.visible = ctrl.showHands;
        });
      }
      if (!ctrl.showKeyboard) view.hoverKey = null;

      const targetKey = ctrl.guideInfo ? keyMap.get(ctrl.guideInfo.code) || null : null;
      const shiftKey = ctrl.shiftCode ? keyMap.get(ctrl.shiftCode) || null : null;
      const activeColor = ctrl.mode === 'error' ? COLOR_CORAL : COLOR_AMBER;

      // Keyboard keys: calm surface, amber focus, coral mistake.
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        const isNext = !ctrl.isError && (key === targetKey || key === shiftKey);
        const isWrong = ctrl.isError && key === targetKey;
        const isShiftTarget = !ctrl.isError && key === shiftKey && key !== targetKey;
        const wantHover = isNext ? 1 : 0;
        const wantWrong = isWrong ? 1 : 0;
        key.hover += (wantHover - key.hover) * Math.min(1, dt * 14);
        key.wrong += (wantWrong - key.wrong) * Math.min(1, dt * 16);
        if (key.pressAge < 1) key.pressAge += dt;
        const press = key.pressAge < 0.17 ? Math.sin((key.pressAge / 0.17) * Math.PI) : 0;
        key.press = press;
        key.flash = Math.max(0, key.flash - dt * 5.2);
        key.group.position.y = key.hover * 0.05 - key.wrong * 0.018 - press * 0.11;
        key.topY = KEY_TOP + key.group.position.y;

        const glow = Math.max(key.hover, key.wrong);
        const hovered = view.hoverKey === key && key.typeable && !key.hover && !key.wrong;

        colTmp.copy(key.baseColor);
        if (hovered) {
          colTmp.lerp(key.zoneColor, 0.55);
        }
        if (key.hover > 0.001) {
          hovTmp.copy(isShiftTarget ? key.zoneColor : activeColor);
          colTmp.lerp(hovTmp, key.hover * 0.94);
        }
        if (key.wrong > 0.001) {
          colTmp.lerp(COLOR_CORAL, key.wrong * 0.97);
        }
        if (key.flash > 0) colTmp.lerp(COLOR_FLASH, key.flash * 0.22);
        key.bodyMat.color.copy(colTmp);

        key.bodyMat.emissive.copy(key.baseColor);
        let intensity = 0.045 + 0.012 * Math.sin(t * 1.8 + key.x * 0.6 + key.z);
        if (hovered) {
          key.bodyMat.emissive.lerp(key.zoneColor, 0.6);
          intensity += 0.28;
        }
        if (key.hover > 0.001) {
          key.bodyMat.emissive.lerp(isShiftTarget ? key.zoneColor : activeColor, key.hover);
          intensity += key.hover * (1.15 + 0.18 * Math.sin(t * 4.2));
        }
        if (key.wrong > 0.001) {
          key.bodyMat.emissive.lerp(COLOR_CORAL, key.wrong);
          intensity += key.wrong * (1.4 + 0.22 * Math.sin(t * 6.5));
        }
        intensity += key.flash * 0.5;
        key.bodyMat.emissiveIntensity = intensity;
        key.group.scale.setScalar(1 + glow * 0.03);

        legTmp.copy(COLOR_LEGEND);
        if (key.wrong > 0.001) legTmp.lerp(COLOR_LEGEND_ERR, key.wrong);
        else if (key.hover > 0.001) legTmp.lerp(COLOR_LEGEND_DARK, key.hover);
        key.legendMat.color.copy(legTmp);
      }

      // Hand base shifts slightly toward the row that is being reached.
      const activeFinger = ctrl.guideInfo?.finger || null;
      const activeKey = targetKey;
      if (handRig) {
        const wants = { left: { x: 0, z: 0 }, right: { x: 0, z: 0 } };
        if (activeKey && activeFinger && activeFinger !== 'r-thumb' && activeFinger !== 'l-thumb') {
          const fingerDef = FINGERS[activeFinger];
          const homeKey = homeKeyByFinger[activeFinger];
          const dz = ROW_SHIFT[ctrl.guideInfo.row] ?? 0;
          const dx = clamp((activeKey.x - (homeKey ? homeKey.x : activeKey.x)) * 0.16, -0.22, 0.22);
          wants[fingerDef.hand].x = dx;
          wants[fingerDef.hand].z = dz;
        }
        const k = 1 - Math.exp(-dt * 7.5);
        for (let i = 0; i < handRig.hands.length; i += 1) {
          const hand = handRig.hands[i];
          if (hand.shiftX === undefined) {
            hand.shiftX = 0;
            hand.shiftZ = 0;
          }
          hand.shiftX += (wants[hand.side].x - hand.shiftX) * k;
          hand.shiftZ += (wants[hand.side].z - hand.shiftZ) * k;
          wristTmp.copy(WRIST_BASE[hand.side]);
          wristTmp.x += hand.shiftX;
          wristTmp.z += hand.shiftZ;
          placeHand(hand, wristTmp, dt);
        }

        const highlightHex = ctrl.mode === 'error' ? ACTIVE_CORAL : ACTIVE_AMBER;
        for (let h = 0; h < handRig.hands.length; h += 1) {
          const hand = handRig.hands[h];
          let activeLocal = -1;
          if (activeFinger) {
            const def = hand.fingerByKey[activeFinger];
            if (def) activeLocal = def.localId;
          }
          setHandHighlight(hand, activeLocal, highlightHex, activeLocal >= 0);
        }

        const spaceKey = keyMap.get('Space');
        const spaceY = (spaceKey ? spaceKey.topY : KEY_TOP) + 0.085;
        for (let h = 0; h < handRig.hands.length; h += 1) {
          const hand = handRig.hands[h];
          for (let f = 0; f < hand.fingers.length; f += 1) {
            const finger = hand.fingers[f];
            let px;
            let py;
            let pz;
            const isActive = Boolean(activeKey) && finger.keyId === activeFinger;
            if (finger.key === 'thumb') {
              px = hand.side === 'left' ? -1.16 : -0.36;
              py = spaceY;
              pz = 1.94;
            } else if (isActive) {
              px = activeKey.x;
              py = activeKey.topY + 0.075;
              pz = activeKey.z;
            } else {
              const homeKey = homeKeyByFinger[finger.keyId];
              if (homeKey) {
                // Resting fingers hover with the hand instead of pinning to the keys.
                px = homeKey.x + hand.shiftX * 0.9;
                py = homeKey.topY + 0.095 + Math.abs(hand.shiftZ) * 0.12;
                pz = homeKey.z + hand.shiftZ * 0.95;
              } else {
                px = hand.wrist.x;
                py = KEY_TOP + 0.12;
                pz = 1.2;
              }
            }
            solveRiggedFinger(finger, px, py, pz);
          }
        }
      }

      // Camera orbit + gentle idle float
      const autoYaw = reduceMotion ? 0 : Math.sin(t * 0.23) * 0.018;
      const parallaxYaw = !dragging && view.hovering && !reduceMotion ? pointer.x * 0.03 : 0;
      const parallaxPitch = !dragging && view.hovering && !reduceMotion ? pointer.y * 0.018 : 0;
      const wantYaw = view.userYaw + autoYaw + parallaxYaw;
      const wantEl = view.baseEl + view.userPitch + parallaxPitch;
      const cameraK = Math.min(1, dt * 5);
      view.yaw += (wantYaw - view.yaw) * cameraK;
      view.el += (wantEl - view.el) * cameraK;
      const cosEl = Math.cos(view.el);
      camera.position.set(
        view.target.x + Math.sin(view.yaw) * cosEl * view.radius,
        view.target.y + Math.sin(view.el) * view.radius,
        view.target.z + Math.cos(view.yaw) * cosEl * view.radius
      );
      camera.lookAt(view.target);

      if (hoverDirty) {
        hoverDirty = false;
        refreshHover();
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      elapsed += dt;
      update(dt, elapsed);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('dblclick', onDoubleClick);
      apiRef.current = null;
      if (handRig) disposeRiggedHands(handRig);
      disposeScene(scene);
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  const activeLabel = guideInfo
    ? `${displayChar(targetChar)}, ${FINGERS[guideInfo.finger].short}`
    : 'Lesson complete';

  return (
    <section className="keyboard-zone" aria-label="3D keyboard and animated hand guide">
      <div className="keyboard-stage">
        <div className="three-mount" ref={mountRef} />
      </div>

      <div className="keyboard-caption">
        <span className="caption-item">
          <span className="mini-key">⌫</span> Backspace fixes a mistake
        </span>
        <span className="caption-dot" aria-hidden="true">
          ·
        </span>
        <span className="caption-item caption-next">
          <span className={`next-swatch ${wrongOverride ? 'is-error' : ''}`} aria-hidden="true" />
          {wrongPending && !wrongOverride ? 'Your turn — fix the highlighted letter' : `Next key: ${activeLabel}`}
        </span>
        <span className="caption-dot caption-orbit-dot" aria-hidden="true">
          ·
        </span>
        <span className="caption-item caption-orbit">Drag to orbit, or click a key to type</span>
      </div>
    </section>
  );
}
