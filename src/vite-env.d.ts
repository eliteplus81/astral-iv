/// <reference types="vite/client" />

interface AstralMocapManifest {
  readonly available: boolean;
  readonly m: string | null;
  readonly f: string | null;
  readonly key: string;
}

declare const __ASTRAL_MOCAP_MANIFEST__: AstralMocapManifest;
