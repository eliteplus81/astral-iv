import { build } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const output = new URL('../dist/offline/', import.meta.url);
const source = new URL('../standalone/astral_iv_offline.html', import.meta.url);
const typefaces = await readFile(new URL('../src/typefaces.css', import.meta.url), 'utf8');
const licenses = await Promise.all(
  ['fahkwang', 'radley', 'barlowcondensed'].map((name) =>
    readFile(new URL(`../public/fonts/${name}-OFL.txt`, import.meta.url), 'utf8'),
  ),
);
const fontUrls = [...typefaces.matchAll(/url\('(\/fonts\/[a-z-]+\.woff2)'\)/g)];
const embedded = await Promise.all(
  fontUrls.map(async ([, path]) => {
    const font = await readFile(new URL(`../public${path}`, import.meta.url));
    return [path, `data:font/woff2;base64,${font.toString('base64')}`];
  }),
);
const css = embedded.reduce((text, [path, dataUrl]) => text.replace(path, dataUrl), typefaces);
const exerciseText = await readFile(
  new URL('../src/framework/signExercises.json', import.meta.url),
  'utf8',
);
const exerciseData = JSON.stringify(JSON.parse(exerciseText)).replaceAll('<', '\\u003c');
const html = await readFile(source, 'utf8');
// Embed the same language controls and dictionaries for file:// readers without network access.
const localeCss = await readFile(new URL('../src/locale.css', import.meta.url), 'utf8');
const [
  {
    output: [bundle],
  },
] = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    lib: { entry: 'src/offline.ts', name: 'AstralLanguages', formats: ['iife'] },
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const result = html
  .replace('</head>', () => '<style>' + localeCss + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script>' +
      bundle.code.replaceAll(/<\/script/gi, '<\\/script') +
      '\nAstralLanguages.initLocale()</script></body>',
  )
  .replace(
    '/* EMBEDDED_TYPEFACES */',
    `/* ${licenses.join('\n\n').replaceAll('*/', '* /')} */\n${css}`,
  )
  .replace('[] /* EMBEDDED_SIGN_EXERCISES */', exerciseData);

await mkdir(output, { recursive: true });
await writeFile(new URL('astral_iv_offline.html', output), result);
