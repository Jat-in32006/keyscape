// Procedural ambient bed plus recorded environment loops. The procedural
// layers supply room tone, wind, water, fire and weather colour. The recorded
// loops (workspace samples from the Focus Audio library) add real ocean,
// birds, café, fire and nocturnal insect beds. Only active loops are fetched.

const BASE = {
  room: [{ type: 'lowpass', freq: 250, gain: 0.032, q: 0.6 }, { type: 'bandpass', freq: 520, gain: 0.011, q: 0.8 }],
  library: [{ type: 'lowpass', freq: 200, gain: 0.03, q: 0.6 }],
  office: [{ type: 'lowpass', freq: 175, gain: 0.035, q: 0.7 }, { type: 'highpass', freq: 2600, gain: 0.006 }],
  breeze: [{ type: 'bandpass', freq: 540, gain: 0.052, q: 0.6, lfo: [0.13, 0.022] }, { type: 'highpass', freq: 2200, gain: 0.01 }],
  wind: [{ type: 'bandpass', freq: 420, gain: 0.075, q: 0.5, lfo: [0.17, 0.035] }],
  cafe: [{ type: 'lowpass', freq: 1050, gain: 0.035, q: 0.5, lfo: [0.4, 0.01] }],
  city: [{ type: 'lowpass', freq: 150, gain: 0.05, q: 0.6, lfo: [0.11, 0.015] }],
  garden: [{ type: 'bandpass', freq: 1300, gain: 0.02, q: 0.7 }, { type: 'highpass', freq: 3200, gain: 0.006 }],
};

const FEATURES = {
  water: [{ type: 'lowpass', freq: 680, gain: 0.09, q: 0.6, lfo: [0.23, 0.032] }, { type: 'bandpass', freq: 1600, gain: 0.022, q: 0.8 }],
  fire: [{ type: 'bandpass', freq: 310, gain: 0.05, q: 0.5, lfo: [2.7, 0.024] }, { type: 'bandpass', freq: 1800, gain: 0.012, q: 0.7, lfo: [5.3, 0.006] }],
  cafe: [{ type: 'bandpass', freq: 470, gain: 0.045, q: 0.5, lfo: [0.37, 0.018] }, { type: 'bandpass', freq: 1200, gain: 0.014, q: 0.8 }],
  city: [{ type: 'lowpass', freq: 230, gain: 0.05, q: 0.6, lfo: [0.09, 0.014] }],
  wind: [{ type: 'bandpass', freq: 560, gain: 0.075, q: 0.5, lfo: [0.21, 0.034] }],
  room: [{ type: 'lowpass', freq: 350, gain: 0.026, q: 0.5 }],
};

const WEATHER = {
  rain: [{ type: 'highpass', freq: 1250, gain: 0.04, q: 0.5, lfo: [0.31, 0.008] }, { type: 'bandpass', freq: 2600, gain: 0.016, q: 0.5 }],
  wind: [{ type: 'bandpass', freq: 480, gain: 0.055, q: 0.45, lfo: [0.19, 0.03] }],
  snow: [{ type: 'lowpass', freq: 300, gain: 0.014, q: 0.5 }],
  fog: [{ type: 'lowpass', freq: 220, gain: 0.012, q: 0.5 }],
};

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));

function sceneSignature(scene) {
  if (!scene) return '';
  return JSON.stringify({
    enabled: Boolean(scene.enabled),
    base: scene.base,
    feature: scene.feature?.kind || '',
    weather: scene.weather || '',
    samples: (scene.samples || []).map((layer) => `${layer.id}:${layer.gain}`),
  });
}

