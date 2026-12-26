// Zodiac order. Each sign has a motive, an evidence check and an observable action.
// The second sign each time is a plausible neighbouring idea, not an invalid reading.
type Scene = [line: string, alternative: number, reason: string];
type Meaning = [anchor: string, core: Scene, balance: Scene, exterior: Scene];
export const meanings: Meaning[] = [
  [
    'Take the first step',
    [
      'A student wants to break the silence at a new club by being the first to introduce herself.',
      4,
      'The aim is to get the conversation moving. Leo would focus on what makes her introduction her own.',
    ],
    [
      'A neighbourhood newsletter has stalled. “What could we send today, even if it’s just a welcome note?”',
      9,
      'Sending something now breaks the deadlock. Capricorn would work backward from the publication date.',
    ],
    [
      'Nobody volunteers to demonstrate a new dance. You step onto the floor and try the first few steps.',
      8,
      'You go first so others can follow. Sagittarius would try an unfamiliar style to discover what it offers.',
    ],
  ],
  [
    'Make it work in practice',
    [
      'A parent wants a breakfast routine the family can keep up on rushed school mornings.',
      9,
      'The test is whether the routine holds up day after day. Capricorn would focus on the order and timing of the jobs.',
    ],
    [
      '“Can we carry the folding stall up those stairs every Saturday with just two people?”',
      5,
      'The issue is whether the setup is workable each week. Virgo would check a specific measurement or missing part.',
    ],
    [
      'You build a full-size cardboard desk and work at it for an afternoon before buying the wood.',
      0,
      'The model tests whether the desk is usable. Aries would emphasize getting the project started.',
    ],
  ],
  [
    'Find a connection',
    [
      'A podcaster wants listeners to see how two apparently unrelated local stories fit together.',
      7,
      'Putting the accounts side by side creates a link. Scorpio would probe an assumption beneath one of the stories.',
    ],
    [
      '“Do the gaps in our shop orders line up with the days the ferry skips a stop?”',
      5,
      'The question connects two records. Virgo would check whether a date in one record was entered incorrectly.',
    ],
    [
      'You bring a designer and a baker together and translate the same request into language both understand.',
      6,
      'You connect two ways of describing the idea. Libra would settle terms that both people accept.',
    ],
  ],
  [
    'Care for someone',
    [
      'A first-time camper feels out of place. The host wants them to feel they belong, even if they skip the games.',
      11,
      'The goal is a sense of belonging. Pisces might first picture the evening through the camper’s eyes.',
    ],
    [
      '“Who would lose their only chance to talk to a friend if we cancelled the morning tea break?”',
      6,
      'The question protects a source of connection. Libra would examine whether the break policy is fair across shifts.',
    ],
    [
      'You save a seat beside you for a new choir member and introduce them to the singers nearby.',
      4,
      'You help a newcomer feel included. Leo would draw attention to their individual contribution.',
    ],
  ],
  [
    'Let a distinct voice come through',
    [
      'A young filmmaker wants the final cut to sound like her own work, even with a large crew involved.',
      11,
      'The concern is her distinctive voice. Pisces would focus on what viewers can imagine or feel.',
    ],
    [
      '“Whose original idea disappears if we publish this whole design under the studio name?”',
      6,
      'The question is about visible authorship. Libra would ask what credit arrangement everyone agreed to.',
    ],
    [
      'You invite the apprentice who invented the glaze to show their signature technique at the exhibition.',
      3,
      'The invitation puts the creator’s own work in view. Cancer would focus on making the apprentice feel supported.',
    ],
  ],
  [
    'Catch the consequential detail',
    [
      'A translator wants every accent in the cast list to match the names the performers supplied.',
      1,
      'The precise spelling is the goal. Taurus would focus on whether the process is practical to repeat.',
    ],
    [
      '“Does the meeting invite say noon in our time zone or the client’s?”',
      9,
      'One overlooked detail could change the meeting time. Capricorn would work out the sequence of deadlines.',
    ],
    [
      'You compare two almost identical parcels against their labels and correct the swapped apartment numbers.',
      7,
      'You find and fix a specific mismatch. Scorpio would investigate why the swaps keep happening.',
    ],
  ],
  [
    'Reach fair terms',
    [
      'Two neighbours share a driveway. They want an arrangement each would accept if they swapped places.',
      3,
      'Both sides must be able to accept the deal. Cancer would focus on who most needs support.',
    ],
    [
      '“Would the illustrator still agree to that fee if the shop can reuse the drawing every year?”',
      5,
      'The question weighs the exchange. Virgo would verify the exact reuse clause.',
    ],
    [
      'You sit down with both roommates and agree on quiet hours each can live with.',
      10,
      'The outcome is mutual agreement. Aquarius would rethink the house rule that keeps creating clashes.',
    ],
  ],
  [
    'Test what lies beneath',
    [
      'A team leader wants to know whether a roomful of nods really means support for the proposal.',
      2,
      'The aim is to test a hidden assumption. Gemini would connect different accounts of the meeting.',
    ],
    [
      '“Are visitors really bored, or do they stop because the instructions embarrass them?”',
      11,
      'The question probes an untested explanation. Pisces would imagine what the experience feels like.',
    ],
    [
      'Before calling the class unpopular, you privately ask people who withdrew what kept them away.',
      10,
      'You uncover a reason behind the numbers. Aquarius would redesign the process that produced the pattern.',
    ],
  ],
  [
    'Explore another possibility',
    [
      'A musician wants to find out what a folk melody could become in a style she has never played.',
      4,
      'She is looking for a new direction. Leo would aim to make her own musical voice unmistakable.',
    ],
    [
      '“What could we discover if we took the footpath beyond the usual end of the tour?”',
      0,
      'The point is what lies beyond the familiar route. Aries would ask who is ready to lead the first walk.',
    ],
    [
      'You take the science club to a ceramics workshop to explore a use for chemistry they have never encountered.',
      2,
      'The visit opens an unfamiliar field. Gemini would explain the connection between two processes.',
    ],
  ],
  [
    'Plan for a lasting result',
    [
      'A volunteer wants the annual race to run smoothly next year even after the organizers change.',
      10,
      'The focus is preparing for a handover and a deadline. Aquarius would examine how the organizing system distributes responsibility.',
    ],
    [
      '“Which jobs have to be finished before the movers arrive, and who will do each one?”',
      1,
      'Dependencies and timing drive the question. Taurus would check whether the crew can manage the load in practice.',
    ],
    [
      'You work backward from opening night and assign dates for rehearsals, costumes and lighting.',
      5,
      'You build a schedule with milestones. Virgo would verify a particular costume size or lighting cue.',
    ],
  ],
  [
    'Change the system',
    [
      'A library wants to change the reservation rule that always gives the same few people first access.',
      6,
      'The goal is to change the mechanism behind the pattern. Libra would negotiate a fair agreement between the readers.',
    ],
    [
      '“Why does every shift handover depend on one person remembering to forward an email?”',
      7,
      'The recurring dependency is built into the workflow. Scorpio would test what actually happened in a particular missed handover.',
    ],
    [
      'You replace a first-come queue with rotating time slots so the same time zone no longer wins every week.',
      9,
      'You change how access is allocated. Capricorn would organize the rollout and deadlines.',
    ],
  ],
  [
    'Imagine the experience',
    [
      'A novelist wants readers to feel what a silent train station is like to a child arriving alone.',
      3,
      'The aim is to enter someone else’s experience. Cancer would focus on helping the child feel cared for.',
    ],
    [
      '“What would our welcome video feel like to someone who has never heard this language?”',
      4,
      'You take the viewer’s perspective. Leo would ask whose voice the film expresses.',
    ],
    [
      'You layer distant bells and wind into a museum recording so visitors can picture a village that no longer exists.',
      8,
      'The sounds help listeners imagine an absent place. Sagittarius would invite them to explore another possibility.',
    ],
  ],
];

