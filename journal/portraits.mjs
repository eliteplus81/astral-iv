import { dualReading, nearbyReading, readingLabel, mirrorVoice } from './essays.mjs';
import { note, profile } from './evidence.mjs';
import { readFileSync } from 'node:fs';
import { fieldwork, moments, situations } from './reader.mjs';
import { writer, items, exteriorKey, checks, reflections, editPair } from './reader.mjs';
const writing = JSON.parse(readFileSync(new URL('./portraits.json', import.meta.url), 'utf8'));
const pathFor = (name) => '/signs/' + name.toLowerCase() + '/';
const art = (name) => '/art/' + name.toLowerCase() + '-exterior.webp';
const esc = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
import { seal } from './print-art.mjs';
const world = ({ index }) => seal(index);
const pace = { Cardinal: 'Starter', Fixed: 'Anchor', Mutable: 'Adapter' };
const questions = [
  'Where do I want to make the first move?',
  'What would hold up in everyday use?',
  'Which details belong together?',
  'Whose sense of belonging is at stake?',
  'Whose voice needs to be heard?',
  'What small detail could change the answer?',
  'Which terms can we both live with?',
  'What might be happening beneath the surface?',
  'What else could this become?',
  'What would it take to follow through?',
  'Which rule keeps producing this result?',
  'How might this feel from the inside?',
];
function page(title, description, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Astral IV Journal</title><meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/field-notes/favicon.svg"><link rel="stylesheet" href="/field-notes/journal.css"></head>
<body><a class="skip" href="#content">Skip to content</a>
<header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header>
<main id="content" class="portraits">${body}</main></body></html>`;
}
const guide = `<details class="portrait-method"><summary>How to read a portrait</summary>
<p>Venus in Drafts uses your birth sign as the Core of a symbolic portrait, built on the Astral IV four-sign method. A birth date can select a page here, but it can’t define your personality, predict a relationship, or tell you what someone secretly thinks.</p>
<p>Look for a pattern that recurs across different parts of your life. Give the exceptions equal attention. Being drawn to someone’s qualities, a piece of music or a particular place doesn’t change the four signs in your reading.</p>
<p>The four signs describe one person. Core is the private motive. The two Balance perspectives bring different concerns into view, with no fixed priority. Exterior is the genuine way your motive can become visible to someone else.</p></details>`;
const patternTags = [
  'Initiating first', 'Unspoken favors', 'Thinking aloud', 'Silent caretaking',
  'Taking the floor', 'Helpful critique', 'Hidden preferences', 'Reading silence',
  'Big promises', 'Firm timelines', 'Unfair rules', 'Saying “it’s fine”',
];
export function portraitPages(
  { ZODIAC_SIGNS: signs, getArchetypeByCore },
  { getOperatingManualByExterior, SITUATIONS },
  politeAmbiguity,
) {
  const pages = new Map();
  if (writing.length !== 12 || signs.length !== 12) throw Error('Expected twelve portraits');
  pages.set(
    '/signs/',
    page(
      'Understand my sign',
      'Explore all twelve Core signs through private motivations, relationships, work and life under pressure.',
      `
<header class="portrait-index"><small>Venus in Drafts · The twelve portraits</small><h1>Understand my sign</h1>
<p>${note("portrait")}</p>
<p class="birth-explainer">We use zodiac signs as plain-language reflection prompts—not horoscopes—to compare what you meant privately (Core), what you weigh first (Balance), and how your words sound to others (Exterior).</p>
<details class="birth-link" hidden><summary>Find my sign by birthday</summary><form id="portrait-birth"><label>Month<select id="birth-month" required><option value="">Month</option></select></label><label>Day<select id="birth-day" required disabled><option value="">Day</option></select></label><button>Find my portrait</button></form><p class="birth-answer" role="status">Only month and day are used, on this device.</p></details>
<details class="exterior-picker"><summary>I already know my Exterior</summary><nav aria-label="Choose your Exterior">${signs.map((s) => `<a href="/${s.name.toLowerCase()}-exterior/">${s.name}</a>`).join('')}</nav></details></header>
<nav class="sign-shelf" aria-label="Choose your birth sign">${signs.map((s) => `<a href="${pathFor(s.name)}">${world(s)}<span><strong>${s.name}</strong><em class="sign-pattern-tag">${patternTags[s.index]}</em>${fieldwork.portraits[s.index][0]}</span></a>`).join('')}</nav>
<div class="portrait-copy">${guide}</div>`,
    ),
  );
  for (const [i, t] of writing.entries()) {
    const {
      core,
      internals: [a, b],
      exterior: e,
    } = getArchetypeByCore(i);
    const manual = getOperatingManualByExterior(e.index);
    if (
      core.name !== t.name ||
      manual.archetype.core.index !== i ||
      !t.forward.startsWith(a.name) ||
      !t.back.startsWith(b.name) ||
      !t.outside.startsWith(e.name) ||
      !t.resultA.includes(a.name) ||
      !t.resultB.includes(b.name) ||
      !signs.some((s) => s.name === t.neighbor && t.neighbor !== t.name) ||
      SITUATIONS.some(({ id }) => !situations[t.name.toLowerCase()]?.[id])
    )
      throw Error('Review portrait ' + t.name);
    const pair = signs[(i + 8) % 12];
    const other = /^[AEIOU]/.test(pair.name) ? 'an' : 'a';
    const line = (s, role, anchor) =>
      `<a href="#${anchor}">${world(s)}<span>${role}<strong>${s.name}</strong></span></a>`;
    const original = politeAmbiguity?.getPoliteAmbiguityMirror?.(i);
    const mirror = original && mirrorVoice(i,original);
    const textPatternBlock = mirror
      ? `<section id="text-pattern" class="portrait-text-section"><small><span>Polite ambiguity</span> · <span>${core.name}</span> → <span>${e.name}</span></small><h2>How your texts can be misread</h2><blockquote class="mirror-quote">${esc(mirror.politeLine)}</blockquote><dl class="portrait-text-mirror"><div><dt>${readingLabel(0)}</dt><dd>${esc(mirror.privateMeaning)}</dd></div><div><dt>${readingLabel(4)}</dt><dd>${esc(mirror.outsideReading)}</dd></div><div class="mirror-rewrite"><dt>${readingLabel(3)}</dt><dd>${esc(mirror.cleanRewrite)}</dd></div></dl><div class="portrait-mirror-actions"><button type="button" class="copy-portrait-mirror" data-core-index="${i}">Copy my 4-sign mirror</button><small class="portrait-copy-status" role="status"></small></div></section>`
      : '';
    const read = `<header class="portrait-banner" data-portrait-sign="${core.name}"><img src="${art(t.name)}" alt="${esc(t.name)}" fetchpriority="high"><div>
<a href="/signs/">← All twelve portraits</a><h1>${t.name} <em>Core</em></h1><p>${t.title}</p></div></header>
<details class="role-legend"><summary>How the four signs fit together</summary><p>The signs are symbolic prompts. They can’t tell you what someone thinks or predict how they’ll respond. Check the reading against what was actually said.</p><p class="portrait-key"><b>Core</b> is what drives you. <b>Balance</b> gives you two perspectives to weigh. <b>Exterior</b> is what others see you do.</p>
<nav class="portrait-orbit" aria-label="Your four signs">${line(core, 'Core', 'inner')}${line(a, 'Balance', 'balance')}${line(b, 'Balance', 'second-view')}${line(e, 'Exterior', 'outer')}</nav></details>
<div class="portrait-copy">
<h2>${fieldwork.portraits[i][0]}</h2><p>${esc(moments.openings[i][0])}</p>
${profile(core,a,b,e)}
<details class="chapters"><summary>Jump to a chapter</summary><nav class="portrait-skips" aria-label="Skip to a chapter"><a href="#two-paths">One sign, two different starting points</a><a href="#contrast">Where the reading might fall short</a>${mirror ? '<a href="#text-pattern">Text blind spot</a>' : ''}<a href="#quiet">Personal tastes</a><a href="#close">Relationships</a><a href="#work">Work</a><a href="#pressure">Under pressure</a><a href="#situations">More situations</a></nav></details>
${dualReading(i)}
<aside class="another-motive"><small>Similar behavior, different motives</small><h3>${t.name} and ${t.neighbor}</h3><p>${nearbyReading(i) ?? t.distinction}</p><a href="${pathFor(t.neighbor)}#inner">Read the ${t.neighbor} perspective →</a></aside>
<section id="inner">${world(core)}<small>${core.name} · Core</small><h2>${questions[i]}</h2><p>${i===5 ? moments.labels.find(row=>row[0].startsWith('When you spot a problem'))[0] : i===4 ? readingLabel(6) : t.core}</p>
<aside id="contrast"><h3>Where the reading might fall short</h3><p>${reflections[i]}</p></aside></section>
<section id="balance"><small>Balance · Two private perspectives</small><h2>${a.name} and ${b.name}</h2>
<div id="second-view" class="reader-pair">${checks(i)}</div>
<p>One answer may matter more. A firm limit on time, money or contact can rule out an option you’d otherwise prefer.</p>
</section>
<section id="outer">${world(e)}<small>${e.name} · Exterior</small><h2>What others might see</h2><p>${items[exteriorKey(i)][1][0]}</p>
${editPair(exteriorKey(i))}
<aside class="portrait-tempo">${world(e)}<div><small>What ${e.name} offers</small><h3><a href="/${exteriorKey(i)}/">${items[exteriorKey(i)][0][0]}</a></h3></div></aside>
</section>
<section id="quiet"><small>When nobody’s watching</small><h2>${t.quietTitle}</h2><p>${t.quiet}</p></section>
<section id="close"><small>Relationships</small><h2>With someone close</h2>${i===2 ? "<p>Did a compliment sound like flirting? If they ask, try “I meant that as a compliment between friends. I wasn’t flirting.” If they simply said thanks, you can leave it there.</p>" : ""}<h3>What you might welcome from them</h3><p>${i===7 ? readingLabel(7) : t.friend}</p></section>
<section id="work"><small>Work and creative life</small><h2>What you bring to a group</h2><p>${esc(moments.work[i][0])}</p>${[1,5,9].includes(i) ? '<p class="portrait-note">'+readingLabel(5)+'</p>' : ''}</section>
<section id="pressure"><small>Under pressure</small><h2>What could go unsaid</h2><p>${esc(mirror?.tooSoft ?? t.pressure)}</p><h3>What might sound harsher than you meant</h3><p>${esc(mirror?.tooSharp ?? t.alternative)}</p></section>
${textPatternBlock}


<section id="deeper"><small>Further reading</small><h2 id="situations">Your four signs in everyday life</h2>
${SITUATIONS.map(({ id, label }) => {
  const item = situations[t.name.toLowerCase()][id];
  return `<details class="portrait-situation"><summary>${esc(label)}</summary><p>${esc(item[0])}</p></details>`;
}).join('')}
<h3>Behind this reading</h3>
<details><summary>Why these four signs?</summary><p>Start at ${t.name} on the wheel. Three places forward gives ${a.name}. Three back gives ${b.name}. They sit opposite each other and share ${t.name}’s ${core.modality.toLowerCase()} rhythm. Here, cardinal means starting something, fixed means sustaining it and mutable means adapting it. Both perspectives share your inner rhythm. Your ${e.name} Exterior has a ${e.modality.toLowerCase()} rhythm.</p><p>Move four places forward from ${t.name}, a turn of 120°, and you reach ${e.name}. Both belong to ${core.element}. Astral IV uses that shared element to link your private motive with its outward expression.</p><a href="/#map?core=${t.name}">See ${t.name} on the sign map →</a></details>
<details><summary>When someone else shows ${t.name} outwardly</summary>
<p>For you, ${t.name} describes a private question. For a person with ${other} ${pair.name} Core, ${t.name} is the Exterior. What stays a private question for you often shows up openly in how they approach ${core.sells.toLowerCase()}.</p>
<p>${t.echo}</p><p>Recognizing something familiar in another person can start a conversation. How they treat you over time tells you more about a relationship than a shared sign.</p><a href="${pathFor(pair.name)}">Read the ${pair.name} portrait →</a></details>
<details><summary>What does ${e.name} offer others?</summary><p>In this framework, this is called “${esc(e.sells)}”. In plain language: “${esc(e.proposition)}”</p><p>${esc(moments.actions[i][0])}</p></details>
${guide}</section>
<aside class="daily-move" style="--sign-art:url('${art(t.name)}')"><small>A practical takeaway</small><p>${esc(moments.actions[i][0])}</p></aside>
<div id="replay" data-replay="${i}" data-own-first></div>
<details class="your-conversation"><summary>Deep dive: map your message through the 4 signs</summary>${writer(i,exteriorKey(i),false,undefined,true)}</details>
<details class="worked portrait-story"><summary>A separate story to explore this pattern</summary>
<p class="portrait-opening">${t.opening}</p>
<aside class="scene-choice" hidden aria-labelledby="choice-prompt">
<small>Try it · 30 seconds</small>
<h3 id="choice-prompt" tabindex="-1">${esc(t.decision.prompt)}</h3>
<div id="scene-change" hidden><p id="scene-first"></p><p tabindex="-1" id="scene-fact">${esc(t.decision.fact)}</p><p>What would you do now? You can keep your first choice.</p></div>
<div id="scene-options">${t.decision.options.map((o, i) => `<button type="button" data-response="${esc(t.decision.feedback[i])}">${esc(o)}</button>`).join('')}</div>
<div id="scene-result" hidden><p id="scene-after" tabindex="-1"></p><p id="scene-feedback"></p>
<a href="#example-balance">See how ${a.name} and ${b.name} weigh in ↓</a> <a href="/plan/">Make my own plan →</a></div>
<button type="button" id="scene-reset" hidden>Start again</button></aside>
<h3>${t.turn}</h3><p>${t.test}</p>
<p id="example-balance">${t.forward}</p><p>${t.back}</p><div class="turning-point"><h3>What changes the answer?</h3><p>Compare two versions of this moment. Either perspective can carry more weight.</p>
<details><summary>${t.factA}</summary><p>${t.resultA}</p></details>
<details><summary>${t.factB}</summary><p>${t.resultB}</p></details></div><blockquote>“${t.words}”</blockquote>
<p>${t.outside}</p>${[1,2,3,5,8,10].includes(i) ? '' : `<aside class="another-motive"><small>Similar behavior, different motives</small><h3>${t.name} and ${t.neighbor}</h3><p>${t.distinction}</p><a href="${pathFor(t.neighbor)}#inner">Read the ${t.neighbor} perspective →</a></aside>`}<h3>${pace[core.modality]} inside, ${pace[e.modality].toLowerCase()} outside</h3><p>${t.rhythm}</p><h3>${t.risk}</h3><p>${t.pressure}</p><h3>Another way to read the moment</h3><p>${t.alternative}</p>
</details>
<footer><a href="/signs/">All twelve Core signs</a><a href="/${e.name.toLowerCase()}-exterior/">Explore your ${e.name} Exterior →</a></footer></div>`;
    pages.set(
      pathFor(t.name),
      page(
        t.name + ' Core · ' + t.title,
        `A portrait of ${t.name} Core with ${a.name} and ${b.name} in Balance and ${e.name} Exterior. Explore relationships, work and how you respond under pressure.`,
        read,
      ),
    );
  }
  return pages;
}
