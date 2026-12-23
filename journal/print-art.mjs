// Original dimensional ornaments. All photographic layers use the credited local archive.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const spark=(x,y,size,fill)=>`<path transform="translate(${x} ${y}) scale(${size/50})" fill="${fill}" d="M0-50Q2-4 37 0Q2 4 0 50Q-2 4-37 0Q-2-4 0-50Z"/>`;
const petal=(x,y,r,n,color,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r/100})" fill="${color}" stroke="rgba(255,244,214,.42)" stroke-width="1.3">${repeat(n,i=>`<ellipse cy="-48" rx="${152/n}" ry="52" transform="rotate(${i*360/n})"/>`)}</g>`;
const rose=(x,y,r,color)=>`<g transform="translate(${x} ${y}) scale(${r/100})" fill="none" stroke="${color}" stroke-width="1.7" opacity=".88">${repeat(5,i=>repeat(5,j=>`<ellipse cy="-42" rx="${25+j*2.6}" ry="${50+j*1.8}" transform="rotate(${72*i+j*3})"/>`))}</g>`;
const stars=(n,w,h)=>repeat(n,i=>`<circle cx="${(i*117.3+61)%w}" cy="${(i*71.2+23)%h}" r="${1.1+i%4*.55}" fill="#fff4c9" opacity="${(.55+(i%4)*.12).toFixed(2)}"/>`);
const playPauseIcons = '<span class="icon-play" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M4.5 3.2L12.8 8L4.5 12.8Z" fill="currentColor"/></svg></span><span class="icon-pause" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><rect x="3.5" y="3" width="3.2" height="10" rx="1" fill="currentColor"/><rect x="9.3" y="3" width="3.2" height="10" rx="1" fill="currentColor"/></svg></span>';
export const cover = `<div class="venus-cover-stage" data-slideshow="cover" data-interval="6800" role="region" aria-roledescription="carousel" aria-label="Cover plates">
<figure class="print-photo venus-cover" data-plate="vermillion" style="--plate-angle:0deg">
<svg aria-hidden="true" focusable="false" class="paper-sky" viewBox="0 0 1080 960">
 <defs>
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
  <img class="cover-cutout" draggable="false" src="/art/print-stage.webp" fetchpriority="high" width="1080" height="960" alt="What we mean between the lines">
 </div>
 <div class="cover-slide" data-slide="1" data-plate="iris" hidden>
  <img class="cover-cutout" draggable="false" src="/art/print-cover-guest.webp" loading="lazy" decoding="async" width="1080" height="960" alt="Who gets to be the guest?">
 </div>
 <div class="cover-slide" data-slide="2" data-plate="garden" hidden>
  <img class="cover-cutout" draggable="false" src="/art/print-cover-signs.webp" loading="lazy" decoding="async" width="1080" height="960" alt="A closer look at your sign">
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
</figure>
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
   <button type="button" class="slide-dot has-thumb" data-slide-to="1" aria-selected="false" aria-label="02"><img class="dot-thumb" src="/art/print-cover-guest.webp" width="28" height="28" alt="" loading="lazy" decoding="async"><span translate="no">02</span><i></i></button>
   <button type="button" class="slide-dot has-thumb" data-slide-to="2" aria-selected="false" aria-label="03"><img class="dot-thumb" src="/art/print-cover-signs.webp" width="28" height="28" alt="" loading="lazy" decoding="async"><span translate="no">03</span><i></i></button>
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
const portalPalettes = {
  vermillion: {
    halo: ['#ffd9eb', '#d9679a', '#5a2678', '#1c0d36'],
    sphere: ['#7c56d9', '#452b96', '#22134f', '#11082a'],
    sunOuter: ['#fff4c4', '#ffbe47', '#e36d35', '#8f2544'],
    sunInner: ['#ffdc9c', '#ff7a52', '#ba2456', '#5d1136'],
    petal: ['#ffc278', '#f04e5e', '#7c1545'],
    spark: '#c8a8ff',
  },
  iris: {
    halo: ['#e2d4ff', '#9c6ef0', '#412582', '#170b36'],
    sphere: ['#9674f5', '#4b2ea8', '#1e114a', '#0d0724'],
    sunOuter: ['#fff5c8', '#ffd278', '#cf7ce0', '#58228a'],
    sunInner: ['#ffe8a8', '#b97bf5', '#6834b8', '#2a1358'],
    petal: ['#ffd6a5', '#c86cf2', '#521e88'],
    spark: '#ffe69e',
  },
  garden: {
    halo: ['#c9f5df', '#44b898', '#0d5952', '#052226'],
    sphere: ['#2ac7a8', '#0f6b64', '#073136', '#03181e'],
    sunOuter: ['#fff6c2', '#ffd86b', '#41b88a', '#0c5b4f'],
    sunInner: ['#ffea9e', '#36b894', '#0e695c', '#062c2c'],
    petal: ['#ffe08c', '#29b892', '#0a4c46'],
    spark: '#a6f4de',
  },
  lagoon: {
    halo: ['#caf4f6', '#46a8ce', '#154e7c', '#081f38'],
    sphere: ['#3ab4dc', '#186396', '#0c3052', '#051629'],
    sunOuter: ['#eefcf9', '#9beee2', '#399ec9', '#114570'],
    sunInner: ['#d6fbf4', '#55c7d8', '#196998', '#0a2d4c'],
    petal: ['#b4f4e8', '#3898cf', '#113c66'],
    spark: '#ffe9a6',
  },
};

export function cutoutPortal({ id, src, alt = '', plate = 'vermillion', sealHtml = '', variant = 'stage', lead = false, zodiacRing = false }) {
  const pal = portalPalettes[plate] ?? portalPalettes.vermillion;
  const p = `cp-${id}`;
  const zodiacMarks = zodiacRing
    ? `<g class="portal-zodiac" transform="translate(530 467)">${repeat(12, i => `<g transform="rotate(${30 * i}) translate(0 -386)"><path d="${glyphs[i]}" transform="rotate(${-30 * i}) scale(.34) translate(-50 -50)" fill="none" stroke="${['#ffa8a0', '#a6f0d6', '#ffd682', '#d2c2ff'][i % 4]}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></g>`)}</g>`
    : '';
  return `<figure class="cutout-portal portal-${variant}" data-plate="${plate}">
