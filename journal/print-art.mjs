// Bespoke sculpted architectural portals, machined brass-and-enamel medallions, and dual-arc crests.
// All human photography uses the credited local archive untouched.
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const playPauseIcons = '<span class="icon-play" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M4.5 3.2L12.8 8L4.5 12.8Z" fill="currentColor"/></svg></span><span class="icon-pause" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><rect x="3.5" y="3" width="3.2" height="10" rx="1" fill="currentColor"/><rect x="9.3" y="3" width="3.2" height="10" rx="1" fill="currentColor"/></svg></span>';

export const cover = `<div class="venus-cover-stage" data-slideshow="cover" data-interval="6800" role="region" aria-roledescription="carousel" aria-label="Cover plates">
<figure class="print-photo venus-cover" data-plate="vermillion" style="--plate-angle:0deg">
<svg aria-hidden="true" focusable="false" class="paper-sky" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="halo-glass" x1="14%" y1="6%" x2="86%" y2="94%">
   <stop offset="0%" stop-color="#6a1e47" stop-opacity=".86"/>
   <stop offset="48%" stop-color="#311138" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#14071d" stop-opacity=".98"/>
  </linearGradient>
  <radialGradient id="sphere-vermillion" cx="34%" cy="24%" r="74%">
   <stop offset="0%" stop-color="#8b2050"/>
   <stop offset="44%" stop-color="#481234"/>
   <stop offset="82%" stop-color="#220922"/>
   <stop offset="100%" stop-color="#110516"/>
  </radialGradient>
  <radialGradient id="sphere-iris" cx="34%" cy="24%" r="74%">
   <stop offset="0%" stop-color="#6b44ba"/>
   <stop offset="46%" stop-color="#351e74"/>
   <stop offset="82%" stop-color="#1a0e42"/>
   <stop offset="100%" stop-color="#0d0724"/>
  </radialGradient>
  <radialGradient id="sphere-garden" cx="34%" cy="24%" r="74%">
   <stop offset="0%" stop-color="#1d8f7b"/>
   <stop offset="46%" stop-color="#0d524e"/>
   <stop offset="82%" stop-color="#072a2f"/>
   <stop offset="100%" stop-color="#03161b"/>
  </radialGradient>
  <radialGradient id="sun-outer-3d" cx="38%" cy="26%" r="72%">
   <stop offset="0%" stop-color="#fff4d4"/>
   <stop offset="42%" stop-color="#f0b668"/>
   <stop offset="78%" stop-color="#c65f44"/>
   <stop offset="100%" stop-color="#691939"/>
  </radialGradient>
  <radialGradient id="sun-inner-3d" cx="38%" cy="28%" r="70%">
   <stop offset="0%" stop-color="#ffdfb4"/>
   <stop offset="46%" stop-color="#df7a5d"/>
   <stop offset="82%" stop-color="#98264e"/>
   <stop offset="100%" stop-color="#4c102e"/>
  </radialGradient>
  <linearGradient id="gold-metal" x1="8%" y1="6%" x2="92%" y2="94%">
   <stop offset="0%" stop-color="#fff9e2"/>
   <stop offset="32%" stop-color="#f1c368"/>
   <stop offset="68%" stop-color="#a86d24"/>
   <stop offset="100%" stop-color="#fde5aa"/>
  </linearGradient>
  <linearGradient id="arch-ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
   <stop offset="0%" stop-color="#fff6e0" stop-opacity=".30"/>
   <stop offset="48%" stop-color="#f1c368" stop-opacity=".10"/>
   <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="dome-sheen" x1="18%" y1="6%" x2="72%" y2="62%">
   <stop offset="0%" stop-color="#ffffff" stop-opacity=".28"/>
   <stop offset="42%" stop-color="#ffffff" stop-opacity=".06"/>
   <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
 </defs>
 <!-- Sculpted chamfered architectural outer plinth & enamel dome -->
 <circle class="sky-halo" cx="540" cy="474" r="430" fill="url(#halo-glass)" stroke="url(#gold-metal)" stroke-width="2.6" stroke-opacity=".68"/>
 <circle class="sky-ring" cx="540" cy="474" r="402" fill="url(#sphere-vermillion)" stroke="rgba(255,244,218,.18)" stroke-width="1.6"/>
 <!-- Precision-engraved brass architectural degree dial (rotates smoothly with slide change) -->
 <g class="sky-dial" transform="translate(540 474)" stroke="url(#gold-metal)" fill="none">
  <g class="sky-dial-spin">
   <circle r="382" stroke-width="1.5" opacity=".72"/>
   <circle r="364" stroke-dasharray="1 14" stroke-width="2.4" opacity=".46"/>
   ${repeat(12, i => `<path d="M0 -382v${i % 3 ? 11 : 22}" transform="rotate(${i * 30})" stroke-width="${i % 3 ? 1.4 : 2.6}" opacity=".82"/>`)}
  </g>
 </g>
 <!-- Studio key-light ceramic horizon disc behind the human portrait -->
 <circle class="sky-sun-outer" cx="540" cy="482" r="296" fill="url(#sun-outer-3d)" stroke="rgba(255,246,222,.36)" stroke-width="1.8"/>
 <circle class="sky-sun-inner" cx="540" cy="482" r="236" fill="url(#sun-inner-3d)"/>
 <ellipse cx="484" cy="316" rx="224" ry="122" transform="rotate(-16 484 316)" fill="url(#dome-sheen)"/>
 <!-- Dual-arc sculpted architectural curves echoing the brand monogram -->
 <path d="M188 268C294 218 424 238 540 356C656 238 786 218 892 268" fill="none" stroke="url(#arch-ribbon)" stroke-width="46" stroke-linecap="round"/>
 <ellipse class="sky-orbit" cx="540" cy="516" rx="486" ry="152" transform="rotate(-24 540 516)" stroke="url(#gold-metal)" stroke-width="2.8" stroke-opacity=".72" fill="none"/>
 <path d="M192 678C302 794 468 836 672 796C806 770 902 682 946 544" fill="none" stroke="rgba(255,239,204,.22)" stroke-width="2" stroke-linecap="round"/>
</svg>
<div class="cover-plates">
 <div class="cover-slide" data-slide="0" data-plate="vermillion" data-active="true">
  <img class="cover-cutout" draggable="false" src="/art/print-stage.webp" fetchpriority="high" width="1080" height="960" alt="Say what you actually meant">
 </div>
 <div class="cover-slide" data-slide="1" data-plate="iris" hidden>
  <img class="cover-cutout" draggable="false" src="/art/print-cover-guest.webp" loading="lazy" decoding="async" width="1080" height="960" alt="Always the one holding everything together?">
 </div>
 <div class="cover-slide" data-slide="2" data-plate="garden" hidden>
  <img class="cover-cutout" draggable="false" src="/art/print-cover-signs.webp" loading="lazy" decoding="async" width="1080" height="960" alt="How your sign lens shapes how you sound">
 </div>
</div>
<svg aria-hidden="true" focusable="false" class="paper-ink" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="rim-gold" x1="0%" y1="0%" x2="100%" y2="0%">
   <stop offset="0%" stop-color="#ffeab0" stop-opacity=".12"/>
   <stop offset="30%" stop-color="#fff6da" stop-opacity=".94"/>
   <stop offset="70%" stop-color="#ecc064" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#ffeab0" stop-opacity=".12"/>
  </linearGradient>
  <radialGradient id="stud-gold" cx="30%" cy="26%" r="72%">
   <stop offset="0%" stop-color="#ffffff"/>
   <stop offset="44%" stop-color="#f2c468"/>
   <stop offset="100%" stop-color="#9e6220"/>
  </radialGradient>
 </defs>
 <!-- Single disciplined foreground brass sweep arc for true 3D depth over portrait base -->
 <path d="M132 694C254 846 534 868 784 744C892 690 962 596 992 486" fill="none" stroke="url(#rim-gold)" stroke-width="4.4" stroke-linecap="round"/>
 <path d="M224 762C376 842 588 836 774 748" fill="none" stroke="#fff9e6" stroke-opacity=".35" stroke-width="1.3" stroke-linecap="round"/>
 <circle cx="786" cy="742" r="14" fill="url(#stud-gold)" stroke="rgba(255,255,255,.58)" stroke-width="1.4"/>
 <circle cx="238" cy="766" r="8.5" fill="url(#stud-gold)" stroke="rgba(255,255,255,.45)" stroke-width="1.1"/>
</svg>
</figure>
<div class="cover-plate-bar is-minimal">
 <div class="slide-controls">
  <button type="button" class="slide-btn" data-slide-prev aria-label="Previous slide">←</button>
  <div class="slide-dots" role="tablist" aria-label="Cover plates">
   <button type="button" class="slide-dot has-thumb" data-slide-to="0" aria-selected="true" aria-label="01"><img class="dot-thumb" src="/art/print-stage.webp" width="28" height="28" alt="" decoding="async"><span translate="no">01</span><i></i></button>
   <button type="button" class="slide-dot has-thumb" data-slide-to="1" aria-selected="false" aria-label="02"><img class="dot-thumb" src="/art/print-cover-guest.webp" width="28" height="28" alt="" decoding="async"><span translate="no">02</span><i></i></button>
   <button type="button" class="slide-dot has-thumb" data-slide-to="2" aria-selected="false" aria-label="03"><img class="dot-thumb" src="/art/print-cover-signs.webp" width="28" height="28" alt="" decoding="async"><span translate="no">03</span><i></i></button>
  </div>
  <button type="button" class="slide-btn" data-slide-next aria-label="Next slide">→</button>
  <button type="button" class="slide-btn slide-toggle" data-slide-toggle data-state="playing" aria-pressed="false" aria-label="Pause slideshow">${playPauseIcons}</button>
 </div>
</div>
</div>`;

