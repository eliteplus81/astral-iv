import { artDirection, seal } from './print-art.mjs';
import { groupCase } from './photo-edition.mjs';
import { caseIndex } from './case-index.mjs';
import { addPhotography } from './photo-edition.mjs';
import { essays, essayBody } from './essays.mjs';
import { note } from './evidence.mjs';
import { primer, takeaway } from './practice.mjs';
import { library } from './library.mjs';
import { weave } from './stories.mjs';
import { decision } from './decisions.mjs';
import { atlas, illustration } from './atlas.mjs';
import { readFileSync } from 'node:fs';
import { conversations, conversationPage, currentLinks } from './everyday.mjs';
import { readerEdition, items } from './reader.mjs';

const exercises = JSON.parse(
  readFileSync(new URL('../src/framework/signExercises.json', import.meta.url), 'utf8'),
);
const names = exercises.map((item) => item.sign);
const values = Array.from(
  readFileSync(new URL('../src/framework/zodiac.ts', import.meta.url), 'utf8').matchAll(
    /sells: '([^']+)'/g,
  ),
  (match) => match[1],
);
if (values.length !== 12 || names.length !== 12) throw new Error('Incomplete Astral IV reference');

const checkout = process.env.JOURNAL_CASEBOOK_URL;
if (checkout && new URL(checkout).protocol !== 'https:') throw new Error('Use an HTTPS checkout URL');
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export const casebook = `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Practice real conversations | Astral IV Journal</title>
<meta property="og:title" content="The group chat went quiet | Venus in Drafts"><meta property="og:description" content="Three friends read your dinner invitation. Nobody answered. Rehearse a calm reply, then try a 30-second fairness warm-up below.">
<meta name="description" content="Three friends read your dinner invitation. Nobody answered. Rehearse a calm reply, then try a 30-second fairness warm-up below.">
<link rel="stylesheet" href="/field-notes/journal.css"></head>
<body><a class="skip" href="#content">Skip to content</a>
<header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header>
<main id="content" class="case-page">
<a class="return-library view-back" href="/field-notes/">← Back to check-in</a>
<header class="casebook-banner"><small>Interactive rehearsals · 15 real-life scenarios</small><p>Practice responding calmly when one new detail changes what’s fair—starting with a quiet group chat, then a 30-second sharing warm-up and 13 everyday scenarios below.</p></header>
${groupCase}
<section id="sample">
<header class="locker-intro"><span>A 30-second decision about sharing fairly</span><h2>The Last Locker</h2>
<p>Two teams each need a whole locker for their equipment. Only one is left. You have the key. What would make the arrangement fair to both teams?</p></header>
<div hidden id="answer"><ol class="task-track"><li>Before</li><li>After</li><li>What changed?</li></ol>
<fieldset id="allocation"><legend>What would you propose first?</legend>
<label><input type="radio" name="allocation">Split the space down the middle.</label>
<label><input type="radio" name="allocation">Give it to the team that asked first.</label>
<label><input type="radio" name="allocation">Find out when each team needs it.</label></fieldset>
<button type="button" id="unlock" disabled>Reveal a new fact →</button>
<small id="unlock-hint" class="unlock-hint">Choose your first move above to reveal the new fact.</small>
<div id="locker-fact" hidden><div class="locker-schedule" tabindex="-1"><p>Each team takes its gear home after practice. Their schedules just arrived.</p>
<div><strong>Monday</strong>Robotics · full locker</div><div><strong>Friday</strong>Drama · full locker</div></div>
<label for="draft">What would you tell both teams now?</label>
<textarea id="draft" rows="3" maxlength="600" placeholder="Here’s how we can share it…"></textarea>
<small>You can leave this blank and see how the new information changes the decision. Refreshing clears your answer.</small>
<button type="button" id="copy-draft" disabled>Copy my reply</button>
<button type="button" id="locker-compare">See why the schedule matters</button>
<div id="locker-review" hidden><h2 tabindex="-1">What changed?</h2><div class="locker-notes"><div><strong>Before</strong><p></p></div><div><strong>After</strong><p></p></div></div>
<p id="locker-feedback"></p><p class="decision-context">${note("locker")}</p></div></div></div>
<noscript><p>Robotics needs the whole locker on Monday and drama needs it on Friday. Both take their gear home afterwards. What would you tell them?</p></noscript>
<details class="solution"><summary>One way to share the locker</summary>
<blockquote>“Robotics can use the whole locker on Mondays and drama on Fridays. Please clear it and return the key to the office after each session. Can both teams try that for two weeks?”</blockquote>
<p>Fair access matters. Splitting the space leaves both teams short. The schedules show that sharing time gives each team what it needs. Check that someone can receive the key before promising the handover.</p>
<h3>How the four roles helped</h3><p><b>Libra</b> asks what terms both teams can accept. <b>Capricorn</b> checks timing. <b>Cancer</b> checks whether anyone’s gear would be left without a home. Since both teams take it home, timing carries more weight. <b>Aquarius</b> changes the booking rule.</p>
<p>If either team needs overnight storage, reopen the arrangement before the next booking.</p></details>
<div id="after-locker" hidden><a href="/plan/" class="locker-next">Work through my own decision →</a></div>
</section>${caseIndex}${checkout ? `<details class="book-more"><summary>More about the workbook</summary><section class="book-intro"><div class="book-cover"><img src="/art/open-chord.webp" width="1536" height="1024" alt=""><span>Venus in Drafts</span><strong>The Decision<br>Casebook</strong></div><div><h2>The Decision Casebook</h2><p>The separate workbook covers twelve everyday dilemmas, from sharing credit to setting a deadline. Each one gives you a decision, the cost of making it and words you can use.</p><a class="purchase" href="${escape(checkout)}">View price and buy the PDF <svg class="inline-ext-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false"><path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></section></details>` : ''}
</main>
<footer class="footer"><a href="/field-notes/">Back to check-in</a><a href="/field-notes/#archive">Guides</a></footer></body></html>`;

