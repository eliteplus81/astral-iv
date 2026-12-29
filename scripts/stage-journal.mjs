import sharp from 'sharp';
import { stageAudio } from './audio/stage.mjs';
import { splitTranslations } from './journal-locales.mjs';
import { publishReadingLinks } from '../journal/reading-links.mjs';
import { essays, essayDocument } from '../journal/essays.mjs';
import { research } from '../journal/evidence.mjs';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { casebook, publish } from '../journal/edition.mjs';
import { planner } from '../journal/planner.mjs';
import { build, createServer } from 'vite';
import { portraitPages } from '../journal/portraits.mjs';
import { gallery, journalTranslations } from '../journal/everyday.mjs';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicDir = join(root, 'public');
const source = join(publicDir, 'field-notes');
const output = join(root, 'dist-journal');
const journalOrigin = 'https://venus-in-drafts.pages.dev';
const appOrigin = 'https://astral-iv.pages.dev';

const staging = await mkdtemp(join(root, '.journal-build-'));
try {
  const staticFiles = join(staging, 'public');
  await mkdir(join(staticFiles, 'fonts'), { recursive: true });
  await mkdir(join(staticFiles, 'art'), { recursive: true });
  await mkdir(join(staticFiles,'art','small'),{recursive:true});
  const paintings = join(root, 'journal', 'paintings');
  const sources = JSON.parse(await readFile(join(paintings, 'credits.json'), 'utf8'));
  // The composite is made from the twelve credited sign paintings and zodiac type.
  const medallions = 'af7dd9d32c5ded15f4a9910b2672e802b6bef9efc92d09cc051cbee2b6f65614';
  const expected = new Set([...Object.keys(sources).map(id => id + '.webp'), 'worlds.webp']);
  for (const file of await readdir(paintings)) {
    if (!file.endsWith('.webp')) continue;
    const data = await readFile(join(paintings, file));
    const hash = file === 'worlds.webp' ? medallions : sources[file.slice(0, -5)]?.sha256;
    if (!expected.delete(file) || hash !== createHash('sha256').update(data).digest('hex'))
      throw Error('Check artwork attribution for ' + file);
    await writeFile(join(staticFiles,'art',file), data);
    // The small carousel uses the same verified artwork, up to 3x density.
    if(/^print-(portrait-|cover-(guest|signs)\.|stage\.)/.test(file)){
      const width=file.startsWith('print-portrait-')?256:144;
      await sharp(data).resize({width,withoutEnlargement:true}).webp({quality:84}).toFile(join(staticFiles,'art','small',file));
    }
  }
  if (expected.size) throw Error('Missing credited art ' + [...expected].join(', '));
  await mkdir(join(staging, 'journal'));
  for (const name of ['client.ts', 'avatar.ts', 'avatar-brain.ts', 'avatar-therapy.ts', 'conversation.ts', 'interpret.ts', 'intent.ts', 'context.ts','reframe.ts','meaning-check.js','exchange.js','exchange-reading.ts','local-versions.ts','dialogue.ts', 'perspective.ts', 'trajectory.ts', 'message-roles.ts', 'pathways.ts', 'patterns.ts', 'return.ts', 'second-look.ts', 'reply.ts', 'emotions.ts', 'browse.ts', 'studio.ts', 'drafts.ts', 'planner.ts', 'compare.ts', 'recall.ts', 'meaning.ts', 'styles.css','venus.css']) {
    await copyFile(join(root, 'journal', name), join(staging, 'journal', name));
  }

  // Static imports let Vite preload the exact module graph for each route.
  for (const entry of ['read', 'practice', 'lesson']) {
    await writeFile(join(staging, 'journal', entry + '.ts'), [
      entry === 'lesson' && "import './studio';",
      entry !== 'read' && "import { installRecall } from './recall';",
      "import { startJournal } from './client';",
      entry === 'read' ? "startJournal();" : "startJournal(installRecall);",
    ].filter(Boolean).join('\n'));
  }
  // Mirror the shared modules so the staged client uses the game's calendar rules.
  for (const name of ['locale.ts','replay.ts','locale.css',...(await readdir(join(root,'src','translations'))).map(file=>'translations/'+file),'framework/zodiac.ts', 'framework/birthDate.ts', 'framework/politeAmbiguity.ts', 'config/app.ts']) {
    const target = join(staging, 'src', name);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(root, 'src', name), target);
    if (name.startsWith('translations/') && name.endsWith('.json')) {
      const dictionary = JSON.parse(await readFile(target, 'utf8'));
      Object.assign(dictionary, journalTranslations(name.split('/')[1].slice(0,-5)));
      // Preserve article titles in each language when replacing the old imprint.
      for (const [key, value] of Object.entries(dictionary)) {
        if (key.endsWith(' | Astral IV Journal')) {
          dictionary[key.replace(' | Astral IV Journal',' | Venus in Drafts')] = value.split(' | ')[0] + ' | Venus in Drafts';
          delete dictionary[key];
        }
      }
      await writeFile(target, JSON.stringify(dictionary));
    }
  }
  await copyFile(join(root, 'journal', 'translationBundles.ts'), join(staging, 'src', 'translationBundles.ts'));
  // Resolve the same TypeScript framework used by the game at build time.
  const server = await createServer({ root, configFile:false, server:{ middlewareMode:true, watch:null, ws:false }, optimizeDeps:{noDiscovery:true,include:[]} });
  let portraits, mirrors;
  try {
    mirrors = await server.ssrLoadModule('/src/framework/politeAmbiguity.ts');
    const zodiac = await server.ssrLoadModule('/src/framework/zodiac.ts');
    portraits = portraitPages(
      zodiac,
      await server.ssrLoadModule('/src/framework/operatingManual.ts'),
      mirrors,
    );
    portraits.set('/research/',research(zodiac.ZODIAC_SIGNS));
  } finally {
    await server.close();
  }
  const entries = [];
  portraits.set('/artwork/', gallery);
  for (const slug of Object.keys(essays)) portraits.set('/'+slug+'/',essayDocument(slug));
  const routes = [];
  const files = await readdir(source, { recursive: true, withFileTypes: true });
  files.push({ name: 'index.html', parentPath: join(source, 'casebook'), isFile: () => true });
  files.push({ name: 'index.html', parentPath: join(source, 'plan'), isFile: () => true });
  for (const route of portraits.keys()) files.push({name:'index.html',parentPath:join(source,route.slice(1)),isFile:()=>true});
  for (const entry of files) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    const name = relative(source, path);
    const target = join(staging, name);
    if (!entry.name.endsWith('.html')) {
      if (/\.(?:jpe?g|webp|gif|png|avif|svg)$/i.test(name) && name !== 'favicon.svg')
        throw Error('Register the image in journal/paintings first ' + name);
      await copyFile(path, join(staticFiles, name));
      continue;
    }

    const route = '/' + name.replaceAll('\\', '/').replace(/index\.html$/, '');
    const hreflangs = entry.name === 'index.html'
      ? [
          `  <link rel="canonical" href="${journalOrigin}${route}">`,
          `  <link rel="alternate" hreflang="x-default" href="${journalOrigin}${route}">`,
          ...['en', 'pt-BR', 'pt-PT', 'fr', 'es'].map(
            (code) => `  <link rel="alternate" hreflang="${code}" href="${journalOrigin}${route}?lang=${code}">`,
          ),
        ].join('\n') + '\n'
      : '';
    if (entry.name === 'index.html') routes.push(route);
    const authored = (route === '/plan/' ? planner : route === '/casebook/' ? casebook : portraits.get(route) ?? await readFile(path, 'utf8')).replaceAll('\r\n', '\n');
    const html = authored
      .replace(/href="\/(?="|\?)/g, `href="${appOrigin}/`)
      .replaceAll('href="/field-notes/', 'href="/')
      .replace('href="/journal.css"', 'href="/journal/styles.css"')
      .replace('</head>', `${hreflangs}  <script type="module" src="/journal/client.ts"></script>\n</head>`);
    await mkdir(dirname(target), { recursive: true });
    const extArrowSvg = '<svg class="inline-ext-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    let branded = publish(html, route, journalOrigin, mirrors)
      .replaceAll('Astral IV Journal — What I meant and how it sounded', 'Venus in Drafts — A journal for difficult conversations')
      .replaceAll('Astral IV Journal','Venus in Drafts')
      .replaceAll('Journal index','Library')
      .replaceAll('<span aria-hidden="true">↗</span>', extArrowSvg)
      .replace(/\s*↗(?=<\/a>)/g, ' ' + extArrowSvg)
      .replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
      .replace('<meta name="viewport" content="width=device-width,initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
      .replace('</head>', '<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/instrument-serif-latin-400-normal.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/instrument-serif-latin-400-italic.woff2"><script>try{var d=document.documentElement,t=localStorage.getItem("venus.theme");d.dataset.theme=(t==="light"||t==="dark")?t:(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");var h=(location.hash||"").slice(1).split("?")[0];if(h==="map"||h==="reading")d.dataset.view="map";else if(h==="archive")d.dataset.view="archive";}catch{}</script><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#120a22"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Venus in Drafts"><meta property="og:site_name" content="Venus in Drafts"></head>');
    if (entry.name === 'index.html') {
      const pageTitle = (branded.match(/<title>([^<]*)<\/title>/)?.[1] || 'Venus in Drafts').replaceAll('&amp;', '&');
      const pageDesc = (branded.match(/<meta name="description" content="([^"]*)"/)?.[1] || '').replaceAll('&amp;', '&').replaceAll('&quot;', '"');
      const isHome = route === '/';
      const isCollection = ['/signs/', '/artwork/', '/research/', '/casebook/', '/plan/'].includes(route);
      const ld = {
        '@context': 'https://schema.org',
        '@type': isHome ? 'WebSite' : isCollection ? 'CollectionPage' : 'Article',
        name: pageTitle,
        ...(isHome || isCollection ? {} : { headline: pageTitle }),
        description: pageDesc,
        url: journalOrigin + route,
        inLanguage: ['en', 'pt-BR', 'pt-PT', 'fr', 'es'],
        publisher: {
          '@type': 'Organization',
          name: 'Venus in Drafts',
          url: journalOrigin + '/',
        },
      };
      branded = branded.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script></head>`);
    }
    const script = branded.includes('data-lesson=') ? 'lesson'
      : /id="(reading|result|sample)"/.test(branded) ? 'practice' : 'read';
    await writeFile(target, branded.replace('/journal/client.ts', '/journal/' + script + '.ts'));
    entries.push(target);
  }

  const locations = routes.sort().map(route => "<url><loc>" + journalOrigin + route + "</loc></url>");
  await writeFile(join(staticFiles, 'sitemap.xml'), '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + locations.join('') + '</urlset>');
  await writeFile(join(staticFiles, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + journalOrigin + '/sitemap.xml\n');
  await writeFile(
    join(staticFiles, 'manifest.webmanifest'),
    JSON.stringify({
      name: 'Venus in Drafts',
      short_name: 'Venus',
      description: 'Decide whether to reply, draft a message and reflect on difficult conversations.',
      start_url: '/',
      display: 'standalone',
      background_color: '#fffaf2',
      theme_color: '#9c1747',
      icons: [
        { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        { src: '/illustrated-cover.png', sizes: '1200x630', type: 'image/png', purpose: 'any' },
      ],
    }, null, 2),
  );
  for (const name of [
    'radley-regular.woff2', 'radley-italic.woff2', 'radley-OFL.txt',
    'barlow-condensed-semibold.woff2', 'barlowcondensed-OFL.txt',
  ]) {
    await copyFile(join(publicDir, 'fonts', name), join(staticFiles, 'fonts', name));
  }
  const type = join(root, 'journal','type');
  for (const font of await readdir(type)) await copyFile(join(type,font),join(staticFiles,'fonts',font));
  await copyFile(join(root,'journal','venus.svg'),join(staticFiles,'favicon.svg'));
  // Emit a crisp 16x16 32-bit RGBA favicon.ico (sculpted Venetian shell & luminous pearl medallion) so /favicon.ico never 404s.
  {
    const w = 16, h = 16, hdr = 6, dir = 16, dib = 40, xor = w * h * 4, and = h * 4;
    const ico = Buffer.alloc(hdr + dir + dib + xor + and);
    ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
    ico[6] = w; ico[7] = h; ico[8] = 0; ico[9] = 0;
    ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
    ico.writeUInt32LE(dib + xor + and, 14); ico.writeUInt32LE(hdr + dir, 18);
    let o = hdr + dir;
    ico.writeUInt32LE(dib, o); ico.writeInt32LE(w, o + 4); ico.writeInt32LE(h * 2, o + 8);
    ico.writeUInt16LE(1, o + 12); ico.writeUInt16LE(32, o + 14);
    ico.writeUInt32LE(xor + and, o + 20);
    o += dib;
    for (let y = h - 1; y >= 0; y--) {
      for (let x = 0; x < w; x++) {
        const dx = x - 7.5, dy = y - 7.5, r = Math.hypot(dx, dy);
        const rPearl = Math.hypot(x - 7.5, y - 9.8);
        const ang = Math.atan2(y - 11.4, x - 7.5);
        const dFan = Math.hypot(x - 7.5, y - 11.4);
        const inShell = ang < -0.35 && ang > -2.79 && dFan < 8.4 + Math.cos((ang + Math.PI / 2) * 5) * 0.65 && y > 2.2;
        let R = 0, G = 0, B = 0, A = 0;
        if (r <= 7.6) {
          A = r > 6.7 ? Math.max(0, Math.round((7.6 - r) * 280)) : 255;
          if (r > 6.3) { R = 243; G = 196; B = 100; }
          else if (rPearl <= 2.35) { R = 255; G = 247; B = 228; }
          else if (inShell) { R = 228; G = 98; B = 132; }
          else { R = 48; G = 14; B = 54; }
        }
        ico[o++] = B; ico[o++] = G; ico[o++] = R; ico[o++] = A;
      }
    }
    await writeFile(join(staticFiles, 'favicon.ico'), ico);
  }
  await copyFile(join(root,'journal','illustrated-cover.png'),join(staticFiles,'illustrated-cover.png'));
  await copyFile(join(root,'journal','venus-share.png'),join(staticFiles,'venus-share.png'));
  await copyFile(join(root,'journal','orbit.svg'),join(staticFiles,'orbit.svg'));
  await copyFile(join(publicDir, '_headers'), join(staticFiles, '_headers'));
  await writeFile(
    join(staticFiles, '_redirects'),
    '/the-last-relay /the-open-chord/ 301\n/the-last-relay/ /the-open-chord/ 301\n',
  );

  await build({
    configFile: false,
    root: staging,
    build: {
      outDir: output,
      emptyOutDir: true,
      rolldownOptions: { input: entries },
    },
  });
  await publishReadingLinks(output, staging, routes, journalOrigin);
  await splitTranslations(output, staging, routes);
  stageAudio(output, routes);
} finally {
  await rm(staging, { recursive: true, force: true });
}
