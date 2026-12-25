import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
export const replayLines = read('./replay-lines.json');
const examples = {'family-on-call':2,'friendship-after-a-move':3,'sharing-costs':4,'invisible-work':5};
export const { essays, contrast, labels } = read('./essays.json');
const {scenes,notes,heard,rewrite,nearby} = read('./reading-scenes.json');
export const mirrorVoice = (i,mirror) => ({
  ...mirror, outsideReading: heard[i][0], cleanRewrite: rewrite[i]?.[0] ?? mirror.cleanRewrite
});
export const nearbyReading = i => nearby[i]?.[0];
export const readingLabel = i => notes[i][0];
const exteriorLife = read('./exterior-life.json');
const transitions = read('./transitions.json');
const names = read('../src/framework/signExercises.json').map(s=>s.sign);
const paths = new Map();
const bySlug = Object.entries(essays);
const rows = essay => [essay.title, essay.intro, ...essay.opening, ...essay.sections.flatMap(s=>s.lines), ...essay.ending];
export const essayRows = [...Object.values(nearby),...heard,...Object.values(rewrite),...scenes,...notes,...exteriorLife, ...Object.values(transitions).flat(), ...labels, ...contrast, ...bySlug.flatMap(([,essay])=>rows(essay))];
for (const [slug,essay] of bySlug) {
  for (const {core,lines} of essay.sections) {
    if (paths.has(core) || !names[core] || lines.length!==3) throw Error('Check essay path '+core);
    paths.set(core,{slug,lines,essay});
  }
}
if (paths.size!==12 || contrast.length!==12) throw Error('Incomplete sign pathways');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const line = row => esc(row[0]);
const label = n => line(labels[n]);
const p = row => '<p>'+line(row)+'</p>';
const pair = i => `<span class="essay-route"><b>${names[i]}</b> <span>Core</span> → <b>${names[(i+4)%12]}</b> <span>Exterior</span></span>`;
function chapter(core) {
  const {lines:[heading,first,second]} = paths.get(core);
  return `<div class="path-reading" id="path-${names[core].toLowerCase()}">${pair(core)}<h2>${line(heading)}</h2>${p(first)}${p(second)}</div>`;
}
function reference(core) {
  const {slug,lines} = paths.get(core);
  return `<a class="essay-source" href="/${slug}/#path-${names[core].toLowerCase()}">${pair(core)}<span>${line(lines[0])}</span></a>`;
}
export function dualReading(sign, exteriorFirst=false) {
  const incoming = (sign+8)%12;
  const order = exteriorFirst ? [incoming,sign] : [sign,incoming];
  return `<section id="two-paths" class="essay-copy"><h2>${exteriorFirst ? readingLabel(1) : label(0)}</h2>
    ${p(exteriorFirst ? scenes[sign] : contrast[sign])}
    <small>${label(6)}</small>${order.map(reference).join('')}</section>`;
}
// Group related reporting by the issue the reader brought to the page.
// These are additional perspectives, independent of the article's original chart.
const related = {
  'the-four-roles':2,'the-twelve-signs':10,'the-tempo-flip':0,
  'connection-and-compatibility':3,'disagree-without-leaving-it-open':1,
  'initiative-and-consistency':8,'learning-and-creative-work':4,'the-next-person-in-the-chain':9,
  'the-value-people-can-use':11,'understanding-other-people':7,'weighing-two-perspectives':6,
  'when-refining-delays-the-decision':5,'whose-view-is-missing':10,
  'the-open-chord':2,'maras-ledger-and-idris-tape':5,'the-quietest-person-already-decided':9,
  'the-120-degree-shift':0,'how-to-take-an-l-with-dignity':11,'turning-a-decision-into-a-chord':3
};
const exteriorIndex = slug => names.findIndex(n=>slug===n.toLowerCase()+'-exterior');
export function exteriorIntro(slug) {
  const i = exteriorIndex(slug);
  return i<0 ? '' : '<div class="essay-copy">'+p(exteriorLife[i])+'</div>';
}
export function deeperReading(slug) {
  if (slug.endsWith('-exterior')) return dualReading(exteriorIndex(slug),true);
  const core = related[slug];
  const [heading,...body] = transitions[slug];
  return `<section class="essay-copy" id="everyday-life"><h2>${line(heading)}</h2>
    ${body.map(p).join('')}<small>${readingLabel(2)}</small>${reference(core)}</section>`;
}
export function essayDocument(slug) {
  const {title,intro}=essays[slug];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${line(title)} | Astral IV Journal</title><meta name="description" content="${line(intro)}"><meta property="og:title" content="${line(title)}"><meta property="og:description" content="${line(intro)}"><link rel="stylesheet" href="/field-notes/journal.css"></head>
    <body><a class="skip" href="#content">Skip to content</a><header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header><main id="content" class="post-main"></main></body></html>`;
}
export function essayBody(slug,tools) {
  const essay = essays[slug];
  const section = (id,[title,...body]) => `<section id="${id}" class="essay-copy"><h2>${line(title)}</h2>${body.map(p).join('')}</section>`;
  return `<article class="post long-read" data-story="${slug}"><header class="post-header"><img class="scene" src="/art/${essay.art}.webp" alt="" fetchpriority="high">
    <div class="opening"><a class="return-library view-back" href="/#archive">← Back to guides</a><h1>${line(essay.title)}</h1>${p(essay.intro)}${tools().replace('href="#decision">Try the exercise ↓','href="#start">'+label(8))}</div></header>
    <div class="post-body">${section('start',essay.opening)}
    <aside class="essay-note">${label(3)}</aside>
    <div class="essay-copy">${essay.sections.map(s=>chapter(s.core)).join('')}</div>
    ${section('after',essay.ending)}
    <div class="essay-copy essay-reply">
      <small>${line(replayLines[6])}</small>
      <blockquote>${line(replayLines[examples[slug]])}</blockquote>
      <div id="replay" data-replay="${essay.sections[0].core}" data-own-first></div>
    </div>
    <nav class="essay-copy"><small>${label(6)}</small>${essay.sections.map(({core})=>`<a class="essay-source" href="/signs/${names[core].toLowerCase()}/#two-paths">${pair(core)}</a>`).join('')}</nav>
    <a class="return-library" href="/#archive">← Back to guides</a></div></article>`;
}
