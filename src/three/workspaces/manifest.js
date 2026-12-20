// Workspace metadata shared by the React UI and the Three.js loaders.
// This file is tiny and sync. The 3D builders live in lazy-loaded modules.

export const DEFAULT_WORKSPACE = 'bedroom';

export const WEATHER_LABELS = {
  auto: 'Auto',
  clear: 'Clear',
  rain: 'Rain',
  snow: 'Snow',
  fog: 'Fog',
  wind: 'Wind',
};

export const VIEW_LAYOUTS = [
  { id: 'standard', label: 'Standard', hint: 'All HUD cards and buttons' },
  { id: 'immersive', label: 'Immersive', hint: 'Text and stats only' },
  { id: 'focus', label: 'Focus', hint: 'Text and stats over a dimmed world' },
];

export const QUALITY_LEVELS = [
  { id: 'low', label: 'Low', hint: 'Integrated graphics' },
  { id: 'balanced', label: 'Balanced', hint: 'Most laptops' },
  { id: 'high', label: 'High', hint: 'Discrete graphics' },
];

export const WORKSPACES = [
  {
    id: 'bedroom',
    name: 'Cozy Bedroom',
    tag: 'After-hours studio',
    blurb: 'A quiet, plant-filled room with soft lamps, warm timber and a window to the night.',
    kind: 'Indoor',
    palette: ['#0b1b18', '#173c34', '#f0b45a', '#92d6bd'],
    weather: { options: ['clear', 'rain', 'snow'], default: 'clear' },
    seats: [
      { id: 'desk', label: 'At the desk', yaw: 0, el: 0.38, zoom: 1 },
      { id: 'window', label: 'By the window', yaw: -0.95, el: 0.3, zoom: 0.84 },
      { id: 'lounge', label: 'From the lounge', yaw: 1.35, el: 0.46, zoom: 0.76 },
    ],
    ambience: { base: 'room', feature: { kind: 'city', x: 0, y: 0.4, z: -0.8 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
  {
    id: 'lakeside',
    name: 'Lakeside Bench',
    tag: 'Still water at dawn',
    blurb: 'A weathered wooden table on a quiet deck. Mist, reeds and open water sit just beyond.',
    kind: 'Outdoor',
    palette: ['#0c2733', '#2d6d78', '#f2c37a', '#84c7b6'],
    weather: { options: ['clear', 'fog', 'rain', 'wind'], default: 'clear' },
    seats: [
      { id: 'deck', label: 'On the deck', yaw: 0, el: 0.34, zoom: 1 },
      { id: 'rail', label: 'At the rail', yaw: -0.62, el: 0.26, zoom: 0.78 },
      { id: 'side', label: 'Under the pine', yaw: 0.9, el: 0.42, zoom: 0.8 },
    ],
    ambience: { base: 'breeze', feature: { kind: 'water', x: 0.2, y: 0.1, z: -0.7 } },
    explore: { radius: 15.2, targetY: 2.4, targetZ: -2.6 },
  },
  {
    id: 'cabin',
    name: 'Forest Cabin',
    tag: 'Firelight and timber',
    blurb: 'Dark plank walls, rough stone and a crackling hearth, with pines outside the window.',
    kind: 'Indoor',
    palette: ['#1a120d', '#4e2c1b', '#ff9d4d', '#cfb38a'],
    weather: { options: ['clear', 'snow', 'fog'], default: 'clear' },
    seats: [
      { id: 'desk', label: 'At the desk', yaw: 0, el: 0.38, zoom: 1 },
      { id: 'hearth', label: 'By the hearth', yaw: -0.8, el: 0.32, zoom: 0.82 },
      { id: 'window', label: 'At the window', yaw: 0.95, el: 0.36, zoom: 0.8 },
    ],
    ambience: { base: 'room', feature: { kind: 'fire', x: -0.55, y: 0.1, z: -0.55 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
  {
    id: 'cafe',
    name: 'Corner Coffee Shop',
    tag: 'Rain on the glass',
    blurb: 'Brick, worn oak and marble. Pendant lamps glow over leather seats and a busy counter.',
    kind: 'Indoor',
    palette: ['#24140e', '#6b3d26', '#ffc06a', '#e9d7bf'],
    weather: { options: ['clear', 'rain'], default: 'rain' },
    seats: [
      { id: 'table', label: 'At the table', yaw: 0, el: 0.36, zoom: 1 },
      { id: 'counter', label: 'Near the counter', yaw: -0.82, el: 0.32, zoom: 0.82 },
      { id: 'window', label: 'Window seat', yaw: 0.9, el: 0.34, zoom: 0.82 },
    ],
    ambience: { base: 'cafe', feature: { kind: 'cafe', x: -0.45, y: 0.1, z: -0.6 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
  {
    id: 'mountain',
    name: 'Mountain Viewpoint',
    tag: 'High above the valley',
    blurb: 'A timber lookout on a rocky ledge. Snowy peaks, drifting cloud and wide open sky.',
    kind: 'Outdoor',
    palette: ['#162538', '#48627e', '#ffd08a', '#dce9f4'],
    weather: { options: ['clear', 'snow', 'fog', 'wind'], default: 'clear' },
    seats: [
      { id: 'lookout', label: 'At the lookout', yaw: 0, el: 0.32, zoom: 1 },
      { id: 'ledge', label: 'On the ledge', yaw: -0.72, el: 0.24, zoom: 0.8 },
      { id: 'summit', label: 'Summit view', yaw: 0.72, el: 0.44, zoom: 0.82 },
    ],
    ambience: { base: 'wind', feature: { kind: 'wind', x: 0.4, y: 0.4, z: -0.6 } },
    explore: { radius: 15.6, targetY: 2.4, targetZ: -2.6 },
  },
  {
    id: 'beach',
    name: 'Beachside Workspace',
    tag: 'Salt air and surf',
    blurb: 'A driftwood desk on warm sand. Waves roll in, palms sway and the horizon glows.',
    kind: 'Outdoor',
    palette: ['#0d3345', '#1f7a90', '#ffb26b', '#f5dfbd'],
    weather: { options: ['clear', 'wind', 'fog', 'rain'], default: 'clear' },
    seats: [
      { id: 'deck', label: 'On the deck', yaw: 0, el: 0.34, zoom: 1 },
      { id: 'shore', label: 'By the shoreline', yaw: -0.68, el: 0.24, zoom: 0.8 },
      { id: 'palms', label: 'Under the palms', yaw: 0.78, el: 0.4, zoom: 0.8 },
    ],
    ambience: { base: 'breeze', feature: { kind: 'water', x: 0.1, y: 0, z: -0.8 } },
    explore: { radius: 15.4, targetY: 2.3, targetZ: -2.6 },
  },
  {
    id: 'garden',
    name: 'Japanese Garden',
    tag: 'Moss, bamboo and still water',
    blurb: 'A timber engawa looks over a koi pond, raked sand, stone lanterns and red maple.',
    kind: 'Outdoor',
    palette: ['#10241f', '#315446', '#e2724f', '#e8d8b8'],
    weather: { options: ['clear', 'rain', 'fog'], default: 'clear' },
    seats: [
      { id: 'engawa', label: 'On the engawa', yaw: 0, el: 0.34, zoom: 1 },
      { id: 'pond', label: 'By the koi pond', yaw: 0.72, el: 0.26, zoom: 0.82 },
      { id: 'maple', label: 'Under the maple', yaw: -0.74, el: 0.4, zoom: 0.82 },
    ],
    ambience: { base: 'garden', feature: { kind: 'water', x: 0.42, y: 0, z: -0.55 } },
    explore: { radius: 15.0, targetY: 2.3, targetZ: -2.6 },
  },
  {
    id: 'office',
    name: 'Modern Office',
    tag: 'Skyline focus',
    blurb: 'Clean concrete, glass and pale stone. A calm high-rise desk with the city far below.',
    kind: 'Indoor',
    palette: ['#0f1b24', '#2c4b5c', '#ffd08f', '#8fd4d4'],
    weather: { options: ['clear', 'rain', 'fog'], default: 'clear' },
    seats: [
      { id: 'desk', label: 'At the desk', yaw: 0, el: 0.38, zoom: 1 },
      { id: 'glass', label: 'At the glass', yaw: -0.88, el: 0.3, zoom: 0.84 },
      { id: 'lounge', label: 'From the lounge', yaw: 1.0, el: 0.42, zoom: 0.8 },
    ],
    ambience: { base: 'office', feature: { kind: 'city', x: 0, y: 0.5, z: -0.8 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
  {
    id: 'library',
    name: 'Grand Library',
    tag: 'Old books and amber light',
    blurb: 'Tall walnut shelves, a gallery rail and brass lamps surround a long reading table.',
    kind: 'Indoor',
    palette: ['#160f0b', '#4a2d1b', '#f2b45c', '#b8d2c4'],
    weather: { options: ['clear', 'rain', 'snow'], default: 'clear' },
    seats: [
      { id: 'table', label: 'At the table', yaw: 0, el: 0.38, zoom: 1 },
      { id: 'gallery', label: 'Under the gallery', yaw: -0.85, el: 0.3, zoom: 0.84 },
      { id: 'window', label: 'By the tall window', yaw: 0.86, el: 0.36, zoom: 0.8 },
    ],
    ambience: { base: 'library', feature: { kind: 'room', x: 0, y: 0.2, z: -0.4 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
  {
    id: 'cyberpunk',
    name: 'Neon Loft',
    tag: 'Rain, neon and glass',
    blurb: 'A high concrete loft above a sleepless city. Cyan and magenta light spill across the desk.',
    kind: 'Indoor',
    palette: ['#080b18', '#1c2450', '#ff3fa4', '#39e6ff'],
    weather: { options: ['rain', 'fog', 'clear'], default: 'rain' },
    seats: [
      { id: 'desk', label: 'At the desk', yaw: 0, el: 0.38, zoom: 1 },
      { id: 'glass', label: 'At the glass', yaw: -0.82, el: 0.28, zoom: 0.84 },
      { id: 'neon', label: 'By the neon wall', yaw: 0.92, el: 0.4, zoom: 0.8 },
    ],
    ambience: { base: 'city', feature: { kind: 'city', x: 0, y: 0.6, z: -0.8 } },
    explore: { radius: 12.2, targetY: 2.1, targetZ: -2.2 },
  },
];

export function getWorkspace(id) {
  return WORKSPACES.find((item) => item.id === id) || WORKSPACES[0];
}

export function normalizeWorkspace(id) {
  return WORKSPACES.some((item) => item.id === id) ? id : DEFAULT_WORKSPACE;
}

export function resolveWeather(workspaceId, weather) {
  const workspace = getWorkspace(workspaceId);
  if (weather && workspace.weather.options.includes(weather)) return weather;
  return workspace.weather.default;
}
