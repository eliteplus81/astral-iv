import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PACK_MAGIC = Buffer.from('AIVP', 'ascii');
const PACK_VERSION = 1;
const PACK_FLAG_GZIP = 1;
const HEADER_BYTES = 32;

const SOURCE_FILES = {
  m: 'astral_mixamo_m.glb',
  f: 'astral_mixamo_f.glb',
};

function computeFnv1a32(bytes) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function deriveStreamSeed(keyHex, nonce) {
  let s0 = 0x9e3779b9;
  let s1 = 0x85ebca6b;
  const keyBytes = Buffer.from(keyHex, 'hex');
  for (let i = 0; i < keyBytes.length; i++) {
    s0 = Math.imul(s0 ^ keyBytes[i], 0x27d4eb2d) >>> 0;
    s1 = Math.imul(s1 ^ keyBytes[(i + 7) % keyBytes.length], 0x165667b1) >>> 0;
  }
  for (let i = 0; i < nonce.length; i++) {
    s0 = Math.imul(s0 ^ nonce[i], 0x85ebca6b) >>> 0;
    s1 = Math.imul(s1 ^ nonce[nonce.length - 1 - i], 0xc2b2ae35) >>> 0;
  }
  return (s0 ^ ((s1 << 13) | (s1 >>> 19))) >>> 0 || 0x6d2b79f5;
}

function applyRuntimeMask(payload, keyHex, nonce) {
  const out = Buffer.allocUnsafe(payload.length);
  let state = deriveStreamSeed(keyHex, nonce);
  for (let i = 0; i < payload.length; i++) {
    // Fast deterministic xorshift32 keystream matching src/avatar/runtimePackCodec.ts
    state ^= (state << 13) >>> 0;
    state ^= state >>> 17;
    state ^= (state << 5) >>> 0;
    const maskByte = (state ^ nonce[i & 15] ^ ((i * 31) & 0xff)) & 0xff;
    out[i] = payload[i] ^ maskByte;
  }
  return out;
}

export function packGlbBufferToApak(rawBytes, keyHex) {
  const rawHash = crypto.createHash('sha256').update(rawBytes).digest();
  const nonce = crypto
    .createHash('sha256')
    .update('astral-iv-runtime-v1:')
    .update(rawHash)
    .digest()
    .subarray(0, 16);

  const gzipped = zlib.gzipSync(rawBytes, { level: 9 });
  const masked = applyRuntimeMask(gzipped, keyHex, nonce);
  const checksum = computeFnv1a32(rawBytes);

  const header = Buffer.alloc(HEADER_BYTES);
  PACK_MAGIC.copy(header, 0);
  header.writeUInt8(PACK_VERSION, 4);
  header.writeUInt8(PACK_FLAG_GZIP, 5);
  header.writeUInt16LE(0, 6);
  header.writeUInt32LE(rawBytes.length >>> 0, 8);
  header.writeUInt32LE(checksum >>> 0, 12);
  nonce.copy(header, 16);

  const packed = Buffer.concat([header, masked]);
  const contentHash = crypto.createHash('sha256').update(packed).digest('hex').slice(0, 10);
  return { packed, contentHash };
}

