import generated from './library.generated.js';

export const AUDIO_CATEGORIES = generated.categories;
export const AUDIO_TRACKS = generated.tracks;
export const AUDIO_TRACK_MAP = Object.fromEntries(AUDIO_TRACKS.map((track) => [track.id, track]));

export function getAudioTrack(id) {
  return AUDIO_TRACK_MAP[id] || null;
}

export function normalizeAudioTrack(id) {
  return AUDIO_TRACK_MAP[id] ? id : '';
}

export function getCategory(id) {
  return AUDIO_CATEGORIES.find((category) => category.id === id) || null;
}

// Recorded layers that follow the active 3D workspace. Each layer is a gain
// value relative to the environment channel. The procedural bed in
// ambience.js adds room tone, wind and weather on top.
const BASE_SAMPLES = {
  bedroom: [],
  lakeside: [
    { id: 'ocean-waves-1', gain: 0.42 },
    { id: 'ambient-birds', gain: 0.3 },
  ],
  cabin: [
    { id: 'fireplace-1', gain: 0.5 },
    { id: 'forest-2', gain: 0.18 },
  ],
  cafe: [{ id: 'coffee-shop', gain: 0.5 }],
  mountain: [{ id: 'ambient-birds', gain: 0.2 }],
  beach: [{ id: 'ocean-waves-2', gain: 0.5 }],
  garden: [
    { id: 'forest-2', gain: 0.34 },
    { id: 'ambient-birds', gain: 0.28 },
  ],
  office: [],
  library: [],
  cyberpunk: [],
};

const WEATHER_SAMPLES = {
  rain: {
    bedroom: [{ id: 'rain-thunder-1', gain: 0.34 }],
    lakeside: [{ id: 'rain-thunder-2', gain: 0.28 }],
    cafe: [{ id: 'rain-thunder-2', gain: 0.3 }],
    mountain: [],
    beach: [{ id: 'rain-thunder-2', gain: 0.24 }],
    garden: [{ id: 'rain-thunder-1', gain: 0.26 }],
    office: [{ id: 'rain-thunder-1', gain: 0.24 }],
    library: [{ id: 'rain-thunder-1', gain: 0.22 }],
    cyberpunk: [{ id: 'rain-thunder-2', gain: 0.26 }],
  },
  snow: {
    cabin: [{ id: 'forest-2', gain: 0.12 }],
    bedroom: [{ id: 'forest-2', gain: 0.1 }],
    mountain: [{ id: 'forest-2', gain: 0.14 }],
    library: [{ id: 'forest-2', gain: 0.1 }],
  },
};

// Nocturnal layer for night mode. Kept soft indoors and fuller outside.
const NIGHT_SAMPLES = {
  bedroom: [{ id: 'night-crickets', gain: 0.16 }],
  lakeside: [{ id: 'night-crickets', gain: 0.36 }],
  cabin: [{ id: 'night-crickets', gain: 0.16 }],
  beach: [{ id: 'night-crickets', gain: 0.3 }],
  mountain: [{ id: 'night-crickets', gain: 0.2 }],
  garden: [{ id: 'night-crickets', gain: 0.38 }],
};

export function getEnvironmentSamples(workspaceId, weather, theme) {
  const merged = new Map();
  const add = (list) => {
    (list || []).forEach((layer) => {
      if (!AUDIO_TRACK_MAP[layer.id]) return;
      const previous = merged.get(layer.id);
      merged.set(layer.id, { id: layer.id, gain: Math.max(previous?.gain || 0, layer.gain) });
    });
  };
  add(BASE_SAMPLES[workspaceId]);
  add(WEATHER_SAMPLES[weather]?.[workspaceId]);
  if (theme === 'day') {
    // Daytime has no cricket layer.
  } else {
    add(NIGHT_SAMPLES[workspaceId]);
  }
  return [...merged.values()];
}