// A distinct line drawing for each zodiac sign. Never depend on emoji fonts.
const glyphs = [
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
 'M22 13Q61 50 22 87M78 13Q39 50 78 87M17 50H83',
];

// Machined bronze-and-enamel sign compass medallion (replaces flat paper petals)
export const jewel = i => `<svg class="sign-jewel" viewBox="0 0 400 380" aria-hidden="true" focusable="false">
 <defs>
  <radialGradient id="jw-rim-${i}" cx="32%" cy="24%" r="74%">
   <stop offset="0%" stop-color="var(--petal)" stop-opacity=".46"/>
   <stop offset="68%" stop-color="var(--velvet)" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#0d0618" stop-opacity=".98"/>
  </radialGradient>
  <linearGradient id="jw-foil-${i}" x1="10%" y1="8%" x2="90%" y2="92%">
   <stop offset="0%" stop-color="#fff8e0"/>
   <stop offset="48%" stop-color="var(--foil)"/>
   <stop offset="100%" stop-color="#9e6728"/>
  </linearGradient>
 </defs>
 <g transform="translate(200 190)">
  <circle r="172" fill="url(#jw-rim-${i})" stroke="url(#jw-foil-${i})" stroke-width="2.4" opacity=".95"/>
  <circle r="154" fill="none" stroke="var(--foil)" stroke-width="1.2" opacity=".42"/>
  <g transform="rotate(${i * 15})" stroke="var(--foil)" fill="none" opacity=".62">
   ${repeat(12, t => `<path d="M0 -168v${t % 3 ? 8 : 16}" transform="rotate(${t * 30})" stroke-width="${t % 3 ? 1.3 : 2.2}"/>`)}
   <path d="M-126 -38A132 132 0 0 1 126 -38" stroke-width="1.5" opacity=".55"/>
   <path d="M126 38A132 132 0 0 1 -126 38" stroke-width="1.5" opacity=".55"/>
  </g>
 </g>
 <circle cx="200" cy="190" r="100" fill="var(--velvet)" stroke="url(#jw-foil-${i})" stroke-width="3"/>
 <circle cx="200" cy="190" r="88" fill="none" stroke="var(--foil)" stroke-width="1" stroke-opacity=".28"/>
 <path transform="translate(132 122) scale(1.36)" d="${glyphs[i]}" fill="none" stroke="var(--foil)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// The glyph is a reading cue, never an interactive target.
const signs = 'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const swatches = ['vermillion', 'garden', 'iris', 'lagoon'];

// Cast enamel-and-brass relief token reused across library, portraits, comparisons, and diagrams.
export function seal(i) {
  const palette = swatches[i % 4];
  return `<span class="small-world ink-seal" data-print="${palette}" aria-hidden="true"><svg viewBox="0 0 100 100" focusable="false">
    <circle cx="50" cy="50" r="48" fill="var(--velvet)" stroke="var(--foil)" stroke-width="2.4" stroke-opacity=".75"/>
    <path d="M16 38A42 42 0 0 1 84 38A52 30 0 0 1 16 38Z" fill="#ffffff" opacity=".11"/>
    <circle cx="50" cy="50" r="41" fill="none" stroke="var(--foil)" stroke-width="1.2" stroke-opacity=".38"/>
    <path d="${glyphs[i]}" transform="translate(13 13) scale(.74)" fill="none" stroke="var(--foil)" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg></span>`;
}

// Every article uses its own dedicated thumbnail; zero cross-article reuse.
export const libraryPhoto = key => key;
export function librarySeal(key) {
  const i = signs.indexOf(key.replace(/-exterior$/, ''));
  return i < 0 ? '' : seal(i);
}

// Aries through Pisces, in Casebook order by Exterior — each case has its own dedicated scene.
const sources = signs.map(k => 'print-case-' + k);

// Bespoke architectural dual-arc brass crest (echoes the Folded Pause brand mark; zero paper flowers)
export const ornament = (index = 0) => `<svg class="printer-flower" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
 <g transform="translate(100 100) rotate(${index * 18})">
  <circle r="92" fill="none" stroke="var(--foil)" stroke-width="1.4" opacity=".42"/>
  <circle r="76" fill="none" stroke="var(--foil)" stroke-width="1.1" stroke-dasharray="2 8" opacity=".48"/>
  <path d="M-56 -36C-34 36 0 64 0 64C0 64 34 36 56 -36" fill="none" stroke="var(--foil)" stroke-width="3.2" stroke-linecap="round" opacity=".88"/>
  <path d="M-42 -50C-18 14 0 42 0 42C0 42 18 14 42 -50" fill="none" stroke="var(--petal)" stroke-width="2.2" stroke-linecap="round" opacity=".68"/>
  <path d="M-24 -28H24" stroke="var(--foil)" stroke-width="2.6" stroke-linecap="round" opacity=".78"/>
  <circle r="5.5" cy="64" fill="var(--foil)" opacity=".92"/>
 </g>
