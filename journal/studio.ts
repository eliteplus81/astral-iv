import { t } from '../src/locale';
import { drafts, phrase } from './drafts';
import { localText } from './intent';
// Only authored strings and bounded numeric control values enter these renderers.
// Text entered by readers stays in the browser and is written via textContent.
const signNames =
  'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const many = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('');
const disc = (x: number, y: number, r: number, c = 'var(--sun)') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d: string, color = 'currentColor', w = 2) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const label = (x: number, y: number, t: string, size = 16) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="currentColor">${t}</text>`;
const box = (x: number, y: number, w: number, h: number, c = 'var(--tint)') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const svg = (body: string, h = 180) => `<svg aria-hidden="true" viewBox="0 0 400 ${h}">${body}</svg>`;
const stars = many(52, (i) => disc((i * 71) % 400, (i * i * 37) % 167, 0.6 + (i % 3) * 0.35, '#fff9'));
const light = 'var(--sun)',
  cool = 'var(--cool)',
  dim = 'var(--tint)';
const range = (name: string, max: number, value = 0, min = 0) =>
  `<label>${name}<input type="range" min="${min}" max="${max}" value="${value}"></label>`;
const select = (name: string, options: string[], v = 0) =>
  `<label>${name}<select>${options.map((s, i) => `<option value="${i}" ${v === i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`;
const checks = (...items: string[]) =>
  items.map((item) => `<label class="tick"><input type="checkbox">${item}</label>`).join('');
const buttons = (...items: string[]) =>
  items.map((item, i) => `<button type="button" data-action="${i}">${item}</button>`).join('');
const sheet = (title: string, body: string) => `<div class="slip"><b>${title}</b>${body}</div>`;
const row = (a: string, b: string) => `<div class="pair"><span>${a}</span><strong>${b}</strong></div>`;
const sky = (body: string) => svg(stars + body);
const orbit = (i: number, r = 68): [number, number] => [
  200 + r * Math.sin((i * Math.PI) / 6),
  90 - r * Math.cos((i * Math.PI) / 6),
];
const dial = (lit: number[]) =>
  sky(
    line('M200 22a68 68 0 1 0 .01 0', dim) +
      many(12, (i) => disc(...orbit(i), lit.includes(i) ? 7 : 4, lit.includes(i) ? light : dim)),
  );
const bars = (n: number, on: number) =>
  many(n, (i) => box(20 + (i * 360) / n, 35, 360 / n - 4, 54, i < on ? light : dim));
const bubble = (text: string, reply = false) =>
  `<div class="bubble ${reply ? 'reply' : ''}">${text}</div>`;
const wave = (notes: number[]) =>
  svg(
    many(72, (i) => {
      const h = notes.reduce((v, f) => v + Math.sin(i * f * 0.09), 0) * 8;
      return line(`M${20 + 5 * i} ${70 - Math.abs(h)}v${2 * Math.abs(h) + 1}`, i % 6 ? cool : light, 3);
    }),
    140,
  );
const paint = (slug: string, lightLevel: number, caption: string) =>
  `<div class="study-art"><img src="/art/${slug}.webp" alt="" style="filter:brightness(${lightLevel})"><span>${caption}</span></div>`;
type View = [string, string, string?];
type Lesson = [string, string, string, (values: number[], action: number) => View];
const lessons: Record<string, Lesson> = {};

const staff = ['Ali', 'Bea', 'Cam'];
lessons['aquarius-exterior'] = [
  'Who closes the shop?',
  'Six late shifts, two weeks. Reassign the nights and check who gets both Fridays.',
  ['Mon', 'Wed', 'Fri', 'Mon', 'Wed', 'Fri']
    .map((d, i) => select('Week ' + (i < 3 ? 1 : 2) + ' · ' + d, staff, [1, 0, 0, 2, 0, 0][i]))
    .join(''),
  (v) => {
    const loads = staff.map((_, i) => v.filter((x) => x === i).length);
    return [
      svg(
        staff
          .map(
            (name, i) =>
              label(30, 38 + 50 * i, name) +
              many(6, (j) =>
                box(65 + j * 51, 16 + 50 * i, 44, 32, j < loads[i] ? (i === 0 ? light : cool) : dim),
              ) +
              label(384, 38 + i * 50, String(loads[i])),
          )
          .join(''),
      ),
      loads.some((n) => n !== 2)
        ? 'The heaviest load is ' + Math.max(...loads) + ' of six shifts. Who has room to take one?'
        : v[2] === v[5]
          ? staff[v[2]] + ' still has both Fridays. Equal totals hide the weekend cost.'
          : 'Two each, with different Friday closers. Ask whether those nights are equally difficult before adopting the rota.',
    ];
  },
];
lessons['aries-exterior'] = [
  'Friday’s twenty minutes',
  'Replay the bug, then leave enough time for a teammate to try the fix. Stop the trial at twenty minutes.',
  range('Minutes spent reproducing the bug', 20, 13) + checks('A teammate wants to test it'),
  ([m, yes]) => [
    svg(bars(20, m) + label(200, 121, m + ' min debugging   /   ' + (20 - m) + ' min left', 19), 146),
    m === 20
      ? 'Stop here. Record the failing step before promising another trial.'
      : !yes
        ? 'Ask who would use the result before booking the remaining time.'
        : m === 0
          ? 'First isolate the failure. Otherwise you won’t know whether the fix worked.'
          : 'Give your teammate ' +
            (20 - m) +
            ' minutes to repeat the step. Record the first obstacle and end on time.',
  ],
];
lessons['cancer-exterior'] = [
  'Leave room for a reply',
  'Rehearse a message. Change your friend’s answer to see what following through would mean.',
  select('Offer', ['Dinner on Wednesday', 'A quiet walk', 'A call tonight']) +
    select('Their reply', ['No reply', '“Yes, please.”', '“I need a quiet week.”']),
  ([offer, reply]) => [
    bubble(
      ['I can drop off dinner Wednesday.', 'Would a short walk help?', 'I’m free to talk tonight.'][
        offer
      ] + ' No pressure, I’ll wait to hear from you.',
    ) + bubble(['…', 'Yes, please.', 'I need a quiet week.'][reply], true),
    [
      'Silence leaves the offer open. Wait for a yes before turning up.',
      [
        'Confirm dietary needs and a drop-off time.',
        'Ask where to meet and how long they want to walk.',
        'Agree on a time to call.',
      ][offer],
      'Give them the week. A second offer today would ask for another answer.',
    ][reply],
  ],
];
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'next Monday', 'next Tuesday'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Next Mon', 'Next Tue'];
lessons['capricorn-exterior'] = [
  'Can you promise Friday?',
  'Sam sends the figures in the evening. Review starts the next workday and skips weekends. Choose the handoff day and review time to see what you can offer.',
  select('Figures arrive', weekdays.slice(0, 5), 3) +
    select('Full review', ['One workday', 'Two workdays'], 1),
  ([d, r]) => {
    const end = d + r + 1;
    const day = (i: number) => {
      const key = weekdays[i].toLowerCase();
      const value = t(key);
      return value === key ? weekdays[i] : value;
    };
    return [
      svg(
        many(
          7,
          (i) =>
            box(4 + 56 * i, 40, 52, 46, i === d ? light : i > d && i <= end ? cool : dim) +
            label(30 + 56 * i, 112, days[i], 13),
        ) +
          line('M280 22v109') +
          label(200, 160, 'Full delivery · ' + days[end], 19),
      ),
      [
        phrase("To finish by Friday, I need the figures by {limit} evening.",{limit:day(3-r)}),
        phrase("Delivery with this schedule · {end}.",{end:day(end)}),
        end>4 ? t("I can send a checked sample on Friday.") : ''
      ].filter(Boolean).join(' '),
      [
        t("Do you need a draft to discuss or a report ready for approval?"),
        end>4 ? t("I can send a checked sample on Friday.") : '',
        phrase(r ? "If Sam sends the figures by {start} evening, I can deliver the report on {end} after two workdays of review." : "If Sam sends the figures by {start} evening, I can deliver the report on {end} after one workday of review.",{start:day(d),end:day(end)}),
        t("If the figures arrive late, I’ll confirm the new date the following morning.")
      ].filter(Boolean).join(' '),
    ];
  },
];
lessons['connection-and-compatibility'] = [
  'What kind of support would help?',
  'Follow the shared sign through two different readings, then decide what help to offer.',
  select('What they need', ['Space to imagine', 'A time to meet', 'Someone to listen']) +
    select('What I offer', ['A calendar invite', 'A sketch of the idea', 'Listen without advice']),
  ([a, b]) => [
    svg(
      disc(145, 88, 84, '#eeba6e44') +
        disc(255, 88, 84, '#80dfed55') +
        label(100, 80, 'Libra') +
        label(100, 101, 'Balance', 14) +
        label(200, 94, 'Pisces') +
        label(299, 80, 'Pisces') +
        label(299, 101, 'Exterior', 14),
    ),
    a === 2
      ? b === 2
        ? 'Listen first. Ask whether they want advice before suggesting a solution.'
        : 'They asked to be heard. Put the plan aside and listen.'
      : b === 2
        ? 'After listening, ask if they want the practical help they requested.'
        : a === b
          ? 'The offer misses the request. Ask “Would you like me to plan with you or listen while you explore?”'
          : a
            ? 'The invitation helps. Agree on who confirms the time.'
            : 'The sketch gives the idea room. Ask which part they picture differently.',
  ],
];
lessons['disagree-without-leaving-it-open'] = [
  'Decline a request or extra work',
  'Try a request for a private draft or extra work. Choose the terms you can actually offer.',
  checks(
    'Acknowledge the request',
    'Set a time limit',
    'Protect a colleague’s privacy',
    'Offer a limited alternative',
  ) + select('Request', ['Share a draft', 'Take on extra work']),
  (v) => [
    sheet('Reply · unsent', '<p>' + drafts['disagree-without-leaving-it-open'](v, -1, []) + '</p>'),
    v[2]
      ? 'Privacy takes priority. Leave out any alternative that could expose a colleague.'
      : !v[0]
        ? 'The limit is clear. Would a brief acknowledgment help?'
        : v[3]
          ? 'Check that the alternative is yours to offer.'
          : 'The refusal stands on its own. Only add an alternative if you mean it.',
  ],
];
lessons['gemini-exterior'] = [
  'One distance, two fares',
  'A study partner compares a $6 flat fare with $2 plus $1 per kilometre. Change only the distance. Find the point where the cheaper option switches.',
  range('Distance in kilometres', 8, 2),
  ([k]) => [
    svg(
      line('M40 15V146H370', dim) +
        line('M40 78H360', light, 4) +
        line('M40 122L360 34', cool, 4) +
        line(`M${40 + k * 40} 15v130`) +
        disc(40 + k * 40, 122 - k * 11, 6, cool) +
        disc(40 + k * 40, 78, 5) +
        label(200, 171, k + ' km · Flat $6 · Meter $' + (k + 2)),
    ),
    k === 4
      ? 'Both cost $6. Try one kilometre either side and explain why the result flips.'
      : (k > 4 ? 'Flat fare' : 'Meter') +
        ' saves $' +
        Math.abs(4 - k) +
        '. Would that still hold at ' +
        (8 - k) +
        ' km?',
  ],
];
lessons['how-to-take-an-l-with-dignity'] = [
  'Write the closing statement',
  'Complete the studio’s four-line handover. Replace the examples with your own words. Your text stays on this page.',
  ['Decision', 'Cost to contributors', 'What you return', 'Reopening condition']
    .map(
      (l, i) =>
        `<label>${l}<input type="text" maxlength="160" placeholder="${['Take the paid contract', 'Pause the free tool for six months', 'Hand over the code', 'Review when three salaries are funded'][i]}"></label>`,
    )
    .join(''),
  (v) => [
    sheet(
      'Studio minutes',
      v.map((n, i) => row(['Decision', 'Cost', 'Return', 'Reopen'][i], n ? 'Written' : '—')).join(''),
    ),
    v.every(Boolean)
      ? 'Read all four lines aloud. Can someone still disagree and know exactly where they stand?'
      : 'Add the missing lines. The cost deserves its own sentence.',
  ],
];
lessons['initiative-and-consistency'] = [
  'Before the café opens',
  'Turn back the clock from the seven o’clock opening. What had to happen before customers saw a normal morning?',
  range('Time · 5 to 7 am', 4, 4),
  ([t]) => [
    paint(
      'initiative-and-consistency',
      0.38 + t * 0.16,
      ['05:00', '05:30', '06:00', '06:30', '07:00'][t],
    ),
    [
      'The regular bakery cancels. Who else can deliver?',
      'The owner calls two local bakeries while the shutters are down.',
      'A sample arrives. She checks quality and confirms the price.',
      'The first order arrives. The display fills before the door opens.',
      'Customers see the usual 7 am opening. Slide back to see the work behind it.',
    ][t],
  ],
];
lessons['learning-and-creative-work'] = [
  'Remember the route',
  'Study the flight path. Hide it, then enter the three stops in order. Check where recall first breaks down.',
  buttons('Hide route', 'Moon', 'Sun', 'Earth', 'Start again'),
  (_, a) => {
    const route = [2, 1, 3];
    const attempt = flight.map((i) => ['', 'Moon', 'Sun', 'Earth'][i]);
    const miss = flight.findIndex((x, i) => route[i] !== x);
    return [
      sky(
        flying
          ? label(200, 94, attempt.join(' → ') || 'Which stop came first?', 19)
          : line('M66 90L200 56L333 90', dim) +
              disc(66, 90, 30) +
              disc(200, 56, 18, '#ded6c3') +
              disc(333, 90, 26, cool) +
              label(200, 150, 'Sun → Moon → Earth', 20),
      ),
      !flying
        ? a > 0 && a < 4
          ? 'Hide the route before entering your answer.'
          : 'Sun, Moon, Earth. Say the stops in order, then hide the route.'
        : flight.length < 3
          ? 'Choose stop ' + (flight.length + 1) + '.'
          : miss >= 0
            ? 'The first mismatch was stop ' +
              (miss + 1) +
              '. Practise that transition. On an exam question, find the first step you missed in the same way.'
            : 'All three in order. Now try a fresh question from your course without notes.',
    ];
  },
];
lessons['leo-exterior'] = [
  'Who gets the microphone?',
  'Jo built the model and prefers a credit. Ren wants to show the results. Assign the speaking parts.',
  ['Opening', 'Model', 'Results'].map((x, i) => select(x, ['You', 'Jo', 'Ren'], i)).join('') +
    checks('Credit Jo on the slide'),
  (v) => [
    sheet(
      'Running order',
      ['Opening', 'Model', 'Results'].map((part, i) => row(part, ['You', 'Jo', 'Ren'][v[i]])).join(''),
    ),
    !v[3]
      ? 'Jo’s work needs a visible credit, even if someone else explains it.'
      : v.slice(0, 3).includes(1)
        ? 'Ask Jo before giving them a speaking part.'
        : v[2] !== 2
          ? 'Ren asked to show the results. What would prevent that?'
          : 'Confirm the running order and schedule one short rehearsal.',
  ],
];
lessons['libra-exterior'] = [
  'One slot, two people',
  'Jo already has Tuesday at six. A friend wants that hour. Which changes actually release the slot?',
  checks('My friend might be upset', 'Jo confirms a different time', 'Thursday is free'),
  ([fear, ok, alt]) => [
    sheet(
      'This week',
      row('Tuesday · 6 pm', ok ? 'Available' : 'Reserved for Jo') +
        row('Thursday', alt ? 'Available' : 'Busy'),
    ),
    ok
      ? 'Jo has confirmed the change. You can now offer Tuesday.'
      : (fear ? 'Anticipating disappointment doesn’t change the booking. ' : '') +
        '“I’ve committed Tuesday.' +
        (alt ? ' Could we meet Thursday?' : ' I can’t make that time.') +
        '”',
  ],
];
let flying = false;
const flight: number[] = [];
lessons['maras-ledger-and-idris-tape'] = [
  'Open the two records',
  'Inspect the records Mara and Idris kept out of the partner summary. What must each hear back?',
  checks('Unseal the transfer', 'Unfold the schematic'),
  ([m, i]) => [
    sheet(
      'Partner records',
      row('Transfer', m ? 'Bond sold' : 'Sealed') + row('Schematic', i ? 'Four anchors' : 'Folded'),
    ),
    m && i
      ? 'Try the readback. “Mara, you covered two payrolls. Idris, the four-world plan protects free listening. Which clause would make each of you walk?”'
      : m
        ? 'Mara covered two payrolls from her own bond. Idris never saw the transfer.'
        : i
          ? 'Idris drew a four-world bridge at a fifth of the cost. Mara never saw the drawing.'
          : 'Both partners see the same project. Neither sees the other’s sacrifice.',
  ],
];
lessons['pisces-exterior'] = [
  'Relight the familiar house',
  'Keep the silhouette fixed. Move the light from sunset to midnight and ask a friend what they expect beyond the door.',
  range('Dusk to midnight', 100, 15),
  ([n]) => [
    paint('pisces-exterior', 1.2 - n * 0.009, n > 65 ? 'Midnight' : 'Dusk'),
    n > 65
      ? 'The door still glows in an otherwise dark house. Would you go closer? Ask before explaining the effect.'
      : 'Notice the windows. Move the light and describe the first moment the house feels different.',
  ],
];
lessons['sagittarius-exterior'] = [
  'Test a pitch in one afternoon',
  'Pitch a walking tour. Spend at most four hours and give two people a way to prove the route is unclear.',
  checks(
    'Draw one junction · 1 h',
    'Build the whole map · 4 h',
    'Invite two walkers for Friday · 1 h',
    'Watch their first turn · 1 h',
  ),
  (v) => {
    const h = v.reduce((s, x, i) => s + x * (i === 1 ? 4 : 1), 0);
    return [
      sheet(
        'Field test',
        row('Time booked', h + ' of 4 hours') +
          row('Walkers invited', v[2] ? '2' : '0') +
          row('Observation', v[3] ? 'Planned' : 'Missing'),
      ),
      h > 4
        ? 'Over budget. What can you cut without losing the test?'
        : !v[0] && !v[1]
          ? 'Give walkers something they can follow.'
          : !v[2]
            ? 'Who will try the route, and when?'
            : !v[3]
              ? 'An invitation alone won’t tell you whether the map works.'
              : 'Watch without pointing. If both turn the wrong way, change the cue at that junction.',
    ];
  },
];
lessons['scorpio-exterior'] = [
  'Explore the reply delays',
  'Explore a fictional reply history. The dots show hours to reply. Reveal the person’s account, then run the scheduled check-in.',
  checks('Ask about the delay', 'Try a Friday check-in'),
  ([ask, test]) => [
    svg(
      line('M37 22V140H380', dim) +
        label(20, 34, '24h', 13) +
        label(18, 143, '0h', 13) +
        [18, 23, 16, ...(ask && test ? [2, 1, 3] : [])]
          .map(
            (h, i) =>
              disc(65 + i * 57, 140 - h * 4.5, 7, i < 3 ? light : cool) +
              label(65 + i * 57, 165, 'W' + (i + 1), 14),
          )
          .join('') +
        line('M205 20V140', dim),
    ),
    (ask
      ? '“I’m on the floor until five. Fridays are easier.” '
      : 'The delays alone cannot tell you how they feel. ') +
      (!ask
        ? 'Ask whether they want a scheduled check-in first.'
        : test
          ? 'Replies now arrive sooner. Ask whether Friday works for both of you.'
          : 'Try a scheduled time and look for a pattern.'),
  ],
];
lessons['taurus-exterior'] = [
  'Run the second order',
  'The first label reads MAY–014. Your colleague has June order 7. Give them enough to print the next label without calling you.',
  checks('Give printer access', 'Explain the three-digit order number', 'Show the month code'),
  ([p, n, m]) => [
    sheet(
      'Dispatch · order 7',
      svg(
        many(53, (i) => box(25 + i * 6.6, 10, 1 + ((i * 13) % 5), 48, '#17263b')) +
          label(200, 99, (m ? 'JUN' : 'June') + '–' + (n ? '007' : '7'), 29),
        112,
      ),
    ),
    !p
      ? 'The printer refuses the job. Fix access before writing more instructions.'
      : !n
        ? 'The order number needs two leading zeros. Add one example.'
        : !m
          ? 'The month code uses the first three letters in capitals.'
          : 'JUN–007 prints correctly. Ask someone else to try July order 12.',
  ],
];
lessons['the-120-degree-shift'] = [
  'Turn the promise',
  'Rotate from the lead’s intention to the founder’s interpretation. Then add the missing boundary.',
  range('Angle · 0° to 120°', 120) + checks('Add “No launch date until testing ends.”'),
  ([a, b]) => {
    const [x, y] = orbit(a / 30);
    return [
      sky(
        line('M200 22A68 68 0 0 1 259 124', dim, 7) +
          line(`M200 90L${x} ${y}`, light, 3) +
          disc(x, y, 9) +
          disc(200, 90, 5) +
          label(100, 38, 'Core') +
          label(335, 129, 'Exterior') +
          label(152, 112, a + '°', 22),
      ),
      a < 40
        ? 'Lead · “I want to keep our options open through testing.”' +
          (b ? ' No launch date until testing ends.' : '')
        : a < 90
          ? 'Spoken · “Let’s make sure the launch feels solid.”' +
            (b ? ' “No launch date until testing ends.”' : '')
          : b
            ? 'Founder · “I’ll wait for the test results before booking the campaign.”'
            : 'Founder · “Great. I’ll book the campaign.” Add the boundary now to show what changes.',
    ];
  },
];
lessons['the-four-roles'] = [
  'Can both rides fit?',
  'A friend needs a ride. You want to help without breaking a promise. Try both checks, then change the time to see what you can offer.',
  checks('2 · Check my calendar', '3 · Ask which trip they need') +
    select('Friend needs', ['A lift home at eight', 'A lift there at six']),
  ([v, p, t]) => [
    svg(
      line('M45 90H350', dim, 5) +
        many(3, (i) => disc(65 + 135 * i, 90, 7) + label(65 + i * 135, 124, 6 + i + ' pm')) +
        label(65, 56, v ? 'Booked' : 'Unknown') +
        label(p ? (t ? 65 : 335) : 200, 159, p ? 'Requested' : 'Trip not confirmed'),
    ),
    !v
      ? 'Check what you have already promised.'
      : !p
        ? 'Six is taken. You still don’t know which journey they need.'
        : t
          ? '“I’m booked at six. Please find another ride there.”'
          : '“I can bring you home at eight. You’ll need another way there.”',
  ],
];
lessons['the-next-person-in-the-chain'] = [
  'Pass the opening draft',
  'Your editor needs to update a figure and flag a claim. Assemble the handoff and follow the first task it blocks.',
  select('Send', ['Polished PDF', 'Editable file']) +
    checks('Include current figures', 'Mark uncertain claims'),
  ([edit, data, notes]) => {
    const k = !edit ? 0 : !data ? 1 : !notes ? 2 : 3;
    return [
      svg(
        line('M45 65H350', dim, 6) +
          many(
            4,
            (i) =>
              disc(48 + i * 101, 65, 24, i < k || k === 3 ? cool : i === k ? light : dim) +
              label(48 + i * 101, 122, ['Edit', 'Update', 'Verify', 'Ready'][i]),
          ),
        145,
      ),
      [
        '“I can open this, but I can’t edit it.”',
        '“Which figures are current?”',
        '“Which claim still needs a source?”',
        '“I can edit the opening, update the figures and flag that claim.”',
      ][k],
    ];
  },
];
const times = ['11:40', '11:45', '11:49', '11:54', '00:00'];
lessons['the-open-chord'] = [
  'Twenty minutes to midnight',
  'Move through the five scenes. At midnight compare the consequences of each vote. This rehearsal leaves the game untouched.',
  range('Story time · 11:40 pm to midnight', 4) +
    select('Vote at midnight', ['Refuse the grant', 'Sign the charter']),
  ([t, v]) => [
    dial(t === 4 ? (v ? Array.from({ length: 12 }, (_, i) => i) : [0, 3, 4, 9]) : [0, t + 1]).replace(
      '</svg>',
      label(200, 99, times[t], 26) + '</svg>',
    ),
    [
      'Two locked keys. Mara needs payroll. Idris needs an open channel.',
      'Both play back your promise. What did you leave out?',
      'The ledger and Appendix C arrive. Neither partner knew the other’s terms.',
      'Six minutes. The board won’t change Appendix C.',
      v
        ? 'Twelve worlds connected. Fourteen jobs protected. Idris withdraws the recordings. Delete “Unanimous.”'
        : 'Four open worlds. The song travels freely. Ten workbenches go dark. Who makes Monday’s calls?',
    ][t] +
      (t < 4
        ? v
          ? ' Proposed vote: sign and protect the jobs at the cost of open access.'
          : ' Proposed vote: refuse and keep access free at the cost of ten jobs.'
        : ''),
  ],
];
lessons['the-quietest-person-already-decided'] = [
  'Question the room',
  'Choose a voice at midnight. Ask about the hidden constraint before deciding what their tone means.',
  buttons('Mara', 'Idris', 'Solene') + checks('Ask what is already settled'),
  ([ask], a) => {
    const i = Math.max(a, 0);
    return [
      paint('the-quietest-person-already-decided', 0.8, ['Mara', 'Idris', 'Solene'][i]),
      ask
        ? [
            'Adapter inside · Mara has spent hours revising plans to keep fourteen people paid.',
            'Starter inside · Idris already built a four-world alternative.',
            'Anchor inside · Solene cannot move the board’s deadline.',
          ][i]
        : [
            'Mara gives brisk orders. Is she certain?',
            'Idris hardly speaks. Has he decided?',
            'Solene welcomes ideas. Is the deadline flexible?',
          ][i],
    ];
  },
];
lessons['the-tempo-flip'] = [
  'Two rhythms, one decision',
  'Change the outward rhythm. Trace the private work above the line and the pace a colleague sees below it.',
  select('Visible rhythm', ['Starter · act', 'Anchor · sustain', 'Adapter · adjust']),
  ([i]) => {
    const paths = ['M105 63H235V17H370', 'M105 44H370', 'M105 51Q137 3 171 47T238 44T305 42T370 44'];
    return [
      svg(
        label(48, 48, 'Private') +
          line(paths[(i + 2) % 3], light, 4) +
          line('M10 87H390', dim) +
          label(48, 137, 'Visible') +
          '<g transform="translate(0 90)">' +
          line(paths[i], cool, 4) +
          '</g>',
      ),
      [
        'Adapter → Starter. Two days exploring options become one quick announcement. Tell people what can still change.',
        'Starter → Anchor. You start looking for a supplier before the usual delivery changes. Say when you’ll share news.',
        'Anchor → Adapter. You keep the outcome fixed while adjusting the method. Name what stays firm.',
      ][i],
    ];
  },
];
lessons['the-twelve-signs'] = [
  'Trace an Exterior back to its Core',
  'Select the action you recognise. The gold line joins the blue Exterior to its Core. The blue line connects the two Balance signs.',
  select(
    'Outward action',
    [
      'Start',
      'Repeat',
      'Compare',
      'Care',
      'Lead',
      'Repair',
      'Negotiate',
      'Investigate',
      'Invite',
      'Plan',
      'Redesign',
      'Imagine',
    ].map((x, i) => x + ' · ' + signNames[i]),
  ),
  ([e]) => {
    const c = (e + 8) % 12,
      a = (c + 3) % 12,
      b = (c + 9) % 12;
    return [
      dial([e, c, a, b]).replace(
        '</svg>',
        line('M' + orbit(e) + 'L' + orbit(c), light) +
          line('M' + orbit(a) + 'L' + orbit(b), cool) +
          disc(...orbit(e), 9, cool) +
          '</svg>',
      ),
      signNames[e] +
        ' Exterior · ' +
        signNames[c] +
        ' Core · ' +
        signNames[a] +
        ' and ' +
        signNames[b] +
        ' Balance.',
    ];
  },
];
lessons['the-value-people-can-use'] = [
  'Backstage at the station',
  'Match the offer to the person asking. Look at what they can do next.',
  select('Who asks?', [
    'A musician seeking a co-writer',
    'An audience imagining the tour',
    'A venue deciding on a booking',
  ]) + buttons('Introduce the drummer', 'Play the train recording', 'Show dates and head count'),
  ([i], a) => [
    sheet(
      'Astral Express · Tour pass',
      row('For', ['Musician', 'Audience', 'Venue'][i]) +
        row('Offer', a < 0 ? 'Choose below' : ['Introduction', 'Soundscape', 'Booking details'][a]) +
        svg(
          many(38, (j) => box(6 + j * 10.25, 10, 2 + (j % 5), 25, '#152238')),
          45,
        ),
    ),
    a < 0
      ? 'Ask what would move the rehearsal or booking forward.'
      : i === a
        ? [
            'Ask both musicians for permission to introduce them.',
            'The recording gives listeners a way to picture the journey.',
            'The venue can now check the room size and reserve the date.',
          ][i]
        : [
            'They still need a writing partner.',
            'What could let someone experience the journey?',
            'The venue still needs a date and a reliable head count.',
          ][i],
  ],
];
lessons['turning-a-decision-into-a-chord'] = [
  'Listen for the missing voice',
  'Play three short, original sound sketches. The high melody represents the recording. Listen for what disappears as the backing chord grows.',
  buttons('Open bridge', 'Charter', 'Melody alone'),
  (_, a) => [
    wave(a === 0 ? [2, 3, 5, 8, 13] : a === 1 ? [2, 3, 5, 6, 7, 8] : a === 2 ? [13] : []),
    a < 0
      ? 'The four-world version carries the melody. The twelve-world version has a fuller backing but loses the melody.'
      : [
          'Four worlds · the song crosses freely. Ten jobs are lost.',
          'Twelve worlds · the jobs remain. Permission to carry the song is missing.',
          'The isolated melody stands for the contribution Idris takes back.',
        ][a],
  ],
];
lessons['understanding-other-people'] = [
  'Rehearse the dinner conversation',
  'Dinner has moved twice. Pick what matters most, then try a possible reply. Your friend’s actual reason may be different.',
  select('What I need', ['Earlier notice', 'Time together', 'Reassurance']) +
    select('Their response', ['I haven’t asked yet', 'They explain', 'No reply', 'They ask for space']),
  ([i, reply]) => {
    const opening = [
      'Could we agree on a time to confirm before I leave?',
      'I miss seeing you. Is there a better time to meet?',
      'We’ve had to cancel twice. Do you still want to meet, or would you like some space?',
    ][i];
    const answer = [
      'On Thursdays my shifts are posted at two.',
      'I work evenings, but Saturday morning is free.',
      'Yes, I still want to see you. Work has been hectic.',
    ][i];
    const follow = [
      'Could we confirm by 2:15 on Thursday? If I don’t hear back, I’ll make other plans.',
      'Would Saturday breakfast work for you?',
      'Thanks for telling me. Could you suggest a day when you’re ready?',
    ][i];
    const sample = [
      opening,
      follow,
      'I’ll make my own plans and leave the next invitation with them.',
      'Thanks for letting me know. I’ll give you space.',
    ][reply];
    return [
      bubble(opening) +
        (reply === 1 ? bubble(answer, true) : reply === 3 ? bubble('I need a little space.', true) : ''),
      [
        'Ask once, then wait for their answer.',
        'Check that you understood, then try “' + follow + '”',
        'No reply tells you nothing about why. Make a private plan for yourself and skip the follow-up text.',
        'Respect their request. A brief acknowledgment is enough.',
      ][reply],
      sample,
    ];
  },
];
lessons['virgo-exterior'] = [
  'Repair the source field',
  'The report needs percentages. Last week someone typed 25 into a field expecting a fraction. Correct the source and rerun the report.',
  select('Input label', ['Share', 'Share (%)']) +
    select('Template expects', ['A fraction', 'A percentage']) +
    buttons('Rerun last week'),
  ([labelled, percent], a) => [
    sheet(
      'Weekly report',
      row(labelled ? 'Share (%)' : 'Share', '25') +
        row('Printed share', a < 0 ? 'Pending' : percent ? '25%' : '2,500%'),
    ),
    a < 0
      ? 'Run the template to see what reaches the reviewer.'
      : !percent
        ? 'The report multiplies by 100 again. Change the input rule and rerun.'
        : !labelled
          ? 'The number is right this week. Would the next person know whether to type 25 or 0.25?'
          : '25% prints correctly and the field names its unit. Ask the reviewer to test another value.',
  ],
];
lessons['weighing-two-perspectives'] = [
  'Compare projects or job offers',
  'The familiar project needs approval and one afternoon. The new one takes two unless the client accepts a half-afternoon trial. Change your available time below.',
  checks('Approval arrives', 'New client accepts a half-afternoon trial') +
    range('Free afternoons', 2, 1).replace('type="range"', 'type="range" step="0.5"') +
    select('Compare', ['Two projects', 'Two job offers']) +
    range('Extra weekly take-home pay ($)', 500, 100) +
    range('Extra round-trip minutes per day', 120, 60) +
    range('Days on site each week', 7, 5, 1),
  ([approval, small, time, jobs, pay, minutes, days]) => {
    if (jobs) {
      const hours = Number(((minutes * days) / 60).toFixed(2));
      return [
        sheet(
          'Change per week',
          row('Extra pay', '$' + pay) +
            row('Commute', minutes + ' min × ' + days + ' days') +
            row('Extra travel', hours + ' hours'),
        ),
        'Compare the extra pay after travel costs with the time you’d lose. Which commitment would the longer trip displace?',
        'The new job adds $' +
          pay +
          ' a week before travel costs and ' +
          hours +
          ' extra hours on the road. I’ll price the trip and check my schedule before I decide. ' +
          (hours ? 'Could we discuss fewer days on site?' : 'I’ll compare the work itself next.'),
      ];
    }
    const left = approval && time >= 1,
      right = time >= (small ? 0.5 : 2);
    const angle = (Number(left) - Number(right)) * 12;
    return [
      svg(
        line('M200 65L165 146H235Z', cool, 4) +
          `<g transform="rotate(${angle} 200 65)">` +
          line('M55 65H345', light, 5) +
          disc(65, 65, 18, left ? cool : dim) +
          disc(335, 65, 18, right ? cool : dim) +
          '</g>' +
          label(65, 139, 'Familiar') +
          label(335, 139, 'New') +
          disc(200, 65, 6),
      ),
      time === 0
        ? 'Neither fits. Ask for a later date.'
        : left && right && small && time >= 1.5
          ? 'Both fit in one and a half afternoons. Confirm the trial scope first.'
          : left && right
            ? 'Both fit separately. Ask which outcome matters more before committing.'
            : left
              ? 'The familiar project fits. Protect Friday by declining the larger scope.'
              : right
                ? 'Only the new project fits. Confirm the time you have and the agreed scope.'
                : 'Neither fits yet. Ask for a smaller scope or wait for approval and capacity.',
    ];
  },
];
lessons['when-refining-delays-the-decision'] = [
  'Close the draft',
  'Check the release conditions. Try leaving a cosmetic improvement unfinished.',
  checks(
    'The reader can start safely',
    'The main claim is accurate',
    'The agreed scope is covered',
    'The cover lettering is polished',
  ),
  (v) => {
    const count = v.slice(0, 3).filter(Boolean).length;
    return [
      sheet(
        'Review copy',
        row('Release conditions', count + ' / 3') +
          row('Lettering', v[3] ? 'Polished' : 'Follow-up') +
          `<strong class="stamp">${count === 3 ? 'Ready to test' : 'Hold'}</strong>`,
      ),
      count === 3
        ? 'Send one reader the draft. Ask them to show you the first task.'
        : [
            'Ask a reader to demonstrate the first step.',
            'Check the main claim against its source.',
            'Compare the draft with the promised scope.',
          ][v.slice(0, 3).indexOf(0)],
    ];
  },
];
lessons['whose-view-is-missing'] = [
  'Replay the last two minutes',
  'Scrub the meeting recording. Switch between what the camera caught and what each participant knew.',
  range('3:23 to 3:25 pm', 2, 2) + select('View', ['Camera', 'Meeting chair', 'Teammate']),
  ([t, v]) => [
    paint(
      'whose-view-is-missing',
      t === 2 ? 0.43 : 1,
      '3:2' + (3 + t) + ' pm · ' + ['Camera', 'Meeting chair', 'Teammate'][v],
    ),
    [
      ['The chair checks the clock.', 'A teammate raises a hand.', 'The meeting ends at 3:25.'],
      [
        '“We have two minutes.”',
        '“One more debate could cost us the deadline.”',
        '“I thought ending here would protect our time.”',
      ],
      [
        '“I can’t start without a name.”',
        '“Who signs off on the figures?”',
        '“I still don’t know who approves this.”',
      ],
    ][v][t],
  ],
];

let audio: AudioContext | undefined;
async function playSketch(choice: number) {
  if (audio && audio.state !== 'closed') void audio.close();
  const context = new AudioContext();
  audio = context;
  await context.resume();
  if (context !== audio) return;
  function tone(frequency: number, offset: number, duration: number) {
    const osc = context.createOscillator(),
      volume = context.createGain();
    osc.frequency.value = frequency;
    const start = context.currentTime + offset;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.045, start + 0.06);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(volume).connect(context.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
  if (choice !== 2)
    (choice === 0 ? [130.81, 196, 261.63, 329.63] : [130.81, 164.81, 196, 261.63, 329.63, 392]).forEach(
      (f) => tone(f, 0, 2.9),
    );
  if (choice !== 1) [659, 784, 587, 523].forEach((f, i) => tone(f, 0.12 + i * 0.52, 0.95));
}

function mount(root: HTMLElement) {
  const key = root.dataset.lesson!;
  const [title, help, controls, draw] = lessons[key];
  const activity = document.createElement('div');
  activity.className = 'activity';
  activity.innerHTML = `<p class="brief">${help}</p><div class="visual"></div><div class="instruments">${controls}</div><p class="finding" role="status"></p>`;
  const art = activity.querySelector<HTMLElement>('.visual')!;
  const finding = activity.querySelector<HTMLElement>('.finding')!;
  const inputs = Array.from(
    activity.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select'),
  );
  // Keep the scenario selector first visually and in keyboard order.
  if (key === 'weighing-two-perspectives' || key === 'disagree-without-leaving-it-open') {
    const mode = activity.querySelector('select')!;
    activity.querySelector('.instruments')!.prepend(mode.closest('label')!);
  }
  const actions = Array.from(activity.querySelectorAll('button'));
  let choice = key === 'the-quietest-person-already-decided' ? 0 : -1;
  if (choice === 0) actions[0].setAttribute('aria-pressed', 'true');
  window.addEventListener('astral-language', update);
  function update() {
    const values = inputs.map((el) =>
      el instanceof HTMLInputElement && el.type === 'checkbox'
        ? Number(el.checked)
        : el.type === 'text'
          ? Number(Boolean(el.value.trim()))
          : Number(el.value),
    );
    const [picture, message, custom] = draw(values, choice);
    const draft =
      custom ??
      drafts[key]?.(
        values,
        choice,
        inputs.map((el) => el.value.trim()),
      );
    const plan = document.querySelector<HTMLElement>('.takeaway');
    if (draft && plan) {
      plan.dataset.exampleText = draft;
      if (key === 'the-twelve-signs')
        plan.querySelector('label')!.textContent =
          'How could you try the ' + signNames[values[0]] + ' action in your own situation?';
      plan.dispatchEvent(new Event('examplechange'));
    }
    if (key === 'weighing-two-perspectives' && plan) {
      inputs.forEach(
        (el, i) => (el.closest('label')!.hidden = i === 3 ? false : i < 3 ? !!values[3] : !values[3]),
      );
      inputs[2].closest('label')!.firstChild!.textContent = 'Free afternoons · ' + values[2];
      activity.querySelector('.brief')!.textContent = values[3]
        ? 'Compare the new job with your current one. Enter the extra pay and extra travel each week.'
        : help;
      plan.querySelector('label')!.textContent = values[3]
        ? 'What would make the longer trip worthwhile?'
        : 'What can you take on without breaking an existing promise?';
    }
    if (key === 'weighing-two-perspectives' && values[3]) {
      [
        'Extra weekly take-home pay · $' + values[4],
        'Extra daily commute · ' + values[5] + ' min',
        'Days on site · ' + values[6],
      ].forEach((label, i) => {
        inputs[i + 4].closest('label')!.firstChild!.textContent = label;
      });
    }
    if (key === 'scorpio-exterior') {
      inputs[1].disabled = !values[0];
      if (!values[0]) (inputs[1] as HTMLInputElement).checked = false;
    }
    art.innerHTML = picture;
    if (key === 'the-four-roles') {
      activity.querySelector('.ride-key')?.remove();
      const [calendar, asked, early] = values;
      inputs[2].closest('label')!.hidden = !asked;
      const path = document.createElement('ol');
      path.className = 'ride-path';
      const stages = [
        ['My intention', 'Help a friend'],
        ['My promise', calendar ? 'Booked at six' : 'Check the time'],
        ['Their need', asked ? (early ? 'Pickup at six' : 'Home at eight') : 'Ask which trip'],
        ['My reply', calendar && asked ? (early ? 'Decline six' : 'Offer eight') : 'Check first'],
      ];
      path.innerHTML = stages
        .map(
          ([title, value], i) =>
            '<li class="' +
            ([1, calendar, asked, calendar && asked][i] ? 'known' : '') +
            '"><span>' +
            (i + 1) +
            '</span><b>' +
            title +
            '</b>' +
            value +
            '</li>',
        )
        .join('');
      art.before(path);
      activity.querySelectorAll('.ride-path').forEach((node) => {
        if (node !== path) node.remove();
      });
      if (calendar && asked) {
        const guide = document.createElement('p');
        guide.className = 'ride-key';
        guide.textContent =
          'You just used four roles. Your intention is Core. The calendar and your friend’s answer are the two Balance checks. Your reply is Exterior. Change the trip and see which fact changes the answer.';
        activity.append(guide);
      }
    }
    if (key === 'the-twelve-signs') {
      const link = document.createElement('a');
      link.href = '#' + signNames[values[0]].toLowerCase();
      link.textContent = 'Read ' + signNames[values[0]] + ' Exterior ↓';
      art.append(link);
    }
    if (key === 'how-to-take-an-l-with-dignity') {
      art.querySelectorAll('strong').forEach((node, i) => {
        node.setAttribute('translate','no');
        node.textContent = inputs[i].value.trim() || '—';
      });
    }
    if (key === 'cancer-exterior' && extraSummary) {
      extraSummary.textContent = values[1] === 1
        ? localText(
            'They accepted — compare what you’d offer if they hadn’t replied yet',
            'Aceitaram — compara o que oferecerias se ainda não tivessem respondido',
            'Aceitaram — compare o que você ofereceria se ainda não tivessem respondido',
            'Ils ont accepté — compare avec ce que tu proposerais sans réponse',
            'Aceptaron — compara qué ofrecerías si aún no hubieran respondido',
          )
        : values[1] === 2
          ? localText(
              'They asked for a quiet week — compare how to give space',
              'Pediram uma semana calma — compara como dar espaço',
              'Pediram uma semana calma — compare como dar espaço',
              'Ils ont demandé une semaine calme — compare comment laisser de l’espace',
              'Pidieron una semana tranquila — compara cómo dar espacio',
            )
          : defaultSummary;
    }
    if (finding.textContent !== message) finding.textContent = message;
  }
  const heading = root.querySelector('h2')!;
  const extra = document.createElement('details');
  extra.className = 'further';
  const extraSummary = document.createElement('summary');
  const defaultSummary = heading.textContent || '';
  extraSummary.textContent = defaultSummary;
  extra.append(extraSummary, root.querySelector('.moves')!);
  heading.textContent = title;
  heading.after(activity, extra);
  activity.addEventListener('input', () => {
    if (key === 'virgo-exterior') choice = -1;
    update();
  });
  actions.forEach(
    (button, i) =>
      (button.onclick = () => {
        choice = i;
        if (key === 'learning-and-creative-work') {
          if (!i || i === 4) {
            flight.length = 0;
            flying = !i;
          } else if (flying && flight.length < 3) flight.push(i);
        } else if (key === 'turning-a-decision-into-a-chord') {
          playSketch(i).catch(() => {
            finding.append(' Audio is unavailable here. The comparison above describes the difference.');
          });
        } else if (actions.length > 1)
          actions.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
        update();
      }),
  );
  update();
  window.addEventListener('astral-language', update);
  const apply = document.createElement('a');
  apply.href = '#practice-apply';
  apply.className = 'apply-link';
  apply.textContent = 'Adapt this example →';
  apply.addEventListener('click', () => {
    const plan = document.querySelector<HTMLElement>('.takeaway');
    if (plan?.dataset.exampleText) plan.dispatchEvent(new Event('useplan'));
  });
  extra.after(apply);
  const signIndex = signNames.findIndex((name) => key === name.toLowerCase() + '-exterior');
  if (signIndex >= 0) {
    const core = signNames[(signIndex + 8) % 12];
    const more = document.createElement('a');
    more.href = '/#reading?core=' + core;
    more.textContent = 'Why these four signs? See the ' + core + ' map →';
    more.className = 'role-link';
    extra.after(more);
  }
  const personal = document.createElement('a');
  personal.className = 'apply-link personal-link';
  personal.href = '/plan/';
  personal.textContent = 'Start my own decision →';
  apply.after(personal);
  if (key === 'learning-and-creative-work') {
    const bridge = document.createElement('p');
    bridge.className = 'brief';
    bridge.textContent =
      'Try this with your notes closed. Where did you first get stuck on a real question? Check just that step, then try a different question tonight.';
    apply.before(bridge);
  }
  const jump = document.querySelector('.reading-tools a[href="#decision"]');
  if (jump && !document.querySelector('.scene-example')) jump.textContent = title + ' ↓';
}
const root = document.querySelector<HTMLElement>('[data-lesson]');
if (root) mount(root);
