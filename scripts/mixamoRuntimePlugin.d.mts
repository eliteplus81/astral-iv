import type { Plugin } from 'vite';

export function mixamoRuntimePlugin(): Plugin;
export function packGlbBufferToApak(
  rawBytes: Uint8Array,
  keyHex: string,
): { packed: Buffer; contentHash: string };
