// Lazy workspace loader. Each group of scenes is a separate JS chunk.
// PBR sets for a scene are only fetched when that scene is built.
import { MaterialLibrary, assetManifest, disposeObject } from '../materials.js';
import { getWorkspace, normalizeWorkspace } from './manifest.js';

const LOADERS = {
  bedroom: () => import('./interiorsA.js').then((m) => m.INTERIORS_A.bedroom),
  cafe: () => import('./interiorsA.js').then((m) => m.INTERIORS_A.cafe),
  office: () => import('./interiorsA.js').then((m) => m.INTERIORS_A.office),
  cabin: () => import('./interiorsB.js').then((m) => m.INTERIORS_B.cabin),
  library: () => import('./interiorsB.js').then((m) => m.INTERIORS_B.library),
  cyberpunk: () => import('./interiorsC.js').then((m) => m.INTERIORS_C.cyberpunk),
  lakeside: () => import('./outdoorsA.js').then((m) => m.OUTDOORS_A.lakeside),
  beach: () => import('./outdoorsA.js').then((m) => m.OUTDOORS_A.beach),
  mountain: () => import('./outdoorsB.js').then((m) => m.OUTDOORS_B.mountain),
  garden: () => import('./outdoorsB.js').then((m) => m.OUTDOORS_B.garden),
};

export async function buildWorkspace(id, { day, quality = 'balanced' } = {}) {
  const workspace = getWorkspace(normalizeWorkspace(id));
  const loader = LOADERS[workspace.id];
  if (!loader) throw new Error(`Unknown workspace: ${workspace.id}`);
  const lib = new MaterialLibrary({ anisotropy: quality === 'low' ? 2 : 8 });
  try {
    const builder = await loader();
    const built = await builder({ lib, day, quality, workspace });
    return {
      ...built,
      id: workspace.id,
      dispose() {
        disposeObject(built.group);
        lib.dispose();
      },
    };
  } catch (error) {
    lib.dispose();
    throw error;
  }
}

export function getWorkspaceHdri(workspace, day) {
  const manifest = assetManifest();
  if (workspace.kind === 'Outdoor') {
    return manifest.hdris[day ? 'kloppenheim_06' : 'rogland_moonlit_night']?.file || null;
  }
  return manifest.hdris.studio_small_09?.file || null;
}
