import { buildComparison, reviewPanel, challenge as testMeanings } from './meaning';
import { ZODIAC_SIGNS } from '../src/framework/zodiac';

// These are prompts to try, never attributes assigned to the reader.
export const cues = [
  ['Start', 'What first move can I make?'],
  ['Make it tangible', 'What holds up in practice?'],
  ['Connect ideas', 'How do these pieces of information fit together?'],
  ['Protect', 'Who needs care or a sense of belonging?'],
  ['Express a distinct voice', 'Whose contribution should people recognize?'],
  ['Check details', 'Which small error could change the result?'],
  ['Agree terms', 'What would be fair to both sides?'],
  ['Look deeper', 'What assumption needs testing?'],
  ['Explore a new possibility', 'What could someone try that they haven’t tried yet?'],
  ['Plan', 'Which step must happen first, and by when?'],
  ['Rethink the system', 'What rule keeps producing this outcome?'],
  ['Imagine an experience', 'How might this feel from another point of view?'],
] as const;

// Core, two Balance questions (+3 and −3), Exterior (+4).
type Exercise = [string, string, string, string, string, string, string, string];
export const exercises: Exercise[] = [
  [
    'The first rehearsal',
    'Your new band has ten minutes left. Everyone wants to play a different song. What do you do?',
    'The quietest player says they only know one chorus.',
    'Get everyone playing together today.',
    'Would the newest player feel included?',
    'How much can the group rehearse in ten minutes?',
    '“Let’s play the chorus Sam knows. Sam, would you like to lead or join in?”',
    'The short chorus gives everyone a part. Leading is an invitation, not a requirement.',
  ],
  [
    'The market table',
    'You have one small table to display a dozen handmade pieces at a market. How will you choose?',
    'Two of the makers have never shown their work before. Everything else has been exhibited.',
    'Make the most of the limited display space.',
    'Whose individual work deserves a first showing?',
    'Could a rotation let more makers use the space?',
    'Measure the table, give each new maker a labelled spot and post a rotation time for the others.',
    'Check the dimensions before promising how many pieces will fit.',
  ],
  [
    'The missing verse',
    'Two relatives remember different endings to a family song. You are making a recording. Which ending goes in?',
    'You find a dated tape of your grandmother singing one ending, then laughing and singing the other.',
    'Understand how the two versions connect.',
    'What does the original tape actually contain?',
    'What feeling would be lost by choosing only one version?',
    '“Could we record both endings and credit each person who kept one alive?”',
    'The tape supports both versions. Get agreement about how to present them.',
  ],
  [
    'A quiet welcome',
    'A new neighbour never comes to your building’s weekly dinner. Should you stop inviting them?',
    'They tell you they work evenings and would love to meet people at another time.',
    'Help the neighbour feel welcome.',
    'What invitation would respect both schedules?',
    'What small invitation could I make first?',
    '“Would a Saturday coffee work? Is there another time you prefer?”',
    'The explanation changes the question from interest to timing. Check that your alternative works.',
  ],
  [
    'The mural',
    'Your class is designing a mural. Everyone likes the loudest student’s sketch. Do you use it?',
    'An anonymous vote shows most classmates want a quieter design.',
    'Let the class express its own identity.',
    'Did public agreement hide a different preference?',
    'Which ideas can the class actually paint with the materials on hand?',
    'Invite the class to try two small painted samples before choosing the wall design.',
    'A sample lets the quiet preference become a visible alternative.',
  ],
  [
    'The confusing recipe',
    'Your recipe worked at home, but a friend’s cake came out dry. Should you change the ingredients?',
    'Their oven was set to a different temperature scale.',
    'Find the detail that makes the recipe repeatable.',
    'What else could explain the different result?',
    'Are you comparing the same measurements?',
    'Add both temperature scales, then agree on one test bake before changing ingredients.',
    'The confirmed difference deserves the first test. Other causes remain possible.',
  ],
  [
    'The last locker',
    'Two teams want the last storage locker. You could split the space. Is that fair?',
    'One team needs the full locker on Mondays only. The other needs it on Fridays only.',
    'Agree on fair access for both teams.',
    'When exactly does each team need it?',
    'Whose equipment could be left without a home between uses?',
    'Replace the permanent allocation with a booking calendar and a handover check.',
    'They need the whole space at different times. A time split meets both needs.',
  ],
  [
    'The silent audience',
    'Nobody asked a question after your talk. You suspect the topic fell flat. What would you change?',
    'You discover the online question box was closed for the whole talk.',
    'Find out what actually caused the silence.',
    'Did the setup prevent people from responding?',
    'What concrete evidence of interest could you collect?',
    'Offer a new way to respond. “Imagine using this tomorrow. Where would you get stuck?”',
    'Reopen the channel before judging the audience’s interest.',
  ],
  [
    'A detour',
    'You want to take visitors down a scenic side street on the way to a gallery. Should you?',
    'You have ten minutes before the last admission. The side street takes twenty.',
    'Give visitors a chance to discover something unexpected.',
    'What would missing the gallery feel like to the visitors?',
    'Can the group get there in the time available?',
    'Lead the group straight to the gallery now. Offer the side street on the way back.',
    'Keep the experience possible without sacrificing a fixed commitment.',
  ],
  [
    'The poster run',
    'You need posters by Friday. A printer offers a discount for one large order. Do you book it?',
    'The venue will only confirm the room number next week.',
    'Get accurate posters up on time.',
    'What part of the job can start now?',
    'What terms could the printer reliably meet?',
    'Ask for one proof with a blank room line. Check it before ordering the run.',
    'A physical proof tests a way to meet the deadline without inventing a room number.',
  ],
  [
    'The request queue',
    'Your club answers requests in arrival order. The same people keep waiting longest. What would you investigate?',
    'Messages sent through the accessible form arrive a day late.',
    'Make the queue work consistently for everyone.',
    'What do the original timestamps show?',
    'What hidden delay might distort the order?',
    'Explain the two timestamps to the team and compare the queue using submission time instead.',
    'The difference between submission and receipt explains why the existing rule fails.',
  ],
  [
    'The sound of home',
    'You are making a sound collage about home. Someone suggests adding a family voicemail. What do you do?',
    'The speaker is happy to be quoted in writing but does not want their voice played.',
    'Evoke the feeling of home.',
    'Could another medium convey the same idea?',
    'What exactly did the speaker authorize?',
    'Keep the voice private. Ask them to approve a written line alongside a recording of the room.',
    'Permission for one medium does not imply permission for another.',
  ],
];

