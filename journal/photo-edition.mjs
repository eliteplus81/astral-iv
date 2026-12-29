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
    <blockquote>${word(19)}</blockquote>
    <div class="group-copy-row"><button type="button" class="group-copy">Copy reply</button><small class="group-copy-status" role="status"></small></div>
    <strong>${word(20)}</strong>
  </div></section>`;
const replyCheck = `<details class="reply-check"><summary>${checkRows[0][0]}</summary>
  <h2>${checkRows[1][0]}</h2>
  <div class="check-choices">${checkRows.slice(2,6).map(row=>`<button type="button" aria-pressed="false" class="check-choice">${row[0]}</button>`).join('')}</div>
  ${[[6,7],[8,9],[10,11],[10,12]].map(([title,copy],i)=>`<section tabindex="-1" class="check-result" hidden>
    <h3>${checkRows[title][0]}</h3><p>${checkRows[copy][0]}</p>
    ${i===1?deadlineEditor:i<2?'<button class="check-write" type="button">Write a clearer message</button>':'<button class="check-finish" type="button">I’ll leave it here</button>'}
  </section>`).join('')}
  <button class="check-space" type="button">They asked for space</button>
  <section class="check-closure" tabindex="-1" hidden>
    <h3>${labels[9][0]}</h3>
    <p>${labels[10][0]}</p>
    <button type="button" class="check-closure-done">${labels[11][0]}</button>
  </section></details>`;
const deadFeatures = new Set([3, 4, 6, 8, 10, 11, 12, 13, 15]);
const deadSlides = new Set([5, 13, 14, 26, 27, 28, 30, 31, 32, 35, 54, 55, 59]);
export const photoRows = [
  ...decisionWords,
  ...checkRows,
  ...Object.values(contexts).flat(),
  ...features.filter((_, i) => !deadFeatures.has(i)),
  ...Object.values(details),
  ...labels,
  ...slideshow.filter((_, i) => !deadSlides.has(i)),
];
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
  library: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 6.2C6.8 5.2 9.8 5.4 12 7V18.6C9.8 17 6.8 16.8 4 17.8Z" fill="currentColor" fill-opacity=".16"/><path d="M20 6.2C17.2 5.2 14.2 5.4 12 7V18.6C14.2 17 17.2 16.8 20 17.8Z"/></svg>',
  map: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="2.8"/><path d="M12 3.8V6.4M12 17.6V20.2M3.8 12H6.4M17.6 12H20.2"/></svg>',
  plan: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M5 17.5C7.4 11.2 10.1 8 12 8C13.9 8 16.6 11.2 19 17.5" fill="currentColor" fill-opacity=".14"/><path d="M4.5 9.2L12 6.8L19.5 9.2M12 4.5V19.5M8.5 19.5H15.5"/><path d="M4.8 14.5A2.8 2.8 0 0 0 10.2 14.5L7.5 8.8Z"/><path d="M13.8 14.5A2.8 2.8 0 0 0 19.2 14.5L16.5 8.8Z"/></svg>',
  research: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M3 12C5.6 8 8.6 6.2 12 6.2C15.4 6.2 18.4 8 21 12C18.4 16 15.4 17.8 12 17.8C8.6 17.8 5.6 16 3 12Z" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="3"/></svg>',
};
const checkinChev = '<svg class="checkin-chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8L6 12.5"/></svg>';
const therapyCheckIn = `<section class="therapy-checkin" aria-labelledby="checkin-title">
  <div class="checkin-head">
    <h2 id="checkin-title">${slideText(33)}</h2>
    <p>${slideText(34)}</p>
  </div>
  <div class="checkin-grid">
    <button type="button" class="checkin-pill" data-checkin="ground" data-plate="garden"><span>${slideText(7)}</span>${checkinChev}</button>
    <a class="checkin-pill" href="/plan/#decline" data-checkin="decline" data-plate="vermillion"><span>${slideText(56)}</span>${checkinChev}</a>
    <a class="checkin-pill" href="/plan/#capacity" data-checkin="capacity" data-plate="lagoon"><span>${slideText(57)}</span>${checkinChev}</a>
    <a class="checkin-pill" href="/plan/#trust" data-checkin="trust" data-plate="vermillion"><span>${slideText(58)}</span>${checkinChev}</a>
  </div>
</section>`;
const replyCompanion = `<aside class="reply-companion" aria-label="${slideText(8)}">
  ${ornament(2)}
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
      <h2 id="carousel-signs-title">${slideText(6)}</h2>
      <p class="sign-carousel-sub">${slideText(29)}</p>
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
    ${portraitList.map((s, i) => `<article class="sign-plate-card" data-print="${swatches[i % 4]}" data-preview-img="/art/print-portrait-${s.name.toLowerCase()}.webp">
      <a class="sign-plate-main" draggable="false" href="/signs/${s.name.toLowerCase()}/">
        <div class="sign-plate-top">${seal(i)}<span class="sign-cutout-cameo" data-print="${swatches[i % 4]}" aria-hidden="true"><img draggable="false" src="/art/small/print-portrait-${s.name.toLowerCase()}.webp" width="120" height="106" alt="" loading="lazy" fetchpriority="low" decoding="async"></span><span class="sign-plate-num" translate="no">${String(i + 1).padStart(2, '0')}</span></div>
        <strong class="pattern-lead-title">${slideText(42 + i)}</strong>
        <span class="sign-pattern-tag">${s.name}</span>
        <p>${esc(fieldworkData.portraits[i][0])}</p>
      </a>
      <div class="sign-plate-foot">
        <button type="button" class="preview-pill" data-preview-trigger data-preview-group="signs">${slideText(16)}</button>
        <a class="sign-plate-go" href="/signs/${s.name.toLowerCase()}/" aria-label="${s.name}">→</a>
      </div>
    </article>`).join('')}
  </div>