</svg>`;

// Two intersecting circles for connection, scales for trade-offs,
// a pen for work and practice, and an envelope for messages.
const motifs = [
 ['friendship-after-a-move', 'family-on-call', 'connection-and-compatibility', 'initiative-and-consistency', 'the-value-people-can-use', 'whose-view-is-missing'],
 ['sharing-costs', 'maras-ledger-and-idris-tape', 'weighing-two-perspectives', 'when-refining-delays-the-decision', 'disagree-without-leaving-it-open'],
 ['invisible-work', 'the-next-person-in-the-chain', 'learning-and-creative-work', 'the-120-degree-shift'],
 ['the-quietest-person-already-decided', 'turning-a-decision-into-a-chord', 'how-to-take-an-l-with-dignity', 'the-open-chord', 'understanding-other-people', 'the-tempo-flip'],
];

function chapterInk(topic) {
  if (topic < 0) return ornament(2);
  const paths = [
    '<circle cx="38" cy="50" r="20"/><circle cx="62" cy="50" r="20"/>',
    '<path d="M50 22V78M35 78H65M20 35L80 29M27 35L16 57H38L27 35M73 30L62 52H84L73 30M16 57Q27 73 38 57M62 52Q73 68 84 52"/>',
    '<path d="M22 78L32 42L55 33L67 45L58 68ZM22 78L43 57M55 33L67 21L79 33L67 45"/><circle cx="46" cy="54" r="4.5"/>',
    '<rect x="19" y="29" width="62" height="42" rx="7"/><path d="M22 33L50 54L78 33M22 68L42 50M78 68L58 50"/>',
  ];
  return `<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true">
   <rect x="4" y="4" width="92" height="92" rx="24" fill="var(--velvet)" stroke="var(--foil)" stroke-width="2.4" stroke-opacity=".78"/>
   <rect x="11" y="11" width="78" height="78" rx="18" fill="none" stroke="var(--foil)" stroke-width="1.1" stroke-opacity=".32"/>
   <g stroke="var(--foil)" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths[topic]}</g>
  </svg>`;
}

const portalPalettes = {
  vermillion: {
    halo: ['#6a1e47', '#311138', '#14071d'],
    sphere: ['#8b2050', '#481234', '#220922', '#110516'],
    sunOuter: ['#fff4d4', '#f0b668', '#c65f44', '#691939'],
    sunInner: ['#ffdfb4', '#df7a5d', '#98264e', '#4c102e'],
  },
  iris: {
    halo: ['#4c2f96', '#261459', '#11082a'],
    sphere: ['#6b44ba', '#351e74', '#1a0e42', '#0d0724'],
    sunOuter: ['#fff5d8', '#e8be7d', '#9b64cc', '#461e78'],
    sunInner: ['#fde6ba', '#b078e2', '#5b2ea4', '#261152'],
  },
  garden: {
    halo: ['#15685d', '#0a3a3d', '#041b20'],
    sphere: ['#1d8f7b', '#0d524e', '#072a2f', '#03161b'],
    sunOuter: ['#fff5cf', '#e8c474', '#379e7f', '#0c4d45'],
    sunInner: ['#fce7a8', '#33a384', '#0e5b52', '#06282a'],
  },
  lagoon: {
    halo: ['#19537d', '#0d2e4c', '#061629'],
    sphere: ['#2884b5', '#15507c', '#0a2946', '#051426'],
    sunOuter: ['#eefcf9', '#8ed9d2', '#3489b8', '#103e66'],
    sunInner: ['#d6f6f0', '#4eb2c9', '#175c88', '#092844'],
  },
};

export function cutoutPortal({ id, src, alt = '', plate = 'vermillion', sealHtml = '', variant = 'stage', lead = false, zodiacRing = false }) {
  const pal = portalPalettes[plate] ?? portalPalettes.vermillion;
  const p = `cp-${id}`;
  const zodiacMarks = zodiacRing
    ? `<g class="portal-zodiac" transform="translate(540 474)">${repeat(12, i => `<g transform="rotate(${30 * i}) translate(0 -384)"><path d="${glyphs[i]}" transform="rotate(${-30 * i}) scale(.34) translate(-50 -50)" fill="none" stroke="${['#f8b39c', '#9be4cc', '#f5d282', '#d0bef8'][i % 4]}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></g>`)}</g>`
    : '';
  return `<figure class="cutout-portal portal-${variant}" data-plate="${plate}">