// These cases appear only on a return visit. The link carries a case number, never an answer.
const returns: { core: number; exercise: Exercise }[] = [
  {
    core: 5,
    exercise: [
      'The blue thread',
      'You are putting labels on a community quilt. Two almost identical blue squares are both credited to the same maker. The exhibition opens in an hour. What would you do?',
      'You find two different names in the sewing log. One maker asked for their name to stay private.',
      'Get the credits right while respecting the makers’ wishes.',
      'Could the makers recognize their work without a public name?',
      'What connects each log entry to a particular square?',
      'Match the stitching to the log with the curator. Use the approved name on one label and “Anonymous” on the other only if the match is clear. Otherwise leave the labels pending.',
      'The log establishes that there are two makers. It does not establish which square belongs to whom. A temporary label leaves room to correct the record.',
    ],
  },
  {
    core: 3,
    exercise: [
      'The night walk',
      'Your group has planned a moonlit walk to a lookout. One participant says they might skip it. Everyone else wants to go. How do you respond?',
      'They want to join but cannot follow the guide’s spoken stories. They ask for a written version. The guide has a draft on their phone.',
      'Make it possible for the participant to share the experience.',
      'What version would work for both the guide and the participant?',
      'What can I offer before the group leaves?',
      'Ask the guide privately for permission to share the draft. Ask the participant whether reading it at each stop would work and offer to pause before moving on.',
      'The participant identified a specific barrier. Check whether the draft is useful to them before assuming it solves the problem.',
    ],
  },
  {
    core: 10,
    exercise: [
      'The empty bike rack',
      'Your bike share has ten bikes. Every weekday the station by the train is empty at eight. Someone suggests buying five more bikes. What would you try?',
      'The morning count shows all ten bikes parked at the offices across town. Volunteers can move three bikes before the morning rush.',
      'Change how bikes circulate so commuters can find one.',
      'How many bikes can the volunteers actually move?',
      'Is the shortage caused by too few bikes or by where they end up?',
      'Share a one-week trial with both stations. Move three bikes before eight and compare unmet requests at both ends each morning.',
      'The count points to a location mismatch. Checking both stations will show whether the trial helps or just moves the shortage.',
    ],
  },
];

// Each row follows a single sign across different readings of a garden project.
// Its role depends on the chosen Core. A reading still uses four distinct signs.
const garden: [string, string, string][] = [
  [
    'I want to get the garden started.',
    'What can we begin before all the beds are ready?',
    'Plant the first tray of seeds today.',
  ],
  [
    'I want a garden we can keep going.',
    'Can we water that many plants every week?',
    'Set up one small bed and repeat the watering routine for a week.',
  ],
  [
    'I want to connect what the two gardeners noticed.',
    'What other explanation fits both reports?',
    'Lay the watering notes beside the rainfall log and share what they show.',
  ],
  [
    'I want newcomers to feel welcome.',
    'Who might feel left out of the first planting?',
    'Offer to pair a new volunteer with a regular for their first shift.',
  ],
  [
    'I want each grower’s contribution to be seen.',
    'Whose idea has gone uncredited?',
    'Invite the grower who designed the herb bed to introduce it.',
  ],
  [
    'I want every seedling labelled correctly.',
    'Which tiny difference could make us mix up two trays?',
    'Match each label to the seed packet and correct the swapped pair.',
  ],
  [
    'I want the harvest shared on fair terms.',
    'Would both shifts agree to this split?',
    'Agree on how much to set aside for the evening crew before picking.',
  ],
  [
    'I want to understand why the seedlings keep wilting.',
    'What have we assumed about the soil under the surface?',
    'Check the soil below the dry top layer before adding more water.',
  ],
  [
    'I want to discover what else we could grow.',
    'Which possibility have we ruled out too soon?',
    'Invite everyone to try one unfamiliar variety in the spare bed.',
  ],
  [
    'I want the garden ready for opening day.',
    'What has to happen before we can move the plants?',
    'Post a sequence of jobs with owners and dates.',
  ],
  [
    'I want a watering system that works for every shift.',
    'What rule keeps leaving the weekend uncovered?',
    'Replace the weekday-only shift schedule with a shared seven-day schedule.',
  ],
  [
    'I want visitors to imagine the garden in full bloom.',
    'How might the bare beds feel to someone visiting for the first time?',
    'Describe the scent and colours of midsummer on a sign beside the empty beds.',
  ],
];

