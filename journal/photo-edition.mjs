import { cover, ornament, seal, cutoutPortal } from './print-art.mjs';
import { readFileSync } from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url),'utf8'));
const {features,details,labels,slideshow} = read('./photo-edition.json');
const contexts = read('./photo-context.json');
const credits = read('./paintings/credits.json');
const checkRows=read('./reply-check.json');
const decisionWords=read('./decision-words.json');
const portraitList = read('./portraits.json');
const fieldworkData = read('./fieldwork.json');
const word = i=>decisionWords[i][0];
const slideText = i=>esc(slideshow[i][0]);
const deadlineEditor = `<details class="deadline-editor"><summary>Write a clearer message</summary>
  <form>
    <label>${word(1)}<input name="cutoff" required maxlength="90" placeholder="${word(2)}" autocomplete="off"></label>
    <label>${word(3)}<input name="fallback" required maxlength="260" placeholder="${word(4)}" autocomplete="off"></label>
    <button type="submit">Draft my reply</button>
    <div class="deadline-answer" hidden>
      <label>Your draft<textarea translate="no" rows="5"></textarea></label>
      <button type="button" class="deadline-copy">Copy my reply</button>
    </div>
    <p role="status"></p>
  </form></details>`;
export const groupCase = `<section class="group-case" id="group-chat"><h1>${word(12)}</h1><p>${word(13)}</p>
  <div class="check-choices">${[14,15].map(i=>`<button type="button" aria-pressed="false">${word(i)}</button>`).join('')}</div>
  <div class="group-reveal" hidden tabindex="-1">
    <p>${word(16)}</p><p>${word(17)}</p><p>${word(18)}</p>
    <blockquote>${word(19)}</blockquote><strong>${word(20)}</strong>
  </div></section>`;
const replyCheck = `<details class="reply-check"><summary>${checkRows[0][0]}</summary>
  <h2>${checkRows[1][0]}</h2>
  <div class="check-choices">${checkRows.slice(2,6).map(row=>`<button type="button" aria-pressed="false" class="check-choice">${row[0]}</button>`).join('')}</div>
  ${[[6,7],[8,9],[10,11],[10,12]].map(([title,copy],i)=>`<section tabindex="-1" class="check-result" hidden>
    <h3>${checkRows[title][0]}</h3><p>${checkRows[copy][0]}</p>
    ${i===1?deadlineEditor:i<2?'<button class="check-write" type="button">Write a clearer message</button>':'<button class="check-finish" type="button">I’ll leave it here</button>'}
  </section>`).join('')}
  <button class="check-space" type="button">They asked for space</button></details>`;
