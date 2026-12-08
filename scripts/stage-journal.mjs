import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = join(root, 'public');
const source = join(publicDir, 'field-notes');
const output = join(root, 'dist-journal');
const journalOrigin = 'https://astral-iv-journal.pages.dev';
const appOrigin = 'https://astral-iv.pages.dev';

if (relative(root, output) !== 'dist-journal') throw new Error('Unexpected journal output directory');
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'fonts'), { recursive: true });

const files = await readdir(source, { recursive: true, withFileTypes: true });
for (const entry of files) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  const name = relative(source, path);
  const target = join(output, name);
  await mkdir(dirname(target), { recursive: true });
  if (entry.name.endsWith('.html')) {
    const html = await readFile(path, 'utf8');
    const route = '/' + name.replaceAll('\\', '/').replace(/index\.html$/, '');
    const canonical = entry.name === 'index.html'
      ? `  <link rel="canonical" href="${journalOrigin}${route}">\n`
      : '';
    const staged = html
      .replace(/href="\/(?="|\?)/g, `href="${appOrigin}/`)
      .replaceAll('href="/field-notes/', 'href="/')
      .replace('</head>', `${canonical}</head>`);
    await writeFile(target, staged);
  } else {
    await copyFile(path, target);
  }
}

for (const name of [
  'radley-regular.woff2', 'radley-OFL.txt',
  'barlow-condensed-semibold.woff2', 'barlowcondensed-OFL.txt',
]) {
  await copyFile(join(publicDir, 'fonts', name), join(output, 'fonts', name));
}
await copyFile(join(publicDir, 'favicon.svg'), join(output, 'favicon.svg'));
await copyFile(join(publicDir, '_headers'), join(output, '_headers'));
await writeFile(
  join(output, '_redirects'),
  [
    '/the-last-relay /the-open-chord/ 301',
    '/the-last-relay/ /the-open-chord/ 301',
    '',
  ].join('\n'),
);
