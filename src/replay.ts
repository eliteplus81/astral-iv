import { getArchetypeByCore } from './framework/zodiac';
import { formatFourSignTakeaway, getPoliteAmbiguityMirror } from './framework/politeAmbiguity';

// Same order as the zodiac. These are hypotheses a reader can reject.
const intentions = [
  'Break the silence and make the first move.',
  'Keep a promise you can actually live up to.',
  'Explore possibilities before agreeing to one.',
  'Make sure someone still feels included.',
  'Say what you personally want, even if you stand out.',
  'Clear up one detail that could change the plan.',
  'Settle on something that feels fair to both of you.',
  'Find out what’s behind a change in tone.',
  'Get someone excited about another possibility.',
  'Turn a vague idea into a firm commitment.',
  'Change an unwritten rule between you.',
  'Imagine how the other person might feel.',
];

const balanceQuestions = [
  'What small, clear move would break the awkwardness without pushing them?',
  'What promise or boundary can you actually keep next week?',
  'Which two ways could your exact words be read?',
  'Are you protecting the connection—or absorbing discomfort that isn’t yours?',
  'Did you leave room for what you genuinely want, not just what sounds easy?',
  'What one concrete detail—time, place, or scope—is still missing?',
  'Are the expectations fair to both of you, or did you smooth over your side?',
  'Are you responding to what they actually did, or to the story you built around it?',
  'What honest option haven’t you considered yet—including leaving it open?',
  'What can you commit to right now without overstretching yourself?',
  'Is this a one-off misunderstanding, or a pattern you’d rather change?',
  'How might the moment feel from their side—without assuming you know their mind?',
];

const exteriorLandings = [
  'Decisive or already settled, when you only meant to get things moving.',
  'Like a steady commitment to handle it yourself, even if you felt stretched.',
  'Open-ended or casual, when you were still thinking out loud.',
  'Protective or warmer than your real boundary, to keep things comfortable.',
  'More personal or confident than you felt inside.',
  'Focused on fixing a detail rather than addressing how the moment felt.',
  'Like a polite agreement—or a gentle brush-off—leaving the next move unclear.',
  'Guarded, intense, or reading deeper than you meant to show.',
  'Breezy or non-committal, when you were genuinely excited or curious.',
  'All logistics and schedule, leaving the warmth unspoken.',
  'Cool or detached, when you were really rethinking the pattern.',
  'Softer and more yielding than what you actually want.',
];

const examples = [
  'I spoke first to get us started. I’d still like to hear your idea.',
  'I was trying to help. Would you rather I just listened?',
  'Six was a suggestion. Let me check the train before you book.',
  'I miss our calls. I didn’t mean you owe me one every night.',
  'I wanted you to know what I like. I’m open to other ideas.',
  'I asked about the time so I could plan my trip. I trust you to organise it.',
  'I’d prefer separate bills tonight. I should have said so earlier.',
  'I noticed you went quiet. I might be reading too much into it. How are you?',
  'I got excited about the trip. I haven’t booked anything yet.',
  'I want to make time for this. The day can change—let me check Thursday.',
  'I’d like us to take turns making plans. I still want to spend time together.',
  'I thought you might want some space. I should have asked what you needed.',
];

const reflections = [
  'Did you take the lead so nobody felt awkward, then sound like you’d already decided for everyone?',
  'Did you offer a practical fix to show you cared? Did the other person ask for advice or for company?',
  'Were you thinking out loud while they thought you were making a plan? Which words made it sound settled?',
  'Were you asking for closeness in a way that sounded like a test of loyalty?',
  'Did your excitement about one idea leave room for someone else to suggest another?',
  'Were you checking a detail or asking for a commitment? Could they tell which?',
  'When you tried to be fair to everyone, did your own preference disappear from the message?',
  'Did you ask about something you noticed or about the story you’d already built around it?',
  'Did sharing a possibility sound like volunteering to make it happen?',
  'Were you protecting the commitment? Did your message only mention the schedule?',
  'Did you want to change a pattern between you, but sound like you were pulling away from the person?',
  'Did you say yes because you pictured their disappointment before you checked what you wanted?',
];