function readingMap(index) {
  const core = (index + 8) % 12;
  return `<aside class="sign-strip" aria-label="Signs in this example">
    <p class="symbol-key">The signs are symbolic prompts. They can’t tell you what someone thinks or predict how they’ll respond. Check the reading against what was actually said.</p>
    <a href="#role-0">Core · motive<strong>${names[core]}</strong></a>
    <a href="#role-2">Exterior · action<strong>${names[index]}</strong></a>
    <a href="#role-1">Balance · two checks<strong>${names[(core + 3) % 6]} &amp; ${names[((core + 3) % 6) + 6]}</strong></a>
  </aside>`;
}

export function publish(html, route, origin, _mirrors) {
  const active = (href, match) => (match ? ` href="${href}" aria-current="page"` : ` href="${href}"`);
  const moonGlyph = '<path d="M12.6 9.8A5.2 5.2 0 0 1 6.2 3.4a5.2 5.2 0 1 0 6.4 6.4Z"/>';
  const sunGlyph = '<circle cx="8" cy="8" r="2.6"/><path d="M8 2.2v1.3M8 12.5v1.3M2.2 8h1.3M12.5 8h1.3M3.9 3.9l.95.95M11.15 11.15l.95.95M12.1 3.9l-.95.95M4.85 11.15l-.95.95"/>';
  const themeBtn =
    `<button type="button" class="theme-toggle theme-orb-switch" id="theme-toggle" role="switch" aria-checked="false" aria-label="Switch color theme">` +
    `<span class="orb-track" aria-hidden="true">` +
    `<svg class="track-glyph glyph-moon" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" focusable="false">${moonGlyph}</svg>` +
    `<svg class="track-glyph glyph-sun" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" focusable="false">${sunGlyph}</svg>` +
    `</span>` +
    `<span class="orb-knob" aria-hidden="true">` +
    `<svg class="knob-glyph glyph-moon" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false">${moonGlyph}</svg>` +
    `<svg class="knob-glyph glyph-sun" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" focusable="false">${sunGlyph}</svg>` +
    `</span>` +
    `</button>`;
  const nav =
    themeBtn + `<details class="site-menu"><summary>Menu</summary><nav class="ed-nav" aria-label="Journal"><span class="nav-group">Start a session</span><a class="start-message" href="/#replay">Write a clearer message</a><a${active('/plan/', route === '/plan/')}>Boundaries and decisions</a><a${active('/casebook/', route === '/casebook/')}>Practice real conversations</a><span class="nav-group">Reflect &amp; learn</span><a${active('/#archive', route === '/')}>Reflection guides</a><a${active('/signs/', route.startsWith('/signs/'))}>12 communication patterns</a><a href="/#map">Your sign map</a><span class="nav-group">Evidence &amp; credits</span><a${active('/research/', route === '/research/')}>Psychology &amp; honest limits</a><a${active('/artwork/', route === '/artwork/')}>Artwork and credits</a></nav></details>`;
  const mark = '<img src="/favicon.svg" alt="" width="40" height="40"><span translate="no">Venus <i>in</i> Drafts</span>';

  let page = html
    .replace('>Astral IV Journal</a>', '>' + mark + '</a>')
    .replace(/<a class="app-link"[^]*?<\/a>/, nav);
  if (route === '/') {
    page = library(page, atlas(names, exercises, values, escape));
  } else if (essays[route.slice(1,-1)]) {
    page = page.replace('</main>',essayBody(route.slice(1,-1),readingTools)+'</main>');
  } else if (conversations[route.slice(1,-1)]) {
    const slug = route.slice(1,-1);
    page = conversationPage(page, slug, readingTools(), names);
    page = page.replace('</main>', '<a class="return-library" href="/#archive">← Back to guides</a></main>');
  } else if (page.includes('class="post-body"')) {
    page = weave(
      articleEdition(
        page,
        route,
        names.findIndex((name) => route === '/' + name.toLowerCase() + '-exterior/'),
      ),
      route.slice(1, -1),
    );
    const key = route.slice(1, -1);
    page = page
      .replace('<div class="post-body">', '<div class="post-body">' + primer(key))
      .replace(
        /<\/div>\s*<details class="app-extra">/,
        takeaway(key) + '</div><details class="app-extra">',
      );
    if (key === 'the-four-roles') {
      page = page.replace(primer(key), '').replace('</section>', '</section>' + primer(key));
    }
    if (!page.includes('id="apply"')) throw Error('Missing practice section on ' + route);
    page = readerEdition(page,key);
  } else if (route === '/404.html') {
    return page.replace(
      /<body>[^]*?<\/body>/,
      `<body><header class="masthead"><a class="wordmark" href="/">${mark}</a>${nav}</header>
      <main class="lost"><h1>Page not found</h1><p>You can look up the article in the library or start a fresh draft. If you followed a saved link, the page may have moved.</p>
      <a class="primary-link" href="/#archive">Browse the library</a> <a href="/#replay">Write a clearer message</a></main></body>`,
    );
  }
  if (page.includes('id="decision"')) {
    page = page.replace(/(<div class="reading-tools"><a )href="[^"]*">[^<]+<\/a>/, '$1href="#decision">Jump to the rewrite example ↓</a>');
  } else if (page.includes('id="replay"')) {
    page = page.replace(/(<div class="reading-tools"><a )href="[^"]*">[^<]+<\/a>/, '$1href="#replay">Try it on your own message ↓</a>');
  }
  page = artDirection(addPhotography(currentLinks(page),route),route);
  const quickPreviewDialog = route === '/'
    ? `<dialog class="quick-preview-sheet" id="quick-preview" aria-labelledby="qp-title">
      <div class="sheet-grab-handle" data-qp-handle aria-hidden="true"><span></span></div>
      <div class="qp-bar">
        <span class="qp-count" id="qp-count" translate="no">01 / 01</span>
        <span class="gesture-cue">Swipe or drag</span>
        <div class="slide-controls">
          <button type="button" class="slide-btn" id="qp-prev" aria-label="Previous slide">←</button>
          <button type="button" class="slide-btn" id="qp-next" aria-label="Next slide">→</button>
          <button type="button" class="slide-btn qp-close" id="qp-close" aria-label="Close preview"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></button>
        </div>
      </div>
      <div class="qp-body" id="qp-body">
        <figure class="qp-media"><img id="qp-img" draggable="false" src="/art/print-portrait-aries.webp" width="700" height="420" alt="" decoding="sync"></figure>
        <div class="qp-copy">
          <h3 id="qp-title"></h3>
          <p id="qp-desc"></p>
          <div class="qp-actions">
            <a class="qp-open" id="qp-open" href="/">Open full reading →</a>
          </div>
        </div>
      </div>
    </dialog>`
    : '';
  const appDock = `<nav class="app-tab-bar" aria-label="Sessions and tools">
    <a${active('/', route === '/')} data-dock="home"><svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 9.2L10 3.8L16.5 9.2V16.2H12.2V12H7.8V16.2H3.5Z"/></svg><span>Check-in</span></a>
    <a href="/#replay" data-dock="replay"><svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 5.5H16V13.5H8.2L4 16.5Z"/></svg><span>Reply</span></a>
    <a${active('/plan/', route === '/plan/')} data-dock="plan"><svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 4V16M4 8.2L10 6L16 8.2"/><path d="M4.5 13.5A2.5 2.5 0 0 0 9.5 13.5L7 8.2Z"/><path d="M10.5 13.5A2.5 2.5 0 0 0 15.5 13.5L13 8.2Z"/></svg><span>Boundaries</span></a>
    <a${active('/casebook/', route === '/casebook/')} data-dock="casebook"><svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.8"/><circle cx="10" cy="10" r="2.2"/><path d="M10 3.2V5.4M10 14.6V16.8M3.2 10H5.4M14.6 10H16.8"/></svg><span>Practice</span></a>
    <a href="/#archive" data-dock="archive"><svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 5.2C5.7 4.4 8.2 4.6 10 5.8C11.8 4.6 14.3 4.4 16.5 5.2V15.4C14.3 14.6 11.8 14.8 10 16C8.2 14.8 5.7 14.6 3.5 15.4Z"/><path d="M10 5.8V16"/></svg><span>Guides</span></a>
  </nav>`;
  page = page.replace('</body>', '<div class="signature"><a href="/" translate="no"><span>Venus <i>in</i> Drafts</span></a><span>Self-guided communication therapy</span></div>' + quickPreviewDialog + appDock + '</body>');
  if (route !== '/artwork/') {
    page = page.replace('</body>', '<div class="credit-link"><a href="/artwork/">Artwork and credits</a></div></body>');
  }
  return page.replace(
    '</head>',
    `<meta property="og:url" content="${origin}${route}">
    <meta property="og:image" content="${origin}${route === '/' ? '/illustrated-cover.png' : thumb(route)}">
    <meta name="twitter:card" content="summary_large_image"></head>`,
  );
}

