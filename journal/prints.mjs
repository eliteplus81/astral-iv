// Layered vector prints. Each scene has a beginning and a consequence.
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ink = '#101b32',
  paper = '#ffeabe',
  amber = '#ffb263',
  red = '#fc7654',
  mint = '#87dfd2',
  blue = '#477596';
const path = (d, fill = ink, stroke = 'none', w = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const pen = (d, c = paper, w = 2) => path(d, 'none', c, w);
const dot = (x, y, r, c = paper) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ring = (x, y, r, c = amber, w = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const rect = (x, y, w, h, c = ink, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const at = (x, y, k, art, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${art}</g>`;
const type = (x, y, t, c = ink, size = 21) =>
  `<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="${size}" fill="${c}" text-anchor="middle">${t}</text>`;
const ray = (x, y, r, n, c) =>
  repeat(n, (i) => at(x, y, 1, pen(`M0 -${r}v${i % 5 ? 4 : 11}`, c, 1.6), (360 * i) / n));
const sun = (x, y, r) =>
  dot(x, y, r, 'url(#orb)') + ring(x, y, r + 6, '#ffdf9959') + ring(x, y, r + 12, '#ffdf9959');
const waves = (y) =>
  rect(0, y, 640, 240, ink) +
  repeat(54, (i) =>
    rect(
      (i * 83) % 610,
      y + ((i * 17) % 84),
      4 + (i % 7) * 6,
      1 + (i % 2),
      i % 3 ? '#46829a90' : '#fdbd7e99',
    ),
  );
const ridge = (y) =>
  path(
    `M0 135L48 96 89 123 177 67 237 125 272 116 334 154 395 91 426 116 529 46 589 120 640 87V230H0Z`,
    '#172d49aa',
  ) +
  path(`M0 146L116 99 227 159 369 122 474 144 640 89V220H0Z`, '#18273d') +
  waves(y);
const city = (n) =>
  repeat(26, (i) => {
    const h = 25 + ((i * 47) % 85);
    return (
      rect(i * 25, 184 - h, 26, h, '#182842') +
      repeat(Math.floor(h / 13) * 2, (j) =>
        rect(
          i * 25 + 5 + (j % 2) * 10,
          191 - h + Math.floor(j / 2) * 13,
          4,
          6,
          (j + i + n) % 4 === 0 ? amber : '#35506a',
        ),
      )
    );
  }) + waves(184);
const trees = (n, x) =>
  repeat(n, (i) =>
    at(
      x + i * 29,
      186,
      0.65 + ((i * 19) % 11) / 13,
      path('M-24 0L-9 -29H-17L-7 -51H-13L0 -88L15 -51H8L21 -29H10L26 0Z'),
    ),
  );
const person = (x, y, s, c = red) =>
  at(
    x,
    y,
    s,
    dot(0, -51, 7, ink) +
      path('M-7 -42Q0 -47 7 -42L17 -15H-16Z', c) +
      pen('M-5 -16L-8 0M5 -16L9 0', ink, 5) +
      pen('M-4 -40L-20 -33', paper, 3),
  );
const page = (x, y, angle, title, k = 1) =>
  at(
    x,
    y,
    k,
    rect(-68, -78, 146, 174, '#06102588', 3) +
      rect(-74, -86, 148, 172, paper, 3) +
      type(0, -46, title, ink, 19) +
      repeat(7, (i) => rect(-55, -27 + i * 13, i === 6 ? 58 : 109, 2, '#9e704eaa')) +
      pen('M-48 66q20 -15 26 -2t30 -1', blue, 2),
    angle,
  );
const clock = (x, h, m, k = 1, y = 109) =>
  at(
    x,
    y,
    k,
    dot(0, 0, 81, ink) +
      ring(0, 0, 78, amber, 3) +
      ray(0, 0, 70, 60, paper) +
      at(0, 0, 1, pen('M0 0V-36', paper, 6), 30 * h + 0.5 * m) +
      at(0, 0, 1, pen('M0 0V-57', red, 3), 6 * m) +
      dot(0, 0, 6, amber),
  );
const shop = (n, cafe = false) =>
  city(n) +
  rect(154, 28, 332, 192, ink) +
  rect(171, 39, 298, 45, '#203f50') +
  type(320, 70, cafe ? 'Café du Matin' : 'Night Market', paper, 27) +
  rect(182, 100, 170, 93, n ? amber : '#42546b') +
  rect(378, 100, 73, 118, n ? paper : blue) +
  pen('M267 100V193M182 161H352', ink, 6) +
  repeat(14, (i) => rect(145 + i * 25, 84, 25, 29, i % 2 ? red : paper, 6)) +
  rect(0, 201, 640, 19) +
  person(n ? 401 : 518, 207, 1.3) +
  (n ? person(104, 205, 1.05, mint) : '') +
  pen('M8 208H143M450 211H616', blue);
const chat = (x, y, n, flip = false) =>
  at(
    x,
    y,
    1,
    rect(-99, -38, 198, 76, n ? mint : paper, 26) +
      path(flip ? 'M84 25l13 30 -37 -22Z' : 'M-84 25l-13 30 37 -22Z', n ? mint : paper) +
      repeat(3, (i) => dot(i * 31 - 31, 0, 7, ink)),
  );
const tape = (x, y, k) =>
  at(
    x,
    y,
    k,
    rect(-115, -68, 230, 136, ink, 10) +
      rect(-106, -53, 212, 90, paper, 8) +
      rect(-106, -37, 212, 17, red) +
      rect(-80, -17, 160, 47, ink, 22) +
      [-55, 55].map((a) => dot(a, 6, 19, blue) + ray(a, 6, 14, 12, paper) + dot(a, 6, 6, ink)).join('') +
      pen('M-76 66l14 -21H62l14 21', amber),
    6,
  );
const rim = (n, x = 320) =>
  at(
    x,
    110,
    1,
    ring(0, 0, 84, paper) +
      ring(0, 0, 77, blue) +
      ray(0, 0, 97, 96, amber) +
      repeat(12, (i) => at(0, 0, 1, discWorld(i < n), 30 * i)) +
      sun(0, 0, 31),
  );
function discWorld(on) {
  return dot(0, -84, 11, ink) + dot(0, -84, 8, on ? amber : blue) + ring(0, -84, 11, on ? paper : ink);
}
const car = (x, y, c) =>
  at(
    x,
    y,
    1,
    path('M-69 -7V-30L-37 -38 -19 -62H27L48 -34 72 -24V-7Z', c) +
      path('M-29 -36L-14 -56H22L37 -36Z') +
      pen('M4 -58V-33', c, 5) +
      [-40, 42].map((v) => dot(v, -9, 14, ink) + dot(v, -9, 6, paper)).join('') +
      dot(63, -23, 4, paper),
  );
const parcel = (x, y, k) =>
  at(
    x,
    y,
    k,
    path('M-91 -48L9 -84 92 -45V54L-1 89 -91 45Z', amber) +
      path('M-1 -8L92 -45V54L-1 89Z', '#9f4636') +
      path('M-91 -48L9 -84 92 -45 -1 -8Z', paper) +
      path('M-55 -61L35 -22V31L54 24V-30L-34 -69Z', red) +
      at(
        -44,
        18,
        1,
        rect(-29, -22, 58, 44, paper) + repeat(13, (i) => rect(-23 + i * 3.6, -14, i % 2 ? 1 : 3, 26)),
        24,
      ),
  );
const scene = {
  'aquarius-exterior': (n) => sun(n ? 104 : 545, 52, 28) + shop(n) + clock(88, 10, 0, 0.45, 94),
  'aries-exterior': (n) =>
    ridge(175) +
    clock(290, 0, n ? 20 : 0, 1.13) +
    at(
      446,
      114,
      1,
      rect(-73, -43, 146, 86, ink, 6) +
        pen('M-58 1H-31L-15 -30 3 26 16 -14 25 1H60', n ? mint : red, 4) +
        dot(-58, 1, 4) +
        dot(60, 1, 4),
      -6,
    ),
  'cancer-exterior': (n) =>
    sun(489, n ? 132 : 62, 48) +
    city(n) +
    rect(0, 163, 640, 60) +
    at(
      n ? 405 : 278,
      122,
      1,
      path('M-103 -6Q-90 71 0 71T103 -6Z', paper) +
        rect(-109, -9, 218, 14, amber, 7) +
        pen('M-69 26Q0 58 69 26', red, 5) +
        repeat(3, (i) => pen(`M${i * 38 - 38} -20q22 -20 0 -36t0 -45`, paper, 3)),
    ) +
    rect(88, 0, 10, 163) +
    rect(546, 0, 10, 163),
  'capricorn-exterior': (n) =>
    sun(n ? 490 : 190, 79, 47) +
    ridge(174) +
    path('M102 200L245 36L392 220Z') +
    path('M193 96L245 36L309 117L248 81L231 105L220 84Z', paper) +
    pen('M245 38V8', paper) +
    path('M245 8h41l-8 9 8 9h-41Z', red) +
    person(n ? 237 : 161, n ? 50 : 144, 0.68) +
    page(464, 126, 8, n ? 'Full review' : 'Sample', 0.85),
  'connection-and-compatibility': (n) =>
    waves(163) +
    dot(249, 105, 90, '#fba36b88') +
    dot(391, 105, 90, '#75dfd5aa') +
    ring(249, 105, 90, paper) +
    ring(391, 105, 90, mint) +
    person(n ? 310 : 249, 161, 1.12) +
    person(n ? 332 : 391, 161, 1.1, mint) +
    dot(320, 82, 9),
  'disagree-without-leaving-it-open': (n) =>
    page(220, 121, -12, 'Draft') +
    page(371, 104, 6, n ? 'Friday' : 'Private') +
    at(
      452,
      137,
      0.8,
      rect(-45, -15, 90, 72, ink, 8) +
        pen('M-29 -15v-23a29 29 0 0 1 58 0v22', amber, 10) +
        dot(0, 12, 9) +
        rect(-4, 14, 8, 22, paper),
      n ? 15 : 0,
    ),
  'gemini-exterior': (n) =>
    city(n) +
    rect(0, 172, 640, 48) +
    repeat(10, (i) => rect(i * 70, 202, 39, 3, paper)) +
    car(n ? 403 : 198, 182, amber) +
    car(n ? 198 : 403, 182, mint) +
    type(320, 65, n ? '5 km' : '3 km', paper, 37),
  'how-to-take-an-l-with-dignity': (n) =>
    clock(202, 11, n ? 59 : 54) +
    page(390, 112, 6, n ? 'Handover' : 'Contract') +
    at(472, 151, 1, rect(-66, -20, 132, 40, red) + type(0, 7, n ? 'RETURNED' : 'ON HOLD', ink, 18), -12),
  'initiative-and-consistency': (n) =>
    sun(96, n ? 50 : 165, 39) + shop(n, true) + clock(555, 5 + n * 2, 0, 0.56, 72),
  'learning-and-creative-work': (n) =>
    pen('M116 146Q222 -20 328 86T540 123', mint) +
    sun(116, 146, 37) +
    dot(328, 86, 30) +
    dot(340, 77, 28, '#1e3048') +
    dot(540, 123, 47, blue) +
    path('M501 101L529 80 543 100 528 119 546 136 525 155 512 126Z', mint) +
    at(n ? 469 : 190, n ? 135 : 86, 0.85, path('M-25 2L26 -10 -8 19 -6 3Z', red), n ? 32 : -17),
  'leo-exterior': (n) =>
    repeat(3, (i) =>
      at(
        166 + 155 * i,
        0,
        1,
        path('M-12 0H12L66 190H-66Z', i === 1 || n ? '#ffd28988' : '#ffffff11') +
          person(0, 185, 1.76, i === 1 ? red : mint),
      ),
    ) +
    rect(0, 185, 640, 36) +
    repeat(22, (i) => dot(i * 31, 219 - ((i * 7) % 13), 16, '#060f20')),
  'libra-exterior': (n) =>
    clock(324, 6, 0, 1.17) +
    page(168, 121, -9, 'Tuesday', 0.69) +
    page(473, 121, 9, n ? 'Thursday' : 'Tuesday', 0.69) +
    pen(n ? 'M446 130l16 15 32 -31' : 'M452 115l40 40m0 -40l-40 40', red, 6),
  'maras-ledger-and-idris-tape': (n) =>
    page(n ? 199 : 333, 112, -9, 'Payroll') +
    tape(n ? 408 : 504, 125, n ? 0.95 : 0.62) +
    clock(n ? 79 : 145, 4, 10, n ? 0.42 : 0.8),
  'pisces-exterior': (n) =>
    sun(n ? 499 : 164, n ? 134 : 66, 42) +
    ridge(178) +
    trees(6, 0) +
    trees(6, 498) +
    path('M211 188V104L320 34 429 104V188Z') +
    pen('M192 112L320 29 447 112', amber, 4) +
    rect(299, 115, 42, 71, n ? mint : amber) +
    [240, 368]
      .map(
        (x) =>
          rect(x, 115, 31, 36, n ? '#314263' : amber) + pen(`M${x + 15} 115v36M${x} 133h31`, ink, 3),
      )
      .join('') +
    path('M299 186H341L399 220H223Z', n ? '#66bcb4' : '#eeb172') +
    person(n ? 312 : 255, 207, 0.85),
  'sagittarius-exterior': (n) =>
    sun(415, 61, 41) +
    ridge(175) +
    path('M0 136L280 175 640 112 640 135 346 184 390 220 230 220 261 184 0 150Z', amber) +
    pen('M299 172V45', ink, 9) +
    path('M285 55h83l22 16 -22 14h-83Z', n ? red : ink) +
    path('M315 91h-83l-22 16 22 14h83Z', ink) +
    person(n ? 424 : 239, n ? 165 : 187, 0.98) +
    person(n ? 461 : 260, n ? 160 : 188, 0.85, mint),
  'scorpio-exterior': (n) =>
    sun(525, 85, 26) +
    waves(166) +
    path('M0 145L94 122 193 155 235 220H0Z') +
    rect(99, 47, 37, 96, paper) +
    rect(90, 34, 55, 20, red) +
    path('M91 34l26 -19 27 19Z') +
    path('M128 42L550 4V126Z', n ? '#ffdf8a88' : '#ffffff14') +
    repeat(3, (i) => ring(131, 43, 44 + i * 30, '#fff9')) +
    at(
      n ? 370 : 504,
      163,
      1,
      path('M-54 -12H52L36 7H-33Z') +
        path('M0 -21V-80L-43 -21Z', paper) +
        path('M7 -23V-67L39 -23Z', red),
    ),
  'taurus-exterior': (n) =>
    rect(0, 164, 640, 56) +
    repeat(15, (i) => ring(i * 48, 188, 16, blue, 5)) +
    parcel(n ? 222 : 310, 102, 0.88) +
    (n ? parcel(400, 102, 0.88) : ''),
  'the-120-degree-shift': (n) =>
    dot(320, 110, 95, '#0b1325') +
    ray(320, 110, 91, 90, paper) +
    ring(320, 110, 97, amber) +
    pen('M320 37A73 73 0 0 1 383 147', red, 7) +
    at(320, 110, 1, pen('M0 0V-73', paper, 3) + dot(0, -73, 8), n ? 120 : 0) +
    dot(320, 110, 8) +
    type(272, 159, '120°', paper, 22) +
    person(133, 187, 1.5) +
    person(500, 187, 1.5, mint),
  'the-four-roles': (n) =>
    city(n) +
    clock(307, n ? 8 : 6, 0, 0.84, 83) +
    car(n ? 450 : 170, 190, red) +
    person(n ? 380 : 468, 187, 1.1, mint),
  'the-next-person-in-the-chain': (n) =>
    [0, 1, 2]
      .map((i) =>
        at(
          168 + 150 * i,
          107,
          1,
          rect(-86, -31, 172, 62, 'none', 31).replace(
            'fill="none"',
            'fill="none" stroke="' + (i === 1 && !n ? red : mint) + '" stroke-width="12"',
          ),
          i === 1 && !n ? -40 : 0,
        ),
      )
      .join('') + page(n ? 506 : 128, 109, 9, n ? 'Edit' : 'PDF', 0.68),
  'the-open-chord': (n) =>
    ridge(191) + rim(n ? 12 : 0) + person(150, 192, 1.33) + person(490, 192, 1.33, mint),
  'the-quietest-person-already-decided': (n) =>
    [0, 1, 2]
      .map((i) =>
        at(
          147 + i * 173,
          0,
          1,
          dot(0, 107, 74, i === 1 ? '#264765' : ink) +
            person(0, 163, 1.46, [red, mint, amber][i]) +
            repeat(19, (j) =>
              rect(
                j * 6 - 55,
                57 - (i === 1 && !n ? 2 : (j * 13 + 4) % 25),
                3,
                i === 1 && !n ? 4 : 2 * ((j * 13 + 4) % 25),
                i === 1 ? mint : amber,
              ),
            ),
        ),
      )
      .join(''),
  'the-tempo-flip': (n) =>
    repeat(3, (i) => pen('M58 ' + (60 + i * 50) + 'H580', '#ffeabe55')) +
    repeat(
      15,
      (i) =>
        dot(70 + i * 36, 60 + Math.cos(i * 0.8) * 20, 4, mint) +
        rect(68 + i * 36, 102, 5, 16, paper) +
        dot(70 + i * 36, 160 - (i < (n ? 4 : 10) ? -12 : 19), 5, amber),
    ) +
    pen(n ? 'M217 24V195' : 'M406 24V195', red, 3),
  'the-twelve-signs': (n) => rim(n ? 12 : 4),
  'the-value-people-can-use': (n) =>
    city(n) +
    at(
      n ? 308 : 170,
      138,
      1,
      rect(-168, -53, 332, 98, ink, 24) +
        repeat(7, (i) => rect(i * 42 - 146, -37, 26, 38, amber, 5)) +
        pen('M-165 18H163', red, 8) +
        repeat(5, (i) => dot(i * 60 - 128, 46, 12, blue)),
    ) +
    person(n ? 158 : 440, 201, 1.25) +
    person(n ? 184 : 470, 201, 1.1, mint),
  'turning-a-decision-into-a-chord': (n) =>
    rim(n ? 12 : 4) +
    repeat(83, (i) => {
      const h = i > 57 && n ? 2 : Math.abs(Math.sin(i * 0.31) * Math.cos(i * 0.94)) * 44 + 2;
      return rect(33 + i * 7, 110 - h, 3, 2 * h, i > 57 ? mint : paper);
    }),
  'understanding-other-people': (n) =>
    city(n) +
    rect(0, 154, 640, 66) +
    at(
      320,
      165,
      1,
      rect(-168, -21, 336, 10, paper) +
        pen('M-119 -12V65M119 -12V65', ink, 13) +
        rect(-128, -28, 77, 7, paper) +
        rect(51, -28, 77, 7, paper) +
        rect(-5, -63, 10, 42, amber) +
        dot(0, -72, 8) +
        person(-154, -22, 1.25) +
        (n ? person(158, -22, 1.25, mint) : ''),
    ) +
    clock(320, 12, 0, 0.48, 46),
  'virgo-exterior': (n) =>
    page(271, 109, -7, 'Weekly report') +
    at(
      388,
      97,
      1,
      dot(0, 0, 70, ink) +
        ring(0, 0, 67, amber, 5) +
        pen('M49 49L109 109', amber, 16) +
        type(0, 10, n ? '25%' : '2,500%', n ? mint : red, 34),
    ),
  'weighing-two-perspectives': (n) =>
    path('M248 199L320 80 393 199Z') +
    at(
      320,
      80,
      1,
      pen('M-187 0H187', amber, 6) +
        [-153, 153]
          .map((x) =>
            at(
              x,
              0,
              1,
              pen('M-53 72L0 0 53 72') + path('M-56 72Q0 133 56 72Z', x > 0 ? mint : amber),
              n ? -9 : 9,
            ),
          )
          .join(''),
      n ? 9 : -9,
    ) +
    dot(320, 80, 11),
  'when-refining-delays-the-decision': (n) =>
    page(214, 118, -10, 'Draft') +
    page(318, 108, 3, 'Review') +
    at(
      423,
      123,
      1,
      dot(0, 0, 61, ink) +
        ring(0, 0, 56, n ? mint : red, 4) +
        type(0, 7, n ? 'SEND' : 'HOLD', paper, 23),
      -16,
    ),
  'whose-view-is-missing': (n) =>
    chat(192, 88, 0) + (n ? chat(450, 121, 1, true) : '') + clock(338, 3, n ? 23 : 25, 0.57),
};

export function printScene(key, end = false) {
  const id = Object.keys(scene).indexOf(key);
  const tones = ['#b24555', '#23717c', '#60528a', '#b4673e', '#345e94', '#933c58'];
  const sky = tones[(id + (end ? 2 : 0)) % tones.length];
  const n = Number(end);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" width="640" height="220">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b172f"/><stop offset=".72" stop-color="${sky}"/><stop offset="1" stop-color="#f4b174"/></linearGradient>
 <linearGradient id="orb" x2="0" y2="1"><stop stop-color="#fff2be"/><stop offset="1" stop-color="#ff7859"/></linearGradient>
 <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#090e24" stroke-opacity=".15" stroke-width=".9"/></pattern>
 </defs>
 ${rect(0, 0, 640, 220, 'url(#sky)')}
 ${repeat(76, (i) => dot((i * 137 + id * 59) % 640, (i * i * 57 + id * 21) % 176, 0.55 + (i % 5) * 0.24, '#fff9'))}
 ${scene[key](n)}
 ${rect(0, 0, 640, 220, 'url(#dots)')}
 </svg>`;
}
export const subjects = Object.keys(scene);
