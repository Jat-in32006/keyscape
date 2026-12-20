import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FINGERS, displayChar, getKeyInfo } from '../lib/keyboard.js';
import { getLook, getPalette, getTheme } from '../theme.js';
import {
  ROW_SHIFT,
  WRIST_BASE,
  disposeRiggedHands,
  loadRiggedHands,
  placeHand,
  setHandHighlight,
  solveRiggedFinger,
} from '../three/proceduralHands.js';
import { KEY_TOP, buildEnvironment, buildKeyboard } from '../three/sceneParts.js';
import { buildRoom } from '../three/room.js';
import { getWorkspace } from '../three/workspaces/manifest.js';
import { buildWorkspace, getWorkspaceHdri } from '../three/workspaces/index.js';
import { createWeather } from '../three/weather.js';
import { loadHdriEnvironment } from '../three/materials.js';
import {
  drawBrandPanel,
  drawHintPanel,
  drawIconButton,
  drawStatsPanel,
  drawTypingPanel,
  makeCanvas,
} from '../three/hudCanvases.js';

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

// Render at the full screen pixel density so the scene stays sharp when the
// browser is zoomed or the display is scaled. Only "low" drops below 1:1.
const pixelRatioFor = (quality) =>
  Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1 : 3);
// Canvas textures are painted at 2x their logical size so 3D text stays crisp
// under zoom. "low" keeps the 1x canvases.
const hudCanvasScale = (quality) => (quality === 'low' ? 1 : 2);

const HUD_FOV = 30;
const HUD_Z = 14;
const HUD_HALF_TAN = Math.tan(THREE.MathUtils.degToRad(HUD_FOV / 2));

function makeHudPanel(canvas, { backing = true, tiltX = 0, anisotropy = 1 } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.renderOrder = 6;
  mesh.position.z = 0.012;

  const group = new THREE.Group();
  group.add(mesh);

  let backingMesh = null;
  if (backing) {
    backingMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.12), null);
    backingMesh.renderOrder = 5;
    backingMesh.position.z = -0.09;
    group.add(backingMesh);
  }

  const panel = {
    canvas,
    ctx: canvas.getContext('2d'),
    texture,
    material,
    mesh,
    backingMesh,
    group,
    tiltX,
    baseX: 0,
    baseY: 0,
    baseZ: 0,
  };
  mesh.userData.panel = panel;
  mesh.userData.hudBlock = true;
  return panel;
}

function makeHudButton(canvas, anisotropy) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.renderOrder = 8;
  mesh.position.z = 0.02;

  const plate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.14), null);
  plate.renderOrder = 7;
  plate.position.z = -0.09;

  const group = new THREE.Group();
  group.add(plate);
  group.add(mesh);

  const button = { canvas, ctx: canvas.getContext('2d'), texture, material, mesh, plate, group, hover: 0, action: null };
  mesh.userData.button = button;
  mesh.userData.hudBlock = true;
  return button;
}