<svg aria-hidden="true" focusable="false" class="portal-sky" viewBox="0 0 1080 960">
 <defs>
  <radialGradient id="${p}-halo" cx="34%" cy="26%" r="72%">
   <stop offset="0%" stop-color="${pal.halo[0]}" stop-opacity=".75"/>
   <stop offset="42%" stop-color="${pal.halo[1]}" stop-opacity=".42"/>
   <stop offset="82%" stop-color="${pal.halo[2]}" stop-opacity=".55"/>
   <stop offset="100%" stop-color="${pal.halo[3]}" stop-opacity=".85"/>
  </radialGradient>
  <radialGradient id="${p}-sph" cx="33%" cy="26%" r="72%">
   <stop offset="0%" stop-color="${pal.sphere[0]}"/>
   <stop offset="40%" stop-color="${pal.sphere[1]}"/>
   <stop offset="78%" stop-color="${pal.sphere[2]}"/>
   <stop offset="100%" stop-color="${pal.sphere[3]}"/>
  </radialGradient>
  <radialGradient id="${p}-so" cx="35%" cy="28%" r="70%">
   <stop offset="0%" stop-color="${pal.sunOuter[0]}"/>
   <stop offset="38%" stop-color="${pal.sunOuter[1]}"/>
   <stop offset="78%" stop-color="${pal.sunOuter[2]}"/>
   <stop offset="100%" stop-color="${pal.sunOuter[3]}"/>
  </radialGradient>
  <radialGradient id="${p}-si" cx="36%" cy="30%" r="68%">
   <stop offset="0%" stop-color="${pal.sunInner[0]}"/>
   <stop offset="42%" stop-color="${pal.sunInner[1]}"/>
   <stop offset="82%" stop-color="${pal.sunInner[2]}"/>
   <stop offset="100%" stop-color="${pal.sunInner[3]}"/>
  </radialGradient>
  <linearGradient id="${p}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
   <stop offset="0%" stop-color="#fff7d6"/>
   <stop offset="36%" stop-color="#f7ca65"/>
   <stop offset="70%" stop-color="#b67928"/>
   <stop offset="100%" stop-color="#ffebb0"/>
  </linearGradient>
  <radialGradient id="${p}-pet" cx="35%" cy="28%" r="75%">
   <stop offset="0%" stop-color="${pal.petal[0]}" stop-opacity=".95"/>
   <stop offset="55%" stop-color="${pal.petal[1]}" stop-opacity=".86"/>
   <stop offset="100%" stop-color="${pal.petal[2]}" stop-opacity=".92"/>
  </radialGradient>
  <linearGradient id="${p}-lt" x1="0%" y1="0%" x2="100%" y2="100%">
   <stop offset="0%" stop-color="#4be0c3" stop-opacity=".9"/>
   <stop offset="55%" stop-color="#0f7c72" stop-opacity=".86"/>
   <stop offset="100%" stop-color="#062e34" stop-opacity=".94"/>
  </linearGradient>
  <linearGradient id="${p}-lr" x1="0%" y1="0%" x2="100%" y2="100%">
   <stop offset="0%" stop-color="#ff9ab8" stop-opacity=".9"/>
   <stop offset="55%" stop-color="#d43568" stop-opacity=".86"/>
   <stop offset="100%" stop-color="#551033" stop-opacity=".94"/>
  </linearGradient>
 </defs>
 <circle class="sky-halo" cx="531" cy="472" r="434" fill="url(#${p}-halo)" stroke="url(#${p}-gold)" stroke-width="2.2" stroke-opacity=".55"/>
 <circle class="sky-ring" cx="528" cy="466" r="408" fill="url(#${p}-sph)" stroke="rgba(255,255,255,.22)" stroke-width="2"/>
 <g class="sky-dial" transform="translate(530 467)" stroke="url(#${p}-gold)" fill="none"><g class="sky-dial-spin"><circle r="381" stroke-width="2.2" opacity=".88"/><circle r="393" stroke-dasharray="1 9" stroke-width="3.8" opacity=".72"/>
 ${repeat(36, i => `<path d="M0 -380v${i % 3 ? 10 : 24}" transform="rotate(${i * 10})" stroke-width="${i % 3 ? 1.2 : 2.8}"/>`)}</g></g>
 ${zodiacMarks}
 <circle class="sky-sun-outer" cx="530" cy="470" r="306" fill="url(#${p}-so)" stroke="rgba(255,244,205,.38)" stroke-width="2"/>
 <circle class="sky-sun-inner" cx="530" cy="470" r="244" fill="url(#${p}-si)"/>
 <ellipse class="sky-orbit" cx="524" cy="519" rx="530" ry="176" transform="rotate(-29 524 519)" stroke="url(#${p}-gold)" stroke-width="4" stroke-opacity=".78" fill="none"/>
 ${petal(178, 286, 118, 10, `url(#${p}-pet)`, 12)}${rose(178, 286, 80, '#fff2bd')}
 ${spark(878, 158, 94, `url(#${p}-gold)`)}${spark(964, 290, 36, pal.spark)}${spark(306, 178, 46, '#fff7d2')}
 <g transform="translate(347 119)">${stars(10, 409, 170)}</g>
 <path d="M666 859Q889 818 1047 542Q998 712 898 779Q978 749 1062 763Q976 853 856 844Q922 860 968 916Q795 935 666 859Z" fill="url(#${p}-lt)" stroke="rgba(165,255,235,.3)" stroke-width="1.4"/>
 <path d="M454 856Q246 866 84 570Q121 738 230 797Q135 758 25 792Q127 872 244 848Q170 874 149 933Q351 940 454 856Z" fill="url(#${p}-lr)" stroke="rgba(255,212,230,.3)" stroke-width="1.4"/>
