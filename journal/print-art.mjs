// Original dimensional ornaments. All photographic layers use the credited local archive.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const spark=(x,y,size,fill)=>`<path transform="translate(${x} ${y}) scale(${size/50})" fill="${fill}" d="M0-50Q2-4 37 0Q2 4 0 50Q-2 4-37 0Q-2-4 0-50Z"/>`;
const petal=(x,y,r,n,color,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r/100})" fill="${color}" stroke="rgba(255,244,214,.42)" stroke-width="1.3">${repeat(n,i=>`<ellipse cy="-48" rx="${152/n}" ry="52" transform="rotate(${i*360/n})"/>`)}</g>`;
const rose=(x,y,r,color)=>`<g transform="translate(${x} ${y}) scale(${r/100})" fill="none" stroke="${color}" stroke-width="1.7" opacity=".88">${repeat(5,i=>repeat(5,j=>`<ellipse cy="-42" rx="${25+j*2.6}" ry="${50+j*1.8}" transform="rotate(${72*i+j*3})"/>`))}</g>`;
const stars=(n,w,h)=>repeat(n,i=>`<circle cx="${(i*117.3+61)%w}" cy="${(i*71.2+23)%h}" r="${1.1+i%4*.55}" fill="#fff4c9" opacity="${(.55+(i%4)*.12).toFixed(2)}"/>`);
const figure='M0 488Q53 435 126 407L135 397L156 398L167 382L197 382Q220 366 250 366L258 373Q301 353 351 346Q344 325 356 308Q361 293 352 277Q334 252 369 230Q366 196 407 185Q432 163 459 168Q498 157 530 198Q553 189 580 180Q616 175 641 177Q673 179 692 209Q723 225 716 265Q747 293 715 322Q722 341 704 382Q761 404 820 445L829 439L867 464L889 471L905 477L908 493Q1085 595 1019 638Q976 674 724 608Q700 600 670 644L664 702Q512 650 360 702L354 615Q336 558 306 562Q0 580 0 506Z M274 429Q326 402 352 420Q398 445 443 447L466 442L451 460L420 467Q373 441 276 455Z M598 465L628 475L644 486Q735 495 778 518L787 499Q734 445 700 466L671 478L619 469L610 456Z';
const playPauseIcons = '<span class="icon-play" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M4.5 3.2L12.8 8L4.5 12.8Z" fill="currentColor"/></svg></span><span class="icon-pause" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><rect x="3.5" y="3" width="3.2" height="10" rx="1" fill="currentColor"/><rect x="9.3" y="3" width="3.2" height="10" rx="1" fill="currentColor"/></svg></span>';
export const cover = `<div class="venus-cover-stage" data-slideshow="cover" data-interval="6800" role="region" aria-roledescription="carousel" aria-label="Cover plates">
<figure class="print-photo venus-cover" data-plate="vermillion" style="--plate-angle:0deg">
<svg aria-hidden="true" focusable="false" class="paper-sky" viewBox="0 0 1080 960">
 <defs><clipPath id="paper-cut" clipPathUnits="objectBoundingBox"><path transform="scale(.000952381 .001426534)" clip-rule="evenodd" d="${figure}"/></clipPath>
 <radialGradient id="halo-glass" cx="34%" cy="26%" r="72%">
  <stop offset="0%" stop-color="#ffd9eb" stop-opacity=".75"/>
  <stop offset="42%" stop-color="#d9679a" stop-opacity=".42"/>
  <stop offset="82%" stop-color="#5a2678" stop-opacity=".55"/>
  <stop offset="100%" stop-color="#1c0d36" stop-opacity=".85"/>
 </radialGradient>
 <radialGradient id="sphere-vermillion" cx="33%" cy="26%" r="72%">
  <stop offset="0%" stop-color="#7c56d9"/>
  <stop offset="38%" stop-color="#452b96"/>
  <stop offset="76%" stop-color="#22134f"/>
  <stop offset="100%" stop-color="#11082a"/>
 </radialGradient>
 <radialGradient id="sphere-iris" cx="33%" cy="26%" r="72%">
  <stop offset="0%" stop-color="#9674f5"/>
  <stop offset="42%" stop-color="#4b2ea8"/>
  <stop offset="80%" stop-color="#1e114a"/>
  <stop offset="100%" stop-color="#0d0724"/>
 </radialGradient>
 <radialGradient id="sphere-garden" cx="33%" cy="26%" r="72%">
  <stop offset="0%" stop-color="#2ac7a8"/>
  <stop offset="44%" stop-color="#0f6b64"/>
  <stop offset="80%" stop-color="#073136"/>
  <stop offset="100%" stop-color="#03181e"/>
 </radialGradient>
 <radialGradient id="sun-outer-3d" cx="35%" cy="28%" r="70%">
  <stop offset="0%" stop-color="#fff4c4"/>
  <stop offset="38%" stop-color="#ffbe47"/>
  <stop offset="78%" stop-color="#e36d35"/>
  <stop offset="100%" stop-color="#8f2544"/>
 </radialGradient>
 <radialGradient id="sun-inner-3d" cx="36%" cy="30%" r="68%">
  <stop offset="0%" stop-color="#ffdc9c"/>
  <stop offset="42%" stop-color="#ff7a52"/>
  <stop offset="82%" stop-color="#ba2456"/>
  <stop offset="100%" stop-color="#5d1136"/>
 </radialGradient>
 <linearGradient id="gold-metal" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#fff7d6"/>
  <stop offset="34%" stop-color="#f7ca65"/>
  <stop offset="68%" stop-color="#b67928"/>
  <stop offset="100%" stop-color="#ffebb0"/>
 </linearGradient>
 <linearGradient id="dome-sheen" x1="18%" y1="8%" x2="72%" y2="66%">
  <stop offset="0%" stop-color="#ffffff" stop-opacity=".46"/>
  <stop offset="38%" stop-color="#ffffff" stop-opacity=".12"/>
  <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
 </linearGradient>
 <radialGradient id="petal-glow" cx="35%" cy="28%" r="75%">
  <stop offset="0%" stop-color="#ffc278" stop-opacity=".95"/>
  <stop offset="55%" stop-color="#f04e5e" stop-opacity=".86"/>
  <stop offset="100%" stop-color="#7c1545" stop-opacity=".92"/>
 </radialGradient>
 <linearGradient id="leaf-teal" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#4be0c3" stop-opacity=".92"/>
  <stop offset="55%" stop-color="#0f7c72" stop-opacity=".88"/>
  <stop offset="100%" stop-color="#062e34" stop-opacity=".95"/>
 </linearGradient>
 <linearGradient id="leaf-rose" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#ff9ab8" stop-opacity=".92"/>
  <stop offset="55%" stop-color="#d43568" stop-opacity=".88"/>
  <stop offset="100%" stop-color="#551033" stop-opacity=".95"/>
 </linearGradient>
 <radialGradient id="orb-pearl" cx="32%" cy="28%" r="68%">
  <stop offset="0%" stop-color="#ffffff"/>
  <stop offset="45%" stop-color="#ffe29c"/>
  <stop offset="100%" stop-color="#c96b2b"/>
 </radialGradient>
 </defs>
 <circle class="sky-halo" cx="531" cy="472" r="434" fill="url(#halo-glass)" stroke="url(#gold-metal)" stroke-width="2.2" stroke-opacity=".55"/>
 <circle class="sky-ring" cx="528" cy="466" r="408" fill="url(#sphere-vermillion)" stroke="rgba(255,255,255,.22)" stroke-width="2"/>
 <g class="sky-dial" transform="translate(530 467)" stroke="url(#gold-metal)" fill="none"><g class="sky-dial-spin"><circle r="381" stroke-width="2.4" opacity=".92"/><circle r="393" stroke-dasharray="1 8" stroke-width="4.2" opacity=".78"/>
 ${repeat(60,i=>`<path d="M0 -380v${i%5?10:28}" transform="rotate(${i*6})" stroke-width="${i%5?1.2:3.2}"/>`)}</g></g>
 <circle class="sky-sun-outer" cx="530" cy="470" r="306" fill="url(#sun-outer-3d)" stroke="rgba(255,244,205,.38)" stroke-width="2"/>
 <circle class="sky-sun-inner" cx="530" cy="470" r="248" fill="url(#sun-inner-3d)"/>
 <ellipse cx="472" cy="312" rx="238" ry="136" transform="rotate(-18 472 312)" fill="url(#dome-sheen)"/>
 <ellipse class="sky-orbit" cx="524" cy="519" rx="542" ry="182" transform="rotate(-31 524 519)" stroke="url(#gold-metal)" stroke-width="4.5" stroke-opacity=".82" fill="none"/>
 ${petal(175,282,130,11,'url(#petal-glow)',14)}${rose(175,282,89,'#fff2bd')}
 ${spark(881,154,104,'url(#gold-metal)')}${spark(972,287,39,'#c8a8ff')}${spark(303,176,50,'#fff7d2')}
 <g transform="translate(347 119)">${stars(13,409,174)}</g>
 <path d="M666 859Q889 818 1047 542Q998 712 898 779Q978 749 1062 763Q976 853 856 844Q922 860 968 916Q795 935 666 859Z" fill="url(#leaf-teal)" stroke="rgba(165,255,235,.32)" stroke-width="1.5"/>
 <path d="M454 856Q246 866 84 570Q121 738 230 797Q135 758 25 792Q127 872 244 848Q170 874 149 933Q351 940 454 856Z" fill="url(#leaf-rose)" stroke="rgba(255,212,230,.32)" stroke-width="1.5"/>
</svg>
<div class="cover-plates">
 <div class="cover-slide" data-slide="0" data-plate="vermillion" data-active="true">
  <img class="cover-cutout" draggable="false" src="/art/print-stage.webp" fetchpriority="high" width="1050" height="701" alt="What we mean between the lines">
 </div>
 <div class="cover-slide" data-slide="1" data-plate="iris" hidden>
  <img class="cover-medallion" draggable="false" src="/art/print-breakfast.webp" loading="lazy" decoding="async" width="1050" height="680" alt="Who gets to be the guest?">
 </div>
 <div class="cover-slide" data-slide="2" data-plate="garden" hidden>
  <img class="cover-medallion" draggable="false" src="/art/print-confidence.webp" loading="lazy" decoding="async" width="1050" height="680" alt="A closer look at your sign">
 </div>
</div>
<svg aria-hidden="true" focusable="false" class="paper-ink" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="rim-gold" x1="0%" y1="0%" x2="100%" y2="0%">
   <stop offset="0%" stop-color="#ffeab0" stop-opacity=".18"/>
   <stop offset="32%" stop-color="#fff4cc" stop-opacity=".95"/>
   <stop offset="72%" stop-color="#f5be5b" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#ffeab0" stop-opacity=".2"/>
  </linearGradient>
  <radialGradient id="bead-gold" cx="30%" cy="26%" r="70%">
   <stop offset="0%" stop-color="#ffffff"/>
   <stop offset="40%" stop-color="#ffe08c"/>
   <stop offset="100%" stop-color="#b55d28"/>
  </radialGradient>
  <radialGradient id="bead-rose" cx="30%" cy="26%" r="70%">
   <stop offset="0%" stop-color="#fff2f8"/>
   <stop offset="42%" stop-color="#ff8ab3"/>
   <stop offset="100%" stop-color="#7c1646"/>
  </radialGradient>
 </defs>
 <path d="M104 677Q58 955 622 790Q997 673 1020 438" fill="none" stroke="url(#rim-gold)" stroke-width="5.5" stroke-linecap="round"/>
 ${petal(306,809,122,9,'url(#bead-gold)',-10)}${petal(306,809,82,9,'url(#bead-rose)',10)}${spark(306,809,62,'#261042')}
 ${spark(854,691,108,'#fff5c4')}${spark(923,635,40,'#ffd6ee')}${spark(199,536,56,'#fff9de')}
 <circle cx="760" cy="793" r="22" fill="url(#bead-gold)" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>
 <circle cx="732" cy="844" r="11" fill="url(#bead-rose)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>
 <circle cx="238" cy="402" r="10" fill="url(#bead-gold)" opacity=".85"/>
</svg>
<figcaption class="cover-credits">
 <a class="cover-credit-item" data-slide-meta="0" translate="no" href="/artwork/#print-stage">Pexels · 2018</a>
 <a class="cover-credit-item" data-slide-meta="1" translate="no" href="/artwork/#print-breakfast" hidden>Unsplash · 2018</a>
 <a class="cover-credit-item" data-slide-meta="2" translate="no" href="/artwork/#print-confidence" hidden>Unsplash · 2018</a>
</figcaption>
</figure>
<button type="button" class="cover-next-peek" data-cover-peek aria-label="Next preview">
 <img draggable="false" src="/art/print-breakfast.webp" width="36" height="36" alt="" loading="lazy" decoding="async">
 <span class="peek-label">Next preview</span>
</button>
<div class="cover-plate-bar">
 <div class="cover-plate-captions">
  <span class="gesture-cue">Swipe or drag</span>
  <a class="cover-plate-link" data-slide-meta="0" href="/#archive"><strong>What we mean</strong> <em>between the lines</em></a>
  <a class="cover-plate-link" data-slide-meta="1" href="/family-on-call/" hidden><strong>Who gets to be the guest?</strong> <span>Read the essay</span></a>
  <a class="cover-plate-link" data-slide-meta="2" href="/signs/" hidden><strong>A closer look at your sign</strong> <span>Read the twelve portraits</span></a>
 </div>
 <div class="slide-controls">
  <button type="button" class="slide-btn" data-slide-prev aria-label="Previous slide">←</button>
  <div class="slide-dots" role="tablist" aria-label="Cover plates">
   <button type="button" class="slide-dot has-thumb" data-slide-to="0" aria-selected="true" aria-label="01"><img class="dot-thumb" src="/art/print-stage.webp" width="28" height="28" alt="" loading="lazy" decoding="async"><span translate="no">01</span><i></i></button>
   <button type="button" class="slide-dot has-thumb" data-slide-to="1" aria-selected="false" aria-label="02"><img class="dot-thumb" src="/art/print-breakfast.webp" width="28" height="28" alt="" loading="lazy" decoding="async"><span translate="no">02</span><i></i></button>
   <button type="button" class="slide-dot has-thumb" data-slide-to="2" aria-selected="false" aria-label="03"><img class="dot-thumb" src="/art/print-confidence.webp" width="28" height="28" alt="" loading="lazy" decoding="async"><span translate="no">03</span><i></i></button>
  </div>
  <button type="button" class="slide-btn" data-slide-next aria-label="Next slide">→</button>
  <button type="button" class="slide-btn slide-toggle" data-slide-toggle data-state="playing" aria-pressed="false" aria-label="Pause slideshow">${playPauseIcons}</button>
 </div>
</div>
</div>`;