</section>`;
const editionDesks = `<section class="edition-desks" aria-label="${slideText(38)}">
  <a class="desk-tile" data-print="garden" href="/casebook/"><span class="desk-mark" aria-hidden="true">${deskIcons.plan}</span><strong>${slideText(61)}</strong><p>${slideText(39)}</p></a>
  <a class="desk-tile" data-print="vermillion" href="/#archive"><span class="desk-mark" aria-hidden="true">${deskIcons.library}</span><strong>${slideText(60)}</strong><p>${slideText(37)}</p></a>
  <a class="desk-tile" data-print="lagoon" href="/research/"><span class="desk-mark" aria-hidden="true">${deskIcons.research}</span><strong>${slideText(62)}</strong><p>${slideText(40)}</p></a>
</section>`;
const optionalPatterns = `<details class="patterns-optional">
  <summary>
    <span class="patterns-opt-copy"><strong>${slideText(6)}</strong><small>${slideText(29)}</small></span>
  </summary>
  ${signCarousel}
</details>`;
export const coverIntro = `<div class="library-intro"><div>
  <h1><span>${f(0)}</span> <em>${f(1)}</em></h1>
  <div class="hero-summary"><p class="hero-lead">${f(2)}</p></div>
  <div class="quick-paths"><div data-replay="" data-own-first></div>${replyCheck}</div>
  ${replyCompanion}
  <div class="hero-secondary-row"><button type="button" class="demo-start" hidden>${label(7)}</button><a class="practice-inline-link" href="/casebook/">${slideText(66)}</a></div>
  ${therapyCheckIn}
  ${cover}
  </div>
  <section class="cover-stories">
  ${editionDesks}
  ${optionalPatterns}</section>
</div>`;
export const coverDescription=f(2);
const extras = {
  'friendship-after-a-move':['friendship-after-a-move','reunion'],
  'family-on-call':['family-on-call','gathering'],
  'sharing-costs':['sharing-costs','dinner'],
  'invisible-work':['invisible-work','room'],
};
const signs = read('./portraits.json').map(s=>s.name.toLowerCase());
const work = signs.map(s=>'work-'+s);
function supplement() {
  const p = i => '<p>' + f(i) + '</p>';
  return `<aside class="print-supplement"><div class="supplement-row">${photo('team', false, f(16))}<div class="supplement-copy"><h2>${f(16)}</h2>${p(17)}</div></div>
    <div class="supplement-row">${photo('proof', false, f(18))}<div class="supplement-copy"><h3>${f(18)}</h3>${p(19)+p(20)}</div></div></aside>`;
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
    return Array.from(groups,([name,rows])=>
      `<details class="photo-sources"${idx++ === 0 ? ' open' : ''}><summary><span class="source-group-title"><span>${name}</span><small translate="no"> · ${rows.length}</small></span></summary><ul>${rows.join('')}</ul></details>`).join('');
  });
  if(slug==='research'){
    const researchAlts = {
      texts: 'Tone and first impressions',
      needs: 'Requests and boundaries',
      listening: 'Listening and trust',
      action: 'Decisions and follow-through',
      limits: 'Astrology and evidence',
    };
    for (const [id,pic] of Object.entries({texts:'research',needs:'second',listening:'research-listening',action:'practice',limits:'street'})){
      page=page.replace('<section id="'+id+'">',m=>m+photo(pic, false, researchAlts[id]));
    }
    return page;
  }
  if(slug==='plan'){
    return page;
  }
  if(slug==='casebook')return page.replace('</main>','</main>'+supplement());
  if(slug==='signs')return page.replace('<div class="portrait-copy">',m=>m+`<section class="essay-copy signs-editorial-spread">${photo('signs', false, label(5))}<div class="signs-editorial-copy"><h2>${label(5)}</h2><p>${label(3)}</p><p>${label(4)}</p></div></section>`);
  if(slug.startsWith('signs/')){
    const sign=slug.slice(6);
    const labelSign = sign[0].toUpperCase() + sign.slice(1);
    return page.replace('<section id="quiet"',photo(sign, false, labelSign)+'<section id="quiet"')
      .replace('<section id="work"',photo(work[signs.indexOf(sign)], false, labelSign)+'<section id="work"');
  }
  if(extras[slug]){
    const [first,last]=extras[slug];
    const firstAlt = credits['print-' + first]?.title || label(2);
    const lastAlt = credits['print-' + last]?.title || label(2);
    return page.replace('<aside class="essay-note">',photo(first, false, firstAlt)+'<aside class="essay-note">')
      .replace('<section id="after"',photo(last, false, lastAlt)+'<section id="after"');
  }
  if(page.includes('id="explanation"')){
    const entry = contexts[slug];
    const fallbackAlt = credits['print-' + slug]?.title || page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || label(2);
    const image = photo(slug, false, entry ? entry[0][0] : fallbackAlt);
    const passage = entry
      ? `<section class="photo-context" id="closer-look">${image}<h2>${esc(entry[0][0])}</h2><p>${esc(entry[1][0])}</p></section>`
      : image;
    page=page.replace('<div class="study">',passage+'<div class="study">');
    if(details[slug])page=page
      .replace(/(<section class="essay-copy" id="everyday-life">[^]*?)<small>/,(_,start)=>start+'<p>'+esc(details[slug][0])+'</p><small>');
  }
  return page;
}