</svg>
<img class="portal-cutout" draggable="false" src="${src}" width="1080" height="960" alt="${alt.replaceAll('"', '&quot;')}" ${lead ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>
<svg aria-hidden="true" focusable="false" class="portal-ink" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="${p}-rim" x1="0%" y1="0%" x2="100%" y2="0%">
   <stop offset="0%" stop-color="#ffeab0" stop-opacity=".18"/>
   <stop offset="32%" stop-color="#fff4cc" stop-opacity=".95"/>
   <stop offset="72%" stop-color="#f5be5b" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#ffeab0" stop-opacity=".2"/>
  </linearGradient>
  <radialGradient id="${p}-bg" cx="30%" cy="26%" r="70%">
   <stop offset="0%" stop-color="#ffffff"/><stop offset="42%" stop-color="#ffe08c"/><stop offset="100%" stop-color="#b55d28"/>
  </radialGradient>
  <radialGradient id="${p}-br" cx="30%" cy="26%" r="70%">
   <stop offset="0%" stop-color="#fff2f8"/><stop offset="42%" stop-color="#ff8ab3"/><stop offset="100%" stop-color="#7c1646"/>
  </radialGradient>
 </defs>
 <path d="M104 677Q58 955 622 790Q997 673 1020 438" fill="none" stroke="url(#${p}-rim)" stroke-width="5.2" stroke-linecap="round"/>
 ${petal(306, 809, 108, 9, `url(#${p}-bg)`, -10)}${petal(306, 809, 72, 9, `url(#${p}-br)`, 10)}${spark(306, 809, 54, '#261042')}
 ${spark(854, 691, 96, '#fff5c4')}${spark(923, 635, 36, '#ffd6ee')}${spark(199, 536, 48, '#fff9de')}
 <circle cx="760" cy="793" r="19" fill="url(#${p}-bg)" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>
 <circle cx="732" cy="844" r="10" fill="url(#${p}-br)" stroke="rgba(255,255,255,.55)" stroke-width="1.1"/>