export function createAmbience() {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let nodes = [];
  let sampleLayers = [];
  let current = null;
  let running = false;
  let seq = 0;
  let lastSig = null;
  const bufferCache = new Map();
  const pendingBuffers = new Map();

  function makeNoise() {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 987654321;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 4294967296) * 2 - 1;
    }
    return buffer;
  }

  function addNoiseLayer(spec, destination) {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = spec.type;
    filter.frequency.value = spec.freq;
    filter.Q.value = spec.q || 0.7;
    const gain = ctx.createGain();
    gain.gain.value = spec.gain;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    if (spec.lfo) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = spec.lfo[0];
      const depth = ctx.createGain();
      depth.gain.value = spec.lfo[1];
      lfo.connect(depth);
      depth.connect(gain.gain);
      lfo.start();
      nodes.push(lfo);
    }
    source.start();
    nodes.push(source);
  }

  function stopLayers() {
    nodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // The node may already be stopped.
      }
      try {
        node.disconnect();
      } catch {
        // Ignore.
      }
    });
    nodes = [];
  }

  function fadeOutSamples(seconds = 0.6) {
    if (!ctx) {
      sampleLayers = [];
      return;
    }
    const now = ctx.currentTime;
    sampleLayers.forEach(({ source, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + seconds);
        source.stop(now + seconds + 0.05);
      } catch {
        // Ignore nodes that have already stopped.
      }
    });
    sampleLayers = [];
  }

  function loadSampleBuffer(id) {
    if (bufferCache.has(id)) return Promise.resolve(bufferCache.get(id));
    if (pendingBuffers.has(id)) return pendingBuffers.get(id);
    if (!ctx) return Promise.resolve(null);
    const activeCtx = ctx;
    const promise = fetch(`/assets/audio/${id}.mp3`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => activeCtx.decodeAudioData(data))
      .then((buffer) => {
        bufferCache.set(id, buffer);
        pendingBuffers.delete(id);
        return buffer;
      })
      .catch((error) => {
        pendingBuffers.delete(id);
        console.warn(`Could not load environment sound "${id}"`, error);
        return null;
      });
    pendingBuffers.set(id, promise);
    return promise;
  }

  function startSampleLayers(mySeq) {
    const layers = current?.samples || [];
    layers.forEach((layer) => {
      loadSampleBuffer(layer.id).then((buffer) => {
        if (!buffer || mySeq !== seq || !ctx || !master || !current?.enabled) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(clamp01(layer.gain), now + 1.6);
        source.connect(gain);
        gain.connect(master);
        try {
          source.start(now);
        } catch {
          return;
        }
        sampleLayers.push({ source, gain });
      });
    });
  }

  function applyVolume() {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const level = current && current.enabled ? 0.5 * clamp01(current.volume ?? 0.7) : 0;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(level, now, 0.16);
  }

  function build() {
    if (!ctx || !master) return;
    seq += 1;
    const mySeq = seq;
    lastSig = sceneSignature(current);
    stopLayers();
    fadeOutSamples(0.7);

    if (!current || !current.enabled) {
      applyVolume();
      return;
    }

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0.5 * clamp01(current.volume ?? 0.7), now, 0.32);

    const baseSpecs = BASE[current.base] || BASE.room;
    baseSpecs.forEach((spec) => addNoiseLayer(spec, master));

    const weather = current.weather === 'wind' ? 'wind' : current.weather;
    if (WEATHER[weather]) WEATHER[weather].forEach((spec) => addNoiseLayer(spec, master));

    const feature = current.feature;
    if (feature?.kind) {
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 1.2;
      panner.maxDistance = 30;
      panner.rolloffFactor = 1.1;
      const x = (feature.x ?? 0) * 5;
      const y = (feature.y ?? 0.2) * 3;
      const z = (feature.z ?? -0.5) * 5;
      if (panner.positionX) {
        panner.positionX.value = x;
        panner.positionY.value = y;
        panner.positionZ.value = z;
      } else {
        panner.setPosition(x, y, z);
      }
      panner.connect(master);
      (FEATURES[feature.kind] || FEATURES.room).forEach((spec) => addNoiseLayer(spec, panner));
    }

    if (ctx.listener.positionX) {
      ctx.listener.positionX.value = 0;
      ctx.listener.positionY.value = 0;
      ctx.listener.positionZ.value = 0;
    }

    startSampleLayers(mySeq);
  }

  function ensureStarted() {
    try {
      if (!running) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!ctx) {
          ctx = new AudioCtor();
          master = ctx.createGain();
          master.gain.value = 0;
          master.connect(ctx.destination);
          noiseBuffer = makeNoise();
        }
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        running = true;
        build();
        return;
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch {
      // Audio is optional. Ignore blocked audio contexts.
    }
  }

  function setScene(scene) {
    current = scene;
    if (!running) return;
    const sig = sceneSignature(scene);
    if (sig !== lastSig) build();
    else applyVolume();
  }

  function setVolume(value) {
    if (!current) return;
    current = { ...current, volume: value };
    applyVolume();
  }

  function dispose() {
    seq += 1;
    stopLayers();
    fadeOutSamples(0.2);
    sampleLayers = [];
    bufferCache.clear();
    pendingBuffers.clear();
    if (ctx) ctx.close().catch(() => {});
    ctx = null;
    master = null;
    noiseBuffer = null;
    running = false;
    lastSig = null;
  }

  return { ensureStarted, setScene, setVolume, dispose, isRunning: () => running };
}
