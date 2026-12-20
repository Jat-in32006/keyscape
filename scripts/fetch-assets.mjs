// Downloads the CC0 Poly Haven assets used by the Workspace Explorer.
// Run with: NODE_OPTIONS=--dns-result-order=ipv4first node scripts/fetch-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const MAPS = [
  ['diffuse', 'Diffuse'],
  ['normal', 'nor_gl'],
  ['roughness', 'Rough'],
  ['ao', 'AO'],
];

// id -> { environments, note }
const TEXTURES = {
  wood_floor: { environments: ['bedroom', 'cafe', 'library', 'cabin'], note: 'Interior timber floors' },
  old_wood_floor: { environments: ['lakeside', 'garden', 'beach', 'cabin'], note: 'Weathered decks and benches' },
  wood_table_001: { environments: ['bedroom', 'cafe', 'library', 'cyberpunk', 'office', 'cabin', 'mountain', 'garden'], note: 'Desk and table tops' },
  dark_wooden_planks: { environments: ['cabin', 'library', 'cyberpunk'], note: 'Timber walls and shelving' },
  painted_plaster_wall: { environments: ['bedroom', 'cafe', 'office'], note: 'Painted plaster walls' },
  rough_linen: { environments: ['bedroom', 'cabin', 'office'], note: 'Bedding, curtains and cushions' },
  brown_leather: { environments: ['cafe', 'library', 'cabin', 'cyberpunk'], note: 'Leather seating and books' },
  marble_01: { environments: ['cafe', 'office', 'library'], note: 'Counters and desk inlays' },
  leafy_grass: { environments: ['lakeside', 'garden', 'mountain', 'cabin'], note: 'Grass, moss and planting' },
  dark_rock: { environments: ['lakeside', 'mountain', 'garden', 'beach', 'cabin'], note: 'Boulders and mountain faces' },
  snow_02: { environments: ['mountain', 'cabin', 'bedroom', 'office', 'library'], note: 'Snow caps and wintry ground' },
  coast_sand_01: { environments: ['beach', 'garden'], note: 'Beach and raked garden sand' },
  bark_brown_02: { environments: ['lakeside', 'cabin', 'mountain', 'beach', 'garden'], note: 'Tree trunks and logs' },
  clay_roof_tiles: { environments: ['cabin', 'cafe'], note: 'Exterior roof tiles' },
  brick_wall_001: { environments: ['cafe', 'bedroom', 'cyberpunk'], note: 'Exposed brick walls' },
  concrete_floor_worn_001: { environments: ['office', 'cyberpunk'], note: 'Concrete floors and walls' },
};

const HDRIS = {
  studio_small_09: { environments: ['bedroom', 'cafe', 'library', 'cabin', 'office', 'cyberpunk'], use: 'Interior reflections' },
  kloppenheim_06: { environments: ['lakeside', 'mountain', 'beach', 'garden'], use: 'Daylight outdoor reflections' },
  rogland_moonlit_night: { environments: ['lakeside', 'mountain', 'beach', 'garden'], use: 'Moonlit outdoor reflections' },
};

const LICENSE = 'CC0 1.0 Universal (Public Domain)';
const SOURCE = 'Poly Haven';

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

async function download(url, dest) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buffer);
  return buffer.length;
}