// A distinct line drawing for each zodiac sign. Never depend on emoji fonts.
const glyphs=[
 'M50 86V49C50 4 5 7 15 38Q18 47 27 48M50 49C50 4 95 7 85 38Q82 47 73 48',
 'M12 14Q49 60 88 14M50 37a25 25 0 1 1-.1 0',
 'M18 14Q50 28 82 14M18 86Q50 72 82 86M34 21V79M66 21V79',
 'M86 33Q51 4 21 32C-3 59 54 65 39 36Q32 25 20 33M14 67Q49 96 79 68C103 41 46 35 61 64Q68 75 80 67',
 'M31 47a14 14 0 1 0 .1 .1M37 49C11-6 91-2 66 50S83 85 86 74',
 'M10 19Q23 14 23 32V65M23 32Q41 3 41 32V65M41 32Q59 3 59 32V62Q59 80 84 88M50 89Q88 68 82 36Q79 19 59 48',
 'M13 78H87M13 62H39C4 8 96 8 61 62H87',
 'M9 20Q22 15 22 35V70M22 35Q40 1 40 35V70M40 35Q58 1 58 35V60Q58 88 89 71L78 69M89 71L85 83',
 'M17 85L82 17L51 17M82 17V48M18 46L54 82',
 'M8 27Q21 4 29 29L42 69M29 29Q54 0 55 32L57 63C60 91 98 78 85 56Q69 36 50 77Q40 93 28 85',
 'M10 44L28 30L35 44L51 30L59 44L75 30L83 44L93 36M10 70L28 56L35 70L51 56L59 70L75 56L83 70L93 62',
 'M22 13Q61 50 22 87M78 13Q39 50 78 87M17 50H83'
];
export const jewel = i=>`<svg class="sign-jewel" viewBox="0 0 400 380" aria-hidden="true" focusable="false">
<g transform="translate(200 190) rotate(${i*11})"><circle r="175" fill="none" stroke="var(--foil)" stroke-dasharray="1 8" stroke-width="4"/>
<circle r="162" fill="none" stroke="var(--foil)"/>${petal(0,0,155,8+i%5,'var(--petal)')}${rose(0,0,134,'var(--foil)')}</g>
<circle cx="200" cy="190" r="94" fill="var(--velvet)" stroke="var(--foil)" stroke-width="3"/>
<path transform="translate(128 118) scale(1.44)" d="${glyphs[i]}" fill="none" stroke="var(--foil)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
${spark(58,87,48,'#fff2c2')}${spark(344,292,59,'var(--foil)')}</svg>`;