<svg aria-hidden="true" focusable="false" class="portal-sky" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="${p}-halo" x1="14%" y1="6%" x2="86%" y2="94%">
   <stop offset="0%" stop-color="${pal.halo[0]}" stop-opacity=".86"/>
   <stop offset="50%" stop-color="${pal.halo[1]}" stop-opacity=".92"/>
   <stop offset="100%" stop-color="${pal.halo[2]}" stop-opacity=".98"/>
  </linearGradient>
  <radialGradient id="${p}-sph" cx="34%" cy="24%" r="74%">
   <stop offset="0%" stop-color="${pal.sphere[0]}"/>
   <stop offset="44%" stop-color="${pal.sphere[1]}"/>
   <stop offset="82%" stop-color="${pal.sphere[2]}"/>
   <stop offset="100%" stop-color="${pal.sphere[3]}"/>
  </radialGradient>
  <radialGradient id="${p}-so" cx="38%" cy="26%" r="72%">
   <stop offset="0%" stop-color="${pal.sunOuter[0]}"/>
   <stop offset="42%" stop-color="${pal.sunOuter[1]}"/>
   <stop offset="78%" stop-color="${pal.sunOuter[2]}"/>
   <stop offset="100%" stop-color="${pal.sunOuter[3]}"/>
  </radialGradient>
  <radialGradient id="${p}-si" cx="38%" cy="28%" r="70%">
   <stop offset="0%" stop-color="${pal.sunInner[0]}"/>
   <stop offset="46%" stop-color="${pal.sunInner[1]}"/>
   <stop offset="82%" stop-color="${pal.sunInner[2]}"/>
   <stop offset="100%" stop-color="${pal.sunInner[3]}"/>
  </radialGradient>
  <linearGradient id="${p}-gold" x1="8%" y1="6%" x2="92%" y2="94%">
   <stop offset="0%" stop-color="#fff9e2"/>
   <stop offset="34%" stop-color="#f1c368"/>
   <stop offset="68%" stop-color="#a86d24"/>
   <stop offset="100%" stop-color="#fde5aa"/>
  </linearGradient>
  <linearGradient id="${p}-arc" x1="0%" y1="0%" x2="100%" y2="100%">
   <stop offset="0%" stop-color="#fff6e0" stop-opacity=".26"/>
   <stop offset="50%" stop-color="#f1c368" stop-opacity=".09"/>
   <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
  </linearGradient>
 </defs>
 <circle class="sky-halo" cx="540" cy="474" r="430" fill="url(#${p}-halo)" stroke="url(#${p}-gold)" stroke-width="2.4" stroke-opacity=".64"/>
 <circle class="sky-ring" cx="540" cy="474" r="402" fill="url(#${p}-sph)" stroke="rgba(255,244,218,.18)" stroke-width="1.6"/>
 <g class="sky-dial" transform="translate(540 474)" stroke="url(#${p}-gold)" fill="none">
  <g class="sky-dial-spin">
   <circle r="382" stroke-width="1.5" opacity=".70"/>
   <circle r="364" stroke-dasharray="1 14" stroke-width="2.4" opacity=".44"/>
   ${repeat(12, i => `<path d="M0 -382v${i % 3 ? 11 : 22}" transform="rotate(${i * 30})" stroke-width="${i % 3 ? 1.4 : 2.6}" opacity=".78"/>`)}
  </g>
 </g>
 ${zodiacMarks}
 <circle class="sky-sun-outer" cx="540" cy="482" r="296" fill="url(#${p}-so)" stroke="rgba(255,246,222,.34)" stroke-width="1.8"/>
 <circle class="sky-sun-inner" cx="540" cy="482" r="236" fill="url(#${p}-si)"/>
 <path d="M192 272C296 222 424 242 540 358C656 242 784 222 888 272" fill="none" stroke="url(#${p}-arc)" stroke-width="44" stroke-linecap="round"/>
 <ellipse class="sky-orbit" cx="540" cy="516" rx="482" ry="150" transform="rotate(-24 540 516)" stroke="url(#${p}-gold)" stroke-width="2.6" stroke-opacity=".68" fill="none"/>