export default function World3D({
  lesson,
  totalLessons,
  courseTitle,
  chars,
  cursor,
  finished,
  started,
  expectedChar,
  wrongOverride,
  wrongPending,
  press,
  retryPulse,
  wpm,
  accuracy,
  elapsedMs,
  progress,
  typedCount,
  soundOn,
  inputFocused,
  fontScale,
  showHands,
  showKeyboard,
  hintKey,
  hintFinger,
  hintMessage,
  hintTone,
  showHint = true,
  legendVisible = false,
  calm = false,
  showBones = true,
  homeMode = false,
  focusText,
  statusText,
  statusTone,
  onKeyPress,
  onFocusRequest,
  onOpenLessons,
  onOpenSettings,
  onOpenStats,
  onToggleTheme,
  onToggleSound,
  onRestart,
  onOpenExplorer,
  onOpenAudio,
  workspaceId,
  weather,
  layout,
  explore,
  quality,
  exploreCmd,
  onWorldStatus,
}) {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const look = getLook();

  const targetChar = wrongOverride ? wrongOverride.char : expectedChar;
  const guideInfo = targetChar ? getKeyInfo(targetChar) : null;

  const shiftCode = guideInfo && !wrongOverride ? guideInfo.shiftCode : null;
  const mode = wrongOverride ? 'error' : wrongPending ? 'retry' : 'normal';

  const controlRef = useRef({});
  controlRef.current = {
    // Snapshot so the update loop never reads month props.
    _dayNow: getTheme() === 'day',
  };
    lesson,
    totalLessons,
    courseTitle,
    chars,
    cursor,
    finished,
    started,
    guideInfo,
    shiftCode,
    mode,
    accuracy,
    elapsedMs,
    progress,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });
  controlRef.current = { _dayNow: getTheme() === 'day' };
  const day = (() => {
    const t = getTheme();
    controlRef.current._dayNow = t === 'day';
    return t === 'day';
  })();
  const focusMode = layout === 'focus';
  const simple = layout !== 'standard';
  const homeMode = Boolean(homeMode);
  const still = reduceMotion || calm;
    fontScale: fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.08 : 1,
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });
  controlRef.current = { _dayNow: getTheme() === 'day' };
    fontScale: fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.08 : 1,
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });
  controlRef.current = { _dayNow: getTheme() === 'day' };
    fontScale: fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.08 : 1,
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });
  controlRef.current = { _dayNow: getTheme() === 'day' };
  const day = (() => {
    const t = getTheme();
    controlRef.current._dayNow = t === 'day';
    return t === 'day';
  })();
  const focusMode = layout === 'focus';
  const simple = layout !== 'standard';
  const homeMode = Boolean(homeMode);
  const still = reduceMotion || calm;
  const updateWarmDeskFill = () => {
    const homeModeNow = Boolean(controlRef.current.homeMode);
    const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
    controlRef.current._dayNow = dayNow;
    warmDeskFill.visible = homeModeNow;
    keyMarkerLight.visible = homeModeNow && dayNow;
    warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
    warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
    keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
  };
  const context = renderer.getContext();
  if (context.isContextLost()) { console.error('WebGL context lost'); }
  useEffect(() => {
    if (!apiRef.current) return;
    apiRef.current.setHomeMode(Boolean(homeMode));
    apiRef.current.setLayout(layout);
    apiRef.current.setWorkspace(workspaceId);
    apiRef.current.setQuality(quality);
    apiRef.current.setCalm(Boolean(calm));
    apiRef.current.setWeather(weather);
    apiRef.current.setFontScale(fontScale);
    apiRef.current.setBones(Boolean(showBones));
    apiRef.current.setSoundOn(Boolean(soundOn));
    apiRef.current.setHintKey(hintKey);
    apiRef.current.setHintFinger(hintFinger);
    apiRef.current.setHintMessage(hintMessage);
    apiRef.current.setHintTone(hintTone);
    apiRef.current.setShowHint(Boolean(showHint));
    apiRef.current.setLegendVisible(Boolean(legendVisible));
    apiRef.current.setFocusText(focusText);
    apiRef.current.setStatusText(statusText);
    apiRef.current.setStatusTone(statusTone);
    apiRef.current.onFocusRequest(onFocusRequest);
    apiRef.current.onOpenLessons(onOpenLessons);
    apiRef.current.onOpenSettings(onOpenSettings);
    apiRef.current.onOpenStats(onOpenStats);
    apiRef.current.onToggleTheme(onToggleTheme);
    apiRef.current.onToggleSound(onToggleSound);
    apiRef.current.onRestart(onRestart);
    apiRef.current.onOpenExplorer(onOpenExplorer);
    apiRef.current.onOpenAudio(onOpenAudio);
    apiRef.current.onWorldStatus(onWorldStatus);
  });
  useEffect(() => {
    if (!apiRef.current) return;
    apiRef.current.setFingers(FINGERS);
  });
  return () => {
    apiRef.current = null;
  };
    apiRef.current.setLayout(layout);
    apiRef.current.setWorkspace(workspaceId);
    apiRef.current.setQuality(quality);
    apiRef.current.setCalm(Boolean(calm));
    apiRef.current.setWeather(weather);
    apiRef.current.setFontScale(fontScale);
    apiRef.current.setBones(Boolean(showBones));
    apiRef.current.setSoundOn(Boolean(soundOn));
    apiRef.current.setHintKey(hintKey);
    apiRef.current.setHintFinger(hintFinger);
    apiRef.current.setHintMessage(hintMessage);
    apiRef.current.setHintTone(hintTone);
    apiRef.current.setShowHint(Boolean(showHint));
    apiRef.current.setLegendVisible(Boolean(legendVisible));
    apiRef.current.setFocusText(focusText);
    apiRef.current.setStatusText(statusText);
    apiRef.current.setStatusTone(statusTone);
    apiRef.current.onFocusRequest(onFocusRequest);
    apiRef.current.onOpenLessons(onOpenLessons);
    apiRef.current.onOpenSettings(onOpenSettings);
    apiRef.current.onOpenStats(onOpenStats);
    apiRef.current.onToggleTheme(onToggleTheme);
    apiRef.current.onToggleSound(onToggleSound);
    apiRef.current.onRestart(onRestart);
    apiRef.current.onOpenExplorer(onOpenExplorer);
    apiRef.current.onOpenAudio(onOpenAudio);
    apiRef.current.onWorldStatus(onWorldStatus);
  });
  useEffect(() => {
    if (!apiRef.current) return;
    apiRef.current.setFingers(FINGERS);
  });
  return () => {
    apiRef.current = null;
  };

    if (!apiRef.current) return;
    apiRef.current.setFingers(FINGERS);
  });
    if (!apiRef.current) return;
    apiRef.current.setHomeMode(Boolean(homeMode));
    apiRef.current.setLayout(layout);
    apiRef.current.setWorkspace(workspaceId);
    apiRef.current.setQuality(quality);
    apiRef.current.setCalm(Boolean(calm));
    apiRef.current.setWeather(weather);
    apiRef.current.setFontScale(fontScale);
    apiRef.current.setBones(Boolean(showBones));
    apiRef.current.setSoundOn(Boolean(soundOn));
    apiRef.current.setHintKey(hintKey);
    apiRef.current.setHintFinger(hintFinger);
    apiRef.current.setHintMessage(hintMessage);
    apiRef.current.setHintTone(hintTone);
    apiRef.current.setShowHint(Boolean(showHint));
    apiRef.current.setLegendVisible(Boolean(legendVisible));
    apiRef.current.setFocusText(focusText);
    apiRef.current.setStatusText(statusText);
    apiRef.current.setStatusTone(statusTone);
    apiRef.current.onFocusRequest(onFocusRequest);
    apiRef.current.onOpenLessons(onOpenLessons);
    apiRef.current.onOpenSettings(onOpenSettings);
    apiRef.current.onOpenStats(onOpenStats);
    apiRef.current.onToggleTheme(onToggleTheme);
    apiRef.current.onToggleSound(onToggleSound);
    apiRef.current.onRestart(onRestart);
    apiRef.current.onOpenExplorer(onOpenExplorer);
    apiRef.current.onOpenAudio(onOpenAudio);
    apiRef.current.onWorldStatus(onWorldStatus);
  });
  useEffect(() => {
    if (!apiRef.current) return;
    apiRef.current.setFingers(FINGERS);
  });
  return () => {
    apiRef.current = null;
  };
  const updateWarmDeskFill = () => {
    const homeModeNow = Boolean(controlRef.current.homeMode);
    const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
    controlRef.current._dayNow = dayNow;
    warmDeskFill.visible = homeModeNow;
    keyMarkerLight.visible = homeModeNow && dayNow;
    warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
    warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
    keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
  };
  useEffect(() => {    fontScale: fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.08 : 1,
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });    fontScale: fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.08 : 1,
    showHands: Boolean(showHands),
    showKeyboard: Boolean(showKeyboard),
    hintKey,
    hintFinger,
    hintMessage,
    hintTone,
    showHint: showHint !== false,
    legendVisible: Boolean(legendVisible),
    calm: Boolean(calm),
    showBones: showBones !== false,
    focusText,
    statusText,
    statusTone,
    onFocusRequest,
    onOpenLessons,
    onOpenSettings,
    onOpenStats,
    onToggleTheme,
    onToggleSound,
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
    onWorldStatus,
  });
    onRestart,
    onOpenExplorer,
    onOpenAudio,
    workspaceId,
    weather,
    weather,
    weather,
    layout,
    explore: Boolean(explore),
    homeMode: Boolean(homeMode),
    quality,
        onWorldStatus,
  });

  const controlRef = useRef({});
  controlRef.current = { _dayNow: getTheme() === 'day' };
  const updateWarmDeskFill = () => {
    const homeModeNow = Boolean(controlRef.current.homeMode);
    const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
    controlRef.current._dayNow = dayNow;
    warmDeskFill.visible = homeModeNow;
    keyMarkerLight.visible = homeModeNow && dayNow;
    warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
    warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
    keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
  };
  const day = (() => {
    const t = getTheme();
    controlRef.current._dayNow = t === 'day';
    return t === 'day';
  })();
  const focusMode = layout === 'focus';
  const simple = layout !== 'standard';

  const updateWarmDeskFill = () => {
    const homeModeNow = Boolean(controlRef.current.homeMode);
    const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
    controlRef.current._dayNow = dayNow;
    warmDeskFill.visible = homeModeNow;
    keyMarkerLight.visible = homeModeNow && dayNow;
    warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
    warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
    keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
  };


  const updateWarmDeskFill = () => {
    const homeModeNow = Boolean(controlRef.current.homeMode);
    const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
    controlRef.current._dayNow = dayNow;
    warmDeskFill.visible = homeModeNow;
    keyMarkerLight.visible = homeModeNow && dayNow;
    warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
    warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
    keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
  };

  useEffect(() => {
    if (!press || !apiRef.current) return;
    apiRef.current.press(press.char);
  }, [press]);

  // Prop changes call into the running Three.js world. On first mount these
  // run before apiRef exists; the main setup below reads the same props.
  useEffect(() => {
    apiRef.current?.setExplore(Boolean(explore));
  }, [explore]);
  useEffect(() => {
    apiRef.current?.setLayout(layout);
  }, [layout]);
  useEffect(() => {
    apiRef.current?.setQuality(quality);
  }, [quality]);
  useEffect(() => {
    if (workspaceId) apiRef.current?.setWorkspace(workspaceId);
  }, [workspaceId]);
  useEffect(() => {
    if (exploreCmd) apiRef.current?.exploreCommand(exploreCmd);
  }, [exploreCmd]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(pixelRatioFor(controlRef.current.quality));
    let lastDpr = window.devicePixelRatio || 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = day ? 1.0 : 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.autoClear = false;
    renderer.setClearColor(day ? 0xf6ead9 : 0x0a1412, 1);
    renderer.domElement.className = 'world-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);
    const canvas = renderer.domElement;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    /* ---------------------------------------------------------------- */
    /* World scene                                                      */
    /* ---------------------------------------------------------------- */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(day ? 0xf6ead9 : 0x0a1412);
    scene.fog = new THREE.FogExp2(day ? 0xeef5f3 : 0x132320, day ? 0.009 : 0.016);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = day ? 0.7 : 0.42;
    envScene.dispose?.();

    // Warm desk fill light for the home hero. It keeps the keyboard, keys and
    // hands readable without changing anything in the lesson scene.
    const warmDeskFill = new THREE.DirectionalLight(0xffe9c6, 0.9);
    warmDeskFill.position.set(-5, 9, 4);
    warmDeskFill.castShadow = false;
    warmDeskFill.angle = Math.PI / 3.2;
    warmDeskFill.penumbra = 0.55;
    warmDeskFill.decay = 1.4;
    warmDeskFill.distance = 28;
    scene.add(warmDeskFill);

    // Two soft key-top markers so legends keep 4.5:1 on the cream desk in daylight.
    const keyMarkerLight = new THREE.PointLight(0xffffff, 0.55, 9);
    keyMarkerLight.position.set(0, KEY_TOP + 0.28, ROW_Z[2] + 0.4);
    scene.add(keyMarkerLight);

    const env = buildEnvironment(scene);
    const { rig, keys, keyMap, hitMeshes } = buildKeyboard(maxAniso);
    scene.add(rig);

    /* ---------------------------------------------------------------- */
    /* Lazy workspaces + weather + HDRI                                   */
    /* ---------------------------------------------------------------- */
    const weatherFx = createWeather(scene);
    let workspaceObj = null;
    let workspaceSeq = 0;
    let workspaceFog = null;
    let currentWorkspaceId = controlRef.current.workspaceId || 'bedroom';
    let workspaceId = currentWorkspaceId;
    let hdriRT = null;
    let hdriSeq = 0;
    let destroyed = false;

    const applyWorkspaceLook = (dayNow, fogNow) => {
      const fog = fogNow || workspaceFog ? workspaceFog[dayNow ? 'day' : 'night'] : null;
      const color = fog ? fog.color : dayNow ? 0xeef5f3 : 0x132320;
      scene.background = new THREE.Color(color);
      scene.fog.color.setHex(color);
      scene.fog.density = fog ? fog.density : dayNow ? 0.009 : 0.016;
    };


    const updateWarmDeskFill = () => {
      const homeModeNow = Boolean(controlRef.current.homeMode);
      const dayNow = Boolean(controlRef.current._dayNow) || getTheme() === 'day';
      controlRef.current._dayNow = dayNow;
      warmDeskFill.visible = homeModeNow;
      keyMarkerLight.visible = homeModeNow && dayNow;
      warmDeskFill.intensity = homeModeNow ? (dayNow ? 0.95 : 0.55) : 0;
      warmDeskFill.color.setHex(dayNow ? 0xffe6c2 : 0xffc9a0);
      keyMarkerLight.intensity = homeModeNow && dayNow ? 0.55 : 0;
    };


    async function loadWorkspaceHdri(id, seq) {
      const ws = getWorkspace(id);
      const url = getWorkspaceHdri(ws, day);
      if (!url) return;
      const ticket = (hdriSeq += 1);
      try {
        const target = await loadHdriEnvironment(url, renderer);
        if (destroyed || ticket !== hdriSeq || seq !== workspaceSeq) {
          target.dispose();
          return;
        }
        if (hdriRT) hdriRT.dispose();
        hdriRT = target;
        scene.environment = target.texture;
        scene.environmentIntensity = day ? 0.82 : 0.52;
      } catch (error) {
        console.warn('Could not load HDRI reflections', error);
      }
    }

    async function setWorkspace(id) {
      const seq = (workspaceSeq += 1);
      currentWorkspaceId = id;
      controlRef.current.onWorldStatus?.({ loading: true, id, error: null });
      try {
        const built = await buildWorkspace(id, { day, quality: controlRef.current.quality });
        if (destroyed || seq !== workspaceSeq) {
          built.dispose?.();
          return;
        }
        if (workspaceObj) {
          scene.remove(workspaceObj.group);
          workspaceObj.dispose?.();
        }
        workspaceObj = built;
        scene.add(built.group);
        workspaceFog = built.fog || null;
        applyWorkspaceLook(getTheme() === 'day', workspaceFog);
        weatherFx.setRegion(built.weatherRegion);

        loadWorkspaceHdri(id, seq);
        if (controlRef.current.explore) {
          const seat = getWorkspace(id).seats[0];
          view.exploreYaw = seat.yaw;
          view.exploreEl = seat.el;
          view.exploreZoom = seat.zoom;
          startCamTween(seatGoal(seat), 1.15);
        }
        controlRef.current.onWorldStatus?.({ loading: false, id, error: null });
      } catch (error) {
        if (destroyed || seq !== workspaceSeq) return;
        console.error(`Could not load workspace "${id}"`, error);
        if (!workspaceObj) {
          const fallback = buildRoom(scene);
          workspaceObj = {
            group: fallback.group,
            fallback,
            update: null,
            weatherRegion: null,
            fog: null,
            dispose() { disposeScene(fallback.group); },
          };
          workspaceFog = null;
          applyWorkspaceLook(getTheme() === 'day', null);
          weatherFx.setRegion(null);

        }
        controlRef.current.onWorldStatus?.({ loading: false, id, error: 'This workspace could not load. The original room is shown.' });
      }
    }
    setWorkspace(currentWorkspaceId);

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

    // World camera: the room and 3D keyboard fill the screen; the HUD floats above.
    const view = {
      typingRadius: 22.2,
      baseEl: 1.0,
      userYaw: 0,
      userPitch: 0,
      exploreYaw: 0,
      exploreEl: 0.38,
      exploreZoom: 1,
      pointerX: 0,
      pointerY: 0,
      hovering: false,
      hoverKey: null,
      hoverButton: null,
      hoverPanel: false,
    };
    let cam = { tx: 0, ty: 1.25, tz: -2.65, radius: 22.2, yaw: 0, el: 1.0 };
    let camTween = null;
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const seatGoal = (seat) => {
      const base = getWorkspace(currentWorkspaceId).explore;
      return { tx: 0, ty: base.targetY, tz: base.targetZ, radius: base.radius / (seat?.zoom || 1), yaw: seat?.yaw || 0, el: seat?.el ?? 0.38 };
    };
    const startCamTween = (to, dur = 1.05) => {
      camTween = { from: { ...cam }, to, dur, t: 0 };
    };

    const COLOR_AMBER = new THREE.Color(accentAmber);
    const COLOR_CORAL = new THREE.Color(accentCoral);
    const COLOR_FLASH = new THREE.Color(day ? 0xffffff : 0xfff3dc);
    const look = getLook();
    const COLOR_LEGEND = new THREE.Color(look.legend);
    const COLOR_LEGEND_DARK = new THREE.Color(look.legendHover);
    const COLOR_LEGEND_ERR = new THREE.Color(look.legendErr);
    const colTmp = new THREE.Color();
    const hovTmp = new THREE.Color();
    const legTmp = new THREE.Color();
    const wristTmp = new THREE.Vector3();

    /* ---------------------------------------------------------------- */
    /* HUD scene                                                        */
    /* ---------------------------------------------------------------- */
    const hudScene = new THREE.Scene();
    const hudCam = new THREE.PerspectiveCamera(HUD_FOV, 1, 0.1, 60);
    hudCam.position.set(0, 0, HUD_Z);
    hudCam.lookAt(0, 0, 0);
    hudScene.add(new THREE.AmbientLight(0xffffff, 1.35));
    const hudLight = new THREE.DirectionalLight(0xfff1dd, 1.7);
    hudLight.position.set(-4, 5, 9);
    hudScene.add(hudLight);

    const hudGlassMat = day
      ? new THREE.MeshPhysicalMaterial({
          color: 0xfffdf7,
          roughness: 0.42,
          metalness: 0.05,
          clearcoat: 0.3,
          clearcoatRoughness: 0.3,
          emissive: 0xfff1e0,
          emissiveIntensity: 0.25,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x101d1a,
          roughness: 0.3,
          metalness: 0.35,
          clearcoat: 0.65,
          clearcoatRoughness: 0.25,
          emissive: 0x0b1513,
          emissiveIntensity: 0.35,
        });
    const hudButtonMat = day
      ? new THREE.MeshPhysicalMaterial({
          color: 0xfffaf2,
          roughness: 0.4,
          metalness: 0.05,
          clearcoat: 0.3,
          emissive: 0xfff0dc,
          emissiveIntensity: 0.25,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x162a25,
          roughness: 0.32,
          metalness: 0.4,
          clearcoat: 0.55,
          emissive: 0x0e1c19,
          emissiveIntensity: 0.3,
        });

    const brandPanel = makeHudPanel(makeCanvas(1200, 240), { tiltX: 0.012, anisotropy: maxAniso });
    const statsPanel = makeHudPanel(makeCanvas(1200, 190), { tiltX: 0.012, anisotropy: maxAniso });
    const typingPanel = makeHudPanel(makeCanvas(2048, 600), { tiltX: -0.045, anisotropy: maxAniso });
    const hintPanel = makeHudPanel(makeCanvas(2048, 280), { tiltX: -0.03, anisotropy: maxAniso });
    const buttons = [
      makeHudPanel(makeCanvas(160, 160), { tiltX: 0.2, anisotropy: maxAniso }),
    ];

    const uiGroup = new THREE.Group();
    scene.add(uiGroup);
    uiGroup.add(brandPanel.group);
    uiGroup.add(statsPanel.group);
    uiGroup.add(typingPanel.group);
    uiGroup.add(hintPanel.group);
    buttons.forEach((button) => uiGroup.add(button.group));
    buttons.forEach((button) => {
      button.group.visible = ctrl.soundOn;
    });

    // Sync canvas dimensions with CSS pixels so HUD crispness tracks DPR changes.
    const syncCanvasSize = () => {
      const canvas = renderer.domElement;
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = canvas.clientWidth * dpr;
      const displayHeight = canvas.clientHeight * dpr;
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        renderer.setSize(displayWidth, displayHeight);
      }
    };
    syncCanvasSize();
    const ro = new ResizeObserver(() => syncCanvasSize());
    ro.observe(renderer.domElement);

    // Dispose ResizeObserver when the component unmounts.
    return () => {
      ro.disconnect();
    };
  };

    [brandPanel, statsPanel, typingPanel, hintPanel].forEach((panel) => {
      panel.backingMesh.material = hudGlassMat;
      hudScene.add(panel.group);
    });

    const buttons = [
      { action: 'lessons', icon: 'menu' },
      { action: 'explore', icon: 'explore' },
      { action: 'audio', icon: 'audio' },
      { action: 'restart', icon: 'restart' },
      { action: 'sound', icon: 'sound' },
      { action: 'stats', icon: 'stats' },
      { action: 'theme', icon: 'theme' },
      { action: 'settings', icon: 'settings' },
    ].map((def) => {
      const button = makeHudButton(makeCanvas(160, 160), maxAniso);
      button.action = def.action;
      button.icon = def.icon;
      button.plate.material = hudButtonMat;
      hudScene.add(button.group);
      return button;
    });

    const hudTargets = [...buttons.map((b) => b.mesh), brandPanel.mesh, statsPanel.mesh, typingPanel.mesh, hintPanel.mesh];
    const hudSig = { typing: '', stats: '', hint: '', buttons: '' };
    let fontsReady = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
        hudSig.typing = '';
        hudSig.stats = '';
        hudSig.hint = '';
        hudSig.buttons = '';
      });
    }

    let hudMetrics = { vw: 12, vh: 7.5, ux: 1, uy: 1 };
    let viewportW = 1;
    let viewportH = 1;

    function paintHud(force = false) {
      const ctrl = controlRef.current;
      if (!ctrl.lesson) return;
      const focusLost = !ctrl.inputFocused && !ctrl.finished;
      const compact = viewportW < 640;

      const hs = hudCanvasScale(ctrl.quality);
      const typingSig = [
        hs,
        compact,
        ctrl.lesson.id,
        ctrl.lesson.title,
        ctrl.cursor,
        ctrl.finished,
        ctrl.fontScale,
        ctrl.statusText,
        ctrl.statusTone,
        ctrl.focusText,
        ctrl.chars.map((c) => `${c.status[0]}${c.typed || ''}`).join(''),
      ].join('|');
      if (force || typingSig !== hudSig.typing) {
        const tCanvas = typingPanel.canvas;
        const tW = 2048;
        const tH = compact ? 520 : 600;
        const tCW = Math.round(tW * hs);
        const tCH = Math.round(tH * hs);
        if (tCanvas.width !== tCW || tCanvas.height !== tCH) {
          tCanvas.width = tCW;
          tCanvas.height = tCH;
        }
        const tCtx = tCanvas.getContext('2d');
        tCtx.setTransform(hs, 0, 0, hs, 0, 0);
        drawTypingPanel(tCtx, tW, tH, {
          lesson: ctrl.lesson,
          chars: ctrl.chars,
          cursor: ctrl.cursor,
          finished: ctrl.finished,
          fontScale: ctrl.fontScale,
          focusText: ctrl.focusText,
          statusText: ctrl.statusText,
          statusTone: ctrl.statusTone,
          compact,
        });
        typingPanel.texture.needsUpdate = true;
        hudSig.typing = typingSig;
      }

      const statsSig = `${hs}|${ctrl.wpm}|${ctrl.accuracy}|${ctrl.elapsedMs}|${ctrl.progress}|${ctrl.accuracyReady}`;
      if (force || statsSig !== hudSig.stats) {
        if (statsPanel.canvas.width !== 1200 * hs) {
          statsPanel.canvas.width = 1200 * hs;
          statsPanel.canvas.height = 190 * hs;
        }
        statsPanel.ctx.setTransform(hs, 0, 0, hs, 0, 0);
        drawStatsPanel(statsPanel.ctx, 1200, 190, {
          wpm: ctrl.wpm,
          accuracy: ctrl.accuracy,
          elapsedMs: ctrl.elapsedMs,
          progress: ctrl.progress,
          accuracyReady: ctrl.accuracyReady,
        });
        statsPanel.texture.needsUpdate = true;
        hudSig.stats = statsSig;
      }

      const shownHintMessage = focusLost ? 'Click the scene or press any key to keep typing.' : ctrl.hintMessage;
      const shownHintTone = focusLost ? 'is-retry' : ctrl.hintTone;
      const hintSig = [
        hs,
        compact,
        ctrl.hintKey,
        ctrl.hintFinger,
        shownHintMessage,
        shownHintTone,
        focusLost,
        ctrl.legendVisible,
        ctrl.lesson.focus,
      ].join('|');
      if (force || hintSig !== hudSig.hint) {
        const hCanvas = hintPanel.canvas;
        const hW = compact ? 1024 : 2048;
        const hH = compact ? 250 : 280;
        const hCW = Math.round(hW * hs);
        const hCH = Math.round(hH * hs);
        if (hCanvas.width !== hCW || hCanvas.height !== hCH) {
          hCanvas.width = hCW;
          hCanvas.height = hCH;
        }
        const hCtx = hCanvas.getContext('2d');
        hCtx.setTransform(hs, 0, 0, hs, 0, 0);
        drawHintPanel(hCtx, hW, hH, {
          hintKey: ctrl.hintKey,
          hintFinger: ctrl.hintFinger,
          hintMessage: shownHintMessage,
          hintTone: shownHintTone,
          showLegend: ctrl.legendVisible,
          focusLost,
          compact,
        });
        hintPanel.texture.needsUpdate = true;
        hudSig.hint = hintSig;
      }

      const brandSig = `${hs}|${ctrl.lesson.id}|${ctrl.lesson.title}|${ctrl.totalLessons}|${ctrl.courseTitle}`;
      if (force || brandSig !== hudSig.brand) {
        if (brandPanel.canvas.width !== 1200 * hs) {
          brandPanel.canvas.width = 1200 * hs;
          brandPanel.canvas.height = 240 * hs;
        }
        brandPanel.ctx.setTransform(hs, 0, 0, hs, 0, 0);
        drawBrandPanel(brandPanel.ctx, 1200, 240, {
          lesson: ctrl.lesson,
          totalLessons: ctrl.totalLessons,
          courseTitle: ctrl.courseTitle,
        });
        brandPanel.texture.needsUpdate = true;
        hudSig.brand = brandSig;
      }

      const buttonsSig = `${hs}|${ctrl.soundOn}`;
      if (force || buttonsSig !== hudSig.buttons) {
        buttons.forEach((button) => {
          const active = button.icon === 'sound' ? ctrl.soundOn : true;
          if (button.canvas.width !== 160 * hs) {
            button.canvas.width = 160 * hs;
            button.canvas.height = 160 * hs;
          }
          button.ctx.setTransform(hs, 0, 0, hs, 0, 0);
          drawIconButton(button.ctx, 160, button.icon, { active });
          button.texture.needsUpdate = true;
        });
        hudSig.buttons = buttonsSig;
      }
    }
    paintHud(true);

    /* ---------------------------------------------------------------- */
    /* Layout                                                           */
    /* ---------------------------------------------------------------- */
    function setPanelRect(panel, x, y, width, height) {
      const { vw, vh, ux, uy } = hudMetrics;
      const wu = width * ux;
      const hu = height * uy;
      panel.group.position.set((x + width / 2) * ux - vw / 2, vh / 2 - (y + height / 2) * uy, 0);
      panel.baseX = panel.group.position.x;
      panel.baseY = panel.group.position.y;
      panel.mesh.scale.set(wu, hu, 1);
      if (panel.backingMesh) {
        const geo = new RoundedBoxGeometry(wu + 0.08, hu + 0.08, 0.16, 4, 0.055);
        panel.backingMesh.geometry.dispose();
        panel.backingMesh.geometry = geo;
        panel.backingMesh.position.z = -0.09;
      }
      panel.mesh.userData.cssRect = { x, y, w: width, h: height };
    }

    function layoutHud(width, height) {
      viewportW = width;
      viewportH = height;
      const vh = 2 * HUD_Z * HUD_HALF_TAN;
      const vw = vh * (width / height);
      hudMetrics = { vw, vh, ux: vw / width, uy: vh / height };

      const pad = clamp(width * 0.016, 12, 24);
      const btn = clamp(height * 0.055, 34, 54);
      const gap = Math.max(6, btn * 0.18);
      const rowW = buttons.length * btn + (buttons.length - 1) * gap;
      const topY = Math.max(10, height * 0.014);

      // Phones are too narrow for a brand panel beside the buttons: stack them.
      const brandRoom = width - pad * 2 - rowW - gap;
      const stacked = brandRoom < 250;
      const brandW = stacked ? width - pad * 2 : Math.min(clamp(width * 0.35, 260, 540), brandRoom);
      const brandH = (brandW * 240) / 1200;
      const statsW = stacked ? width - pad * 2 : Math.min(clamp(width * 0.29, 250, 450), width - pad * 2);
      const statsH = (statsW * 190) / 1200;
      const statsX = width - pad - rowW - Math.max(10, width * 0.008) - statsW;
      const sameRow = !stacked && statsX >= pad + brandW + 8;
      const topRowH = Math.max(brandH, btn);
      const centerY = topY + topRowH / 2;

      let btnStartX = width - pad - rowW;
      let topBlockBottom;
      if (stacked) {
        setPanelRect(brandPanel, pad, topY, brandW, brandH);
        const sy = topY + brandH + 8;
        setPanelRect(statsPanel, pad, sy, statsW, statsH);
        const buttonsY = sy + statsH + 8;
        btnStartX = width - pad - rowW;
        topBlockBottom = buttonsY + btn;
        buttons.forEach((button, i) => {
          const bw = btn;
          const bh = btn;
          const x = btnStartX + i * (btn + gap);
          const y = buttonsY;
          const { vw: w2, vh: h2, ux, uy } = hudMetrics;
          const wu = bw * ux;
          const hu = bh * uy;
          button.group.position.set((x + bw / 2) * ux - w2 / 2, h2 / 2 - (y + bh / 2) * uy, 0);
          button.mesh.scale.set(wu, hu, 1);
          button.plate.geometry.dispose();
          button.plate.geometry = new RoundedBoxGeometry(wu + 0.05, hu + 0.05, 0.14, 4, 0.05);
          button.mesh.userData.cssRect = { x, y, w: bw, h: bh };
        });
      } else {
        setPanelRect(brandPanel, pad, centerY - brandH / 2, brandW, brandH);
        if (sameRow) {
          setPanelRect(statsPanel, statsX, centerY - statsH / 2, statsW, statsH);
          topBlockBottom = topY + topRowH;
        } else {
          const sy = topY + brandH + 8;
          setPanelRect(statsPanel, pad, sy, Math.min(statsW, brandW), statsH);
          topBlockBottom = sy + statsH;
        }
      }

      if (!stacked) buttons.forEach((button, i) => {
        const bw = btn;
        const bh = btn;
        const x = btnStartX + i * (btn + gap);
        const y = centerY - bh / 2;
        const { vw: w2, vh: h2, ux, uy } = hudMetrics;
        const wu = bw * ux;
        const hu = bh * uy;
        button.group.position.set((x + bw / 2) * ux - w2 / 2, h2 / 2 - (y + bh / 2) * uy, 0);
        button.mesh.scale.set(wu, hu, 1);
        button.plate.geometry.dispose();
        button.plate.geometry = new RoundedBoxGeometry(wu + 0.05, hu + 0.05, 0.14, 4, 0.05);
        button.mesh.userData.cssRect = { x, y, w: bw, h: bh };
      });

      // Typing board (main lesson text) and hint strip
      const compact = width < 640;
      const typingTop = topBlockBottom + Math.max(8, height * 0.014);
      let typingW = stacked ? width - pad * 2 : Math.min(width - pad * 2, clamp(width * 0.5, 300, 760));
      let hintW = stacked ? width - pad * 2 : Math.min(width - pad * 2, clamp(width * 0.47, 300, 680));
      let typingH = typingW * (compact ? 520 / 2048 : 600 / 2048);
      let hintH = hintW * (compact ? 250 / 1024 : 280 / 2048);
      // Keep the whole HUD stack above the 3D keyboard so the hint strip
      // never covers the keys.
      const hudLimit = height * (stacked ? 0.56 : 0.5);
      const gapY = 6;
      const room = hudLimit - typingTop;
      const needed = typingH + gapY + hintH;
      if (room > 80 && needed > room) {
        const fit = Math.max(0.55, (room - gapY) / (typingH + hintH));
        typingW *= fit;
        hintW *= fit;
        typingH *= fit;
        hintH *= fit;
      }
      setPanelRect(typingPanel, (width - typingW) / 2, typingTop, typingW, typingH);
      const hintTop = typingTop + typingH + gapY;
      setPanelRect(hintPanel, (width - hintW) / 2, hintTop, hintW, hintH);

      // World camera fit
      const aspect = width / height;
      const narrowAspect = aspect < 1.2;
      camera.aspect = aspect;
      camera.fov = narrowAspect ? 36 : 30;
      const radiusForWidth = (narrowAspect ? 23.8 : 33.4) / Math.max(0.4, aspect);
      view.typingRadius = Math.max(22.2, radiusForWidth);
      camera.updateProjectionMatrix();
      hudCam.aspect = aspect;
      hudCam.updateProjectionMatrix();
    }

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      const dpr = window.devicePixelRatio || 1;
      if (dpr !== lastDpr) {
        // Browser zoom or a display change moved the pixel density.
        lastDpr = dpr;
        renderer.setPixelRatio(pixelRatioFor(controlRef.current.quality));
        hudSig.typing = '';
        hudSig.stats = '';
        hudSig.hint = '';
        hudSig.brand = '';
        hudSig.buttons = '';
      }
      renderer.setSize(width, height, false);
      layoutHud(width, height);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    /* ---------------------------------------------------------------- */
    /* Pointer input                                                    */
    /* ---------------------------------------------------------------- */
    const pointer = new THREE.Vector2(-2, -2);
    const raycaster = new THREE.Raycaster();
    let dragging = false;
    let moved = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let hoverDirty = false;
    let pressedButton = null;
    let pressedPanel = false;

    const updatePointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickHud = () => {
      hudScene.updateMatrixWorld(true);
      hudCam.updateMatrixWorld();
      raycaster.setFromCamera(pointer, hudCam);
      const hits = raycaster.intersectObjects(hudTargets, false).filter((hit) => hit.object.parent?.visible !== false);
      return hits.length ? hits[0] : null;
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
      if (controlRef.current.explore || controlRef.current.homeMode) {
        view.hoverKey = null;
        view.hoverButton = null;
        view.hoverPanel = false;
        canvas.classList.remove('is-key-hover', 'is-button-hover');
        return;
      }
      const hudHit = pickHud();
      const button = hudHit?.object.userData.button || null;
      const blocked = Boolean(hudHit);
      view.hoverButton = button;
      view.hoverPanel = blocked && !button;
      if (!blocked && controlRef.current.showKeyboard) {
        view.hoverKey = pickKey();
      } else {
        view.hoverKey = null;
      }
      const key = view.hoverKey;
      canvas.classList.toggle('is-button-hover', Boolean(button));
      canvas.classList.toggle('is-key-hover', Boolean(!button && !blocked && key && key.typeable));
    };

    const triggerButton = (action) => {
      const ctrl = controlRef.current;
      if (action === 'lessons') ctrl.onOpenLessons?.();
      else if (action === 'explore') ctrl.onOpenExplorer?.();
      else if (action === 'audio') ctrl.onOpenAudio?.();
      else if (action === 'restart') ctrl.onRestart?.();
      else if (action === 'sound') ctrl.onToggleSound?.();
      else if (action === 'stats') ctrl.onOpenStats?.();
      else if (action === 'theme') ctrl.onToggleTheme?.();
      else if (action === 'settings') ctrl.onOpenSettings?.();
    };

    // Refocus after the click has fully finished. A plain focus() inside
    // pointerup can be undone by the browser's default mousedown blur.
    let focusTimer = 0;
    const requestFocus = () => {
      controlRef.current.onFocusRequest?.();
      clearTimeout(focusTimer);
      focusTimer = window.setTimeout(() => controlRef.current.onFocusRequest?.(), 35);
    };

    const onPointerDown = (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      updatePointer(event);
      if (controlRef.current.explore) {
        dragging = true;
        moved = false;
        downX = lastX = event.clientX;
        downY = lastY = event.clientY;
        pressedButton = null;
        pressedPanel = false;
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch {
          // Optional.
        }
        canvas.classList.add('is-grabbing');
        return;
      }
      const hudHit = pickHud();
      const button = hudHit?.object.userData.button || null;
      if (button) {
        pressedButton = button;
        return;
      }
      if (hudHit) {
        pressedPanel = true;
        return;
      }
      dragging = true;
      moved = false;
      downX = lastX = event.clientX;
      downY = lastY = event.clientY;
      pressedButton = null;
      pressedPanel = false;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Optional.
      }
      canvas.classList.add('is-grabbing');
      canvas.classList.remove('is-key-hover', 'is-button-hover');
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
          if (controlRef.current.explore) {
            view.exploreYaw -= dx * 0.0052;
            view.exploreEl = clamp(view.exploreEl + dy * 0.0038, 0.06, 1.15);
            camTween = null;
          } else {
            view.userYaw = clamp(view.userYaw - dx * 0.0045, -0.34, 0.34);
            view.userPitch = clamp(view.userPitch + dy * 0.0032, -0.12, 0.14);
          }
        }
      }
      hoverDirty = true;
    };

    const finishPointer = (event, cancelledDrag) => {
      if (pressedButton) {
        updatePointer(event);
        const hudHit = pickHud();
        const button = hudHit?.object.userData.button || null;
        const action = pressedButton.action;
        pressedButton = null;
        if (!cancelledDrag && button && button.action === action) {
          triggerButton(action);
          hoverDirty = true;
        }
        requestFocus();
        return;
      }
      if (pressedPanel) {
        pressedPanel = false;
        if (!cancelledDrag) requestFocus();
        hoverDirty = true;
        return;
      }
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove('is-grabbing');
      try {
        if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore.
      }
      if (!cancelledDrag && !moved && !controlRef.current.explore) {
        updatePointer(event);
        const key = pickKey();
        if (key && key.typeable && controlRef.current.showKeyboard && !controlRef.current.homeMode) {
          onKeyPressRef.current?.(key.key);
        }
      }
      if (!controlRef.current.explore) requestFocus();
      hoverDirty = true;
    };

    const onPointerUp = (event) => finishPointer(event, false);
    const onPointerCancel = (event) => finishPointer(event, true);
    const onPointerLeave = () => {
      if (dragging) return;
      view.hovering = false;
      view.hoverKey = null;
      view.hoverButton = null;
      view.hoverPanel = false;
      hoverDirty = false;
      canvas.classList.remove('is-key-hover', 'is-button-hover');
    };
    const onDoubleClick = () => {
      if (controlRef.current.explore) {
        apiRef.current?.exploreCommand({ type: 'reset' });
        return;
      }
      view.userYaw = 0;
      view.userPitch = 0;
    };
    const onWheel = (event) => {
      if (!controlRef.current.explore) return;
      event.preventDefault();
      view.exploreZoom = clamp(view.exploreZoom * Math.exp(-event.deltaY * 0.0011), 0.62, 1.5);
      camTween = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('dblclick', onDoubleClick);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const onKeyPressRef = { current: null };
    onKeyPressRef.current = onKeyPress;

    apiRef.current = {
      press(char) {
        const info = getKeyInfo(char);
        if (!info) return;
        const key = keyMap.get(info.code);
        if (!key) return;
        key.pressAge = 0;
        key.flash = 1;
      },
      setWorkspace(id) {
        setWorkspace(id);
      },
      setLayout(next) {
        controlRef.current.layout = next;
      },
      setQuality(next) {
        controlRef.current.quality = next;
        lastDpr = window.devicePixelRatio || 1;
        renderer.setPixelRatio(pixelRatioFor(next));
        hudSig.typing = '';
        hudSig.stats = '';
        hudSig.hint = '';
        hudSig.brand = '';
        hudSig.buttons = '';
      },
      setExplore(next) {
        const previous = Boolean(controlRef.current.explore);
        const value = Boolean(next);
        controlRef.current.explore = value;
        if (value === previous) return;
        if (value) {
          const seat = getWorkspace(currentWorkspaceId).seats[0];
          view.exploreYaw = seat.yaw;
          view.exploreEl = seat.el;
          view.exploreZoom = seat.zoom;
          startCamTween(seatGoal(seat), 1.2);
        } else {
          startCamTween(
            { tx: 0, ty: 1.25, tz: -2.65, radius: view.typingRadius || 22.2, yaw: view.userYaw, el: view.baseEl + view.userPitch },
            0.95
          );
        }
        hoverDirty = true;
      },
      exploreCommand(cmd) {
        if (!cmd) return;
        if (cmd.type === 'orbit') {
          view.exploreYaw += cmd.dyaw || 0;
          view.exploreEl = clamp(view.exploreEl + (cmd.dEl || 0), 0.06, 1.15);
          camTween = null;
        } else if (cmd.type === 'zoom') {
          view.exploreZoom = clamp(view.exploreZoom * (cmd.factor || 1), 0.62, 1.5);
          camTween = null;
        } else if (cmd.type === 'seat' || cmd.type === 'reset') {
          const ws = getWorkspace(currentWorkspaceId);
          const seat = cmd.type === 'reset' ? ws.seats[0] : ws.seats[clamp(cmd.index ?? 0, 0, ws.seats.length - 1)];
          view.exploreYaw = seat.yaw;
          view.exploreEl = seat.el;
          view.exploreZoom = seat.zoom;
          startCamTween(seatGoal(seat), 1.05);
        }
      },
    };

    /* ---------------------------------------------------------------- */
    /* Animation                                                        */
    /* ---------------------------------------------------------------- */
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const update = (dt, t) => {
      const ctrl = controlRef.current;
      const exploreMode = Boolean(ctrl.explore);
      const simple = (ctrl.layout || 'standard') !== 'standard';
      const focusMode = ctrl.layout === 'focus';
      const homeMode = Boolean(ctrl.homeMode);

      // HUD visibility: the home hero keeps the brand, key labels and the timer
      // so the keyboard reads as a calm desk, not an empty 3D block.
      brandPanel.group.visible = brandVisible || ctrl.showHint;
      hintPanel.group.visible = ctrl.showHint;
      statsPanel.group.visible = ctrl.showHint;
      typingPanel.group.visible = ctrl.showHint;
      buttons.forEach((button) => {
        button.group.visible = exploreMode;
      });
      const homeWarm = homeMode && !ctrl.calm;
      const targetF = homeWarm
        ? targetFocusMul : 1;
      const dayNow = controlRef.current._dayNow;
      const exposureTarget = focusMode
        ? (dayNow ? 0.74 : 0.64)
        : homeWarm ? (dayNow ? 1.12 : 1.06) : (dayNow ? 1.0 : 1.04);
      renderer.toneMappingExposure += (exposureTarget - renderer.toneMappingExposure) * Math.min(1, dt * 4);

      // Workspace animation, weather and fog. The home hero keeps its own calm
      // weather so the desk stays warm and still.
      const actualWeather = homeMode
        ? 'home'
        : ctrl.weather && ctrl.weather !== 'auto'
          ? ctrl.weather
          : getWorkspace(currentWorkspaceId).weather.default;
      const wind = homeMode ? 0 : actualWeather === 'wind' ? 2.2 : actualWeather === 'rain' ? 1.15 : actualWeather === 'snow' ? 0.35 : actualWeather === 'fog' ? 0.25 : 0.45;
      const still = reduceMotion || ctrl.calm;
      controlRef.current._dayNow = getTheme() === 'day';
      if (!still && workspaceObj?.update) workspaceObj.update(t, dt, { weather: actualWeather, wind });
      if (!still) weatherFx.update(dt, t, { weather: actualWeather, wind });
      const baseFog = workspaceFog ? workspaceFog[controlRef.current._dayNow ? 'day' : 'night'] : null;
      const fogMul = actualWeather === 'fog' ? 2.8 : actualWeather === 'rain' ? 1.3 : actualWeather === 'snow' ? 1.6 : actualWeather === 'home' ? 0.45 : 1;
      const targetFogDensity = (baseFog ? baseFog.density : controlRef.current._dayNow ? 0.009 : 0.016) * fogMul;
      workspaceId = controlRef.current.workspaceId || 'bedroom';

      if (scene.fog?.density !== undefined) scene.fog.density += (targetFogDensity - scene.fog.density) * Math.min(1, dt * 2.2);

      // Explorer shows the room only: hide the keyboard and hands so they do
      // not block the view of the workspace. The home hero keeps the keyboard
      // visible but hides hands so the desk reads like a calm photo.
      rig.visible = ctrl.showKeyboard && !exploreMode;
      if (env.glow) env.glow.visible = false;
      const handsOn = ctrl.showHands && !exploreMode && !ctrl.explore && !homeMode;
      if (handRig) {
        handRig.hands.forEach((hand) => {
          hand.root.visible = handsOn;
          hand.arm.visible = handsOn;
          hand.skeleton.group.visible = handsOn && ctrl.showBones;
        });
      }
      if (!ctrl.showKeyboard || exploreMode) view.hoverKey = null;

      const targetKey = !homeMode && ctrl.guideInfo ? keyMap.get(ctrl.guideInfo.code) || null : null;
      workspaceId = controlRef.current.workspaceId || 'bedroom';

      const shiftKey = !homeMode && ctrl.shiftCode ? keyMap.get(ctrl.shiftCode) || null : null;
      // Keyboard keys
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        // Space and modifier keys never glow or use the highlight.
        const isNext = !homeMode && !ctrl.isError && key === targetKey && key.colored;
        const isWrong = !homeMode && ctrl.isError && key === targetKey;
        const wantHover = isNext ? 1 : 0;
        const wantWrong = isWrong ? 1 : 0;
        key.hover += (wantHover - key.hover) * Math.min(1, dt * 14);
        key.wrong += (wantWrong - key.wrong) * Math.min(1, dt * 16);
        if (key.pressAge < 1) key.pressAge += dt;
        const pressT = key.pressAge < 0.17 ? Math.sin((key.pressAge / 0.17) * Math.PI) : 0;
        key.press = pressT;
        key.flash = Math.max(0, key.flash - dt * 5.2);
        key.group.position.y = key.hover * 0.05 - key.wrong * 0.018 - pressT * 0.11;
        key.topY = KEY_TOP + key.group.position.y;

        const glow = Math.max(key.hover, key.wrong);
        const hovered = view.hoverKey === key && key.typeable && !key.hover && !key.wrong;

        colTmp.copy(key.baseColor);
        if (hovered && key.colored) colTmp.lerp(key.zoneColor, 0.55);
        if (key.hover > 0.001) {
          // The target key shows its full finger colour.
          hovTmp.copy(key.zoneColor);
          colTmp.lerp(hovTmp, key.hover * 0.94);
        }
        if (key.wrong > 0.001) colTmp.lerp(COLOR_CORAL, key.wrong * 0.97);
        if (key.flash > 0) colTmp.lerp(COLOR_FLASH, key.flash * 0.22);
        key.bodyMat.color.copy(colTmp);

        key.bodyMat.emissive.copy(key.baseColor);
        let intensity = 0;
        if (hovered && key.colored) {
          key.bodyMat.emissive.lerp(COLOR_AMBER, 0.55);
          intensity += 0.12;
        }
        if (key.hover > 0.001) {
          // Yellow highlight glow around the finger colour.
          key.bodyMat.emissive.lerp(COLOR_AMBER, key.hover);
          intensity += key.hover * (0.55 + 0.05 * Math.sin(t * 4.2));
        }
        if (key.wrong > 0.001) {
          key.bodyMat.emissive.lerp(COLOR_CORAL, key.wrong);
          intensity += key.wrong * 0.6;
        }
        intensity += key.flash * 0.5;
        // Home hero: slow tap loop on F and J only, off in Calm or reduced motion.
        let homePulse = 0;
        if (homeMode && (key.code === 'KeyF' || key.code === 'KeyJ')) {
          homePulse = still ? 0 : Math.max(0, Math.sin(t * 1.5 + (key.code === 'KeyF' ? 0 : Math.PI)));
          key.bodyMat.emissive.lerp(COLOR_AMBER, 0.3 + homePulse * 0.5);
          intensity += 0.16 + homePulse * 0.3;
          key.group.position.y -= homePulse * 0.018;
          key.topY = KEY_TOP + key.group.position.y;
        }
        key.bodyMat.emissiveIntensity = intensity;
        key.group.scale.setScalar(1 + glow * 0.03 + homePulse * 0.025);

        legTmp.copy(COLOR_LEGEND);
        if (key.wrong > 0.001) legTmp.lerp(COLOR_LEGEND_ERR, key.wrong);
        else if (key.hover > 0.001) legTmp.lerp(COLOR_LEGEND_DARK, key.hover);
        key.legendMat.color.copy(legTmp);
      }

      // Hands + fingers
      const activeFinger = homeMode ? null : ctrl.guideInfo?.finger || null;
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

        const highlightHex = ctrl.mode === 'error' ? accentCoral : accentAmber;
        for (let h = 0; h < handRig.hands.length; h += 1) {
          const hand = handRig.hands[h];
          if (homeMode) {
            // Home hero: only the F and J bumps pulse, so hands and keyboard keep
            // the same calm style as the old render but with a warmer light.
            const def = hand.fingerByKey[hand.side === 'left' ? 'l-index' : 'r-index'];
            const homeLocal = def ? def.localId : -1;
            const hlPulse = still ? 0.4 : 0.5 + 0.5 * Math.sin(t * 1.5 + (hand.side === 'left' ? 0 : Math.PI));
            setHandHighlight(hand, homeLocal, highlightHex, homeLocal >= 0 && hlPulse > 0.55);
            continue;
          }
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

      // Dust from the fallback room, if it is in use.
      const fallbackDust = workspaceObj?.fallback?.dust;
      if (fallbackDust) {
        fallbackDust.position.y = Math.sin(t * 0.22) * 0.08;
        fallbackDust.rotation.y = Math.sin(t * 0.05) * 0.04;
      }

      // World camera: typing overview or free orbit in Workspace Explorer.
      const wsExplore = getWorkspace(currentWorkspaceId).explore;
      const autoYaw = still ? 0 : Math.sin(t * 0.21) * 0.012;
      const parallaxYaw = !exploreMode && !dragging && view.hovering && !still ? view.pointerX * 0.028 : 0;
      const parallaxPitch = !exploreMode && !dragging && view.hovering && !still ? view.pointerY * 0.016 : 0;
      let want;
      if (exploreMode) {
        want = {
          tx: 0,
          ty: wsExplore.targetY,
          tz: wsExplore.targetZ,
          radius: wsExplore.radius / view.exploreZoom,
          yaw: view.exploreYaw,
          el: clamp(view.exploreEl, 0.06, 1.15),
        };
      } else {
        want = {
          tx: 0,
          ty: 1.25,
          tz: -2.65,
          radius: view.typingRadius || 22.2,
          yaw: view.userYaw + autoYaw + parallaxYaw,
          el: clamp(view.baseEl + view.userPitch + parallaxPitch, 0.25, 1.35),
        };
      }
      if (camTween) {
        camTween.t = Math.min(1, camTween.t + dt / camTween.dur);
        const e = easeInOutCubic(camTween.t);
        cam.tx = camTween.from.tx + (camTween.to.tx - camTween.from.tx) * e;
        cam.ty = camTween.from.ty + (camTween.to.ty - camTween.from.ty) * e;
        cam.tz = camTween.from.tz + (camTween.to.tz - camTween.from.tz) * e;
        cam.radius = camTween.from.radius + (camTween.to.radius - camTween.from.radius) * e;
        cam.yaw = camTween.from.yaw + (camTween.to.yaw - camTween.from.yaw) * e;
        cam.el = camTween.from.el + (camTween.to.el - camTween.from.el) * e;
        if (camTween.t >= 1) camTween = null;
      } else {
        const cameraK = Math.min(1, dt * (exploreMode ? 8 : 5));
        cam.tx += (want.tx - cam.tx) * cameraK;
        cam.ty += (want.ty - cam.ty) * cameraK;
        cam.tz += (want.tz - cam.tz) * cameraK;
        cam.radius += (want.radius - cam.radius) * cameraK;
        cam.yaw += (want.yaw - cam.yaw) * cameraK;
        cam.el += (want.el - cam.el) * cameraK;
      }
      const cosEl = Math.cos(cam.el);
      camera.position.set(
        cam.tx + Math.sin(cam.yaw) * cosEl * cam.radius,
        cam.ty + Math.sin(cam.el) * cam.radius,
        cam.tz + Math.cos(cam.yaw) * cosEl * cam.radius
      );
      camera.lookAt(cam.tx, cam.ty, cam.tz);

      // HUD: repaint text when data changes, float gently, react to pointer
      paintHud(false);
      const px = still || !view.hovering ? 0 : view.pointerX;
      const py = still || !view.hovering ? 0 : view.pointerY;
      const bob = still ? 0 : Math.sin(t * 0.9) * 0.012;
      const shiftX = still ? 0 : px * 0.028;
      [typingPanel, hintPanel].forEach((panel) => {
        const tiltK = Math.min(1, dt * 5);
        panel.group.position.y = panel.baseY + (panel === typingPanel ? bob : -bob * 0.6);
        panel.group.position.x = panel.baseX + shiftX * (panel === typingPanel ? 1 : 0.65);
        panel.group.rotation.x += (panel.tiltX + py * 0.012 - panel.group.rotation.x) * tiltK;
        panel.group.rotation.y += (-px * 0.024 - panel.group.rotation.y) * tiltK;
      });
      [brandPanel, statsPanel].forEach((panel) => {
        panel.group.rotation.x += (panel.tiltX + py * 0.01 - panel.group.rotation.x) * Math.min(1, dt * 5);
        panel.group.rotation.y += (-px * 0.018 - panel.group.rotation.y) * Math.min(1, dt * 5);
        panel.group.position.y = panel.baseY + bob * 0.4;
        panel.group.position.x = panel.baseX - shiftX * 0.22;
      });

      buttons.forEach((button) => {
        const isHover = view.hoverButton === button;
        const target = isHover ? 1 : 0;
        button.hover += (target - button.hover) * Math.min(1, dt * 14);
        button.group.scale.setScalar(1 + button.hover * 0.09);
        button.material.color.setRGB(1 + button.hover * 0.35, 1 + button.hover * 0.3, 1 + button.hover * 0.2);
        button.plate.material.emissiveIntensity = 0.3;
      });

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
      renderer.clear();
      renderer.render(scene, camera);
      if (!controlRef.current.explore) {
        renderer.clearDepth();
        renderer.render(hudScene, hudCam);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(focusTimer);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('wheel', onWheel);
      apiRef.current = null;
      destroyed = true;
      workspaceSeq += 1;
      weatherFx.dispose();
      if (workspaceObj) {
        if (workspaceObj.group.parent === scene) scene.remove(workspaceObj.group);
        workspaceObj.dispose?.();
        workspaceObj = null;
      }
      if (hdriRT) {
        hdriRT.dispose();
        hdriRT = null;
      }
      if (handRig) disposeRiggedHands(handRig);
      disposeScene(scene);
      disposeScene(hudScene);
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return (
    <div className="world-mount" ref={mountRef} aria-hidden="true" />
  );
}
