const HEADER_BYTES = 32;
const PACK_VERSION = 1;
const PACK_FLAG_GZIP = 1;
const GLB_MAGIC_LE = 0x46546c67; // 'glTF'

export function computeFnv1a32(bytes: Uint8Array): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function hexToBytes(hex: string): Uint8Array {
  const len = Math.floor(hex.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16) & 0xff;
  }
  return out;
}

function deriveStreamSeed(keyHex: string, nonce: Uint8Array): number {
  let s0 = 0x9e3779b9;
  let s1 = 0x85ebca6b;
  const keyBytes = hexToBytes(keyHex);
  const keyLen = Math.max(1, keyBytes.length);
  for (let i = 0; i < keyBytes.length; i++) {
    s0 = Math.imul(s0 ^ keyBytes[i], 0x27d4eb2d) >>> 0;
    s1 = Math.imul(s1 ^ keyBytes[(i + 7) % keyLen], 0x165667b1) >>> 0;
  }
  for (let i = 0; i < nonce.length; i++) {
    s0 = Math.imul(s0 ^ nonce[i], 0x85ebca6b) >>> 0;
    s1 = Math.imul(s1 ^ nonce[nonce.length - 1 - i], 0xc2b2ae35) >>> 0;
  }
  return ((s0 ^ ((s1 << 13) | (s1 >>> 19))) >>> 0) || 0x6d2b79f5;
}

export function applyRuntimeMask(payload: Uint8Array, keyHex: string, nonce: Uint8Array): Uint8Array {
  const out = new Uint8Array(payload.length);
  let state = deriveStreamSeed(keyHex, nonce);
  for (let i = 0; i < payload.length; i++) {
    state ^= (state << 13) >>> 0;
    state ^= state >>> 17;
    state ^= (state << 5) >>> 0;
    const maskByte = (state ^ nonce[i & 15] ^ ((i * 31) & 0xff)) & 0xff;
    out[i] = payload[i] ^ maskByte;
  }
  return out;
}

async function gunzipBytes(compressed: Uint8Array): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser does not support DecompressionStream');
  }
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

/**
 * Unpacks an Astral IV compiled runtime character container (AIVP v1 `.apak`)
 * directly into an in-memory glTF binary ArrayBuffer for `GLTFLoader.parse()`.
 */
export async function unpackRuntimeAsset(
  packedBuffer: ArrayBuffer,
  keyHex: string,
): Promise<ArrayBuffer> {
  if (packedBuffer.byteLength <= HEADER_BYTES) {
    throw new Error('Runtime character package is truncated');
  }

  const view = new DataView(packedBuffer);
  if (
    view.getUint8(0) !== 0x41 || // 'A'
    view.getUint8(1) !== 0x49 || // 'I'
    view.getUint8(2) !== 0x56 || // 'V'
    view.getUint8(3) !== 0x50    // 'P'
  ) {
    throw new Error('Invalid runtime character package header');
  }

  const version = view.getUint8(4);
  const flags = view.getUint8(5);
  if (version !== PACK_VERSION || flags !== PACK_FLAG_GZIP) {
    throw new Error(`Unsupported runtime character package format (v${version}, flags=${flags})`);
  }

  const expectedLength = view.getUint32(8, true);
  const expectedChecksum = view.getUint32(12, true);
  const nonce = new Uint8Array(packedBuffer, 16, 16);
  const maskedPayload = new Uint8Array(packedBuffer, HEADER_BYTES);

  const gzipPayload = applyRuntimeMask(maskedPayload, keyHex, nonce);
  const rawBuffer = await gunzipBytes(gzipPayload);

  if (rawBuffer.byteLength !== expectedLength) {
    throw new Error(`Runtime package size mismatch (${rawBuffer.byteLength} !== ${expectedLength})`);
  }

  const rawBytes = new Uint8Array(rawBuffer);
  const actualChecksum = computeFnv1a32(rawBytes);
  if (actualChecksum !== expectedChecksum) {
    throw new Error('Runtime package integrity check failed');
  }

  if (rawBuffer.byteLength < 12 || new DataView(rawBuffer).getUint32(0, true) !== GLB_MAGIC_LE) {
    throw new Error('Unpacked runtime payload is not a valid binary scene');
  }

  return rawBuffer;
}
