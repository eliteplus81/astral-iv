import { copyFile, mkdir } from 'node:fs/promises';

const output = new URL('../dist/offline/', import.meta.url);
await mkdir(output, { recursive: true });
await copyFile(
  new URL('../standalone/astral_iv_offline.html', import.meta.url),
  new URL('astral_iv_offline.html', output),
);
