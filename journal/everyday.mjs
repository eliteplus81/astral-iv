import { replayLines } from './essays.mjs';
import { caseRows } from './case-index.mjs';
import { photoRows } from './photo-edition.mjs';
import { essayRows } from './essays.mjs';
import { practiceDrafts } from './practice.mjs';
import { explanation, evidenceRows } from './evidence.mjs';
import { readFileSync } from 'node:fs';
import { moments, situations, items, edits, labels as readerLabels, writer, fieldwork } from './reader.mjs';

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
// Register complete strings for every bounded state of the interactive diagrams.
const ui = read('./reading-ui.json');
const variants = (i,values) => ui[i].map(s=>s.replace(/\{(\w+)\}/g,(_,key)=>values[key]));
const lessonRows = [ui[0],...ui.slice(6,9),ui[12],ui[13],...ui.slice(15)];
for(let n=0;n<=20;n++) {
  lessonRows.push(variants(4,{m:n,n:20-n}),variants(5,{n}));
  if(n<=6) lessonRows.push(variants(2,{n}));
  if(n<=8) {
    lessonRows.push(variants(9,{k:n,price:n+2}));
    if(n!==4) lessonRows.push(variants(n>4?11:10,{n:Math.abs(4-n),k:8-n}));
  }
}
for(const name of ['Ali','Bea','Cam']) lessonRows.push(variants(3,{name}));
for(const i of [12,13]) lessonRows.push(ui[i].map((s,j)=>ui[14][j]+s));
const exercisePhrases = read('./exercise-phrases.json');
const { articles, labels } = read('./everyday.json');
const art = read('./paintings/credits.json');
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
export const conversations = Object.fromEntries(
  Object.entries(articles).map(([slug, { fields }]) => [slug, fields.map(row => row[0])]),
);
export function journalTranslations(locale) {
  const i = ['en', 'pt-PT', 'pt-BR', 'fr', 'es'].indexOf(locale);
  const rows = [...labels, ...readerLabels, ...Object.values(items).flat(), ...Object.values(edits).flat(), ...Object.values(articles).flatMap(a => [...a.fields,...a.another])];
  rows.push(...replayLines,...caseRows,...lessonRows,...photoRows,...essayRows,...exercisePhrases,...Object.values(practiceDrafts),...Object.values(situations).flatMap(group => Object.values(group)), ...evidenceRows,...moments.openings,...moments.work,...moments.outward,...moments.labels,...Object.values(moments.frames),...moments.actions,...fieldwork.labels,...fieldwork.portraits,...Object.values(fieldwork.topics).flat());
  if (i < 0 || rows.some(row => row.length !== 5 || row.some(s => !s.trim()))) throw Error('Missing conversation translation');
  const dict = Object.fromEntries(rows.map(row => [row[0], row[i]]));
  const names = i ? read('../src/translations/'+locale+'.json') : {};
  for(const {name} of read('./portraits.json')) {
    dict[ui[1][0].replace('{sign}',name)] = ui[1][i].replace('{sign}',names[name] || name);
  }
  return dict;
}