// Same event throughout so the setting cannot give away the sign.
export const outdoorCinema = [
  'Break the silence at the first meeting by volunteering to host.',
  'Try a full row of chairs on the grass to see whether the layout holds up.',
  'Compare the bus timetable with past arrival times to explain late arrivals.',
  'Save a seat and introduce a guest who has come alone.',
  'Invite the local animator to introduce their own short film.',
  'Catch the one wrong digit in the street address before printing tickets.',
  'Settle on a ticket split both the venue and filmmaker accept.',
  'Ask absent guests privately whether the advertised price really kept them away.',
  'Try a film genre the neighbourhood has never screened.',
  'Work back from sunset to schedule setup, sound checks and admission.',
  'Replace the single booking window with rotating slots so night workers can get seats too.',
  'Use a sound montage to help the audience picture the old cinema that stood here.',
];

// Only the last scene, response category and review time for each sign are kept.
type RecordRow = { scene: number; outcome: 'recalled' | 'assisted' | 'review'; due: number };
type Mark = RecordRow & { id: number };
const storageKey = 'astral.journal.meanings.v1';
let memory: Partial<Record<number, RecordRow>> = {};
let persistent = true;
try {
  if (typeof window !== 'undefined') {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    for (let i = 0; i < 12; i++) {
      const entry = saved?.[i];
      if (
        entry &&
        [0, 1, 2].includes(entry.scene) &&
        ['recalled', 'assisted', 'review'].includes(entry.outcome) &&
        Number.isFinite(entry.due)
      )
        memory[i] = { scene: entry.scene, outcome: entry.outcome, due: entry.due };
    }
  }
} catch {
  persistent = false;
}
function save() {
  try {
    if (Object.keys(memory).length) localStorage.setItem(storageKey, JSON.stringify(memory));
    else localStorage.removeItem(storageKey);
    persistent = true;
  } catch {
    persistent = false;
  }
}
function shuffle(list: number[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function reviewOrder(
  ids: number[],
  records: Partial<Record<number, RecordRow>>,
  now: number,
) {
  const rank = (id: number) => {
    const record = records[id];
    if (!record) return 2;
    if (record.outcome === 'review') return 0;
    if (record.due <= now) return 1;
    return 3;
  };
  return [...ids].sort(
    (a, b) => rank(a) - rank(b) || (records[a]?.due ?? 0) - (records[b]?.due ?? 0),
  );
}

export function reviewPanel(signs: string[]) {
  const now = Date.now();
  const seen = Object.keys(memory).map(Number);
  const due = seen.filter((id) => memory[id]!.due <= now).length;
  const box = document.createElement('details');
  box.className = 'review-info';
  const summary = document.createElement('summary');
  summary.textContent = seen.length
    ? 'My review · ' + seen.length + ' of 12 seen' + (due ? ' · ' + due + ' due' : '')
    : 'How review works';
  box.append(summary);
  box.insertAdjacentHTML(
    'beforeend',
    '<p>Missed signs return first. A match with a clue comes due in an hour and an unaided match in a day. A new round can draw from other signs in the meantime.</p>',
  );
  if (seen.length) {
    const list = document.createElement('ul');
    list.className = 'test-summary';
    for (const id of reviewOrder(seen, memory, now)) {
      const record = memory[id]!;
      const state =
        record.due <= now
          ? 'Review now'
          : record.outcome === 'assisted'
            ? 'With a clue'
            : 'From memory';
      list.insertAdjacentHTML(
        'beforeend',
        '<li><b>' +
          signs[id] +
          '</b><span>' +
          meanings[id][0] +
          '</span><small>' +
          state +
          '</small></li>',
      );
    }
    box.append(list);
  }
  box.insertAdjacentHTML(
    'beforeend',
    '<p>' +
      (persistent
        ? 'This browser keeps the last situation number, result and review time per sign.'
        : 'Progress lasts only on this page.') +
      ' Practice freely — everything stays private.</p>',
  );
  if (seen.length) {
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Clear review history';
    reset.dataset.testAction = 'reset';
    reset.onclick = () => {
      memory = {};
      save();
      box.innerHTML =
        '<summary>My review · 0 of 12 seen</summary><p role="status">' +
        (persistent
          ? 'Review history cleared.'
          : 'Cleared this page. Browser storage is unavailable.') +
        '</p>';
      box.querySelector('summary')!.focus();
    };
    box.append(reset);
  }
  return box;
}

// One shared problem. Each line is a possible move, not a prescribed solution.
export const toolLibrary = [
  'Offer the first loan yourself and invite someone to try the exchange with you.',
  'Try the pickup and return routine with one bulky item before accepting the whole collection.',
  'Compare the times people ask to borrow things with the hours the desk is open.',
  'Pair a hesitant first-time borrower with a neighbour who can show them how checkout works.',
  'Invite the neighbour who invented a clever storage rack to show their design.',
  'Compare the two similar model numbers before packing the charger with the drill.',
  'Agree on a borrowing period that both occasional and frequent users can accept.',
  'Ask residents who offered tools but declined to borrow what might be putting them off.',
  'Visit a different lending club to discover a service your neighbours haven’t tried.',
  'Work back from opening day and give each volunteer a job and a deadline.',
  'Offer several pickup windows so shift workers can borrow too.',
  'Picture arriving for the first time without knowing the names of the tools. Sketch what you would want to see.',
];

export const applicationScenes = [
  {
    title: 'A neighbourhood project',
    label: 'At the tool library',
    problem:
      'Residents want to lend tools to each other. There are two volunteers, one desk and twenty offers of equipment. The first opening is next Saturday.',
    reading:
      '<p>Start with <b>Taurus</b> if the aim is a service two people can sustain. <b>Leo</b> asks whose contribution should be visible. <b>Aquarius</b> asks what happens if everyone arrives together.</p><p>One desk makes the queue the immediate concern. Try five staggered pickups. For <b>Virgo</b>, verify each label and time slot against the loan list before opening. Include a short note from each donor.</p>',
    moves: toolLibrary,
  },
  {
    title: 'A family keepsake',
    label: 'In the family book',
    problem:
      'Three siblings are making a small book for their grandmother. They have enough space for six memories. One sibling has sent twenty stories, another has sent one, and the third keeps postponing their call. The printer needs the file on Friday.',
    reading:
      '<p>Choose <b>Cancer</b> to help everyone feel part of the gift. <b>Libra</b> asks what share feels fair. <b>Aries</b> asks what can happen now.</p><p>Because time is short, offer a five-minute call today and reserve two spaces apiece until Thursday. For <b>Scorpio</b>, ask privately whether telling a story out loud feels easier than writing it. Silence alone tells us little.</p>',
    moves: [
      'Record the first memory now so the others have somewhere to begin.',
      'Print a sample page and check whether the text is comfortable to read.',
      'Pair two accounts of the same holiday to show how the memories connect.',
      'Invite the quiet sibling to contribute in whichever way feels comfortable.',
      'Keep each storyteller’s distinctive phrases in the final text.',
      'Verify the spelling of the place names before sending the file.',
      'Agree together on how to divide the six spaces.',
      'Ask what is behind the postponed calls before assuming a lack of interest.',
      'Explore the possibility of including a recipe or a hand-drawn map as a memory.',
      'Set a Thursday cutoff for stories so Friday stays free for printing.',
      'Replace first-come selection with a process that gives everyone a turn.',
      'Picture which scents or sounds would take your grandmother back to that day.',
    ],
  },
  {
    title: 'A one-day repair café',
    label: 'At the repair café',
    problem:
      'A repair café has three experienced menders and twelve visitors waiting with torn clothes. Some visitors want a lesson. Others need a quick repair before they leave for work. The café closes in ninety minutes.',
    reading:
      '<p><b>Aquarius</b> can guide a change to the queue. <b>Taurus</b> asks how many repairs fit in ninety minutes. <b>Scorpio</b> asks whether a long line really means twelve people want individual service.</p><p>Ask each visitor what they need before assigning everyone a slot. For <b>Gemini</b>, pair similar repairs for a group lesson and tell visitors which individual repairs still fit. The closing time limits what you can promise.</p>',
    moves: [
      'Take the first torn cuff and demonstrate one stitch.',
      'Time one repair before promising a number of finished items.',
      'Group visitors whose repairs use the same stitch and teach them together.',
      'Offer to sit beside someone who feels embarrassed about their first attempt.',
      'Let a visitor show the decorative patch they designed.',
      'Check both sides of a seam for missed stitches before handing it back.',
      'Agree with the group on how much time each individual repair gets.',
      'Ask if people are waiting for hands-on help or simply for permission to start.',
      'Try a visible patching technique the group has never seen.',
      'Reserve the final ten minutes for returns and work backward from closing.',
      'Replace one long queue with two routes for lessons and quick fixes.',
      'Picture how the room looks to a novice trying to find a place to begin.',
    ],
  },
];

// These are contrasts between possible aims, separate from the four sign placements.
type Aim = [id: number, focus: string, example: string];
export const closeCalls: [string, Aim, Aim][] = [
  [
    'A craft fair is printing a programme.',
    [
      4,
      'Let each maker’s style come through.',
      'Invite each maker to describe a signature detail in their own words. A bigger announcement alone gives nobody a distinct voice.',
    ],
    [
      6,
      'Settle how the makers share the space.',
      'Agree on the space and credit each contributor will receive before printing.',
    ],
  ],
  [
    'A seaside pier has closed for the season.',
    [
      8,
      'Give visitors something unfamiliar to try.',
      'Invite visitors to take a new shoreline route and try tide-pool sketching. The key is an opportunity they can explore.',
    ],
    [
      11,
      'Help visitors feel what summer here was like.',
      'Play recordings of the waves and distant music. Ask visitors to picture the pier as it sounded in July.',
    ],
  ],
  [
    'A postcard has two possible dates.',
    [
      2,
      'Connect the postcard with a family story.',
      'Compare the message with a relative’s travel diary. Explain how the two accounts fit together.',
    ],
    [
      5,
      'Catch a possible transcription error.',
      'Magnify the last digit of the postmark and correct the typed date if necessary.',
    ],
  ],
  [
    'Several regulars stopped coming to lunch.',
    [
      3,
      'Make sure people still feel welcome.',
      'Offer a quiet seat and an introduction to someone they know.',
    ],
    [
      7,
      'Find out whether the new menu really caused the drop.',
      'Ask regulars privately what changed for them. Share what you learn before replacing the menu.',
    ],
  ],
  [
    'A block wants a shared compost bin.',
    [
      1,
      'Check whether the arrangement will hold up.',
      'Try one small bin for a week and see if residents can manage the trips.',
    ],
    [
      10,
      'Change a rule that always leaves the same people doing the work.',
      'Replace the permanent duty list with a rotating roster and a way to swap turns.',
    ],
  ],
  [
    'A community radio team has a new show.',
    [
      0,
      'Get past the hesitation to begin.',
      'Record a thirty-second opening now and send it to the team.',
    ],
    [
      9,
      'Make the whole season deliverable.',
      'Set recording and editing deadlines for each episode before booking guests.',
    ],
  ],
];
export function buildComparison(id: number, signs: string[]) {
  const [setting, a, b] = closeCalls.find(([, a, b]) => a[0] === id || b[0] === id)!;
  const wrap = document.createElement('details');
  wrap.className = 'change-aim';
  wrap.innerHTML =
    '<summary>Which sign fits?</summary><p>' +
    setting +
    '</p><strong></strong><div class="aim-options"></div><div role="status"></div><button type="button" class="flip-aim" hidden>Change the aim</button>';
  const aim = wrap.querySelector('strong')!;
  const options = wrap.querySelector<HTMLDivElement>('.aim-options')!;
  const result = wrap.querySelector<HTMLElement>('[role=status]')!;
  const change = wrap.querySelector<HTMLButtonElement>('.flip-aim')!;
  let target = Math.random() < 0.5 ? a : b;
  function show() {
    aim.textContent = target[1];
    result.replaceChildren();
    change.hidden = true;
    options.replaceChildren();
    for (const item of [a, b]) {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.textContent = signs[item[0]];
      choice.onclick = () => {
        const other = target === a ? b : a;
        result.innerHTML =
          '<p><b>' +
          (target === item ? 'Yes. ' : '') +
          signs[target[0]] +
          ' · ' +
          meanings[target[0]][0] +
          '</b></p><p>' +
          target[2] +
          '</p><p>' +
          signs[other[0]] +
          ' fits a different aim. ' +
          other[1] +
          '</p>';
        change.hidden = false;
      };
      options.append(choice);
    }
  }
  change.onclick = () => {
    target = target === a ? b : a;
    show();
    options.querySelector('button')!.focus();
  };
  show();
  return wrap;
}

import { isSign, t } from '../src/locale';
export function alignRecall(text: string, signs: string[]) {
  const rows = signs.map(() => [] as string[]);
  const unmatched: string[] = [];
  for (const source of text.split(/\r?\n/)) {
    if (!source.trim()) continue;
    const line = source.trim().replace(/^(?:[-•*]|\d+[.)]?)\s*/, '');
    const name = line.match(/^\p{L}+/u)?.[0] ?? '';
    const i = signs.findIndex((s) => isSign(s, name.toLowerCase()));
    if (i < 0) {
      unmatched.push(source);
      continue;
    }
    const idea = line.slice(name.length).replace(/^[\s:.,—–\-·]+/, '');
    if (idea) rows[i].push(idea);
    else unmatched.push(source);
  }
  return { rows, unmatched };
}

export function challenge(
  dialog: HTMLDialogElement,
  signs: string[],
  exit: () => void,
  filmStart?: number | 'all',
) {
  const panel = dialog.querySelector<HTMLElement>('.recall-body')!;
  const header = dialog.querySelector('header')!;
  const status = header.querySelector('span')!;
  let deck: number[] = [];
  let marks: Mark[] = [];
  const control = (key: string, label: string) =>
    '<button type="button" data-test-action="' + key + '">' + label + '</button>';
  const on = (key: string, handler: () => void) => {
    const el = panel.querySelector<HTMLButtonElement>('[data-test-action="' + key + '"]');
    if (el) el.onclick = handler;
  };
  function screen(heading: string, body: string) {
    status.textContent =
      marks.length === deck.length
        ? 'Round complete'
        : 'Question ' + (marks.length + 1) + ' of ' + deck.length;
    header.style.setProperty('--done', (100 * marks.length) / (deck.length || 4) + '%');
    panel.innerHTML =
      '<div class="meaning-test"><h2 id="recall-title" tabindex="-1">' +
      heading +
      '</h2>' +
      body +
      '</div>';
    dialog.scrollTop = 0;
    panel.querySelector('h2')!.focus({ preventScroll: true });
    on('exit', exit);
  }
  let settingIndex = Math.floor(Math.random() * applicationScenes.length);
  function allSigns() {
    let names = '';
    const applications = applicationScenes.map(() => '');
    const selected = new Set<number>();
    const scene = () =>
      '<div class="test-scene"><small>' +
      applicationScenes[settingIndex].title +
      '</small><p>' +
      applicationScenes[settingIndex].problem +
      '</p></div>';
    const field = () => panel.querySelector('textarea')!;
    const update = (n: number) => {
      status.textContent = ['1 / 3 · Recall', '2 / 3 · Apply', '3 / 3 · Compare'][n];
      header.style.setProperty('--done', ((n + 1) * 100) / 3 + '%');
    };
    function write() {
      screen(
        'All twelve from memory',
        '<p>Write each sign and what it means in your own words. Start each line with a sign name. Leave gaps if you’re unsure.</p>' +
          '<label>Your list<textarea rows="9" autocomplete="off" spellcheck="false" maxlength="2400" placeholder="One sign and one idea per line"></textarea></label>' +
          '<small>Or say them aloud. Your writing stays here only for this exercise.</small>' +
          control('apply', 'Try a new problem') +
          control('exit', 'Back to sign practice'),
      );
      update(0);
      field().value = names;
      on('apply', () => {
        names = field().value;
        apply();
      });
    }
    function apply() {
      screen(
        'What would you do?',
        scene() +
          '<p>Use the method without looking back. Explain your decision and which facts matter most.</p>' +
          '<label>Your response<textarea rows="5" autocomplete="off" maxlength="1800" placeholder="Write here or answer aloud"></textarea></label>' +
          control('compare', 'Compare my reasoning') +
          control('different', 'Another problem') +
          control('edit', 'Edit my list'),
      );
      update(1);
      field().value = applications[settingIndex];
      on('different', () => {
        applications[settingIndex] = field().value;
        settingIndex = (settingIndex + 1) % applicationScenes.length;
        apply();
      });
      on('edit', () => {
        applications[settingIndex] = field().value;
        write();
      });
      on('compare', () => {
        applications[settingIndex] = field().value;
        compare();
      });
    }
    function compare() {
      const { rows, unmatched } = alignRecall(names, signs);
      const count = rows.filter((r) => r.length > 0).length;
      screen(
        'Check your meanings',
        '<p>' +
          (names.trim()
            ? count + ' of 12 names paired with text. Check the meanings yourself.'
            : 'Compare what you said with the themes below.') +
          ' Mark the signs you want to practise again. In real life, choose the four that fit your reading. You can leave the others out.</p>' +
          (unmatched.length
            ? '<details class="pair-study"><summary>Lines to check (' +
              unmatched.length +
              ')</summary><p class="unaligned"></p></details>'
            : '') +
          '<details class="pair-study"><summary>Review my decision</summary>' +
          scene() +
          '<p class="application-note"></p>' +
          applicationScenes[settingIndex].reading +
          '<p>Did you choose a goal, weigh two different checks and give a concrete action? Your starting sign can differ.</p></details>' +
          '<div class="recall-list"></div><small>Each example shows one possible use. A reading combines four signs.</small>' +
          '<p class="review-count" role="status"></p>' +
          control('target', 'Practise selected signs') +
          control('again', 'Start over') +
          control('exit', 'Back to sign practice'),
      );
      update(2);
      if (unmatched.length) panel.querySelector('.unaligned')!.textContent = unmatched.join('\n');
      panel.querySelector('.application-note')!.toggleAttribute('data-personal', !!applications[settingIndex].trim());
      panel.querySelector('.application-note')!.textContent =
        applications[settingIndex].trim() || 'Compare your spoken answer with the example below.';
      const list = panel.querySelector('.recall-list')!;
      const target = panel.querySelector<HTMLButtonElement>('[data-test-action=target]')!;
      const refresh = () => {
        target.disabled = !selected.size;
        panel.querySelector('.review-count')!.textContent = selected.size
          ? selected.size + ' selected. These will move to the front of your review queue.'
          : 'Tick any sign above to practise it in a new setting.';
      };
      signs.forEach((sign, i) => {
        const row = document.createElement('section');
        row.innerHTML =
          '<label><input type="checkbox" aria-label="Review ' +
          sign +
          '"><b>' +
          sign +
          '</b></label><p class="my-idea"></p><strong>' +
          meanings[i][0] +
          '</strong><details><summary>' +
          applicationScenes[settingIndex].label +
          '</summary><p>' +
          applicationScenes[settingIndex].moves[i] +
          '</p></details>';
        const text = row.querySelector('.my-idea')!;
        text.toggleAttribute('data-personal', !!rows[i].length);
        text.textContent = rows[i].length
          ? t('You wrote “') + rows[i].join(' / ') + '”'
          : names.trim()
            ? 'No matching line'
            : '';
        const toggle = row.querySelector('input')!;
        toggle.checked = selected.has(i);
        toggle.onchange = () => {
          if (toggle.checked) selected.add(i);
          else selected.delete(i);
          refresh();
        };
        row.append(buildComparison(i, signs));
        list.append(row);
      });
      refresh();
      on('target', () => {
        for (const id of selected)
          memory[id] = { scene: memory[id]?.scene ?? 2, outcome: 'review', due: 0 };
        save();
        start([...selected]);
      });
      on('again', () => {
        settingIndex = (settingIndex + 1) % applicationScenes.length;
        allSigns();
      });
    }
    write();
  }

  function start(priority: number[] = []) {
    marks = [];
    const ranked = reviewOrder(shuffle(signs.map((_, i) => i)), memory, Date.now());
    deck = [...shuffle(priority), ...ranked.filter((i) => !priority.includes(i))].slice(0, 4);
    ask();
  }
  function ask() {
    const id = deck[marks.length];
    const prior = memory[id];
    const scene = prior ? (prior.scene + 1) % 3 : Math.floor(Math.random() * 3);
    const [anchor, ...examples] = meanings[id];
    const [line, other, reason] = examples[scene];
    const role = ['Core · intention', 'Balance · question', 'Exterior · action'][scene];
    const question = '<div class="test-scene"><small>' + role + '</small><p>' + line + '</p></div>';
    screen(
      'Which sign fits?',
      question +
        '<p>Say the meaning in your own words, then name the closest sign. Other readings are possible.</p>' +
        '<form class="guess"><label>Sign name only<input type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="Type a sign"></label><small role="alert"></small><details class="pair-study"><summary>Explain my choice (optional)</summary><label>For your own comparison only<textarea rows="2" maxlength="300"></textarea></label></details>' +
        '<button type="submit">Check answer</button>' +
        control('hint', 'Show two choices') +
        '</form>' +
        '<div class="test-options" hidden></div>' +
        control('exit', 'Back to sign practice'),
    );
    const form = panel.querySelector('form')!;
    const input = form.querySelector('input')!;
    const options = panel.querySelector<HTMLElement>('.test-options')!;
    const toggle = () => {
      form.hidden = true;
      options.hidden = false;
    };
    const answer = (choice: number, assisted: boolean) => {
      const explanation = form.querySelector('textarea')!.value.trim();
      const correct = choice === id;
      const outcome = correct ? (assisted ? 'assisted' : 'recalled') : 'review';
      const due =
        Date.now() + (outcome === 'review' ? 0 : outcome === 'assisted' ? 3600000 : 86400000);
      memory[id] = { scene, outcome, due };
      save();
      marks.push({ id, scene, outcome, due });
      const comparison =
        choice >= 0 && choice !== other && !correct
          ? '<p>Your choice of <b>' +
            signs[choice] +
            '</b> asks you to ' +
            meanings[choice][0].toLowerCase() +
            '.</p>'
          : '';
      const last = marks.length === deck.length;
      screen(
        signs[id] + ' · ' + anchor,
        '<p class="test-result">' +
          (correct
            ? assisted
              ? 'Matched with a clue'
              : 'Matched from memory'
            : choice === -1
              ? 'Worth another look'
              : 'Another way to read it') +
          '</p>' +
          question +
          comparison +
          '<p>' +
          reason +
          '</p>' +
          '<div class="two-signs"><p><b>' +
          signs[id] +
          '</b>' +
          anchor +
          '</p><p><b>' +
          signs[other] +
          '</b>' +
          meanings[other][0] +
          '</p></div>' +
          '<div class="contrast-slot"></div><p>Try it somewhere else. ' +
          [
            'What would someone with this aim ask at work?',
            'What action would show the same theme at home?',
            'What goal would this serve in a friendship?',
          ][scene] +
          '</p>' +
          control('next', last ? 'See my round' : 'Next situation') +
          control('exit', 'Back to sign practice'),
      );
      if (explanation) {
        const note = document.createElement('p');
        note.translate = false;
        note.textContent = t('Your reasoning — ') + explanation;
        panel.querySelector('.contrast-slot')!.before(note);
      }
      panel.querySelector('.contrast-slot')!.append(buildComparison(id, signs));
      status.textContent = 'Review · ' + marks.length + ' of ' + deck.length;
      on('next', last ? finish : ask);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const value = input.value.trim().toLowerCase();
      const choice = signs.findIndex((s) => isSign(s, value));
      if (choice === -1) {
        form.querySelector('small')!.textContent =
          'Enter a sign name or use the two choices. Your attempt hasn’t been counted.';
        input.focus();
        return;
      }
      answer(choice, false);
    };
    on('hint', () => {
      toggle();
      const ids = shuffle([id, other]);
      options.innerHTML =
        '<p>Which theme is closer?</p>' +
        ids.map((i) => control('pick' + i, signs[i])).join('') +
        control('pass', 'Teach me this one');
      ids.forEach((i) => on('pick' + i, () => answer(i, true)));
      on('pass', () => answer(-1, true));
      options.querySelector('button')!.focus();
    });
  }
  function reverse(ids: number[]) {
    let cursor = 0;
    const missed: number[] = [];
    const update = (n: number) => {
      status.textContent = 'Film night · ' + Math.min(n + 1, ids.length) + ' of ' + ids.length;
      header.style.setProperty('--done', (n * 100) / ids.length + '%');
    };
    function next() {
      const id = ids[cursor];
      const [, ...examples] = meanings[id];
      const choices = shuffle([id, examples[0][1], examples[1][1]]);
      screen(
        signs[id] + ' at film night',
        '<p>You’re helping with an outdoor screening. Say what this sign means before you look at the options.</p>' +
          control('options', 'Show three actions') +
          '<div class="film-options" hidden></div>' +
          control('exit', 'Back to sign practice'),
      );
      update(cursor);
      on('options', () => {
        panel.querySelector<HTMLElement>('[data-test-action=options]')!.hidden = true;
        const options = panel.querySelector<HTMLElement>('.film-options')!;
        options.hidden = false;
        options.innerHTML =
          '<p>Which action best expresses ' +
          signs[id] +
          '?</p>' +
          choices.map((i) => control('film' + i, outdoorCinema[i])).join('');
        for (const choice of choices)
          on('film' + choice, () => {
            const correct = choice === id;
            if (!correct) {
              missed.push(id);
              // Leave the unseen scene available when a reader goes back to naming signs.
              memory[id] = { scene: memory[id]?.scene ?? 2, outcome: 'review', due: 0 };
              save();
            }
            screen(
              signs[id] + ' · ' + meanings[id][0],
              '<p class="test-result">' +
                (correct ? 'You found the closest match' : 'Compare the two actions') +
                '</p>' +
                '<div class="test-scene"><small>' +
                signs[id] +
                '</small><p>' +
                outdoorCinema[id] +
                '</p></div>' +
                (correct
                  ? '<p>What would the same sign do if rain moved the event indoors?</p>'
                  : '<p>Your choice fits <b>' +
                    signs[choice] +
                    ' · ' +
                    meanings[choice][0] +
                    '</b>.</p><p>' +
                    outdoorCinema[choice] +
                    '</p>') +
                control('advance', cursor + 1 === ids.length ? 'See results' : 'Next sign') +
                control('exit', 'Back to sign practice'),
            );
            update(cursor + 1);
            on('advance', () => {
              if (++cursor < ids.length) {
                next();
                return;
              }
              screen(
                'Film night recap',
                '<p>' +
                  (ids.length - missed.length) +
                  ' of ' +
                  ids.length +
                  ' actions matched. ' +
                  (missed.length
                    ? 'The next mixed round will revisit the missed themes.'
                    : 'Now try naming the signs without choices.') +
                  '</p>' +
                  '<ul class="test-summary">' +
                  ids
                    .map(
                      (i) =>
                        '<li><b>' +
                        signs[i] +
                        '</b><span>' +
                        meanings[i][0] +
                        '</span><small>' +
                        (missed.includes(i) ? 'Review' : 'Matched') +
                        '</small></li>',
                    )
                    .join('') +
                  '</ul>' +
                  control('again', 'Name the signs') +
                  control('exit', 'Back to sign practice'),
              );
              status.textContent = 'Film night · complete';
              on('again', () => start());
            });
          });
        options.querySelector('button')!.focus();
      });
    }
    next();
  }

  function finish() {
    const revisit = marks.filter((m) => m.outcome !== 'recalled').map((m) => m.id);

    screen(
      'Your four signs',
      '<p>' +
        (4 - revisit.length) +
        ' of 4 matched without clues.</p>' +
        '<ul class="test-summary">' +
        marks
          .map(
            (m) =>
              '<li><b>' +
              signs[m.id] +
              '</b><span>' +
              meanings[m.id][0] +
              '</span><small>' +
              { recalled: 'From memory', assisted: 'With a clue', review: 'Review' }[m.outcome] +
              '</small></li>',
          )
          .join('') +
        '</ul>' +
        '<p>' +
        (revisit.length
          ? 'Try these themes again in a different setting. Missed signs come first.'
          : 'Try the reverse exercise now or come back tomorrow for more situations.') +
        '</p>' +
        control('again', revisit.length ? 'Try another setting' : 'Try four more') +
        control('reverse', 'Find the actions instead') +
        control('exit', 'Back to sign practice'),
    );
    panel.querySelector('.meaning-test')!.append(reviewPanel(signs));
    on('again', () => start());
    on('reverse', () => reverse(shuffle([...deck])));
  }
  if (filmStart === 'all') allSigns();
  else if (filmStart !== undefined)
    reverse([
      filmStart,
      ...shuffle(signs.map((_, i) => i).filter((i) => i !== filmStart)).slice(0, 3),
    ]);
  else start();
}