</svg>
<img class="portal-cutout" draggable="false" src="${src}" width="1080" height="960" alt="${alt.replaceAll('"', '&quot;')}" ${lead ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>
<svg aria-hidden="true" focusable="false" class="portal-ink" viewBox="0 0 1080 960">
 <defs>
  <linearGradient id="${p}-rim" x1="0%" y1="0%" x2="100%" y2="0%">
   <stop offset="0%" stop-color="#ffeab0" stop-opacity=".12"/>
   <stop offset="30%" stop-color="#fff6da" stop-opacity=".94"/>
   <stop offset="70%" stop-color="#ecc064" stop-opacity=".92"/>
   <stop offset="100%" stop-color="#ffeab0" stop-opacity=".12"/>
  </linearGradient>
  <radialGradient id="${p}-bg" cx="30%" cy="26%" r="72%">
   <stop offset="0%" stop-color="#ffffff"/><stop offset="44%" stop-color="#f2c468"/><stop offset="100%" stop-color="#9e6220"/>
  </radialGradient>
 </defs>
 <path d="M136 694C258 844 534 866 782 744C890 690 960 598 988 488" fill="none" stroke="url(#${p}-rim)" stroke-width="4.2" stroke-linecap="round"/>
 <circle cx="784" cy="742" r="13" fill="url(#${p}-bg)" stroke="rgba(255,255,255,.55)" stroke-width="1.3"/>
 <circle cx="242" cy="764" r="8" fill="url(#${p}-bg)" stroke="rgba(255,255,255,.45)" stroke-width="1.1"/>