export const photoRows = [...decisionWords,...checkRows,...Object.values(contexts).flat(),...features,...Object.values(details),...labels,...slideshow];
const esc = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const f = i=>esc(features[i][0]);
const label = i=>esc(labels[i][0]);
const photo = (id,lead=false,alt='')=> {
  const name='print-'+id;
  const info=credits[name];
  if(!info) throw Error('No source for '+name);
  return `<figure class="print-photo"><img draggable="false" src="/art/${name}.webp" width="1050" height="680" alt="${esc(alt)}" ${lead?'fetchpriority="high" decoding="async"':'loading="lazy" decoding="async"'}></figure>`;
};
const swatches = ['vermillion', 'garden', 'iris', 'lagoon'];
const playPauseIcons = '<span class="icon-play" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M4.5 3.2L12.8 8L4.5 12.8Z" fill="currentColor"/></svg></span><span class="icon-pause" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><rect x="3.5" y="3" width="3.2" height="10" rx="1" fill="currentColor"/><rect x="9.3" y="3" width="3.2" height="10" rx="1" fill="currentColor"/></svg></span>';
const deskIcons = {
  library: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M3.5 5.2C5.7 4.4 8.2 4.6 10 5.8C11.8 4.6 14.3 4.4 16.5 5.2V15.4C14.3 14.6 11.8 14.8 10 16C8.2 14.8 5.7 14.6 3.5 15.4Z"/><path d="M10 5.8V16"/></svg>',
  map: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="10" cy="10" r="6.8"/><circle cx="10" cy="10" r="2.2"/><path d="M10 3.2V5.4M10 14.6V16.8M3.2 10H5.4M14.6 10H16.8"/></svg>',
  plan: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M10 4V16M4 8.2L10 6L16 8.2"/><path d="M4.5 13.5A2.5 2.5 0 0 0 9.5 13.5L7 8.2Z" fill="none"/><path d="M10.5 13.5A2.5 2.5 0 0 0 15.5 13.5L13 8.2Z" fill="none"/></svg>',
  research: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M2.5 10C4.6 6.7 7.1 5.2 10 5.2C12.9 5.2 15.4 6.7 17.5 10C15.4 13.3 12.9 14.8 10 14.8C7.1 14.8 4.6 13.3 2.5 10Z"/><circle cx="10" cy="10" r="2.4"/></svg>',
};
const folioSpreads = [
  { id: 'breakfast', cutout: 'folio-1', print: 'vermillion', num: '01', title: f(5), copy: f(6), path: '/family-on-call/', cta: f(10) },
  { id: 'confidence', cutout: 'folio-2', print: 'iris', num: '02', title: f(7), copy: f(8), path: '/signs/', cta: f(9) },
  { id: 'sharing-costs', cutout: 'folio-3', print: 'lagoon', num: '03', title: esc(word(12)), copy: esc(word(13)), path: '/casebook/', cta: slideText(13) },
  { id: 'plan', cutout: 'folio-4', print: 'garden', num: '04', title: f(11), copy: f(12), path: '/plan/', cta: slideText(14) },
];
const folioStage = `<div class="folio-stage" data-slideshow="folio" data-interval="7500" data-print="vermillion" role="region" aria-roledescription="carousel" aria-label="${slideText(5)}">
  <div class="folio-viewport">
    ${folioSpreads.map((s, i) => `<article class="cover-feature folio-slide" data-slide="${i}" data-plate="${s.print}" data-preview-img="/art/print-${s.id}.webp"${i === 0 ? ' data-active="true"' : ' hidden'}>
      ${cutoutPortal({ id: `folio-${i}`, src: `/art/print-${s.cutout}.webp`, alt: s.title, plate: s.print, variant: 'folio', lead: i === 0 })}
      <div class="folio-copy">
        <div class="folio-kicker"><span class="folio-index" translate="no">${s.num} / 04</span><span>${slideText(7)}</span><span class="gesture-cue">${slideText(15)}</span></div>
        <h3>${s.title}</h3>
        <p>${s.copy}</p>
        <div class="folio-actions">
          <a class="folio-cta" href="${s.path}">${s.cta}</a>
          <button type="button" class="preview-pill is-light" data-preview-trigger data-preview-group="folio">${slideText(16)}</button>
        </div>
      </div>
    </article>`).join('')}
  </div>
  <div class="folio-rail">
    <div class="folio-tabs" role="tablist" aria-label="${slideText(5)}">
      ${folioSpreads.map((s, i) => `<button type="button" class="folio-tab" data-slide-to="${i}" data-plate="${s.print}" aria-selected="${i === 0 ? 'true' : 'false'}">
        <img class="folio-tab-thumb cutout-thumb" draggable="false" src="/art/print-${s.cutout}.webp" width="76" height="52" alt="" loading="lazy" decoding="async">
        <span class="folio-tab-copy"><span class="folio-tab-num" translate="no">${s.num}</span><strong>${s.title}</strong></span>
        <i class="folio-progress" aria-hidden="true"></i>
      </button>`).join('')}
    </div>
    <div class="slide-controls">
      <button type="button" class="slide-btn" data-slide-prev aria-label="${slideText(0)}">←</button>
      <button type="button" class="slide-btn" data-slide-next aria-label="${slideText(1)}">→</button>
      <button type="button" class="slide-btn slide-toggle" data-slide-toggle data-state="playing" aria-pressed="false" aria-label="${slideText(2)}">${playPauseIcons}</button>
    </div>
  </div>
</div>`;
const draftSlipDeck = `<aside class="draft-slip-deck" data-slideshow="slip" data-interval="5800" role="region" aria-roledescription="carousel" aria-label="${slideText(7)}">
  <div class="draft-slip-head">
    <span class="draft-slip-badge">${slideText(7)}</span>
    <span class="gesture-cue">${slideText(15)}</span>
    <div class="slide-controls">
      <button type="button" class="slide-btn" data-slide-prev aria-label="${slideText(0)}">←</button>
      <button type="button" class="slide-btn" data-slide-next aria-label="${slideText(1)}">→</button>
      <button type="button" class="slide-btn slide-toggle" data-slide-toggle data-state="playing" aria-pressed="false" aria-label="${slideText(2)}">${playPauseIcons}</button>
    </div>
  </div>
  <div class="draft-slip-slides">
    <a class="draft-slip-card" draggable="false" data-slide="0" data-plate="lagoon" data-active="true" href="/casebook/">
      <strong>${esc(word(12))}</strong>
      <p>${esc(word(13))}</p>
      <span>${slideText(13)} →</span>
    </a>
    <a class="draft-slip-card" draggable="false" data-slide="1" data-plate="garden" href="/plan/" hidden>
      <strong>${f(16)}</strong>
      <p>${f(11)}</p>
      <span>${slideText(14)} →</span>
    </a>
    <a class="draft-slip-card" draggable="false" data-slide="2" data-plate="iris" href="/research/" hidden>
      <strong>${label(10)}</strong>
      <p>${f(8)}</p>
      <span>What the research says →</span>
    </a>
  </div>
  <div class="slide-dots" role="tablist" aria-label="${slideText(7)}">
    <button type="button" class="slide-dot" data-slide-to="0" aria-selected="true" aria-label="01"><i></i></button>
    <button type="button" class="slide-dot" data-slide-to="1" aria-selected="false" aria-label="02"><i></i></button>
    <button type="button" class="slide-dot" data-slide-to="2" aria-selected="false" aria-label="03"><i></i></button>
  </div>
</aside>`;
const replyCompanion = `<aside class="reply-companion" aria-label="${slideText(8)}">
  ${ornament(2)}
  <span class="companion-kicker">${slideText(7)}</span>
  <h3>${slideText(8)}</h3>
  <p>${slideText(9)}</p>
  <nav class="companion-links" aria-label="${slideText(12)}">
    <a href="/casebook/">Try the group chat case →</a>
    <a href="/plan/">Work through a decision →</a>
    <a href="/research/">What the research says →</a>
  </nav>
</aside>`;
const signCarousel = `<section class="sign-carousel-band" aria-labelledby="carousel-signs-title">
  <header class="sign-carousel-head">
    <div>
      <small>${slideText(7)} · ${slideText(15)}</small>
      <h2 id="carousel-signs-title">${slideText(6)}</h2>
    </div>
    <div class="sign-carousel-actions">
      <a class="carousel-all-link" href="/signs/">${f(9)} →</a>
      <div class="slide-controls">
        <button type="button" class="slide-btn" data-carousel-prev aria-label="${slideText(10)}">←</button>
        <button type="button" class="slide-btn" data-carousel-next aria-label="${slideText(11)}">→</button>
      </div>
    </div>
  </header>
  <div class="sign-carousel-track" tabindex="0" role="region" aria-label="${slideText(6)}">
    ${portraitList.map((s, i) => `<article class="sign-plate-card" data-print="${swatches[i % 4]}" data-preview-img="/art/${s.name.toLowerCase()}-exterior.webp">
      <a class="sign-plate-main" draggable="false" href="/signs/${s.name.toLowerCase()}/">
        <div class="sign-plate-top">${seal(i)}<span class="sign-cutout-cameo" data-print="${swatches[i % 4]}" aria-hidden="true"><img draggable="false" src="/art/print-portrait-${s.name.toLowerCase()}.webp" width="120" height="106" alt="" loading="lazy" decoding="async"></span><span class="sign-plate-num" translate="no">${String(i + 1).padStart(2, '0')}</span></div>
        <strong>${s.name}</strong>
        <p>${esc(fieldworkData.portraits[i][0])}</p>
      </a>
      <div class="sign-plate-foot">
        <button type="button" class="preview-pill" data-preview-trigger data-preview-group="signs">${slideText(16)}</button>
        <a class="sign-plate-go" href="/signs/${s.name.toLowerCase()}/" aria-label="${s.name}">→</a>
      </div>
    </article>`).join('')}
  </div>
</section>`;
const editionDesks = `<section class="edition-desks" aria-label="${slideText(12)}">
  <a class="desk-tile" data-print="vermillion" href="/#archive"><span class="desk-mark" aria-hidden="true">${deskIcons.library}</span><strong>Browse the library</strong><p>${f(4)}</p></a>
  <a class="desk-tile" data-print="iris" href="/#map"><span class="desk-mark" aria-hidden="true">${deskIcons.map}</span><strong>Explore your sign map</strong><p>${f(7)}</p></a>
  <a class="desk-tile" data-print="garden" href="/plan/"><span class="desk-mark" aria-hidden="true">${deskIcons.plan}</span><strong>Work through a decision</strong><p>${f(16)}</p></a>
  <a class="desk-tile" data-print="lagoon" href="/research/"><span class="desk-mark" aria-hidden="true">${deskIcons.research}</span><strong>What the research says</strong><p>${label(10)}</p></a>
</section>`;
export const coverIntro = `<div class="library-intro"><div>
  <h1><span>${f(0)}</span> <em>${f(1)}</em></h1>${cover}
  <p>${f(2)}</p>
  <div class="quick-paths"><div data-replay="" data-own-first></div>${replyCheck}</div>
  ${replyCompanion}
  <div class="hero-secondary-row"><a class="read-cover" href="/#archive">${f(3)}</a><button type="button" class="demo-start" hidden>${label(7)}</button></div>
  ${draftSlipDeck}
  </div>
  <section class="cover-stories"><h2>${f(4)}</h2>
  ${folioStage}
  ${signCarousel}
  ${editionDesks}</section>
</div>`;
export const coverDescription=f(2);
const extras = {
  'friendship-after-a-move':['friendship-after-a-move','reunion'],
  'family-on-call':['family-on-call','gathering'],
  'sharing-costs':['sharing-costs','dinner'],
  'invisible-work':['invisible-work','room'],
};
const work = ['project','shift','chat','teamwork','stage','cover-guest','cover-signs','folio-1','folio-2','folio-3','folio-4','cover-research','portrait-aries','portrait-taurus','portrait-gemini','portrait-cancer','portrait-leo','portrait-virgo','portrait-libra','portrait-scorpio','portrait-sagittarius','portrait-capricorn','portrait-aquarius','portrait-pisces','record','plans','listen','change','idea','field','practice'];
const signs = read('./portraits.json').map(s=>s.name.toLowerCase());
function supplement(slug) {
  const isPlan=slug==='plan';
  const p=i=>'<p>'+f(i)+'</p>';
  return `<aside class="print-supplement"><div class="supplement-row">${photo(isPlan ? slug : 'team', false, f(isPlan?11:16))}<div class="supplement-copy"><h2>${f(isPlan?11:16)}</h2>${isPlan?p(12)+p(13):p(17)}</div></div>
    <div class="supplement-row">${photo(isPlan?'coffee':'proof', false, f(isPlan?14:18))}<div class="supplement-copy"><h3>${f(isPlan?14:18)}</h3>${isPlan?p(15):p(19)+p(20)}</div></div></aside>`;
}
export function addPhotography(page,route) {
  const slug=route.slice(1,-1);
  if(slug==='artwork')return page.replace(/<ul>([^]*?)<\/ul>/,(_,list)=>{
    const entries = list.match(/<li id="[^]*?<\/li>/g);
    const groups = new Map();
    for(const entry of entries){
      const id = entry.match(/id="([^"]+)"/)[1];
      const item = credits[id];
      const key = item.credit === 'Unsplash License'
        ? 'Unsplash'
        : item.credit === 'Pexels License'
          ? 'Pexels'
          : label(8);
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(entry);
    }
    let idx = 0;
    return `<h2>${label(0)}</h2><p>${label(1)}</p>` + Array.from(groups,([name,rows])=>
      `<details class="photo-sources"${idx++ === 0 ? ' open' : ''}><summary><span>${name}</span> · ${rows.length}</summary><ul>${rows.join('')}</ul></details>`).join('');
  });
  if(slug==='research'){
    for (const [id,pic] of Object.entries({texts:'research',needs:'second',listening:'listen',action:'practice',limits:'street'})){
      page=page.replace('<section id="'+id+'">',m=>m+photo(pic, false, label(2)));
    }
    return page;
  }
  if(slug==='plan'){
    const household = `<aside class="print-supplement household" hidden>
      <div class="supplement-row">${photo('plan', false, checkRows[19][0])}<div class="supplement-copy"><h2>${checkRows[19][0]}</h2><p>${checkRows[20][0]}</p><p>${checkRows[21][0]}</p></div></div>
      <div class="supplement-row">${photo('coffee', false, checkRows[22][0])}<div class="supplement-copy"><h3>${checkRows[22][0]}</h3><p>${checkRows[23][0]}</p></div></div></aside>`;
    return page.replace('</main>','</main>'+supplement(slug)+household);
  }
  if(slug==='casebook')return page.replace('</main>','</main>'+supplement(slug));
  if(slug==='signs')return page.replace('<div class="portrait-copy">',m=>m+`<section class="essay-copy signs-editorial-spread">${photo('signs', false, label(5))}<div class="signs-editorial-copy"><h2>${label(5)}</h2><p>${label(3)}</p><p>${label(4)}</p></div></section>`);
  if(slug.startsWith('signs/')){
    const sign=slug.slice(6);
    const labelSign = sign[0].toUpperCase() + sign.slice(1);
    return page.replace('<section id="quiet"',photo(sign, false, labelSign)+'<section id="quiet"')
      .replace('<section id="work"',photo(work[signs.indexOf(sign)], false, labelSign)+'<section id="work"');
  }
  if(extras[slug]){
    const [first,last]=extras[slug];
    return page.replace('<aside class="essay-note">',photo(first, false, label(2))+'<aside class="essay-note">')
      .replace('<section id="after"',photo(last, false, label(2))+'<section id="after"');
  }
  if(page.includes('id="explanation"')){
    const photoBySubject = {
      'disagree-without-leaving-it-open':'field', 'weighing-two-perspectives':'dinner',
      'initiative-and-consistency':'plans', 'when-refining-delays-the-decision':'proof',
      'the-tempo-flip':'the-tempo-flip', 'the-next-person-in-the-chain':'teamwork',
      'the-quietest-person-already-decided':'breakfast', 'the-value-people-can-use':'the-value-people-can-use',
    };
    const entry = contexts[slug];
    const image = photo(photoBySubject[slug] ?? slug, false, entry ? entry[0][0] : label(2));
    const passage = entry
      ? `<section class="photo-context" id="closer-look">${image}<h2>${esc(entry[0][0])}</h2><p>${esc(entry[1][0])}</p></section>`
      : image;
    page=page.replace('<div class="study">',passage+'<div class="study">');
    if(details[slug])page=page
      .replace(/(<section class="essay-copy" id="everyday-life">[^]*?)<small>/,(_,start)=>start+'<p>'+esc(details[slug][0])+'</p><small>');
  }
  return page;
}