const world = seal;

function cover(route, index) {
  if (index < 0) {
    const key = route.slice(1, -1);
    const label = essays[key]?.title?.[0] ?? items[key]?.[0]?.[0] ?? conversations[key]?.[0] ?? 'Venus in Drafts';
    return `<img class="scene" alt="${escape(label)}" fetchpriority="high" src="${thumb(route)}">`;
  }
  const core = (index + 8) % 12;
  return `<div class="orrery" aria-label="Explore the four signs" role="group"><svg aria-hidden="true" viewBox="0 0 400 400" fill="none" stroke="#ffdb9d" stroke-opacity=".48">
    <circle cx="200" cy="200" r="166"/><circle cx="200" cy="200" r="148" stroke-dasharray="1 7"/>
    <ellipse cx="200" cy="200" rx="199" ry="72" transform="rotate(-36 200 200)"/>
    <path d="M52 275L277 53L346 279Z" stroke-dasharray="4 6"/></svg>
    ${[index, core, (core + 3) % 12, (core + 9) % 12]
      .map((id, i) => {
        const label = names[id] + ' · ' + ['Exterior', 'Core', 'Balance', 'Balance'][i];
        return `<a href="#role-${[2, 0, 1, 1][i]}" aria-label="${label}" title="${label}">${world(id)}</a>`;
      })
      .join('')}<span class="orbit-key">The center shows the action. Tap a symbol to see the intention or one of the two checks behind it.</span></div>`;
}

