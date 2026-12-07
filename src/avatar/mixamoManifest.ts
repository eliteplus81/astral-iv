export interface MixamoRuntimeManifest {
  readonly available: boolean;
  readonly m: string | null;
  readonly f: string | null;
  readonly key: string;
}

const UNAVAILABLE_MANIFEST: MixamoRuntimeManifest = {
  available: false,
  m: null,
  f: null,
  key: '',
};

let overrideManifest: MixamoRuntimeManifest | null = null;

export function setMixamoRuntimeManifestOverride(manifest: MixamoRuntimeManifest | null): void {
  overrideManifest = manifest;
}

export function getMixamoRuntimeManifest(): MixamoRuntimeManifest {
  if (overrideManifest) {
    return overrideManifest;
  }
  if (typeof __ASTRAL_MOCAP_MANIFEST__ !== 'undefined' && __ASTRAL_MOCAP_MANIFEST__) {
    return __ASTRAL_MOCAP_MANIFEST__;
  }
  return UNAVAILABLE_MANIFEST;
}

export function isMixamoRuntimeAvailable(): boolean {
  const m = getMixamoRuntimeManifest();
  return Boolean(m.available && m.m && m.f && m.key);
}