const sceneBridges = [
  'For “Maybe next week?”: separate what you actually want from the polite way you phrased it.',
  'For “No worries.”: check whether keeping things smooth hid real disappointment or a limit.',
  'For “Go ahead without me.”: check whether saving everyone trouble sounded like opting out.',
  'For “I can take a look.”: separate offering quick feedback from quietly taking over the job.',
  'For “All good, happy to help!”: check whether saying yes reflexively hid a real capacity limit.',
  'For “Let’s play it by ear.”: separate staying flexible from avoiding saying what you want.',
  'For your own message: compare what you meant privately with what your exact words showed on screen.',
];

const ownStarter =
  'Quick clarity on my last message—I wanted to say what I actually meant instead of leaving it open. Here’s where I’m at, and no pressure either way.';

export const scenes = [
  [
    'Dating',
    '“Maybe next week?”',
    'Did you mean a different day or a gentle no? Your message leaves both open.',
    'I liked them. I was busy.',
    'I had a good time. This week’s packed, but I’d love to see you again. Are you free next week?',
    'I wanted to say no kindly.',
    'I’m glad we met. I don’t want another date, and I should have been clearer about that.',
  ],
  [
    'Friendship',
    '“No worries.”',
    'A friend cancelled again. Your reply reassures her but says little about how you feel.',
    'I’m fine with rescheduling.',
    'I meant it. I’m happy to pick another day. When works for you?',
    'I was disappointed.',
    'I know things come up. I was disappointed to miss you again. Can we pick a day we can both keep?',
  ],
  [
    'Group chat',
    '“Go ahead without me.”',
    'Did you mean “start now” or “count me out”? The group may need to know which.',
    'I’m joining later.',
    'I’m still coming! I just didn’t want you to wait. Where should I meet you?',
    'I’m sitting this one out.',
    'I’m staying home tonight. Have fun, and please keep me in the loop for next time.',
  ],
  [
    'At work',
    '“I can take a look.”',
    'A colleague might hear an offer to finish the task. How much did you mean to take on?',
    'I offered feedback.',
    'I can review the draft and send comments. I’ll leave the revisions with you.',
    'I can take over.',
    'I can take it from here. Could you send me the latest version and the deadline?',
  ],
  [
    'Slack / After hours',
    '“All good, happy to help!”',
    'You said yes automatically to avoid sounding difficult. Do you actually have room for this?',
    'I can take a smaller piece tomorrow.',
    'I want to help, and I’m off for the evening. I can handle the first pass tomorrow by 11 if that works.',
    'I don’t have capacity this week.',
    'I’m glad you reached out, and I’m at capacity this week. I won’t be able to take this on before Monday.',
  ],
  [
    'Weekend / Plans',
    '“Let’s play it by ear.”',
    'Did you want flexibility, or were you avoiding sounding demanding—or unsure you want to go?',
    'I’d like an actual plan.',
    'I’d actually love to lock something in so my weekend stays clear. Does Saturday at 6 work for you?',
    'I’m not sure I’m up for it.',
    'I’ve had a heavy week and need a quiet weekend. Let’s skip this one and pick a real date next week.',
  ],
];

// Keep the game’s prompts intact. The journal opens with everyday commitments.
const familyLunch = ["Family chat", "“I’ll sort it out.”", "Your family is planning Sunday lunch. Did you offer to book a table or organise the whole thing?", "Just the booking.", "I’ll book the table. Can someone else check who’s coming?", "I’ll organise lunch.", "I’ll organise Sunday lunch. Let me know by Friday if you’re coming."];
export const journalScenes = [scenes[3], scenes[1], scenes[2], familyLunch, scenes[4], scenes[5], scenes[0]];
const journalBridges = [sceneBridges[3], sceneBridges[1], sceneBridges[2],
  'Which part did you offer to handle? Name it so everyone knows what still needs doing.', sceneBridges[4], sceneBridges[5], sceneBridges[0], sceneBridges[6]];

const mounted = new WeakMap<HTMLElement, (index: number) => void>();
let replayCounter = 0;