function compileRuntimePacks(rootDir) {
  if (process.env.ASTRAL_DISABLE_MIXAMO_PACK === '1') {
    return {
      manifest: { available: false, m: null, f: null, key: '' },
      files: new Map(),
    };
  }

  const srcDir = path.join(rootDir, 'local-assets', 'mixamo');
  const mSrc = path.join(srcDir, SOURCE_FILES.m);
  const fSrc = path.join(srcDir, SOURCE_FILES.f);

  if (!fs.existsSync(mSrc) || !fs.existsSync(fSrc)) {
    return {
      manifest: { available: false, m: null, f: null, key: '' },
      files: new Map(),
    };
  }

  const mStat = fs.statSync(mSrc);
  const fStat = fs.statSync(fSrc);
  const cacheDir = path.join(rootDir, '.cache', 'mixamo-runtime');
  const metaPath = path.join(cacheDir, 'meta.json');
  const fingerprint = `${mStat.size}:${Math.trunc(mStat.mtimeMs)}|${fStat.size}:${Math.trunc(fStat.mtimeMs)}|v1`;

  // Reuse cached compiled .apak bundles when source inputs haven't changed
  if (fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      if (meta.fingerprint === fingerprint && meta.mFile && meta.fFile && meta.key) {
        const mCached = path.join(cacheDir, meta.mFile);
        const fCached = path.join(cacheDir, meta.fFile);
        if (fs.existsSync(mCached) && fs.existsSync(fCached)) {
          const files = new Map();
          files.set(`/runtime/${meta.mFile}`, mCached);
          files.set(`/runtime/${meta.fFile}`, fCached);
          return {
            manifest: {
              available: true,
              m: `/runtime/${meta.mFile}`,
              f: `/runtime/${meta.fFile}`,
              key: meta.key,
            },
            files,
          };
        }
      }
    } catch {
      // Fall through and recompile cache cleanly
    }
  }

  fs.mkdirSync(cacheDir, { recursive: true });
  const mRaw = fs.readFileSync(mSrc);
  const fRaw = fs.readFileSync(fSrc);

  // Deterministic 128-bit app runtime key derived from build content
  const runtimeKey = crypto
    .createHash('sha256')
    .update('astral-iv-mocap-runtime-key-v1:')
    .update(mRaw.subarray(0, 4096))
    .update(fRaw.subarray(0, 4096))
    .digest('hex')
    .slice(0, 32);

  const mPack = packGlbBufferToApak(mRaw, runtimeKey);
  const fPack = packGlbBufferToApak(fRaw, runtimeKey);

  const mFile = `traveler-m-${mPack.contentHash}.apak`;
  const fFile = `traveler-f-${fPack.contentHash}.apak`;
  const mOut = path.join(cacheDir, mFile);
  const fOut = path.join(cacheDir, fFile);

  fs.writeFileSync(mOut, mPack.packed);
  fs.writeFileSync(fOut, fPack.packed);
  fs.writeFileSync(
    metaPath,
    JSON.stringify({ fingerprint, mFile, fFile, key: runtimeKey }, null, 2),
  );

  const files = new Map();
  files.set(`/runtime/${mFile}`, mOut);
  files.set(`/runtime/${fFile}`, fOut);

  return {
    manifest: {
      available: true,
      m: `/runtime/${mFile}`,
      f: `/runtime/${fFile}`,
      key: runtimeKey,
    },
    files,
  };
}

function createRuntimeMiddleware(files) {
  return (req, res, next) => {
    const reqPath = (req.url || '').split('?')[0];
    if (reqPath === '/_worker.js' || reqPath === '/_routes.json' || reqPath === '/.assetsignore') {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    if (!reqPath.startsWith('/runtime/')) {
      return next();
    }

    const clientHeader = req.headers['x-astral-client'];
    const fetchMode = String(req.headers['sec-fetch-mode'] || '').toLowerCase();
    const fetchDest = String(req.headers['sec-fetch-dest'] || '').toLowerCase();

    if (clientHeader !== '1' || fetchMode === 'navigate' || fetchDest === 'document') {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.end('Forbidden');
      return;
    }

    const filePath = files.get(reqPath);
    if (!filePath || !fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    const data = fs.readFileSync(filePath);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
    res.setHeader('Content-Length', String(data.length));
    res.end(data);
  };
}

export function mixamoRuntimePlugin() {
  let rootDir = process.cwd();
  let outDir = 'dist';
  let compiled = {
    manifest: { available: false, m: null, f: null, key: '' },
    files: new Map(),
  };

  return {
    name: 'astral-mixamo-runtime-pack',
    config(userConfig) {
      rootDir = userConfig.root ? path.resolve(userConfig.root) : process.cwd();
      outDir = userConfig.build?.outDir ?? 'dist';
      compiled = compileRuntimePacks(rootDir);
      return {
        define: {
          __ASTRAL_MOCAP_MANIFEST__: JSON.stringify(compiled.manifest),
        },
      };
    },
    configureServer(server) {
      server.middlewares.use(createRuntimeMiddleware(compiled.files));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createRuntimeMiddleware(compiled.files));
    },
    closeBundle() {
      const distDir = path.resolve(rootDir, outDir);
      if (!fs.existsSync(distDir)) return;

      // 1. Stage compiled .apak runtime bundles into dist/runtime/ when available
      if (compiled.manifest.available) {
        const runtimeOut = path.join(distDir, 'runtime');
        fs.mkdirSync(runtimeOut, { recursive: true });
        for (const [urlPath, srcFile] of compiled.files.entries()) {
          const base = path.basename(urlPath);
          fs.copyFileSync(srcFile, path.join(runtimeOut, base));
        }
      }

      // 2. Stage unified Cloudflare Pages Advanced Mode _worker.js + _routes.json
      //    and .assetsignore (so Cloudflare Workers Static Assets ignores _worker.js & _routes.json)
      const workerSrc = path.join(rootDir, 'cloudflare', 'runtime-worker.mjs');
      if (fs.existsSync(workerSrc)) {
        fs.copyFileSync(workerSrc, path.join(distDir, '_worker.js'));
        fs.writeFileSync(
          path.join(distDir, '_routes.json'),
          `${JSON.stringify({ version: 1, include: ['/runtime/*'], exclude: [] }, null, 2)}\n`,
        );
        fs.writeFileSync(
          path.join(distDir, '.assetsignore'),
          '_worker.js\n_routes.json\n',
        );
      }
    },
  };
}