function thumb(url) {
  const essay=essays[url.split('/')[1]];
  if(essay) return '/art/'+essay.art+'.webp';
  if(url==='/artwork/' || url==='/research/' || url==='/')return '/art/journal-city.webp';
  if(url.startsWith('/signs/'))return '/art/'+(url.split('/')[2]? url.split('/')[2]+'-exterior':'the-twelve-signs')+'.webp';
  if (url === '/plan/') return '/art/choice.webp';
  if (url === '/casebook/') return '/art/print-casebook.webp';
  const key = url.split('/')[1];
  return key && key !== 'casebook' ? '/art/' + key + '.webp' : '/art/' + illustration(url) + '.webp';
}

function readingTools() {
  return `<div class="reading-tools"><a href="#decision">Try the exercise ↓</a><span class="reading-time" translate="no" hidden></span><details class="article-actions"><summary>Article options</summary><button hidden type="button" id="save">Save article</button><button hidden type="button" id="share">Copy link</button></details></div>`;
}
function articleEdition(page, route, index) {
  const slug = route.slice(1, -1);
  const tools = readingTools();
  page = page.replace(/<header class="post-header">([^]*?)<\/header>/, (_, body) => {
    const copy = body
      .replace(
        'Capricorn Exterior · Give the plan a date it can keep',
        'Capricorn Exterior · Set a deadline you can meet',
      )

      .replace(
        'Reading the solution and recognizing it feels different from solving a new problem on your own.',
        'Exam tomorrow? Try a question with your notes closed tonight. Recognizing a solution on the page can hide the step you can’t recall.',
      )
      .replace(/<a class="back-link"[^]*?<\/a>/, '')
      .replace(' Exterior · ', ' Exterior · <em>');
    return `<header class="post-header${index >= 0 ? ' constellation' : ''}">${cover(route, index)}
      <div class="opening"><a class="return-library view-back" href="/#archive">← Back to guides</a>${index >= 0 ? copy.replace('</h1>', '</em></h1>') : copy}${index >= 0 ? '<div class="open-invite">Anyone can try this. ' + names[index] + ' describes the action in this example. <a href="/signs/' + names[index].toLowerCase() + '/">Born under ' + names[index] + '?</a></div>' : ''}${tools}</div></header>
      ${index >= 0 ? readingMap(index) : ''}`;
  });
  // Establish the situation before asking readers to make a choice.
  if (slug === 'the-twelve-signs' || slug === 'the-four-roles') {
    page = page.replace('<div class="post-body">', '<div class="post-body">' + decision(slug));
  } else {
    const pauses = {
      'the-open-chord': 4,
      'maras-ledger-and-idris-tape': 2,
      'turning-a-decision-into-a-chord': 3,
      'the-value-people-can-use': 4,
      'the-120-degree-shift': 3,
      'how-to-take-an-l-with-dignity': 3,
      'weighing-two-perspectives': 2,
      'when-refining-delays-the-decision': 2,
      'understanding-other-people': 2,
    };
    const pause = pauses[slug] ?? (index >= 0 ? 2 : 1);
    let seen = 0;
    page = page.replace(/<\/section>/g, (end) => (++seen === pause ? end + decision(slug) : end));
  }
  if (index >= 0) {
    let section = 0;
    page = page.replace(/<section><h2>/g, () => `<section id="role-${section++}"><h2>`);
  }
  if (slug === 'the-twelve-signs') {
    names.forEach((name, i) => {
      page = page.replace(
        `href="#${name.toLowerCase()}">${name}</a>`,
        `href="#${name.toLowerCase()}">${world(i)}${name}</a>`,
      );
    });
  }
  page = page
    .replace(/<div class="story-entry-links">[^]*?<\/div>/, '')
    .replace(
      /<nav class="try-guide"[^>]*>\s*<h2>(.*?)<\/h2>([^]*?)<\/nav>(\s*<\/article>)/,
      (_, _heading, links, tail) =>
        '<details class="app-extra"><summary>Continue in the Astral IV app</summary>' +
        links.replace(/<a href="(https:\/\/astral-iv\.pages\.dev\/[^"]*)"/g, '<a target="_blank" rel="noopener noreferrer" href="$1"') +
        '</details>' +
        tail,
    );
  return page.replace(
    /(<\/article>[^]*?)(<\/main>)/,
    (_, tail, end) =>
      tail.replace(
        /<a href="(\/[^"]+)">([^<]+)<\/a>/g,
        (_, path, label) => {
          const key = path.split('/')[1];
          const title = path.includes('#') ? label : (items[key]?.[0]?.[0] ?? conversations[key]?.[0] ?? label);
          return `<a href="${path}"><img src="${thumb(path)}" loading="lazy" alt="${escape(title)}">${title}</a>`;
        },
      ) +
      '<a class="return-library" href="/#archive">← Back to guides</a>' +
      end,
  );
}