</svg>${sealHtml ? `<div class="portal-seal">${sealHtml}</div>` : ''}</figure>`;
}

export function artDirection(page, route) {
  const slug = route.slice(1, -1), index = signs.indexOf(slug.split('/').pop().replace('-exterior', ''));
  const topic = motifs.findIndex(group => group.includes(slug));
  const edition = index >= 0 ? index : topic >= 0 ? topic : ({ plan: 1, casebook: 3, research: 3, signs: 2, artwork: 0 }[slug] ?? 2);
  const plate = swatches[edition % 4];
  page = page.replace(/<body(?=[ >])/, '<body data-print="' + plate + '"');
  if (index >= 0 && slug.startsWith('signs/')) {
    const signSlug = signs[index];
    const signLabel = signSlug[0].toUpperCase() + signSlug.slice(1) + ' Core';
    const portal = cutoutPortal({
      id: 'sign-' + signSlug,
      src: `/art/print-portrait-${signSlug}.webp`,
      alt: signLabel,
      plate,
      sealHtml: seal(index),
      variant: 'banner',
      lead: true,
    });
    page = page.replace(/(<header class="portrait-banner"[^>]*>)<img[^>]*>/, `$1${portal}`);
  }
  if (slug === 'signs') {
    const signsPortal = cutoutPortal({
      id: 'signs-index',
      src: '/art/print-cover-signs-index.webp',
      alt: 'Understand my sign',
      plate: 'iris',
      variant: 'header',
      lead: true,
      zodiacRing: true,
    });
    page = page.replace('<header class="portrait-index">', m => m + signsPortal);
  }
  if (page.includes('class="post-header')) {
    page = page.replace('<div class="post-body">', m => m + `<div class="printer-mark" aria-hidden="true">${index >= 0 ? jewel(index) : chapterInk(topic)}</div>`);
  }
  if (slug === 'artwork') {
    const samples = ['strip-1', 'strip-2', 'strip-3'].map(id => `<img alt="" width="320" height="200" src="/art/print-${id}.webp">`).join('');
    page = page.replace('<main id="content" class="gallery">', m => m + `<figure class="print-strip" aria-hidden="true">${samples}${ornament(0)}</figure>`);
  }
  if (slug === 'casebook') {
    const casePortal = cutoutPortal({
      id: 'casebook-lead',
      src: '/art/print-cover-casebook.webp',
      alt: 'The group chat went quiet',
      plate: 'lagoon',
      variant: 'casebook',
      lead: true,
    });
    page = page.replace('<section class="group-case" id="group-chat">', m => m + `<div class="casebook-portal-wrap">${casePortal}</div>`);
  }
  if (slug === 'plan') {
    const planPortal = cutoutPortal({
      id: 'plan-header',
      src: '/art/print-cover-plan.webp',
      alt: 'Work through a decision',
      plate: 'garden',
      variant: 'header',
      lead: true,
    });
    page = page.replace(/(<main[^>]*>\s*<header[^>]*>)/, m => m + planPortal);
  }
  if (slug === 'research') {
    const researchPortal = cutoutPortal({
      id: 'research-header',
      src: '/art/print-cover-research.webp',
      alt: 'Communication, explained',
      plate: 'lagoon',
      variant: 'header',
      lead: true,
    });
    page = page.replace(/(<main[^>]*>\s*<header[^>]*>)/, m => m + researchPortal);
  }
  return page;
}

function picture(id, index, alt = '') {
  return `<figure class="story-print"><img src="/art/${id}.webp" alt="${alt}" width="1050" height="680" loading="lazy">${ornament(index)}</figure>`;
}

export function casePicture(slug) {
  const index = signs.indexOf(slug.replace('-exterior', ''));
  const id = index < 0 ? 'print-case-learning' : sources[index];
  return picture(id, index < 0 ? 0 : index, 'The Decision Casebook');
}