async function main() {
  const manifest = { generated: new Date().toISOString().slice(0, 10), source: SOURCE, license: LICENSE, textures: {}, hdris: {} };
  let total = 0;

  for (const [id, info] of Object.entries(TEXTURES)) {
    const files = await getJson(`https://api.polyhaven.com/files/${id}`);
    const entry = { id, name: '', sourceUrl: `https://polyhaven.com/a/${id}`, license: LICENSE, resolution: '1K (1024 px JPG)', maps: {}, environments: info.environments, note: info.note };
    for (const [key, apiName] of MAPS) {
      const url = files[apiName]?.['1k']?.jpg?.url;
      if (!url) throw new Error(`Missing ${apiName} for ${id}`);
      const dest = path.join(ROOT, 'public/assets/textures', id, `${key}.jpg`);
      const bytes = await download(url, dest);
      total += bytes;
      entry.maps[key] = `/assets/textures/${id}/${key}.jpg`;
    }
    manifest.textures[id] = entry;
    console.log(`texture ${id} ok`);
  }

  for (const [id, info] of Object.entries(HDRIS)) {
    const url = `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/${id}_1k.hdr`;
    const dest = path.join(ROOT, 'public/assets/hdri', `${id}_1k.hdr`);
    const bytes = await download(url, dest);
    total += bytes;
    manifest.hdris[id] = { id, name: id.replace(/_/g, ' '), sourceUrl: `https://polyhaven.com/a/${id}`, license: LICENSE, resolution: '1K HDR', file: `/assets/hdri/${id}_1k.hdr`, environments: info.environments, use: info.use };
    console.log(`hdri ${id} ok (${bytes} bytes)`);
  }

  // Metadata such as real names and authors comes from the public Poly Haven API.
  const [texMeta, hdriMeta] = await Promise.all([
    getJson('https://api.polyhaven.com/assets?t=textures'),
    getJson('https://api.polyhaven.com/assets?t=hdris'),
  ]);
  for (const id of Object.keys(manifest.textures)) {
    manifest.textures[id].name = texMeta[id]?.name || id;
    manifest.textures[id].authors = Object.keys(texMeta[id]?.authors || {});
    manifest.textures[id].realWorldSizeMm = Math.round((texMeta[id]?.dimensions?.[0] || 0) * 1000);
  }
  for (const id of Object.keys(manifest.hdris)) {
    manifest.hdris[id].name = hdriMeta[id]?.name || id;
    manifest.hdris[id].authors = Object.keys(hdriMeta[id]?.authors || {});
    manifest.hdris[id].categories = hdriMeta[id]?.categories || [];
  }

  await mkdir(path.join(ROOT, 'public/assets'), { recursive: true });
  await mkdir(path.join(ROOT, 'src/three/materials'), { recursive: true });
  const json = JSON.stringify(manifest, null, 2);
  await writeFile(path.join(ROOT, 'public/assets/manifest.json'), json);
  await writeFile(path.join(ROOT, 'src/three/materials/manifest.generated.js'), `// Generated by scripts/fetch-assets.mjs\nexport default ${json};\n`);

  const lines = [
    '# Asset manifest',
    '',
    `All downloaded textures and HDRIs are ${LICENSE} from ${SOURCE}. Normal maps use the OpenGL (+Y) convention, which matches Three.js.`,
    '',
    '## PBR texture sets (1K JPG: diffuse, normal, roughness, AO)',
    '',
    '| Asset | Source | Real size | Used in | Maps |',
    '| --- | --- | --- | --- | --- |',
    ...Object.values(manifest.textures).map((t) => `| ${t.name} (\`${t.id}\`) | [source](${t.sourceUrl}) | ${t.realWorldSizeMm} mm | ${t.environments.join(', ')} | ${Object.values(t.maps).map((m) => `\`${m.split('/').pop()}\``).join(', ')} |`),
    '',
    '## HDRI lighting (1K Radiance HDR)',
    '',
    '| Asset | Source | Used in | Purpose |',
    '| --- | --- | --- | --- |',
    ...Object.values(manifest.hdris).map((h) => `| ${h.name} (\`${h.id}\`) | [source](${h.sourceUrl}) | ${h.environments.join(', ')} | ${h.use} |`),
    '',
    '## Procedural assets',
    '',
    '- Water surface normal map: deterministic Gerstner-style wave sum generated in `src/three/water.js`. No external texture is used.',
    '- Keyboard legends, posters, screens, chalkboards and menu art: local canvas painting.',
    '- Hand models: existing WebXR generic-hand GLB files in `public/models/`.',
  ];
  await writeFile(path.join(ROOT, 'ASSETS.md'), `${lines.join('\n')}\n`);
  console.log(`done: ${(total / 1024 / 1024).toFixed(1)} MB downloaded`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