export function mountReplay(host: HTMLElement, translate: (s: string) => string = (s) => s) {
  const journal = host.hasAttribute('data-own-first');
  const momentsList = journal ? journalScenes : scenes;
  const bridges = journal ? journalBridges : sceneBridges;
  const initial = host.dataset.replay === '' ? -1 : Number(host.dataset.replay);
  const existing = mounted.get(host);
  if (existing) {
    existing(initial);
    return;
  }
  const choose = journal || initial === -1;
  const uid = `replay-${++replayCounter}`;
  host.innerHTML = `<details class="replay-panel">
    <summary aria-expanded="false">Replay a text</summary>
    <div>
      <strong>Which feels closest?</strong>
      <div class="moment-options">${momentsList.map(([name, quote]) => `<button type="button"><b>${name}</b><span>${quote}</span></button>`).join('')}
        <button type="button">My own words</button></div>
      <div class="moment-body" hidden>
        <div class="own-words" hidden>
          <label for="${uid}-said">What did you say?</label>
          <textarea id="${uid}-said" rows="2" autocomplete="off" data-personal placeholder="e.g., Sounds good, let’s play it by ear."></textarea>
          <label for="${uid}-meant">What did you mean?</label>
          <textarea id="${uid}-meant" rows="2" autocomplete="off" data-personal placeholder="e.g., I want to go, I just don’t know when I’m off work yet."></textarea>
          <label for="${uid}-other">What else could explain their reaction?</label>
          <textarea id="${uid}-other" rows="2" autocomplete="off" data-personal placeholder="e.g., They might be busy, or they might think I’m brushing them off."></textarea>
        </div>
        <div class="preset-words"><p class="text-reading" aria-live="polite"></p>
          <strong>What did you mean?</strong>
          <div class="intent-options"><button type="button"></button><button type="button"></button></div>
        </div>
      </div>
      <details class="sign-view"><summary aria-expanded="false">Try your sign’s perspective</summary>
        ${choose ? `<label for="${uid}-sign">My birth sign</label><select id="${uid}-sign"><option value="">Choose a sign</option></select>` : ''}
        <div class="sign-reading" hidden>
          <p class="scene-bridge" hidden></p>
          <p class="sign-question"></p><p>Your words don’t have to match your sign. Use the questions that fit.</p>
          <strong>Core</strong><p>What might you have been trying to protect or express?</p><div data-role></div>
          <strong>Balance</strong><p>Which two concerns are worth checking before you follow up?</p><div data-role></div><div data-role></div>
          <strong>Exterior</strong><p>How might your wording have landed from the outside?</p><div data-role></div>
          <div class="tone-check">
            <strong>Before you hit send · Tone check</strong>
            <div class="tone-pair">
              <div><small>Too soft</small><p data-soft></p></div>
              <div><small>Too sharp</small><p data-sharp></p></div>
            </div>
            <div class="mirror-pattern">
              <small>Common polite text for this pairing</small>
              <p data-polite></p>
              <small>Cleaner phrasing</small>
              <p data-clean></p>
            </div>
            <div class="mirror-copy-row">
              <button type="button" class="copy-mirror">Copy 4-sign takeaway</button>
              <small class="mirror-status" role="status"></small>
            </div>
          </div>
          <details class="sign-example"><summary aria-expanded="false">Example from another conversation</summary><p data-example></p></details>
          ${choose ? '<a>Read your sign portrait</a>' : ''}
        </div>
      </details>
      <div class="check" hidden>
          <strong>What happened next?</strong>
          <div class="next-options">
            <button type="button">They asked what I meant</button>
            <button type="button">I’m guessing from silence</button>
            <button type="button">They asked for space</button>
          </div>
          <div class="pause" hidden><p>A pause doesn’t tell you what they think. If your message already said what you meant, it’s fine to leave it there.</p>
            <div class="pause-options"><button type="button">I’ll leave it here</button><button type="button">I want to clarify</button></div>
          </div>
          <p class="space" hidden role="status">Give them the space they asked for. Keep this reflection private unless they reopen the conversation.</p>
          <p class="leave" hidden role="status">You can leave this unanswered. Nothing was sent.</p>
          <div class="reply-area" hidden>
            <div class="suggestion"><strong>One way to clarify</strong><p class="wording"></p>
              <button type="button" class="use">Use this wording</button></div>
            <div class="own-guide" hidden>
              <strong>Three beats for a calm clarification</strong>
              <ul>
                <li>Name what you actually meant in one plain sentence—skip the apology spiral.</li>
                <li>State one concrete next step or boundary.</li>
                <li>Stop once it’s clear. You don’t need to manage their reaction.</li>
              </ul>
              <p class="own-starter">${ownStarter}</p>
              <button type="button" class="use-own">Use this starter</button>
            </div>
            <label for="${uid}-clarify">My clarification</label>
            <textarea id="${uid}-clarify" rows="4" autocomplete="off" data-personal placeholder="When I said … I meant … How did that sound to you?"></textarea>
            <button class="copy" type="button" disabled>Copy my reply</button><small role="status"></small>
          </div>
      </div>
      <small>Your words stay on this page. Copy only what you want to keep before leaving.</small>
      <button type="button" class="clear">Start fresh</button>
      <div class="confirm" hidden><p>Clear my words and start again?</p><button type="button">Keep writing</button><button type="button">Clear my words</button></div>
    </div>
  </details>`;
  host.querySelectorAll<HTMLDetailsElement>('details').forEach((details) => {
    const summary = details.querySelector<HTMLElement>(':scope > summary');
    if (!summary) return;
    summary.setAttribute('aria-expanded', String(details.open));
    details.addEventListener('toggle', () => {
      summary.setAttribute('aria-expanded', String(details.open));
    });
  });
  const get = <T extends HTMLElement = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const draft = get<HTMLTextAreaElement>('.reply-area textarea');
  const copy = get<HTMLButtonElement>('.copy');
  const status = get('.reply-area small');
  const drafts = new Map<string, string>();
  let scene = -1,
    intent = -1,
    next = -1,
    pause = -1;
  const key = () => scene + '-' + intent;
  // Journal readers can change the source even while the response is collapsed.
  if (host.hasAttribute('data-own-first')) {
    get('.own-words').addEventListener('input', event => {
      if (event.target instanceof Element && event.target.closest('.private-note')) return;
      const id = momentsList.length + '-0';
      const previous = drafts.get(id);
      if (!previous) return;
      drafts.delete(id);
      if (key() === id) {
        draft.value = '';
        sync();
      }
      host.dispatchEvent(new CustomEvent('earlier-reply', { detail: previous }));
    });
  }
  function options(name: string, select: (i: number) => void) {
    const buttons = Array.from(
      host.querySelectorAll<HTMLButtonElement>('.' + name + '-options button'),
    );
    buttons.forEach(
      (button, i) =>
        (button.onclick = () => {
          select(i);
          render();
        }),
    );
    return (index: number) =>
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  }
  const moments = options('moment', (i) => {
    if (i === scene) return;
    scene = i;
    intent = i === momentsList.length ? 0 : -1;
    if (next !== 2) next = -1;
    pause = -1;
  });
  const meanings = options('intent', (i) => {
    intent = i;
  });
  const outcomes = options('next', (i) => {
    next = i;
    pause = -1;
  });
  const pauses = options('pause', (i) => {
    pause = i;
  });
  const canCopy = () =>
    scene >= 0 &&
    intent >= 0 &&
    (next === 0 || (next === 1 && pause === 1)) &&
    !!draft.value.trim();
  function sync() {
    copy.disabled = !canCopy();
    status.textContent = '';
    get('.use').hidden = !!draft.value;
    get('.use-own').hidden = host.hasAttribute('data-own-first') || !!draft.value;
  }
  function render() {
    const example = momentsList[scene];
    moments(scene);
    meanings(intent);
    outcomes(next);
    pauses(pause);
    get('.moment-body').hidden = scene < 0;
    get('.own-words').hidden = !!example;
    get('.preset-words').hidden = !example;
    get('.text-reading').textContent = example?.[2] || '';
    host
      .querySelectorAll('.intent-options button')
      .forEach((el, i) => (el.textContent = example?.[3 + 2 * i] || ''));
    const bridge = get('.scene-bridge');
    bridge.hidden = scene < 0;
    bridge.textContent = scene >= 0 ? bridges[scene] || '' : '';
    get('.check').hidden = intent < 0;
    get('.pause').hidden = next !== 1;
    get('.space').hidden = next !== 2;
    get('.leave').hidden = next !== 1 || pause !== 0;
    const reply = intent >= 0 && (next === 0 || (next === 1 && pause === 1));
    get('.reply-area').hidden = !reply;
    get('.suggestion').hidden = !example;
    get('.own-guide').hidden = !!example;
    get('.wording').textContent = reply && example ? example[4 + intent * 2] : '';
    draft.value = reply ? drafts.get(key()) || '' : '';
    const privateOnly = next === 2 || (next === 1 && pause !== 1);
    get('.sign-example').hidden = privateOnly;
    get('.tone-check').hidden = privateOnly;
    if (privateOnly) get('.mirror-status').textContent = '';
    sync();
  }
  draft.oninput = () => {
    drafts.set(key(), draft.value);
    sync();
  };
  get('.use').onclick = () => {
    if (draft.value || get('.reply-area').hidden) return;
    draft.value = get('.wording').textContent || '';
    drafts.set(key(), draft.value);
    sync();
    draft.focus();
  };
  get('.use-own').onclick = () => {
    if (draft.value || get('.reply-area').hidden) return;
    draft.value = get('.own-starter').textContent || ownStarter;
    drafts.set(key(), draft.value);
    sync();
    draft.focus();
  };
  copy.onclick = async () => {
    if (!canCopy()) return;
    const value = draft.value;
    try {
      await navigator.clipboard.writeText(value);
      if (canCopy() && draft.value === value) status.textContent = 'Reply copied';
    } catch {
      if (canCopy() && draft.value === value) {
        draft.select();
        status.textContent = 'Use Copy on your device';
      }
    }
  };
  get('.clear').onclick = () => {
    get('.confirm').hidden = false;
    get('.confirm button').focus();
  };
  get('.confirm button').onclick = () => {
    get('.confirm').hidden = true;
    get('.clear').focus();
  };
  get('.confirm button:last-child').onclick = () => {
    drafts.clear();
    host.querySelectorAll('textarea').forEach((f) => (f.value = ''));
    scene = intent = next = pause = -1;
    get('.confirm').hidden = true;
    render();
    get('.moment-options button').focus();
  };
  let activeSign = -1;
  function showSign(index: number) {
    if (choose) get<HTMLSelectElement>('select').value = index < 0 ? '' : String(index);
    get('.sign-reading').hidden = !(Number.isInteger(index) && index >= 0 && index < 12);
    if (get('.sign-reading').hidden) {
      activeSign = -1;
      return;
    }
    activeSign = index;
    const { core, internals, exterior } = getArchetypeByCore(index);
    const mirror = getPoliteAmbiguityMirror(index);
    const roleRows = [
      [core.name, intentions[core.index]],
      [internals[0].name, balanceQuestions[internals[0].index]],
      [internals[1].name, balanceQuestions[internals[1].index]],
      [exterior.name, exteriorLandings[exterior.index]],
    ] as const;
    host.querySelectorAll('[data-role]').forEach((row, i) => {
      const title = document.createElement('b');
      title.textContent = roleRows[i][0];
      const line = document.createElement('span');
      line.textContent = roleRows[i][1];
      row.replaceChildren(title, line);
    });
    get('.sign-question').textContent = reflections[index];
    get('[data-soft]').textContent = mirror.tooSoft;
    get('[data-sharp]').textContent = mirror.tooSharp;
    get('[data-polite]').textContent = mirror.politeLine;
    get('[data-clean]').textContent = mirror.cleanRewrite;
    get('.mirror-status').textContent = '';
    get('[data-example]').textContent = examples[index];
    if (choose)
      get<HTMLAnchorElement>('.sign-reading a').href = '/signs/' + core.name.toLowerCase() + '/';
  }
  get<HTMLButtonElement>('.copy-mirror').onclick = async () => {
    if (activeSign < 0) return;
    const summary = formatFourSignTakeaway(activeSign, translate);
    const mirrorStatus = get('.mirror-status');
    try {
      await navigator.clipboard.writeText(summary);
      mirrorStatus.textContent =
        'Copied 4-sign takeaway — none of your private notes were included.';
    } catch {
      mirrorStatus.textContent = 'Use Copy on your device';
    }
  };
  if (choose) {
    const picker = get<HTMLSelectElement>('select');
    intentions.forEach((_, i) =>
      picker.add(new Option(getArchetypeByCore(i).core.name, String(i))),
    );
    picker.onchange = () => showSign(picker.value === '' ? -1 : Number(picker.value));
  }
  mounted.set(host, (index) => {
    if (!journal || activeSign < 0) showSign(index);
  });
  showSign(initial);
  render();
}
