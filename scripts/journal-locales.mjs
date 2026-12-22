import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { journalTranslations } from '../journal/everyday.mjs';

const languages = ['pt-BR', 'pt-PT', 'fr', 'es'];
const normalize = text => text.replace(/\s+/g, ' ');
const decode = html => normalize(html.replaceAll('&quot;', '"').replaceAll('&#39;', "'")
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&nbsp;', ' ').replaceAll('&amp;', '&'));

// Run before the application module downloads. Use exactly the same precedence
// as the shared-link handler and initLocale. No preference is written here.
function preloadLocale() {
  const supported = id => ['en','pt-PT','pt-BR','fr','es'].includes(id);
  let id = document.documentElement.dataset.sharedLanguage || new URLSearchParams(location.search).get('lang');
  if (!supported(id)) {
    try { id = localStorage.getItem('astral.language'); } catch {}
  }
  if (!supported(id)) {
    const [language, region] = navigator.language.toLowerCase().split('-');
    id = language === 'pt' ? (region === 'br' ? 'pt-BR' : 'pt-PT') : language;
  }
  if (id === 'en' || !supported(id)) return;
  const meta = document.querySelector('meta[name="journal-' + id + '"]');
  for (const url of meta.content.split(' ')) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'fetch';
    link.crossOrigin = 'anonymous';
    link.href = url;
    document.head.appendChild(link);
  }
}

async function emit(output, name, entries) {
  const json = JSON.stringify(Object.fromEntries(entries));
  const hash = createHash('sha256').update(json).digest('hex').slice(0,16);
  const file = name + '-' + hash + '.json';
  const bytes = Buffer.byteLength(json);
  if (bytes > 450000) throw Error('Translation budget exceeded: ' + file);
  await writeFile(join(output,'assets',file), json);
  return { url: '/assets/' + file, bytes };
}

export async function splitTranslations(output, staging, routes) {
  const load = file => readFile(join(output,file),'utf8');
  const assets = await readdir(join(output,'assets'));
  const js = normalize((await Promise.all(assets.filter(f=>f.endsWith('.js')).map(f=>load('assets/'+f)))).join(' '));
  const pages = await Promise.all([...routes.map(route=>route.slice(1)+'index.html'),'404.html'].map(async file=>{
    const html = await load(file);
    return {file, html, text:decode(html), tags:[], keys:[]};
  }));
  const dictionaries = await Promise.all(languages.map(async id =>
    JSON.parse(await readFile(join(staging,'src','translations',id+'.json'),'utf8'))));
  const authored = journalTranslations('fr');
  const featureNames = new Set(['studio.ts','drafts.ts','recall.ts','meaning.ts']);
  const sources = (await Promise.all(['journal','src','src/framework'].map(async dir =>
    Promise.all((await readdir(join(staging,dir))).filter(f=>f.endsWith('.ts')).map(async name =>
      ({ name, text:normalize(await readFile(join(staging,dir,name),'utf8')) })))))).flat();
  const group = feature => sources.filter(s=>featureNames.has(s.name)===feature).map(s=>s.text).join(' ');
  const practiceCode = group(true);
  const sharedCode = group(false);
  const sign = /\b(?:Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\b/;
  const common = [], practice = [];
  for (const page of pages) page.practice = /data-lesson=|id="(reading|result|sample)"/.test(page.html);
  // Keep runtime labels, fragments and interpolation patterns available
  // synchronously to t(), even when hidden controls have not mounted yet.
  // Static readings belong only to the pages that actually include them.
  for (const key of new Set(dictionaries.flatMap(Object.keys))) {
    const term = normalize(key);
    // Sign names are interpolated at runtime in recall prompts and draft controls.
    if (term.length <= 30 || term.includes('{') || (sign.test(term) && term.length < 110) || sharedCode.includes(term)) {
      common.push(key);
      continue;
    }
    const uses = pages.filter(page=>page.text.includes(term));
    if (practiceCode.includes(term) && uses.every(page=>page.practice)) practice.push(key);
    else if (js.includes(term) || uses.length >= 10 || (!uses.length && Object.hasOwn(authored,key))) common.push(key);
    else for (const page of uses) page.keys.push(key);
  }

  for (const [i,id] of languages.entries()) {
    const dictionary = dictionaries[i];
    const select = keys => keys.filter(key=>Object.hasOwn(dictionary,key)).map(key=>[key,dictionary[key]]);
    const shared = await emit(output,id+'-ui',select(common));
    const exercises = await emit(output,id+'-practice',select(practice));
    let max = 0;
    for (const page of pages) {
      const local = await emit(output,id+'-reading',select(page.keys));
      max = Math.max(max,local.bytes);
      const urls = [shared.url, ...(page.practice?[exercises.url]:[]), local.url];
      page.tags.push(`<meta name="journal-${id}" content="${urls.join(' ')}">`);
    }
    console.log(`Journal ${id}: ${shared.bytes} shared + ${exercises.bytes} optional practice + up to ${max} page bytes`);
  }
  for (const page of pages) {
    const tags = page.tags.join('') +
      '<link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>' +
      '<script>(' + preloadLocale.toString() + ')()</script>';
    const attach = (file,html) => writeFile(join(output,file),html.replace('</title>',()=>'</title>'+tags));
    await attach(page.file,page.html);
    if (page.html.includes('id="share"')) for (const id of languages) {
      const preview = 'share/'+id+'/'+page.file;
      await attach(preview,await load(preview));
    }
  }
}