// The glyph is a reading cue, never an interactive target.
const signs='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const swatches=['vermillion','garden','iris','lagoon'];
// Use the same drawn sign at all sizes, including the two Balance checks.
export function seal(i) {
  const palette = swatches[i%4];
  return `<span class="small-world ink-seal" data-print="${palette}" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">
    <circle cx="50" cy="50" r="49" fill="var(--velvet)"/>
    <circle cx="50" cy="50" r="44" fill="none" stroke="var(--foil)" stroke-width="2" stroke-dasharray="1 4"/>
    <path d="${glyphs[i]}" transform="translate(10 10) scale(.8)" fill="none" stroke="var(--foil)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg></span>`;
}
// Thumbnails introduce the question. The interior photos illustrate specific passages.
const thumbnails = {
  'family-on-call':'gathering', 'connection-and-compatibility':'reunion',
  'the-value-people-can-use':'listen', 'learning-and-creative-work':'chat',
  'the-next-person-in-the-chain':'project', 'weighing-two-perspectives':'dinner',
  'initiative-and-consistency':'field', 'when-refining-delays-the-decision':'proof'
};
export const libraryPhoto = key => thumbnails[key] ?? key;
export function librarySeal(key) {
  const i=signs.indexOf(key.replace(/-exterior$/,''));
  return i<0?'':seal(i);
}
// Aries through Pisces, in Casebook order by Exterior.
const sources=['team','room','street','cancer','teamwork','plan','the-tempo-flip','the-four-roles','gemini-exterior','proof','taurus-exterior','change'].map(k=>'print-'+k);
export const ornament = (index=0)=>`<svg class="printer-flower" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${petal(100,100,98,8+index%5,'var(--petal)',index*13)}${rose(100,100,84,'var(--foil)')}${spark(100,100,46,'var(--foil)')}</svg>`;
// Direction for a decision, an eye for examining evidence.
function frontispiece(section) {
  const compass=section==='plan';
  const ink=compass?`
    <circle r="78" stroke="var(--foil)" fill="var(--velvet)" stroke-width="2"/>
    ${repeat(36,i=>`<path d="M0 -73v${i%3?5:11}" stroke="var(--foil)" stroke-width="2" transform="rotate(${10*i})"/>`)}
    <g transform="rotate(33)"><path d="M0-95L18 0L0 95L-18 0Z" fill="#ff7365"/><path d="M0-95L18 0H-18Z" fill="#ffefae"/></g>
    <circle r="9" fill="var(--velvet)" stroke="var(--foil)" stroke-width="3"/>`:`
    <g transform="rotate(-14)"><path d="M-93 0Q0-111 93 0Q0 111-93 0Z" fill="#ffe6a1"/>
    <circle r="48" fill="var(--velvet)"/><circle r="38" fill="none" stroke="var(--foil)" stroke-width="7" stroke-dasharray="1 4"/>
    ${spark(0,0,35,'var(--foil)')}${spark(21,-22,12,'white')}</g>`;
  return `<svg class="printer-flower" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${petal(0,0,98,compass?12:16,'var(--petal)')}${ink}</svg>`;
}
// Two intersecting circles for connection, scales for trade-offs,
// a pen for work and practice, and an envelope for messages.
const motifs = [
 ['friendship-after-a-move','family-on-call','connection-and-compatibility','initiative-and-consistency','the-value-people-can-use','whose-view-is-missing'],
 ['sharing-costs','maras-ledger-and-idris-tape','weighing-two-perspectives','when-refining-delays-the-decision','disagree-without-leaving-it-open'],
 ['invisible-work','the-next-person-in-the-chain','learning-and-creative-work','the-120-degree-shift'],
 ['the-quietest-person-already-decided','turning-a-decision-into-a-chord','how-to-take-an-l-with-dignity','the-open-chord','understanding-other-people','the-tempo-flip']
];
function chapterInk(topic) {
  if(topic<0) return ornament(2);
  const paths=[
    '<circle cx="37" cy="50" r="21"/><circle cx="63" cy="50" r="21"/>',
    '<path d="M50 21V78M35 78H65M19 35L81 28M26 35L14 58H38L26 35M74 29L62 52H86L74 29M14 58Q26 76 38 58M62 52Q74 70 86 52"/>',
    '<path d="M20 80L31 42L55 33L67 45L58 69ZM20 80L42 58M55 33L67 20L80 33L67 45"/><circle cx="45" cy="55" r="5"/>',
    '<rect x="18" y="28" width="64" height="45" rx="6"/><path d="M21 32L50 55L79 32M21 70L42 50M79 70L58 50"/>'
  ];
  return `<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="var(--velvet)"/><circle cx="50" cy="50" r="44" stroke="var(--foil)" fill="none" stroke-dasharray="1 3" stroke-width="2"/><g stroke="var(--foil)" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths[topic]}</g></svg>`;
}
export function artDirection(page,route) {
  const slug=route.slice(1,-1), index=signs.indexOf(slug.split('/').pop().replace('-exterior',''));
  const topic=motifs.findIndex(group=>group.includes(slug));
  const edition=index>=0?index:topic>=0?topic:({plan:2,casebook:0,research:3,signs:2,artwork:0}[slug]??2);
  page=page.replace(/<body(?=[ >])/, '<body data-print="'+swatches[edition%4]+'"');
  if(index>=0 && slug.startsWith('signs/')) {
    page=page.replace(/(<header class="portrait-banner"[^>]*>)/,m=>m+jewel(index));
  }
  if(slug==='signs') page=page.replace('<header class="portrait-index">',m=>m+
    `<svg class="zodiac-dial" viewBox="0 0 500 500" focusable="false" aria-hidden="true"><circle cx="250" cy="250" r="229" fill="var(--velvet)" stroke="var(--foil)" stroke-width="2"/><circle cx="250" cy="250" r="157" fill="none" stroke="var(--foil)" stroke-dasharray="1 4" stroke-width="4"/>
    ${repeat(12,i=>`<g transform="rotate(${30*i} 250 250) translate(250 57)"><path d="${glyphs[i]}" transform="rotate(${-30*i}) scale(.53) translate(-50 -50)" fill="none" stroke="${['#ffa29b','#a5eed2','#ffcf79','#c9bafe'][i%4]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`)}
    ${petal(250,250,145,10,'var(--petal)')}${rose(250,250,139,'var(--foil)')}${spark(250,250,70,'#fff2bf')}</svg>`);
  if(page.includes('class="post-header')) {
    page=page.replace('<div class="post-body">',m=>m+`<div class="printer-mark" aria-hidden="true">${index>=0?jewel(index):chapterInk(topic)}</div>`);
  }
  if(slug==='artwork') {
    const samples=['signs','stage','practice'].map(id=>`<img alt="" width="320" height="200" src="/art/print-${id}.webp">`).join('');
    page=page.replace('<main id="content" class="gallery">',m=>m+`<figure class="print-strip" aria-hidden="true">${samples}${ornament(0)}</figure>`);
  }
  if(slug==='casebook') page=page.replace('<section class="group-case" id="group-chat">',m=>m+picture('print-sharing-costs',edition,'The group chat went quiet'));
  if(slug==='plan'||slug==='research') page=page.replace(/(<main[^>]*>\s*<header[^>]*>)/,m=>m+frontispiece(slug));
  return page;
}
function picture(id,index,alt='') {
  return `<figure class="story-print"><img src="/art/${id}.webp" alt="${alt}" width="1050" height="680" loading="lazy">${ornament(index)}<figcaption><a href="/artwork/#${id}">Artwork and credits</a></figcaption></figure>`;
}
export function casePicture(slug){
  const index=signs.indexOf(slug.replace('-exterior',''));
  const id= index<0?'print-when-refining-delays-the-decision':sources[index];
  return picture(id,index<0?0:index,'The Decision Casebook');
}
