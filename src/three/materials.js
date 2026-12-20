// Shared PBR material library. Textures are CC0 files from /assets/textures
// (see ASSETS.md). One copy of each 1K texture is uploaded and reused by every
// workspace. Materials and geometries are owned by one workspace and disposed
// when it is replaced.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import manifest from './materials/manifest.generated.js';

const loader = new THREE.TextureLoader();
const textureCache = new Map();
const pendingTextures = new Map();
const MAP_KEYS = ['diffuse', 'normal', 'roughness', 'ao'];

function fallbackTexture(name) {
  const data = new Uint8Array([190, 190, 190, 255]);
  const texture = new THREE.DataTexture(data, 1, 1);
  texture.name = `${name} (fallback)`;
  texture.needsUpdate = true;
  return texture;
}

function configureTexture(texture, mapKey, anisotropy) {
  const isData = mapKey !== 'diffuse';
  texture.colorSpace = isData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
}

async function loadTexture(asset, mapKey, anisotropy) {
  const key = `${asset}:${mapKey}`;
  if (textureCache.has(key)) return textureCache.get(key);
  if (pendingTextures.has(key)) return pendingTextures.get(key);
  const url = manifest.textures[asset]?.maps?.[mapKey];
  if (!url) {
    const missing = fallbackTexture(key);
    textureCache.set(key, missing);
    return missing;
  }
  const promise = new Promise((resolve) => {
    loader.load(
      url,
      (texture) => {
        configureTexture(texture, mapKey, anisotropy);
        texture.name = key;
        textureCache.set(key, texture);
        resolve(texture);
      },
      undefined,
      (error) => {
        console.warn(`Could not load texture ${url}`, error);
        const fallback = fallbackTexture(key);
        textureCache.set(key, fallback);
        resolve(fallback);
      }
    );
  });
  pendingTextures.set(key, promise);
  return promise;
}

export function assetManifest() {
  return manifest;
}

export class MaterialLibrary {
  constructor({ anisotropy = 8 } = {}) {
    this.anisotropy = anisotropy;
    this.materials = new Map();
  }

  // Wait for every map of every listed PBR set. Repeat calls are cached.
  async need(assets) {
    const list = Array.isArray(assets) ? assets : [assets];
    await Promise.all(
      list.flatMap((asset) =>
        MAP_KEYS.map((mapKey) => loadTexture(asset, mapKey, this.anisotropy))
      )
    );
  }

  get(asset, options = {}) {
    const key = `${asset}|${JSON.stringify(options)}`;
    if (this.materials.has(key)) return this.materials.get(key);
    const texture = (mapKey) => textureCache.get(`${asset}:${mapKey}`);
    const normalScale = options.normalScale ?? 1;
    const common = {
      name: `${asset}:${key.slice(key.indexOf('|') + 1)}`,
      map: texture('diffuse') || null,
      normalMap: texture('normal') || null,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      roughnessMap: texture('roughness') || null,
      aoMap: texture('ao') || null,
      aoMapIntensity: options.ao ?? 0.85,
      color: options.color ?? 0xffffff,
      roughness: options.roughness ?? 1,
      metalness: options.metalness ?? 0,
      envMapIntensity: options.env ?? 1,
      transparent: options.opacity !== undefined && options.opacity < 1,
      opacity: options.opacity ?? 1,
      side: options.side ?? THREE.FrontSide,
      depthWrite: options.depthWrite ?? true,
    };
    const material = options.physical
      ? new THREE.MeshPhysicalMaterial({
          ...common,
          clearcoat: options.clearcoat ?? 0,
          clearcoatRoughness: options.clearcoatRoughness ?? 0.3,
          sheen: options.sheen ?? 0,
          sheenColor: new THREE.Color(options.sheenColor ?? 0xffffff),
          sheenRoughness: options.sheenRoughness ?? 0.7,
          transmission: options.transmission ?? 0,
          thickness: options.thickness ?? 0,
          ior: options.ior ?? 1.5,
          emissive: options.emissive ?? 0x000000,
          emissiveIntensity: options.emissiveIntensity ?? 0,
        })
      : new THREE.MeshStandardMaterial(common);
    if (options.emissive !== undefined && !options.physical) {
      material.emissive = new THREE.Color(options.emissive);
      material.emissiveIntensity = options.emissiveIntensity ?? 1;
    }
    material.userData.asset = asset;
    this.materials.set(key, material);
    return material;
  }

  // Shared plain material (no texture) for glass, metal or glowing parts.
  plain(key, params = {}, physical = false) {
    const cacheKey = `plain|${key}`;
    if (this.materials.has(cacheKey)) return this.materials.get(cacheKey);
    const { physical: wantPhysical, ...rest } = params;
    const material = physical || wantPhysical
      ? new THREE.MeshPhysicalMaterial(rest)
      : new THREE.MeshStandardMaterial(rest);
    this.materials.set(cacheKey, material);
    return material;
  }

  dispose() {
    this.materials.forEach((material) => material.dispose());
    this.materials.clear();
  }
}

export function disposeObject(root) {
  if (!root) return;
  root.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    // Canvas textures are owned by the object. Shared PBR textures are not.
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        if (!material || material.userData?.shared) return;
        Object.keys(material).forEach((key) => {
          const value = material[key];
          if (value?.isTexture && !textureCache.has(value.name)) value.dispose();
        });
        material.dispose?.();
      });
    }
  });
}

export function disposeCanvasTextures(root) {
  const seen = new Set();
  root.traverse((object) => {
    const material = object.material;
    if (!material) return;
    (Array.isArray(material) ? material : [material]).forEach((entry) => {
      if (!entry || seen.has(entry)) return;
      seen.add(entry);
      ['map', 'emissiveMap', 'alphaMap'].forEach((key) => {
        const value = entry[key];
        if (value?.isTexture && !textureCache.has(value.name)) value.dispose();
      });
    });
  });
}

export async function loadHdriEnvironment(url, renderer) {
  const hdr = await new RGBELoader().loadAsync(url);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromEquirectangular(hdr);
  hdr.dispose();
  pmrem.dispose();
  return target;
}
