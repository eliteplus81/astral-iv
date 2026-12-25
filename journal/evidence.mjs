import { deeperReading, exteriorIntro } from './essays.mjs';
import { seal } from './print-art.mjs';
import { readFileSync } from 'node:fs';
const read = name => JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const {labels,entries,briefs,definitions,terms} = read('./evidence.json');
const {articles,roles,notes} = read('./context.json');
if(roles.length!==12 || Object.keys(briefs).some(key=>!articles[key])) throw Error('Incomplete reading context');
export const note = key => notes[key][0];
const context = (label,body) => `<div class="reading-context"><small>${note(label)}</small><p>${body}</p></div>`;
export const roleContext = index => context('interplay',roles[index][0]);
const {outward} = read('./moments.json');
if (definitions.length !== 12 || terms.length !== 21 || Object.keys(entries).length !== 14) throw Error('Incomplete reading guide');
const text = key => labels[key][0];
export const evidenceRows = [...Object.values(articles),...roles,...Object.values(notes),...definitions,...terms,...Object.values(labels), ...Object.values(entries).flatMap(r=>[r.title,r.content]), ...Object.values(briefs).map(r=>r.content)];
const sources = {
  tone:'Computers in Human Behavior Reports · 2025', email:'Kruger et al. · 2005',
  period:'Gunraj et al. · Computers in Human Behavior', gap:'Boothby et al. · 2018',
  visibility:'Savitsky & Gilovich · 2003', help:'Flynn & Lake · 2008',
  decline:'Journal of Personality and Social Psychology · PMID 38079463',
  advice:'Communication Monographs · 2019', good:'Gable et al. · 2004',
  follow:'Huang et al. · 2017',turn:'Stivers et al. · 2009',
  sorry:'Ohio State University · 2016', plan:'European Review of Social Psychology · 2024',
  sign:'Lu et al. · Journal of Personality and Social Psychology'
};
const extIcon = '<svg class="inline-ext-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const source = key => `<a class="citation" rel="noreferrer" href="${entries[key].url}"><span>${text('source')}</span> <span translate="no">${sources[key]}</span>${extIcon}</a>`;
const finding = key => `<h3>${entries[key].title[0]}</h3><p>${entries[key].content[0]}</p>${source(key)}`;
export function explanation(slug) {
  const item = briefs[slug];
  if(!item || !entries[item.ref]) throw Error('Missing evidence for '+slug);
  return `<section class="explanation" id="explanation"><small>${text('plain')}</small><p>${item.content[0]}</p>
  ${exteriorIntro(slug)}<div class="study"><small>${text('related')}</small>${finding(item.ref)}${context('apply',articles[slug][0])}</div></section>${deeperReading(slug)}`;
}
const category = s => `<span class="sign-category"><span>${s.element}</span> · <span>${s.modality}</span> · ${s.degree}°</span>`;
const theme = s => `<span>${terms[9+s.index][0]}</span>`;
export function profile(core,a,b,e) {
  const term = (key,sign) => `<dt><span>${text(key)}</span> · <b>${sign.name}</b></dt>`;
  return `<section class="sign-basics"><small>${text('type')}</small>
  ${category(core)}
  <p class="sign-definition">${definitions[core.index][0]}</p>
  <dl>${term('mot',core)}<dd>${theme(core)}</dd>
  <dt><span>${text('two')}</span> · <b>${a.name}</b> &amp; <b>${b.name}</b></dt>
  <dd>${theme(a)} · ${theme(b)}</dd>
  ${term('act',e)}<dd>${outward[e.index][0]}</dd></dl>${roleContext(core.index)}
  <p>${text('scope')}</p><a href="/research/#sign">${text('method')}</a></section>`;
}
export const guideLink = `<a class="read-evidence" href="/research/">${text('link')}</a>`;
const groups = {texts:['tone','email','period','gap','visibility'], needs:['help','decline','advice'], listening:['good','follow','turn','sorry'],action:['plan'],limits:['sign']};
// Give each finding one concrete application on the reference page.
const examples = {
  tone:'gemini-exterior',email:'the-four-roles',period:'scorpio-exterior',gap:'aries-exterior',
  visibility:'turning-a-decision-into-a-chord',help:'libra-exterior',decline:'maras-ledger-and-idris-tape',
  advice:'the-value-people-can-use',good:'leo-exterior',follow:'cancer-exterior',turn:'whose-view-is-missing',
  sorry:'pisces-exterior',plan:'learning-and-creative-work',sign:'the-twelve-signs'
};
function applied(key) {
  const slug = examples[key];
  if (briefs[slug]?.ref !== key) throw Error('Mismatched application for '+key);
  return context('apply',articles[slug][0]);
}
const groupsHtml = Object.entries(groups).map(([id,keys])=>`<section id="${id}"><h2>${text(id)}</h2>${keys.map(k=>`<article id="${k}">${finding(k)}${applied(k)}</article>`).join('')}</section>`).join('');
export const research = signs => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Communication, explained | Venus in Drafts</title><meta name="description" content="${text('intro')}">
<link rel="stylesheet" href="/field-notes/journal.css"></head><body><a class="skip" href="#content">Skip to content</a>
<header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header>
<main id="content" class="research-guide">
<header><a class="return-library view-back" href="/field-notes/">← Back to check-in</a><small>${text('research')}</small><h1>${text('journal')}</h1><p>${text('intro')}</p></header>
<div class="research-layout"><nav>${Object.keys(groups).map((id,i)=>`<a href="#${id}"><span aria-hidden="true">0${i+1}</span><b>${text(id)}</b></a>`).join('')}<a href="#symbols"><span aria-hidden="true">06</span><b>${terms[7][0]}</b></a></nav>
<div>${groupsHtml}<section id="framework"><h2>${text('frame')}</h2><p>${text('rule')}</p><a href="/#map">Explore your sign map</a></section>
<details class="symbols-appendix" id="symbols"><summary>${terms[7][0]}</summary><p>${terms[8][0]}</p>
${signs.map(s=>`<article class="symbol-entry"><h3>${seal(s.index)} <a href="/signs/${s.name.toLowerCase()}/">${s.name}</a></h3>${category(s)}<p>${definitions[s.index][0]}</p>${roleContext(s.index)}</article>`).join('')}</details></div></div>
</main></body></html>`;