export function conversationPage(page, slug, tools, signs) {
  const { type, core, another } = articles[slug];
  const index = signs.indexOf(core);
  if (index < 0) throw Error('Unknown Core for ' + slug);
  const exterior = signs[(index + 4) % 12];
  const [title, intro, sent, insight, motive, first, second, question, a, answerA, b, answerB, end, reflect] = conversations[slug].map(esc);
  const privateSecond = type === 'repair' || type === 'voice';
  const option = (label, message, privateOnly = false) =>
    `<details name="response-path" class="reply-path"${privateOnly && type === 'repair' ? ' data-space-path' : ''}><summary>${label}</summary><p>${message}</p>
    ${privateOnly ? '<small>Keep this private</small>' : `<div class="reply-editor" hidden>
      <label><span>Edit this reply</span><textarea rows="4" maxlength="1400" autocomplete="off" data-personal></textarea></label>
      <button type="button" class="copy-line">Copy reply</button><small role="status"></small>
    </div>`}</details>`;
  const body = `<article class="post" data-story="${slug}" data-moment="${type}">
    <header class="post-header"><img class="scene" src="/art/${slug}.webp" fetchpriority="high" alt="${title}">
    <div class="opening"><a class="return-library view-back" href="/#archive">← Back to guides</a><h1>${title}</h1><p>${intro}</p>${tools}</div></header>
    <div class="post-body">
    ${explanation(slug)}<section class="thread"><h2>How it can sound in a message</h2><blockquote>${sent}</blockquote><p>${insight}</p><aside class="fact-turn">${esc(moments.frames[slug][0])}</aside></section>
    <section class="check-in"><h2>Before you reply</h2>
    <small><span>Core</span> · <span>${core}</span></small><p>${motive}</p><small>Balance</small>
    <div class="two-checks"><p><b>${signs[(index+3)%12]}</b><br><span>${first}</span></p><p><b>${signs[(index+9)%12]}</b><br><span>${second}</span></p></div></section>
    <section class="decision" id="decision"><small>Exterior</small><h2>${question}</h2>
    <p>What happened next makes a difference. Sometimes the conversation is already over.</p><div class="moves">${option(a,answerA)}${option(b,answerB,privateSecond)}${option(...another.map(row => esc(row[0])))}</div>
    <small>Personal drafts stay here until you leave. Nothing is sent.</small></section>
    <div id="replay" data-replay="${index}" data-own-first></div>
    <details class="personal-option"><summary>Deep dive: map your message through the 4 signs</summary>${writer(index, undefined, false, { motive, questions: [first, second], reflection: reflect })}</details>
    <section class="after-note" id="apply"><h2>What happens next</h2><p>${end}</p>
    <aside class="actual-text"><small><span>${core}</span> · <span>Core</span> → <span>${exterior}</span> · <span>Exterior</span></small>
    ${type === 'work' ? '<p>The 120° shift connects Core to Exterior, four signs ahead. Gemini may want to understand the problem. Libra may sound ready to agree. The missing word here is the verb that defines your part.</p>' : ''}<p>${reflect}</p><a href="/signs/${core.toLowerCase()}/#text-pattern">How your texts can be misread</a></aside>
    <a href="/#map">Sign map</a> <a href="/plan/">Start my own situation</a></section>
    </div></article>`;
  return page.replace(/<title>[^]*?<\/title>/, '<title>' + title + ' | Astral IV Journal</title>')
    .replace(/<meta (?:name="description"|property="og:description") [^>]*>/g, tag => tag.replace(/content="[^"]*"/, 'content="' + intro + '"'))
    .replace(/<meta property="og:title" [^>]*>/, '<meta property="og:title" content="' + title + ' | Astral IV Journal">')
    .replace(/<article class="post">[^]*?<\/article>/, body);
}

// Keep bookmarked paths and saved articles working when their titles change.
export function currentLinks(page) {
  return page.replace(/<a ([^>]*?)href="\/([^"/]+)\/"([^>]*)>([^]*?)<\/a>/g,
    (whole, before, slug, after, body) => {
      if (!conversations[slug] || body.includes('<img') || body.includes('<h2')) return whole;
      return `<a ${before}href="/${slug}/"${after}>${esc(conversations[slug][0])}</a>`;
    });
}

export function creditFor(key) {
  const work = art[key];
  if (!work) return '';
  return `<a href="/artwork/#${key}" translate="no">${esc(work.credit === 'CC BY 4.0' ? work.artist+' · CC BY 4.0' : work.credit)}</a>`;
}
export const gallery = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Artwork and credits | Astral IV Journal</title><meta name="description" content="Full photography and illustration credits, licenses, and original source links for every image in Venus in Drafts."><link rel="stylesheet" href="/field-notes/journal.css"></head><body>
  <header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header>
  <main id="content" class="gallery"><a class="return-library view-back" href="/field-notes/">← Back to check-in</a><h1>Artwork and credits</h1>
  <p>Every photograph and illustration used across Venus in Drafts is listed and credited here in one place so reading pages stay calm and uncluttered. Each entry links to its original creator and license below; no endorsement is implied.</p>
  <p>The same symbol follows a sign from its portrait to the conversation guide. Its place on the four-sign wheel shows which role it plays in that reading.</p><ul>${Object.entries(art).map(([id,a]) => {
    const rawHeading = a.title && !/^(Unsplash|Pexels) · /.test(a.title) ? a.title : [a.artist, a.date].filter(Boolean).join(' · ');
    const heading = rawHeading.replace(/\s*\(Feature\)$/, '');
    const subline = a.artist ? [a.artist, a.date].filter(Boolean).join(' · ') : (a.id || '');
    const creditPart = a.credit === 'CC BY 4.0' ? '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>' : esc(a.credit);
    const colLine = a.collection && a.collection !== a.credit ? `${esc(a.collection)} · ${creditPart}` : creditPart;
    return `<li id="${id}"><img src="/art/${id}.webp" loading="lazy" alt="">
    <div translate="no" style="overflow-wrap:anywhere;min-width:0"><h2>${esc(heading)}</h2><p>${esc(subline)}</p>
    <small>${colLine}</small></div>
    <a href="${esc(a.record)}">Source and credit</a> · <a href="${esc(a.source)}" target="_blank" rel="noopener noreferrer">Open the original image</a></li>`;
  }).join('')}</ul></main>
  <footer class="footer"><a href="/field-notes/">Back to check-in</a><a href="/field-notes/#archive">Guides</a></footer></body></html>`;
