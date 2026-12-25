import { libraryPhoto, librarySeal } from './print-art.mjs';
import { coverIntro, coverDescription } from './photo-edition.mjs';
import { essays } from './essays.mjs';
import { guideLink } from './evidence.mjs';
import { situations } from './practice.mjs';
import { conversations } from './everyday.mjs';
import { items } from './reader.mjs';
const groups = {
  framework: [
    'Decisions',
    'weighing-two-perspectives',
    'when-refining-delays-the-decision',
  ],
  people: [
    'Relationships',
    'understanding-other-people',
    'connection-and-compatibility',
    'disagree-without-leaving-it-open',
    'whose-view-is-missing',
  ],
  practice: [
    'Work & learning',
    'learning-and-creative-work',
    'the-next-person-in-the-chain',
    'initiative-and-consistency',
    'the-value-people-can-use',
  ],
  signs: ['How you sound', 'the-four-roles', 'the-twelve-signs', 'the-tempo-flip'],
  conversations: ['Conversations', ...Object.keys(conversations)],
};
const lead = [
  'friendship-after-a-move', 'the-120-degree-shift', 'family-on-call',
  'the-quietest-person-already-decided', 'sharing-costs', 'invisible-work',
  'maras-ledger-and-idris-tape', 'turning-a-decision-into-a-chord',
  'how-to-take-an-l-with-dignity', 'the-open-chord',
  'the-four-roles', 'understanding-other-people', 'connection-and-compatibility',
];
export function library(html, atlas) {
  const entries = new Set([...Object.keys(items), ...Object.keys(conversations),...Object.keys(essays)]);
  if (entries.size !== 31 + Object.keys(essays).length) throw Error('Journal catalogue incomplete: ' + entries.size);
  const cards = [...new Set([...lead, ...entries.keys()])].map((key) => {
    const essay = essays[key];
    const topic = essay?.group ?? Object.keys(groups).find((id) => groups[id].includes(key)) ?? 'signs';
    const context = situations[key];
    const [title, desc] = essay ? [essay.title[0],essay.intro[0]] : conversations[key] || [items[key][0][0],items[key][1][0]];
    return `<li data-topic="${topic}" data-also="${conversations[key] ? (key === 'the-120-degree-shift' ? 'practice' : 'people') : context?.[0] || ''}" data-tags="${essay?.tags || (conversations[key] ? '' : context?.[4] || '')}"><a class="book" href="/${key}/"><img src="/art/print-${libraryPhoto(key)}.webp" width="610" height="300" alt="${title.replaceAll('"', '&quot;')}" loading="lazy">${librarySeal(key)}<div><h2>${title}</h2><p>${desc}</p></div></a><button type="button" class="book-preview-btn" data-preview-trigger data-preview-group="archive">Quick preview</button></li>`;
  });
  return html.replaceAll('Still thinking about that text? Try two ways it could sound, then decide whether to follow up. Your sign offers a symbolic perspective.',
    coverDescription).replace(
    /<main[^]*?<\/main>/,
    `<main id="content" class="index-main">
 <div id="archive">
 ${coverIntro}
 <div class="shelf">
 <a class="return-library view-back" href="/">← Back to check-in</a>
 <header class="shelf-heading"><h2>Reflection guides</h2> <form class="archive-search" role="search" hidden><label for="journal-search">Search Venus in Drafts</label><input type="search" placeholder="Search “say no” or “guilt”" id="journal-search" autocomplete="off"></form></header>
 <p class="library-tip">Who keeps a friendship going after a move? Who fronts the money for a group gift? Sometimes the hardest part of a conversation is an arrangement nobody remembers making.</p>${guideLink}<div class="topics" hidden><label for="topic">Topic</label><select id="topic" aria-label="Filter by topic">${Object.entries(
   { all: ['All articles'], ...groups, saved: ['Saved'] },
 )
   .map(([id, [label]]) => `<option value="${id}">${label}</option>`)
   .join('')}</select>
 <div class="tabs">${Object.entries({ all: ['All articles'], ...groups, saved: ['Saved'] })
   .map(([id, [label]]) => `<button data-category="${id}">${label}</button>`)
   .join('')}</div>
 <span class="archive-status" role="status"></span></div>
 <div class="spotlight" hidden>
 <div data-intent="tone" hidden><h2>Did I sound cold?</h2><p>If they understood your boundary, you can keep it. If your tone hurt, try “I’m sorry I snapped. I still need the evening to myself.”</p><a href="/turning-a-decision-into-a-chord/">My voice note sounded angry</a></div>
 <div data-intent="space" hidden><h2>They asked for space</h2><p>Give them the space they asked for. Keep this reflection private unless they reopen the conversation.</p><a data-space href="/#space">Keep this private</a></div>
 <div data-intent="privacy" hidden><h2>What if I shared too much?</h2><p>Feeling exposed doesn’t mean you did anything wrong. If you need privacy, try “I’d like to keep what I told you between us.”</p><a href="/#replay">Try it on your own message</a></div>
 <div data-intent="friendly" hidden><h2>I was just being friendly</h2><p>Warmth is not a promise. If they ask about a date, you can say “I enjoy talking to you. I see this as friendship.”</p><a href="/signs/gemini/#close"><span>Gemini</span> · <span>Relationships</span></a></div>
 <div data-intent="eager" hidden><h2>Did I sound too eager?</h2><p>Wanting closeness is okay. If you already said you’d like to see them, you can wait without taking it back.</p><a href="/when-refining-delays-the-decision/">Do I really need to send another text?</a></div>
 <div data-intent="friendship" hidden><h2>Friendship</h2><p>A friend cancelled again. Your reply reassures her but says little about how you feel.</p><a href="/#friendship">Replay a text</a></div>
 </div>
 <div class="sign-match" hidden><a class="start-reading"></a><a class="other-reading"></a></div>
 <a class="find-birthday" hidden href="/#map">Find your sign by birthday →</a>
 <div class="situation-links" hidden>Try a guided plan <a href="/plan/#trust">Repair trust</a><a href="/plan/#chores">Share chores</a><a href="/plan/#event">Postpone an event</a></div>
 <a class="match-plan" href="/plan/" hidden><strong></strong><span></span></a>
 <div id="nothing" hidden><p></p><button>Show all articles</button></div>
 <ul class="catalogue">${cards.join('')}</ul>
 <nav class="pager" aria-label="Article pages" hidden><button id="prev">← Previous</button><span></span><button id="next">Next →</button></nav>
 <a class="sample-link" href="/casebook/">Try the group chat case</a>
 </div></div>
 ${atlas}</main>`,
  );
}