const signs: string[] = ZODIAC_SIGNS.map((s) => s.name);
export const positions = (core: number) => [
  core,
  (core + 3) % 12,
  (core + 9) % 12,
  (core + 4) % 12,
];
// Teaching comparisons only. These pairs do not define the zodiac placements.
const contrasts: [number, number, string, string, string][] = [
  [
    0,
    9,
    'A neighbourhood cleanup',
    'Pick up the first bag and invite others to join.',
    'Decide which streets to cover first and when the bags will be collected.',
  ],
  [
    1,
    5,
    'A folding table',
    'Try using it for a full shift. Will it hold up?',
    'Check the two similar screws. Is one the wrong length?',
  ],
  [
    2,
    8,
    'A language class',
    'Link a new expression to one you already know.',
    'Try using the language somewhere you’ve never spoken it before.',
  ],
  [
    3,
    6,
    'Two people sharing a flat',
    'Ask how to make a new flatmate feel at home.',
    'Agree on a division of chores both people accept.',
  ],
  [
    4,
    11,
    'A letter from home',
    'Let your own voice come through in the way you tell the story.',
    'Imagine how the story will feel to the person opening the envelope.',
  ],
  [
    7,
    10,
    'An empty suggestion box',
    'Test the assumption that silence means everyone is happy.',
    'Change the submission process so everyone can contribute privately.',
  ],
];
function compareSign(id: number) {
  const [a, b, setting, x, y] = contrasts.find(([a, b]) => a === id || b === id)!;
  const other = id === a ? b : a;
  const example = (n: number) =>
    '<p><b>' + signs[n] + ' · ' + cues[n][0] + '</b>' + (n === a ? x : y) + '</p>';
  return (
    '<div class="meaning-pair"><strong>' +
    setting +
    '</strong>' +
    example(id) +
    example(other) +
    '</div>'
  );
}

const roles = [
  'Core · intention',
  'Balance · first check',
  'Balance · second check',
  'Exterior · action',
];
function guide(selected: number, label: string) {
  return (
    '<details class="goal-guide"><summary>Which sign fits my goal?</summary>' +
    '<p>Finish “What matters most here is…” Pick the verb closest to your answer. You can use your birth sign for a personal reading or choose a lens for this decision.</p>' +
    '<p>For a group trip, agreeing on a fair cost points to Libra. Making sure a newcomer feels welcome points to Cancer. Same trip, different aim.</p>' +
    '<label>' +
    label +
    '<select class="goal-choice"><option value="">Choose an intention</option>' +
    signs
      .map(
        (s, i) =>
          '<option value="' +
          i +
          '" ' +
          (selected === i ? 'selected' : '') +
          '>' +
          cues[i][0] +
          ' · ' +
          s +
          '</option>',
      )
      .join('') +
    '</select></label><div class="goal-reading" aria-live="polite"></div></details>'
  );
}

function bindGuide(host: HTMLElement, onPick: (i: number) => void) {
  const choice = host.querySelector<HTMLSelectElement>('.goal-choice')!;
  const result = host.querySelector<HTMLElement>('.goal-reading')!;
  function show() {
    if (!choice.value) {
      result.replaceChildren();
      return;
    }
    const i = Number(choice.value);
    result.innerHTML = positions(i)
      .map(
        (id, j) =>
          '<p><strong>' +
          ['Core', 'Balance +3', 'Balance −3', 'Exterior +4'][j] +
          ' · ' +
          signs[id] +
          ' · ' +
          cues[id][0] +
          '</strong> ' +
          cues[id][1] +
          '</p>',
      )
      .join('');
  }
  show();
  choice.addEventListener('reflect', show);
  choice.onchange = () => {
    show();
    onPick(choice.value ? Number(choice.value) : -1);
  };
}