</svg>${sealHtml ? `<div class="portal-seal">${sealHtml}</div>` : ''}</figure>`;
}

export function artDirection(page,route) {
  const slug=route.slice(1,-1), index=signs.indexOf(slug.split('/').pop().replace('-exterior',''));
  const topic=motifs.findIndex(group=>group.includes(slug));
  const edition=index>=0?index:topic>=0?topic:({plan:1,casebook:3,research:3,signs:2,artwork:0}[slug]??2);
  const plate=swatches[edition%4];
  page=page.replace(/<body(?=[ >])/, '<body data-print="'+plate+'"');
  if(index>=0 && slug.startsWith('signs/')) {
    const signSlug=signs[index];
    const signLabel=signSlug[0].toUpperCase()+signSlug.slice(1)+' Core';
    const portal=cutoutPortal({
      id: 'sign-'+signSlug,
      src: `/art/print-portrait-${signSlug}.webp`,
      alt: signLabel,
      plate,
      sealHtml: seal(index),
      variant: 'banner',
      lead: true,
    });
    page=page.replace(/(<header class="portrait-banner"[^>]*>)<img[^>]*>/, `$1${portal}`);
  }
  if(slug==='signs') {
    const signsPortal=cutoutPortal({
      id: 'signs-index',
      src: '/art/print-folio-2.webp',
      alt: 'Understand my sign',
      plate: 'iris',
      variant: 'header',
      lead: true,
      zodiacRing: true,
    });
    page=page.replace('<header class="portrait-index">', m=>m+signsPortal);
  }
  if(page.includes('class="post-header')) {
    page=page.replace('<div class="post-body">',m=>m+`<div class="printer-mark" aria-hidden="true">${index>=0?jewel(index):chapterInk(topic)}</div>`);
  }
  if(slug==='artwork') {
    const samples=['signs','gathering','coffee'].map(id=>`<img alt="" width="320" height="200" src="/art/print-${id}.webp">`).join('');
    page=page.replace('<main id="content" class="gallery">',m=>m+`<figure class="print-strip" aria-hidden="true">${samples}${ornament(0)}</figure>`);
  }
  if(slug==='casebook') {
    const casePortal=cutoutPortal({
      id: 'casebook-lead',
      src: '/art/print-folio-3.webp',
      alt: 'The group chat went quiet',
      plate: 'lagoon',
      variant: 'casebook',
      lead: true,
    });
    page=page.replace('<section class="group-case" id="group-chat">', m=>m+`<div class="casebook-portal-wrap">${casePortal}</div>`);
  }
  if(slug==='plan') {
    const planPortal=cutoutPortal({
      id: 'plan-header',
      src: '/art/print-folio-4.webp',
      alt: 'Work through a decision',
      plate: 'garden',
      variant: 'header',
      lead: true,
    });
    page=page.replace(/(<main[^>]*>\s*<header[^>]*>)/, m=>m+planPortal);
  }
  if(slug==='research') {
    const researchPortal=cutoutPortal({
      id: 'research-header',
      src: '/art/print-cover-research.webp',
      alt: 'Communication, explained',
      plate: 'lagoon',
      variant: 'header',
      lead: true,
    });
    page=page.replace(/(<main[^>]*>\s*<header[^>]*>)/, m=>m+researchPortal);
  }
  return page;
}
function picture(id,index,alt='') {
  return `<figure class="story-print"><img src="/art/${id}.webp" alt="${alt}" width="1050" height="680" loading="lazy">${ornament(index)}</figure>`;
}
export function casePicture(slug){
  const index=signs.indexOf(slug.replace('-exterior',''));
  const id= index<0?'print-when-refining-delays-the-decision':sources[index];
  return picture(id,index<0?0:index,'The Decision Casebook');
}
