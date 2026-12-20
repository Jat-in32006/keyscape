// Sources, converts and documents every Focus Audio asset.
// Originals are downloaded to a temp folder, trimmed, faded and re-encoded
// to local MP3 files in public/assets/audio. Nothing is hotlinked at runtime.
//
// Run with:
//   NODE_OPTIONS=--dns-result-order=ipv4first FFMPEG=/path/to/ffmpeg node scripts/fetch-audio.mjs
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const RAW_DIR = path.join(os.tmpdir(), 'keyscape-audio-raw');
const OUT_DIR = path.join(ROOT, 'public/assets/audio');

const CC0 = {
  name: 'CC0 1.0 Universal (Public Domain)',
  url: 'https://creativecommons.org/publicdomain/zero/1.0/',
};
const CC_BY_4 = {
  name: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
  url: 'https://creativecommons.org/licenses/by/4.0/',
};
const BSB_LICENSE_URL = 'https://bigsoundbank.com/licenses.html';

export const CATEGORIES = [
  { id: 'white-noise', name: 'White Noise', blurb: 'Bright, even static for blocking distractions.' },
  { id: 'pink-noise', name: 'Pink Noise', blurb: 'Softer noise with equal energy per octave.' },
  { id: 'brown-noise', name: 'Brown Noise', blurb: 'Deep, warm rumble that masks low sounds.' },
  { id: 'rain-thunder', name: 'Rain & Thunder', blurb: 'Steady rainfall and rolling storms.' },
  { id: 'ocean-waves', name: 'Ocean Waves', blurb: 'Slow surf breaking on an open shore.' },
  { id: 'forest-birds', name: 'Forest & Birds', blurb: 'Woodland air, birdsong and night insects.' },
  { id: 'coffee-shop', name: 'Coffee Shop', blurb: 'Low café chatter and cup clatter.' },
  { id: 'fireplace', name: 'Fireplace', blurb: 'Crackling logs and soft embers.' },
  { id: 'lofi', name: 'Lo-fi Study', blurb: 'Warm, unhurried beats for deep work.' },
  { id: 'ambient-piano', name: 'Ambient Piano', blurb: 'Gentle piano with long, soft tails.' },
  { id: 'calm-electronic', name: 'Calm Electronic', blurb: 'Soft synths and slow, steady pulses.' },
  { id: 'meditation', name: 'Meditation & Atmospheric', blurb: 'Weightless drones and quiet soundscapes.' },
];

function bsb(id, title, file, page, extra = {}) {
  return {
    id,
    title,
    creator: 'Joseph SARDIN',
    sourceName: 'BigSoundBank',
    sourceUrl: `https://bigsoundbank.com/${page}.html`,
    license: CC0,
    licenseUrl: BSB_LICENSE_URL,
    attributionRequired: false,
    attribution: 'Not required. Credit Joseph SARDIN / BigSoundBank is appreciated.',
    commercialUse: 'Yes. CC0 allows commercial use, copying, editing and redistribution, including in web apps.',
    source: { url: `https://bigsoundbank.com/UPLOAD/ogg/${file}.ogg`, ext: 'ogg' },
    ...extra,
  };
}

function oga(id, title, creator, file, page, extra = {}) {
  return {
    id,
    title,
    creator,
    sourceName: 'OpenGameArt.org',
    sourceUrl: `https://opengameart.org/content/${page}`,
    license: CC0,
    licenseUrl: CC0.url,
    attributionRequired: false,
    attribution: 'Not required. Credit the creator if you like.',
    commercialUse: 'Yes. CC0 places the work in the public domain for commercial and non-commercial use.',
    source: { url: `https://opengameart.org/sites/default/files/${file}`, ext: file.split('.').pop() },
    finalUrl: `https://opengameart.org/content/${page}`,
    ...extra,
  };
}

function generated(id, title, color, amplitude) {
  return {
    id,
    category: id,
    title,
    creator: 'Keyscape Audio',
    sourceName: 'Generated locally',
    sourceUrl: 'scripts/fetch-audio.mjs',
    license: CC0,
    licenseUrl: CC0.url,
    attributionRequired: false,
    attribution: 'Not required. Original work generated for Keyscape.',
    commercialUse: 'Yes. Original CC0 work made for this site.',
    source: { generate: color, duration: 45, amplitude },
    isMusic: false,
    loop: true,
    maxSeconds: 45,
    channels: 1,
    bitrate: '72k',
  };
}

const SIGN = (id, title, creator, file, page, extra = {}) =>
  oga(id, title, creator, file, page, { category: 'forest-birds', ...extra });