export function installRecall() {
  const place =
    document.querySelector<HTMLElement>('[data-lesson]') ??
    document.querySelector<HTMLElement>('#result') ??
    document.querySelector<HTMLElement>('#sample');
  const map = document.querySelector<HTMLElement>('#reading');
  if (!place && !map) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'recall';
  dialog.setAttribute('aria-labelledby', 'recall-title');
  dialog.innerHTML = `<header><span>From memory</span><button type="button" class="recall-close" aria-label="Close practice">Close ×</button></header><div class="recall-body"></div>`;
  document.body.append(dialog);
  const panel = dialog.querySelector<HTMLElement>('.recall-body')!;
  const close = dialog.querySelector<HTMLButtonElement>('.recall-close')!;
  close.onclick = () => dialog.close();
  let index = 0,
    step = 0;
  const attempts = new Map<number, string[]>();
  const button = (id: string, label: string) =>
    '<button type="button" data-go="' + id + '">' + label + '</button>';
  const jump = (id: string, fn: () => void) => {
    const b = panel.querySelector<HTMLButtonElement>('[data-go="' + id + '"]');
    if (b) b.onclick = fn;
  };
  const title = (s: string) => '<h2 tabindex="-1" id="recall-title">' + s + '</h2>';
  let blindCase = Math.floor(Math.random() * 12);
  let returnCase = -1;
  let firstCore = -1;
  let changedCore: number | undefined;
  let draft = ['', ''];
  function progress(stage: number) {
    const header = dialog.querySelector('header')!;
    header.querySelector('span')!.textContent =
      stage < 0
        ? 'From memory'
        : stage + 1 + ' / 3   ·   ' + ['Decide', 'Reconsider', 'Compare'][stage];
    header.style.setProperty('--done', stage < 0 ? '0%' : ((stage + 1) * 100) / 3 + '%');
  }
  function studyRoles(initial: number, fromCase = false, direct: boolean | 'all' = false) {
    const previous = fromCase ? Array.from(panel.childNodes) : [];
    const position = dialog.scrollTop;
    const header = dialog.querySelector('header')!;
    const label = header.querySelector('span')!;
    const originalLabel = label.textContent;
    const originalProgress = header.style.getPropertyValue('--done');
    let current = initial;
    const reviewed = new Set<number>();
    if (!dialog.open) dialog.showModal();
    function render() {
      const [aim, check, action] = garden[current];
      label.textContent = 'Garden · ' + reviewed.size + ' of 12';
      header.style.setProperty('--done', (reviewed.size / 12) * 100 + '%');
      panel.innerHTML =
        title('One sign, different roles') +
        '<p>Test yourself in either direction or study one sign below.</p><div class="recall-launch">' +
        button('mix', 'Name the sign') +
        button('film', 'Find the action') +
        button('all-signs', 'Recall all 12') +
        '</div>' +
        '<p>Picture a community garden. How would this sign shape a goal, a question or a visible action?</p>' +
        '<div class="role-card"><label>Choose a sign<select>' +
        signs
          .map((s, i) => '<option ' + (i === current ? 'selected' : '') + '>' + s + '</option>')
          .join('') +
        '</select></label>' +
        '<p>Recall its theme in one verb. Say your three examples aloud.</p></div>' +
        button('show-theme', 'Reveal examples') +
        '<div class="role-key" hidden><h3>' +
        signs[current] +
        ' · ' +
        cues[current][0] +
        '</h3>' +
        '<p>These are separate readings. Each reading still uses four distinct signs.</p><dl>' +
        '<dt>Core · I want</dt><dd>' +
        aim +
        '</dd>' +
        '<dt>Balance · I ask</dt><dd>' +
        check +
        '</dd>' +
        '<dt>Exterior · I act</dt><dd>' +
        action +
        '</dd></dl>' +
        '<details class="pair-study"><summary>Compare two similar meanings</summary>' +
        compareSign(current) +
        '</details>' +
        '<p>Use this same meaning at an outdoor cinema. Can you pick the matching action?</p>' +
        button('film-here', 'Try ' + signs[current] + ' at film night') +
        button('more', 'Next sign') +
        button('retry', 'Hide and retry') +
        '</div>' +
        button(
          'exit-drill',
          fromCase
            ? 'Back to practice'
            : resumeStage === undefined
              ? 'Try a case without a sign'
              : 'Continue my case',
        );
      if (!fromCase && location.hash === '#sign-practice') {
        const heading = panel.querySelector('h2')!;
        heading.textContent = 'What would you do?';
        heading.nextElementSibling!.textContent =
          'Make a decision, uncover a new fact and see if you’d change your mind.';
        const launch = panel.querySelector('.recall-launch')!;
        const start = panel.querySelector('[data-go=exit-drill]')!;
        start.classList.add('start-case');
        const study = document.createElement('h3');
        study.textContent = 'Or practise sign meanings';
        launch.before(start, study);
        if (!reviewed.size) label.textContent = 'Practise the framework';
      }
      panel.querySelector('.recall-launch')!.after(reviewPanel(signs));
      panel.querySelector('.role-key .pair-study')!.after(buildComparison(current, signs));
      jump('mix', () => testMeanings(dialog, signs, render));
      jump('all-signs', () => testMeanings(dialog, signs, render, 'all'));
      jump('film', () => testMeanings(dialog, signs, render, current));
      jump('film-here', () => testMeanings(dialog, signs, render, current));
      const picker = panel.querySelector('select')!;
      picker.onchange = () => {
        current = picker.selectedIndex;
        render();
        panel.querySelector('select')!.focus();
      };
      jump('show-theme', () => {
        reviewed.add(current);
        label.textContent = 'Garden · ' + reviewed.size + ' of 12';
        header.style.setProperty('--done', (reviewed.size / 12) * 100 + '%');
        panel.querySelector<HTMLElement>('[data-go=show-theme]')!.hidden = true;
        const key = panel.querySelector<HTMLElement>('.role-key')!;
        key.hidden = false;
        const h = key.querySelector('h3')!;
        h.tabIndex = -1;
        h.focus({ preventScroll: true });
        h.scrollIntoView({ block: 'start' });
        if (reviewed.size === 12)
          panel.querySelector('[data-go=more]')!.textContent = 'Review again';
      });
      jump('retry', render);
      jump('more', () => {
        do {
          current = (current + 1) % 12;
        } while (reviewed.size < 12 && reviewed.has(current));
        render();
      });
      jump('exit-drill', () => {
        if (!fromCase) {
          step = 0;
          continueCase();
          return;
        }
        panel.replaceChildren(...previous);
        label.textContent = originalLabel;
        header.style.setProperty('--done', originalProgress);
        dialog.scrollTop = position;
        panel.querySelector<HTMLElement>('[data-go=roles]')?.focus({ preventScroll: true });
      });
      dialog.scrollTop = 0;
      panel.querySelector('h2')!.focus({ preventScroll: true });
    }
    if (direct) testMeanings(dialog, signs, render, direct === 'all' ? 'all' : undefined);
    else render();
  }

  function addReturnLink(n: number, roleIndex: number) {
    panel.insertAdjacentHTML('beforeend', button('roles', 'Practise what each sign means'));
    jump('roles', () => studyRoles(roleIndex, true));
    const slot = document.createElement('aside');
    slot.className = 'return-practice';
    const link = new URL('/#revisit-' + (1 + (n % returns.length)), location.origin).href;
    slot.innerHTML =
      '<h3>Try again tomorrow</h3><p>This link opens a different case without your notes or choices. Copying it doesn’t schedule a reminder.</p>' +
      button('copy-later', 'Copy a different case link') +
      '<span role="status"></span>';
    panel.append(slot);
    const status = slot.querySelector('span')!;
    jump('copy-later', async () => {
      try {
        await navigator.clipboard.writeText(link);
        status.textContent = 'Link copied. Paste it into a reminder for later.';
      } catch {
        status.innerHTML = '<label>Copy this link<input readonly type="text"></label>';
        const input = status.querySelector('input')!;
        input.value = link;
        input.focus();
        input.select();
      }
    });
  }

  let resumeStage: number | undefined;
  function continueCase() {
    if (resumeStage === undefined) fresh();
    else blind(resumeStage);
  }
  function blind(stage: number) {
    resumeStage = stage === 2 ? undefined : stage;
    const trigger = document.querySelector('.independent');
    if (libraryResume) libraryResume.hidden = resumeStage === undefined;
    if (trigger)
      trigger.textContent =
        resumeStage === undefined ? 'Try a case without a sign' : 'Continue my case';
    progress(stage);
    const later = returns[returnCase];
    const [heading, problem, change, goal, one, two, action, why] =
      later?.exercise ?? exercises[blindCase];
    const exampleCore = later?.core ?? blindCase;
    const blindCore = stage === 0 ? firstCore : (changedCore ?? firstCore);
    function setChoice(i: number) {
      if (stage === 0) firstCore = i;
      else changedCore = i;
    }
    const review = stage === 2;
    const prompt =
      stage === 0
        ? 'What would you do, and why?'
        : 'What changes now? Give a specific next step and explain why.';
    const row = (i: number, answers?: string[]) =>
      '<ol class="cue-grid">' +
      positions(i)
        .map(
          (id, j) =>
            '<li><small>' +
            roles[j] +
            '</small><strong>' +
            signs[id] +
            ' · ' +
            cues[id][0] +
            '</strong>' +
            (answers?.[j] ?? cues[id][1]) +
            '</li>',
        )
        .join('') +
      '</ol>';
    panel.innerHTML =
      title(heading) +
      '<p>' +
      problem +
      '</p>' +
      (stage ? '<blockquote>' + change + '</blockquote>' : '') +
      (!review
        ? '<label>' +
          prompt +
          '<textarea rows="4" maxlength="850" placeholder="Try it out loud or write here."></textarea></label><small>You can answer aloud and continue with a blank box. Resume on this page only. Refresh clears notes.</small>' +
          '<details class="optional-guide"><summary>Record a sign or get a hint</summary>' +
          (stage ? '<label>My sign after the new fact' : '<label>My starting sign') +
          '<select><option value="">I’m still deciding</option>' +
          signs
            .map(
              (s, i) =>
                '<option value="' +
                i +
                '" ' +
                (i === blindCore ? 'selected' : '') +
                '>' +
                s +
                '</option>',
            )
            .join('') +
          '</select></label>' +
          guide(blindCore, 'Match my intention') +
          '</details>' +
          button('advance', stage ? 'Compare with a worked answer' : 'Reveal a new fact') +
          button(
            'aloud',
            stage ? 'I answered aloud · show example' : 'I answered aloud · continue',
          ) +
          button('return', stage ? 'Review my first answer' : 'Study the signs')
        : '<div class="my-notes"></div>' +
          (blindCore >= 0
            ? '<h3>Your choice · ' + signs[blindCore] + '</h3>' + row(blindCore)
            : '<p>Which verb captures your aim? Compare it with the example below.</p>') +
          '<p class="recall-rule">Count from Core as zero. Move three places each way for Balance and four forward for Exterior. Which check has stronger evidence?</p>' +
          '<h3>One possible approach</h3><p>This example starts with “' +
          cues[exampleCore][0] +
          '” because the aim is to ' +
          goal.charAt(0).toLowerCase() +
          goal.slice(1) +
          ' A different aim can justify another sign.</p>' +
          row(exampleCore, [goal, one, two, action]) +
          '<p>' +
          why +
          '</p>' +
          button('fresh', 'Try another case') +
          button('return', 'Revise my answer') +
          button('study', 'Study the signs'));
    if (!review) {
      const area = panel.querySelector('textarea')!;
      area.value = draft[stage];
      const spoken = panel.querySelector<HTMLButtonElement>('[data-go=aloud]')!;
      spoken.hidden = !!area.value.trim();
      area.oninput = () => {
        draft[stage] = area.value;
        spoken.hidden = !!area.value.trim();
      };
      const select = panel.querySelector('select')!;
      bindGuide(panel, (i) => {
        setChoice(i);
        select.value = i < 0 ? '' : String(i);
      });
      select.onchange = () => {
        setChoice(select.selectedIndex - 1);
        const choice = panel.querySelector<HTMLSelectElement>('.goal-choice')!;
        choice.value = select.value;
        choice.dispatchEvent(new Event('change'));
      };
    } else {
      const notes = panel.querySelector('.my-notes')!;
      for (const [i, id] of [firstCore, blindCore].entries()) {
        if (!draft[i].trim() && id < 0) continue;
        const entry = document.createElement('section');
        const heading = document.createElement('strong');
        heading.textContent = (i ? 'After' : 'Before') + ' · ' + (signs[id] ?? 'Open');
        entry.append(heading);
        if (draft[i].trim()) {
          const line = document.createElement('p');
          line.textContent = draft[i];
          entry.append(line);
        }
        notes.append(entry);
      }
      if (firstCore >= 0 && firstCore !== blindCore) {
        notes.insertAdjacentHTML(
          'afterend',
          '<details class="earlier-choice"><summary>Review my first choice · ' +
            signs[firstCore] +
            '</summary>' +
            row(firstCore) +
            '</details>',
        );
      }
      addReturnLink(
        returnCase >= 0 ? returnCase + 1 : blindCase,
        blindCore >= 0 ? blindCore : exampleCore,
      );
    }
    jump('advance', () => blind(stage + 1));
    jump('aloud', () => blind(stage + 1));
    jump('return', () => (stage ? blind(stage - 1) : reveal()));
    jump('fresh', fresh);
    jump('study', reveal);
    dialog.scrollTop = 0;
    panel.querySelector('h2')!.focus({ preventScroll: true });
  }
  function fresh() {
    blindCase = (blindCase + 1) % 12;

    firstCore = -1;
    changedCore = undefined;
    returnCase = -1;
    draft = ['', ''];
    blind(0);
  }

  const libraryResume = map ? document.createElement('button') : null;
  if (map && libraryResume) {
    libraryResume.type = 'button';
    libraryResume.className = 'resume-visit';
    libraryResume.setAttribute('aria-haspopup', 'dialog');
    libraryResume.textContent = 'Continue my case →';
    libraryResume.hidden = true;
    libraryResume.onclick = () => {
      dialog.showModal();
      continueCase();
    };
    document.querySelector('#archive')?.prepend(libraryResume);
    // Browser Back must dismiss a practice dialog opened via a fragment.
    window.addEventListener('popstate', () => {
      if (
        dialog.open &&
        !/^#(revisit-[1-3]|sign-practice|sign-challenge|recall-all)$/.test(location.hash)
      )
        dialog.close();
    });
    const openReturn = () => {
      const match = /^#revisit-([1-3])$/.exec(location.hash);
      if (!match) return;
      returnCase = Number(match[1]) - 1;
      firstCore = -1;
      changedCore = undefined;
      draft = ['', ''];
      step = 0;
      if (!dialog.open) dialog.showModal();
      blind(0);
    };
    window.addEventListener('hashchange', openReturn);
    openReturn();
    dialog.addEventListener('close', () => {
      if (/^#revisit-[1-3]$/.test(location.hash)) {
        history.replaceState(history.state, '', location.pathname + location.search);
        if (!libraryResume.hidden) libraryResume.focus();
      }
    });
  }
  const mapChoice = document.querySelector<HTMLSelectElement>('#core');
  const anchor = document.querySelector('#lookup .choose, #workshop .role-caption');
  let chosen = -1;
  if (anchor) {
    anchor.insertAdjacentHTML(
      'afterend',
      guide(-1, 'My aim') + button('challenge', 'Try a case without a sign'),
    );
    const host = anchor.parentElement!;
    bindGuide(host, (i) => {
      chosen = i;
      if (i >= 0 && mapChoice) {
        mapChoice.selectedIndex = i;
        mapChoice.dispatchEvent(new Event('change'));
      }
    });
    mapChoice?.addEventListener('readingchange', () => {
      const choice = host.querySelector<HTMLSelectElement>('.goal-choice')!;
      choice.value = String(mapChoice.selectedIndex);
      choice.dispatchEvent(new Event('reflect'));
    });
    const challenge = host.querySelector<HTMLButtonElement>('[data-go="challenge"]')!;
    challenge.className = 'independent';
    if (resumeStage !== undefined) challenge.textContent = 'Continue my case';
    challenge.setAttribute('aria-haspopup', 'dialog');
    challenge.insertAdjacentHTML('beforebegin', '<a class="learn-link" href="/the-four-roles/">Try a conversation first</a>');
    challenge.insertAdjacentHTML('afterend', button('study-roles', 'Practise sign meanings'));
    const rolesButton = host.querySelector<HTMLButtonElement>('[data-go=study-roles]')!;
    rolesButton.className = 'open-roles';
    rolesButton.setAttribute('aria-haspopup', 'dialog');
    rolesButton.onclick = () => studyRoles(mapChoice?.selectedIndex ?? (chosen >= 0 ? chosen : 5));
    if (map) {
      const practice = document.createElement('details');
      practice.className = 'map-practice';
      practice.innerHTML = '<summary>Practice with another situation</summary>';
      host.querySelector('.birthday')?.after(practice);
      if (!practice.parentElement) host.append(practice);
      practice.append(host.querySelector('.goal-guide')!, challenge.previousElementSibling!,challenge,rolesButton);
      const checkLink = () => {
        if (['#sign-practice', '#sign-challenge', '#recall-all'].includes(location.hash))
          studyRoles(
            5,
            false,
            location.hash === '#recall-all' ? 'all' : location.hash === '#sign-challenge',
          );
      };
      window.addEventListener('hashchange', checkLink);
      checkLink();
      dialog.addEventListener('close', () => {
        if (['#sign-practice', '#sign-challenge', '#recall-all'].includes(location.hash))
          history.replaceState(history.state, '', location.pathname + location.search);
      });
    }
    challenge.onclick = () => {
      step = 0;
      dialog.showModal();
      continueCase();
    };
  }
  function reveal() {
    progress(step - 1);
    const [heading, problem, change, goal, one, two, action, why] = exercises[index];
    const notes = attempts.get(index) ?? ['', ''];
    attempts.set(index, notes);
    const ids = positions(index);
    const text = [goal, one, two, action];
    if (ids[1] > ids[2]) {
      [ids[1], ids[2]] = [ids[2], ids[1]];
      [text[1], text[2]] = [text[2], text[1]];
    }
    const grid = ids
      .map(
        (id, j) =>
          '<li><small>' +
          roles[j] +
          '</small><strong>' +
          signs[id] +
          ' · ' +
          cues[id][0] +
          '</strong>' +
          text[j] +
          '</li>',
      )
      .join('');
    const chooser =
      '<label>Starting sign<select>' +
      signs
        .map(
          (s, i) =>
            '<option ' +
            (index === i ? 'selected' : '') +
            '>' +
            s +
            ' · ' +
            cues[i][0] +
            '</option>',
        )
        .join('') +
      '</select></label>';
    if (step === 0) {
      panel.innerHTML =
        title('One intention. Two checks. One action.') +
        button(
          'challenge',
          resumeStage === undefined ? 'Try a case without a sign' : 'Continue my case',
        ) +
        (resumeStage === undefined
          ? ''
          : button('replace', 'Discard this case and start another')) +
        '<p>Or study a sign first. Pick the intention closest to your goal. If two fit, ask which outcome matters more.</p>' +
        chooser +
        '<ol class="cue-grid">' +
        ids
          .map(
            (id, j) =>
              '<li><small>' +
              roles[j] +
              '</small><strong>' +
              signs[id] +
              ' · ' +
              cues[id][0] +
              '</strong>' +
              cues[id][1] +
              '</li>',
          )
          .join('') +
        '</ol>' +
        '<p class="recall-rule">Count three signs each way from ' +
        signs[index] +
        ' for the checks and four forward for the action. Give the stronger evidence more weight. There’s no fixed split.</p>' +
        button('start', 'Hide prompts and try') +
        button('skip', 'Test me on a different sign') +
        button('roles', 'Practise what each sign means') +
        button('mix', 'Test sign meanings');
      jump('mix', () => studyRoles(index, true, true));
      jump('roles', () => studyRoles(index, true));
    } else if (step === 1 || step === 2) {
      panel.innerHTML =
        title(heading) +
        '<p class="recall-rule">Starting sign · ' +
        signs[index] +
        '</p><p>' +
        problem +
        '</p>' +
        (step === 2 ? '<blockquote>' + change + '</blockquote>' : '') +
        '<label>' +
        (step === 1
          ? 'How would you decide? Try to recall all four roles.'
          : 'What changes your answer? What will you say or do now?') +
        '<textarea rows="4" maxlength="850" placeholder="Answer here or say it out loud."></textarea></label>' +
        '<small>Your notes disappear when you leave this page. You’ll compare your own reasoning.</small>' +
        button('next', step === 1 ? 'Reveal a new fact' : 'Compare with a worked answer') +
        button('back', step === 1 ? 'Show the prompts' : 'Review my first answer');
      const area = panel.querySelector('textarea')!;
      area.value = notes[step - 1];
      area.oninput = () => {
        notes[step - 1] = area.value;
      };
    } else {
      panel.innerHTML =
        title('What changed your mind?') +
        '<blockquote>' +
        change +
        '</blockquote><div class="my-notes"></div>' +
        '<h3>One possible reading</h3><ol class="cue-grid">' +
        grid +
        '</ol><p>' +
        why +
        '</p>' +
        '<p class="recall-rule">Did you name the intention, weigh two different checks and give an answer someone can act on? What evidence would change it again?</p>' +
        button('another', 'Try a different case') +
        button('back', 'Review my reply') +
        button('again', 'Study the signs');
      addReturnLink(index, index);
      notes.forEach((n, i) => {
        if (n.trim()) {
          const line = document.createElement('p');
          line.textContent = (i ? 'After — ' : 'Before — ') + n;
          panel.querySelector('.my-notes')!.append(line);
        }
      });
    }
    const choose = panel.querySelector('select');
    if (choose)
      choose.onchange = () => {
        index = choose.selectedIndex;
        reveal();
        panel.querySelector('select')!.focus();
      };
    jump('challenge', continueCase);
    jump('replace', fresh);
    jump('start', () => {
      step = 1;
      reveal();
    });
    jump('next', () => {
      step++;
      reveal();
    });
    jump('back', () => {
      step--;
      reveal();
    });
    jump('again', () => {
      step = 0;
      reveal();
    });
    jump('skip', () => {
      index = (index + 1) % 12;
      step = 1;
      reveal();
    });
    jump('another', () => {
      index = (index + 1) % 12;
      step = 1;
      reveal();
    });
    dialog.scrollTop = 0;
    panel.querySelector('h2')!.focus({ preventScroll: true });
  }
  function install(host: HTMLElement, core: string, after?: Element) {
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'practice-memory';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.textContent =
      host.id === 'after-locker' ? 'Practise the framework →' : 'Practise from memory →';
    trigger.onclick = () => {
      index = place?.id === 'result' && chosen >= 0 ? chosen : Math.max(0, signs.indexOf(core));
      step = 0;
      dialog.showModal();
      reveal();
    };
    if (after) after.after(trigger);
    else host.append(trigger);
  }
  if (place) {
    const exterior = signs.findIndex((s) => s.toLowerCase() + '-exterior' === place.dataset.lesson);
    if (
      exterior >= 0 ||
      ['the-twelve-signs', 'the-four-roles'].includes(place.dataset.lesson ?? '')
    ) {
      const disclosure = document.createElement('details');
      disclosure.className = 'pair-study article-transfer';
      const sign = exterior < 0 ? 5 : exterior;
      disclosure.innerHTML =
        '<summary>' +
        (exterior < 0
          ? 'How do I tell similar signs apart?'
          : 'What does ' + signs[sign] + ' mean in another setting?') +
        '</summary>' +
        compareSign(sign) +
        button(
          'study-this',
          exterior < 0
            ? 'Practise all twelve signs'
            : 'Practise ' + signs[sign] + ' in different roles',
        );
      const open = disclosure.querySelector('button')!;
      open.setAttribute('aria-haspopup', 'dialog');
      open.onclick = () => studyRoles(sign);
      place.append(disclosure);
    }
    install(
      place.querySelector<HTMLElement>('#after-locker') ?? place,
      place.id === 'sample'
        ? 'Libra'
        : signs[exterior < 0 ? (place.id === 'result' ? 9 : 2) : (exterior + 8) % 12],
      place.querySelector('.personal-link') ?? undefined,
    );
  }
  map
    ?.querySelectorAll<HTMLElement>('.reading')
    .forEach((r) => install(r.lastElementChild as HTMLElement, r.dataset.core!));
}
