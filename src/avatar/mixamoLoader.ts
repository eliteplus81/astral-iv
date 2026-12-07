import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BodyFormId } from './avatarConfig';
import { getMixamoRuntimeManifest } from './mixamoManifest';
import { unpackRuntimeAsset } from './runtimePackCodec';

type CacheEntry =
  | { status: 'pending'; promise: Promise<GLTF> }
  | { status: 'resolved'; value: GLTF }
  | { status: 'rejected'; error: unknown };

const cache = new Map<string, CacheEntry>();

async function fetchAndParseCharacter(url: string, keyHex: string): Promise<GLTF> {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'same-origin',
    headers: {
      'X-Astral-Client': '1',
    },
  });

  if (!response.ok) {
    throw new Error(`Runtime character pack unavailable (HTTP ${response.status})`);
  }

  const packed = await response.arrayBuffer();
  const unpacked = await unpackRuntimeAsset(packed, keyHex);
  const loader = new GLTFLoader();

  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(unpacked, '', resolve, reject);
  });
}

function getOrStartLoad(bodyForm: BodyFormId): CacheEntry {
  const manifest = getMixamoRuntimeManifest();
  const url = bodyForm === 'masculine' ? manifest.m : manifest.f;
  if (!manifest.available || !url || !manifest.key) {
    return {
      status: 'rejected',
      error: new Error('Compiled Cinema Mocap runtime pack is not present in this build'),
    };
  }

  const existing = cache.get(url);
  if (existing && existing.status !== 'rejected') {
    return existing;
  }

  const entry: CacheEntry = {
    status: 'pending',
    promise: fetchAndParseCharacter(url, manifest.key).then(
      (gltf) => {
        cache.set(url, { status: 'resolved', value: gltf });
        return gltf;
      },
      (err) => {
        cache.set(url, { status: 'rejected', error: err });
        throw err;
      },
    ),
  };
  cache.set(url, entry);
  return entry;
}

export function preloadMixamoCharacter(bodyForm: BodyFormId): void {
  const manifest = getMixamoRuntimeManifest();
  if (!manifest.available) return;
  const entry = getOrStartLoad(bodyForm);
  if (entry.status === 'pending') {
    entry.promise.catch(() => {
      // Handled gracefully by AvatarErrorBoundary on render
    });
  }
}

export function useMixamoCharacter(bodyForm: BodyFormId): GLTF {
  const entry = getOrStartLoad(bodyForm);
  if (entry.status === 'resolved') {
    return entry.value;
  }
  if (entry.status === 'rejected') {
    throw entry.error;
  }
  throw entry.promise;
}