export const TRACKS = [
  generated('white-noise', 'White Noise', 'white', 0.35),
  generated('pink-noise', 'Pink Noise', 'pink', 0.65),
  generated('brown-noise', 'Brown Noise', 'brown', 0.9),

  bsb('rain-thunder-1', 'Rain and Thunder #1', '0124', 'rain-and-storm-s0124', { category: 'rain-thunder', loop: true, maxSeconds: 80, channels: 2, bitrate: '96k' }),
  bsb('rain-thunder-2', 'Rain and Thunder #2', '0740', 'rain-and-storm-2-s0740', { category: 'rain-thunder', loop: true, maxSeconds: 80, channels: 2, bitrate: '96k' }),
  bsb('thunder-10', 'Thunder #10', '3183', 'thunder-10-s3183', { category: 'rain-thunder', loop: true, maxSeconds: 45, channels: 2, bitrate: '96k' }),

  bsb('ocean-waves-1', 'Small Waves Back to the Ocean', '1047', 'small-waves-back-to-the-ocean-s1047', { category: 'ocean-waves', loop: true, maxSeconds: 80, channels: 2, bitrate: '96k' }),
  bsb('ocean-waves-2', 'Beach: Small Waves', '0265', 'beach-small-waves-s0265', { category: 'ocean-waves', loop: true, maxSeconds: 75, channels: 2, bitrate: '96k' }),

  bsb('forest-2', 'Forest #2', '1348', 'forest-2-s1348', { category: 'forest-birds', loop: true, maxSeconds: 80, channels: 2, bitrate: '96k' }),
  bsb('birds-waking', 'Birds Waking #1', '0222', 'awakening-birds-s0222', { category: 'forest-birds', loop: true, maxSeconds: 75, channels: 2, bitrate: '96k' }),
  bsb('night-crickets', 'Nocturnal Insect #2', '0425', 'song-of-nocturnal-insect-2-s0425', { category: 'forest-birds', loop: true, maxSeconds: 60, channels: 2, bitrate: '96k' }),
  SIGN('ambient-birds', 'Ambient Bird Sounds', 'isaiah658', 'birds-isaiah658_0.ogg', 'ambient-bird-sounds', { loop: true, maxSeconds: 75, channels: 2, bitrate: '96k' }),

  bsb('coffee-shop', 'Coffee Shop at the Capucins', '2561', 'coffee-shop-at-the-capucins-s2561', { category: 'coffee-shop', loop: true, maxSeconds: 75, channels: 2, bitrate: '96k' }),
  bsb('bar-atmosphere', 'Atmosphere Bar #2', '0480', 'atmosphere-bar-2-s0480', { category: 'coffee-shop', loop: true, maxSeconds: 70, channels: 2, bitrate: '96k' }),

  bsb('fireplace-1', 'Fireplace #1', '0030', 'fireplace-1-s0030', { category: 'fireplace', loop: true, maxSeconds: 75, channels: 2, bitrate: '96k' }),
  bsb('fireplace-5', 'Fireplace #5', '2857', 'fireplace-5-s2857', { category: 'fireplace', loop: true, maxSeconds: 60, channels: 2, bitrate: '96k' }),

  oga('chill-lofi-loop', 'Chill Lofi Inspired (Loop Edit)', 'qubodup (original by omfgdude)', 'chilllofir-loop.ogg', 'chill-lofi-inspired-loop-edit', { category: 'lofi', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true, attribution: 'Not required. Optional credit: Chill lofi inspired by omfgdude, loop edit by qubodup.' }),
  oga('lofi-again', 'Lofi Again', 'omfgdude', 'lofiagain_0.ogg', 'lofi-again', { category: 'lofi', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
  oga('vaporware', 'Calm Piano 1 (Vaporware)', 'The Cynic Project (cynicmusic)', '003_Vaporware_1.mp3', 'calm-piano-1-vaporware', { category: 'ambient-piano', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
  oga(
    'early-rain',
    'Early Rain',
    'Pyoescd-Association',
    'Early%20Rain.mp3',
    'early-rain',
    {
      category: 'ambient-piano',
      loop: true,
      maxSeconds: 120,
      channels: 2,
      bitrate: '96k',
      isMusic: true,
      license: CC_BY_4,
      attributionRequired: true,
      attribution: '"Early Rain" by Pyoescd-Association, licensed CC BY 4.0. Edited: trimmed to 120 seconds, faded and re-encoded as MP3.',
      commercialUse: 'Yes, with attribution to the creator and a link to the CC BY 4.0 licence.',
    }
  ),
  oga('lifewave', 'Calm Ambient 3 (Lifewave 2k)', 'The Cynic Project (cynicmusic)', '006_lifeWave2k.mp3', 'calm-ambient-3-lifewave-2k', { category: 'calm-electronic', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
  oga('synthwave-421k', 'Calm Relax 1 (Synthwave 421k)', 'The Cynic Project (cynicmusic)', '007_Synthwave_421k.mp3', 'calm-relax-1-synthwave-421k', { category: 'calm-electronic', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
  oga('dream-ambience', 'Dream Ambience', 'TokyoGeisha', 'Dream%20%28Ambience%29.mp3', 'dream-ambience', { category: 'meditation', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
  oga('somnium', 'Somnium', 'Adiutorium', 'somnium_0.mp3', 'somnium', { category: 'meditation', loop: true, maxSeconds: 120, channels: 2, bitrate: '96k', isMusic: true }),
];

for (const track of TRACKS) {
  if (track.source.generate) {
    track.isMusic = track.isMusic ?? false;
    track.loop = track.loop ?? true;
    track.maxSeconds = track.maxSeconds ?? track.source.duration;
    track.channels = track.channels ?? 1;
    track.bitrate = track.bitrate ?? '72k';
  }
  if (!track.source.generate && track.license === CC0 && !track.finalUrl) {
    track.finalUrl = track.sourceUrl;
  }
  if (!track.finalUrl) track.finalUrl = track.sourceUrl;
}

function run(args) {
  const result = spawnSync(FFMPEG, args, { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed (${result.status}): ${result.stderr || result.stdout}`);
  }
  return result;
}

function probeDuration(file) {
  const result = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const text = `${result.stderr || ''}`;
  const match = text.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return null;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

async function download(track) {
  const ext = track.source.ext || 'mp3';
  const dest = path.join(RAW_DIR, `${track.id}.${ext}`);
  if (track.source.generate || existsSync(dest)) return dest;
  const response = await fetch(track.source.url, {
    headers: { 'User-Agent': 'KeyscapeAudioFetcher/1.0 (+https://typeclub.vercel.app)' },
  });
  if (!response.ok) throw new Error(`${response.status} ${track.source.url}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(dest, buffer);
  console.log(`downloaded ${track.id} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
  return dest;
}

async function build(track) {
  const out = path.join(OUT_DIR, `${track.id}.mp3`);
  const fadeIn = track.isMusic ? 1.2 : 0.8;
  const fadeOut = track.isMusic ? 3.5 : 1.6;
  let inputArgs;
  let clip;
  let duration;
  if (track.source.generate) {
    duration = track.source.duration;
    clip = duration;
    inputArgs = ['-f', 'lavfi', '-i', `anoisesrc=color=${track.source.generate}:duration=${duration}:sample_rate=44100:amplitude=${track.source.amplitude}:seed=4242`];
  } else {
    const raw = await download(track);
    duration = probeDuration(raw);
    if (!duration) throw new Error(`Could not read duration for ${track.id}`);
    clip = Math.min(duration, track.maxSeconds);
    inputArgs = ['-i', raw];
  }
  const fadeOutStart = Math.max(0.1, clip - fadeOut - (clip < 10 ? 0.4 : 0));
  const loudness = track.isMusic ? -18 : track.source.generate ? -23 : -21;
  const filter = `loudnorm=I=${loudness}:TP=-1.5:LRA=8,afade=t=in:st=0:d=${fadeIn},afade=t=out:st=${fadeOutStart.toFixed(2)}:d=${fadeOut}`;
  run([
    '-y', '-hide_banner', '-loglevel', 'error',
    ...inputArgs,
    '-t', String(clip),
    '-af', filter,
    '-ac', String(track.channels || 2),
    '-ar', '44100',
    '-c:a', 'libmp3lame',
    '-b:a', track.bitrate || '96k',
    '-map_metadata', '-1',
    out,
  ]);
  const stats = await readFile(out);
  return { path: out, bytes: stats.length, sourceDuration: duration, seconds: clip };
}

async function main() {
  if (TRACKS.length === 0) throw new Error('No tracks');
  await mkdir(RAW_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const built = {};
  let totalBytes = 0;
  let previousDurations = {};
  try {
    const previous = JSON.parse(await readFile(path.join(OUT_DIR, 'manifest.json'), 'utf8'));
    previousDurations = Object.fromEntries((previous.tracks || []).map((item) => [item.id, item.originalDurationSeconds]));
  } catch {
    // First run: no old manifest.
  }
  for (const track of TRACKS) {
    const out = path.join(OUT_DIR, `${track.id}.mp3`);
    let info = null;
    if (process.env.SKIP_EXISTING && existsSync(out)) {
      // Reuse already converted files when only rebuilding the manifest or filling gaps.
      const outDuration = probeDuration(out);
      if (outDuration) {
        const fileStat = await stat(out);
        info = {
          path: out,
          bytes: fileStat.size,
          sourceDuration: previousDurations[track.id] || outDuration,
          seconds: outDuration,
        };
      }
    }
    if (!info) info = await build(track);
    built[track.id] = info;
    totalBytes += info.bytes;
    console.log(`${track.id}: ${info.seconds.toFixed(0)}s -> ${(info.bytes / 1024).toFixed(0)} KB${process.env.SKIP_EXISTING ? ' (reused)' : ''}`);
  }

  const day = new Date().toISOString().slice(0, 10);
  const manifest = {
    generated: day,
    note: 'All files are stored locally in public/assets/audio. Every original was downloaded from the listed source, then trimmed, faded and encoded to MP3 for this site.',
    categories: CATEGORIES,
    tracks: TRACKS.map((track) => ({
      id: track.id,
      title: track.title,
      category: track.category,
      creator: track.creator,
      sourceName: track.sourceName,
      sourceUrl: track.sourceUrl,
      originalFileUrl: track.source.generate ? null : track.source.url,
      licence: track.license.name,
      licenceUrl: track.licenseUrl,
      attributionRequired: track.attributionRequired,
      attribution: track.attribution,
      commercialUse: track.commercialUse,
      downloadedFile: `/assets/audio/${track.id}.mp3`,
      localPath: `public/assets/audio/${track.id}.mp3`,
      originalDurationSeconds: Math.round(built[track.id].sourceDuration),
      outputDurationSeconds: Math.round(built[track.id].seconds),
      fileBytes: built[track.id].bytes,
      loop: track.loop,
      type: track.isMusic ? 'music' : track.category.endsWith('-noise') || track.category === 'rain-thunder' ? 'noise/nature' : 'ambience',
      edits: track.source.generate ? 'Generated for Keyscape, faded and encoded to MP3.' : 'Trimmed, faded and re-encoded to MP3.',
    })),
  };

  await writeFile(path.join(OUT_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  const lib = {
    generated: day,
    categories: CATEGORIES,
    tracks: manifest.tracks.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      creator: t.creator,
      licence: t.licence,
      licenceUrl: t.licenceUrl,
      attributionRequired: t.attributionRequired,
      attribution: t.attribution,
      sourceName: t.sourceName,
      sourceUrl: t.sourceUrl,
      file: t.downloadedFile,
      seconds: t.outputDurationSeconds,
      bytes: t.fileBytes,
      loop: t.loop,
      type: t.type,
    })),
  };
  await writeFile(path.join(ROOT, 'src/audio/library.generated.js'), `// Generated by scripts/fetch-audio.mjs. Do not edit by hand.\nexport default ${JSON.stringify(lib)};\n`);

  const lines = [
    '# Audio credits and licences',
    '',
    'All Focus Audio files are stored locally in `public/assets/audio/`. No audio is hotlinked at runtime. Every track was downloaded from its original source and edited for this site: it was trimmed, faded in/out and re-encoded to MP3. Generated noise loops were made for Keyscape with FFmpeg and dedicated to CC0.',
    '',
    'Machine-readable records: `public/assets/audio/manifest.json`.',
    '',
    '## Licence summary',
    '',
    '- **CC0 1.0 Universal**: commercial use allowed, no attribution required.',
    '- **CC BY 4.0**: commercial use allowed with credit, a licence link and a note of changes.',
    '- **BigSoundBank**: all sounds used here are CC0; see https://bigsoundbank.com/licenses.html.',
    '- **OpenGameArt.org**: each asset page lists its own licence; only CC0 and CC BY 4.0 files are used here.',
    '',
    '## Tracks',
    '',
    '| Track | Creator | Category | Licence | Commercial use | Attribution | Source | Local file |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...manifest.tracks.map((t) => `| ${t.title} | ${t.creator} | ${t.category} | ${t.licence} | ${t.commercialUse.includes('Yes') ? 'Yes' : t.commercialUse} | ${t.attributionRequired ? t.attribution.replace(/\|/g, '/') : 'Not required'} | [${t.sourceName}](${t.sourceUrl}) | \`${t.localPath}\` |`),
    '',
    '## Required attribution',
    '',
    ...manifest.tracks.filter((t) => t.attributionRequired).map((t) => `- ${t.attribution}`),
    '',
    '## Notes',
    '',
    '- Nothing was downloaded from YouTube, Spotify or any source with unclear permission.',
    '- The CC BY 4.0 track is integrated into the site experience. It is not offered as a standalone download.',
    '- Audio settings, favourites and volumes are kept in the browser only.',
    '',
  ];
  await writeFile(path.join(ROOT, 'AUDIO_CREDITS.md'), lines.join('\n'));
  await rm(RAW_DIR, { recursive: true, force: true });
  console.log(`Done: ${TRACKS.length} tracks, ${(totalBytes / 1024 / 1024).toFixed(1)} MB total.`);
  console.log(`Categories: ${CATEGORIES.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
