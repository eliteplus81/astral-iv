import { t } from '../src/locale';
import { compare, messages, refusalPlan, replyIssue, type Comparison } from './compare';
import { localText } from './intent';
type Choice = [string, ...string[]];
type Path = {
  goal: Choice;
  first: Choice;
  second: Choice;
  outcome: (a: number, b: number, c: number, task?: string) => [string, string, string];
  link: [string, string];
};
const paths: Record<string, Path> = {
  chores: {
    goal: ['What needs to change?', 'Finish on time', 'A fair split', 'Fewer arguments'],
    first: ['What have you both agreed to?', 'We haven’t set a rule', 'We agreed, but it slips'],
    second: [
      'What feels possible right now?',
      'We can talk now',
      'Too tense or busy',
      'They won’t take turns',
    ],
    outcome: (g, a, b, task) => {
      const cleanTask = task ? task.trim().replace(/[.!?]+$/, '') : '';
      const aboutWord = localText('About', 'Sobre', 'Sobre', 'À propos de', 'Sobre');
      const taskLead = cleanTask ? `${aboutWord} ${cleanTask.charAt(0).toLowerCase() + cleanTask.slice(1)} — ` : '';
      const need = [
        t('I’d like us to get this done on time.'),
        t('I’d like us to share the work fairly.'),
        t('I’d like us to talk this through without arguing.'),
      ][g];
      if (b === 2) {
        return [
          t('Stop negotiating turns they already refused. State what you will cover and hold a boundary you control yourself.'),
          taskLead +
            need +
            ' ' +
            t(
              'Since taking turns isn’t working, I’ll handle my own share and stop tracking the rest. If you want to divide this differently later, let me know what you’re taking on.',
            ),
          t(
            'Self-controlled next step: do only the part you named, stop sending reminders, and let the unfinished part stay with them.',
          ),
        ];
      }
      const question = [
        t('Can we agree on who will do it and when?'),
        t('When would be a good time to talk it over?'),
      ][b];
      return [
        b === 1
          ? t('Ask for a time to talk before dividing the work.')
          : t('Agree on who will handle the task and when.'),
        [
          taskLead + need,
          a
            ? t('We’ve tried one way and it’s been hard to keep up.')
            : t('We haven’t decided who does what yet.'),
          question,
        ].join(' '),
        b === 1
          ? t(
              'Wait for a calmer moment before working out the details. If they still won’t engage, switch to a boundary you can keep on your own.',
            )
          : t(
              'Check that you both know what you agreed to do and when to check back. If they refuse or it slips again, switch to handling only your own share without chasing reminders.',
            ),
      ];
    },
    link: ['aquarius-exterior', 'How to share an uneven workload'],
  },
  trust: {
    goal: [
      'What do you want to take responsibility for?',
      'Shared a secret',
      'Broke a promise',
      'Spoke hurtfully',
    ],
    first: ['What can you put right?', 'I can act now', 'I took that step', 'I’m not sure yet'],
    second: [
      'What have they asked for?',
      'They’re willing to talk',
      'I don’t know yet',
      'They want space',
    ],
    outcome: (g, a, b) => {
      const admission = [
        t('I shared something you told me in confidence without asking you.'),
        t('I didn’t keep my promise.'),
        t('What I said was hurtful.'),
      ][g];
      const repair =
        [
          [
            t(
              'If I can limit the spread of what I shared without repeating it, I will.',
            ),
            t('I’ve taken a step to protect your privacy.'),
          ],
          [
            t('I’ll cover the part I still can and confirm what’s left today.'),
            t('I’ve taken a step to put it right.'),
          ],
          [
            t('I’ll correct what I said without blaming you.'),
            t('I’ve taken a step to make amends.'),
          ],
        ][g][a] || t('I’ll check what I can put right before I make any promises.');
      return [
        b === 2
          ? t('Keep this as a private plan. Respect their request for space.')
          : t('Name your action, own the harm and leave them free to respond in their own time.'),
        b === 2
          ? t('I won’t contact them while they’ve asked for space. ') +
            (g === 0 && a === 0
              ? t(
                  'I’ll keep the details private and wait for their lead about contacting anyone else.',
                )
              : repair) +
            t(' If they reopen the conversation, I’ll apologize and listen.')
          : admission +
            t(' I was wrong. I’m sorry I hurt you. ') +
            repair +
            ' ' +
            [
              t('Next time I’ll ask before sharing anything personal.'),
              t('I’ll tell you early if I can’t follow through.'),
              t('I’ll pause before speaking when I’m upset.'),
            ][g] +
            ' ' +
            (b
              ? t('You don’t owe me a reply.')
              : t('I’m ready to listen if you want to tell me how this affected you.')),
        g === 0
          ? t(
              'Avoid repeating the private details in your apology. Follow through quietly and leave forgiveness on their timetable.',
            )
          : t('Follow through on what you offered even if they decline to talk or don’t reply. Let them decide when they want to talk again.'),
      ];
    },
    link: ['understanding-other-people', 'How to listen without assuming'],
  },
  event: {
    goal: [
      'What do you want to keep on track?',
      'A park cleanup',
      'An outdoor gathering',
      'A volunteer shift',
    ],
    first: [
      'Can the event go ahead as planned?',
      'Still uncertain',
      'Venue unavailable',
      'All plans confirmed',
    ],
    second: [
      'When do people need an answer?',
      'Right now',
      'By 7 pm tonight',
      'Choose another deadline',
    ],
    outcome: (g, a, b, custom) => {
      const cutoff = b === 2 ? custom : t('7 pm tonight');
      const event = [t('park cleanup'), t('outdoor gathering'), t('volunteer shift')][g];
      const pause = a === 1 || (!a && !b),
        waiting = !a && b;
      const message = pause
        ? t('We’re postponing the ') +
          event +
          (a === 1
            ? t(' because the venue is unavailable.')
            : t(' because we can’t confirm the arrangements in time.')) +
          t(' Please take it off your calendar. I’ll share an update when I have one.')
        : waiting
          ? t('The ') +
            event +
            t(' is on hold. I’ll confirm here by ') +
            cutoff +
            t(
              ' after checking the outstanding details. If I can’t confirm by then, we’ll postpone. Please hold off on any new arrangements.',
            )
          : t('The ') +
            event +
            t(
              ' is going ahead as arranged. If anything changes, I’ll update this group before people set out.',
            );
      return [
        waiting
          ? t('Check that your update will reach people before they need to leave.')
          : pause
            ? t('Give everyone a definite answer and explain how you’ll update them.')
            : t('Confirm what is settled and give people a way to opt out.'),
        message + t(' Thank you for your flexibility.'),
        t(
          'Check the organizer’s guidance, forecast and venue status yourself. Edit the times before sending. Reach anyone who might miss the group message.',
        ),
      ];
    },
    link: ['the-tempo-flip', 'What the change in pace means in daily life'],
  },
  capacity: {
    goal: [
      'What do you want to protect?',
      'My evenings and focus',
      'Quality on my current commitments',
      'Clear ownership on the team',
    ],
    first: [
      'What did your earlier message imply?',
      'I sounded more available than I am',
      'I haven’t replied yet',
      'I already offered a quick look',
    ],
    second: [
      'What can you realistically offer?',
      'A smaller piece with a clear deadline',
      'Nothing this week—maybe next week',
      'Feedback only, not execution',
    ],
    outcome: (g, a, b) => {
      const opener = [
        t('Quick clarity so I don’t overpromise:'),
        t('Thanks for thinking of me on this.'),
        t('To keep the scope clear after my last note:'),
      ][a];
      const offer = [
        t(' I can take the first pass tomorrow by noon, and I’ll leave the final wrap-up with you.'),
        t(' I’m at capacity this week, so I won’t be able to jump in before Monday.'),
        t(' I can leave quick comments on the draft, and I’ll leave the revisions on your plate.'),
      ][b];
      const priority = [
        t('Protecting my focus hours keeps my commitments reliable.'),
        t('I want to deliver cleanly on what is already on my list.'),
        t('Naming who owns the next step avoids dropped balls for both of us.'),
      ][g];
      return [
        b === 1
          ? t('Decline cleanly without over-apologizing, and state when you could revisit.')
          : t('Name the exact boundary, timing, and what stays with the other person.'),
        opener + offer,
        priority +
          t(
            ' Keep the message brief—one clear boundary lands better than three paragraphs of apology. If they push back, ask which current task they want moved rather than absorbing extra hours yourself.',
          ),
      ];
    },
    link: ['disagree-without-leaving-it-open', 'Disagree without leaving the terms open'],
  },
};
export function stripPlannerHeading(text: string): string {
  return text.replace(/^\s*[^\n.!?]{1,80}\n\n+/, '').trim();
}

export function needsApologyActionCheck(text: string): boolean {
  const s = (text || '').trim();
  if (!s) return false;
  const hasApology = /\b(?:sorry|apologi[sz]|was wrong|hurtful|my mistake|desculpa|errei|errado|perd[oó]n|lo siento|désolée?|pardon|j['’]ai eu tort)\b/iu.test(s);
  if (!hasApology) return false;
  if (/\b(?:before i make any promises|antes de fazer promessas|avant de promettre|antes de prometer)\b/iu.test(s)) return false;
  return /\b(?:i['’]ve taken a step|i took|i['’]m taking care of|i['’]ll cover|i['’]ll correct|limit the spread|put it right|protect your privacy|make amends|tomei um passo|tomei uma medida|já tratei|estou a tratar|estou cuidando|vou cobrir|vou corrigir|j['’]ai pris une mesure|je vais réparer|je vais corriger|he dado un paso|voy a corregir|me encargo hoy)\b/iu.test(s);
}

export function suggestPath(phrase: string) {
  if (/\b(say no|saying no|decline|turn down|refuse|can t cover)\b/.test(phrase)) return 'decline';
  if (/\b(slack|after hours|capacity|bandwidth|overcommitted|extra work|boundary|scope creep|take on more)\b/.test(phrase))
    return 'capacity';
  if (
    phrase === 'repair' ||
    /\b(apolog\w*|trust|sorry|amends|betray\w*|confid(?:ed|ence|ential\w*)|gossip\w*|secret\w*|forgiv\w*|broken trust|broke\w* .*trust|repair trust|rebuild\w* trust|hurt someone|shared private|breach of trust)\b/.test(
      phrase,
    )
  )
    return 'trust';
  if (
    /\b(roommates?|housemates?|flatmates?|chores?|dishes|dishwashing|sink|washing up|housework|arguments?|cleaning up|shared kitchen)\b/.test(
      phrase,
    )
  )
    return 'chores';
  if (
    /\b(postpon\w*|rain\w*|weather|cleanup|clean up day|volunteers?|outdoor\w*|event\w*|reschedule\w*|forecast)\b/.test(
      phrase,
    )
  )
    return 'event';
  return '';
}

const picker = document.querySelector<HTMLSelectElement>('#situation');
if (picker) {
  const selector = picker;
  const get = (id: string) => document.getElementById(id)!;
  const draft = get('next-action') as HTMLTextAreaElement;
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]')!;
  const status = get('plan-status');
  const suggestion = get('suggestion');
  const revision = get('revision');
  const add = revision.querySelector('button')!;
  const privacy = status.textContent!;
  const noteKeys = ['step', 'fallback'] as const;
  type Note = (typeof noteKeys)[number];
  type Session = {
    starter?: string;
    recommendation?: string;
    notes?: Partial<Record<Note, 'review' | 'omit'>>;
    rebuild?: boolean;
    answers: string[];
    edited: boolean;
    text: string;
    stale: boolean;
    undo?: string;
    pending?: string;
    archived?: string;
  };
  const sessions = new Map<string, Session>();
  // Store only the current entry, never a URL parameter or a shared profile.
  function remember() {
    if (!state || document.documentElement.hasAttribute('data-restarting')) return;
    try {
      history.replaceState(
        { ...history.state, plan: { id: location.hash.slice(1) || 'own', session: state } },
        '',
      );
    } catch {
      /* History may be unavailable in private browsing. */
    }
  }
  let pendingSave: number | undefined;
  function queueSave() {
    window.clearTimeout(pendingSave);
    pendingSave = window.setTimeout(remember, 200);
  }
  window.addEventListener('pagehide', remember);
  // Some browsers take the reload snapshot before pagehide fires.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) remember();
  });
  // The on-screen keyboard can reduce the visual viewport without changing layout height.
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', () => {
    const field = document.activeElement;
    if (
      !field?.matches('.planner input,.planner textarea,.planner select') ||
      viewport.height >= window.innerHeight - 75
    )
      return;
    const bounds = field.getBoundingClientRect();
    const delta = bounds.bottom - (viewport.offsetTop + viewport.height - 18);
    if (delta > 0) window.scrollBy({ top: delta, behavior: 'instant' });
  });
  document.addEventListener(
    'click',
    (e) => {
      if (e.target instanceof Element && e.target.closest('a')) remember();
    },
    true,
  );
  function restoreEntry() {
    const saved = history.state?.plan;
    if (saved && saved.id === (location.hash.slice(1) || 'own'))
      sessions.set(saved.id, saved.session);
    render();
  }
  let state: Session;
  let suggested = '';
  const ownCore = get('own-core'),
    ownChecks = get('own-checks');
  // Keep the history schema stable as form controls move.
  const fieldsById = (ids: string) =>
    ids
      .split(' ')
      .map((id) => get(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement);
  const ownFields = fieldsById(
    'goal first second benefit prefer limit feasible method reply capacity measure when accept deadline fallback stance step scheduleOwner reminderOwner',
  );
  const quickFields = fieldsById('request deadline fallback when');
  const tones = Array.from(document.querySelectorAll<HTMLInputElement>('#no-lines input'));
  const sentences = tones.map((input) => input.parentElement!.textContent!.trim());
  let quick = false,
    issue = '';
  const sendCopy = get('copy-reply') as HTMLButtonElement;
  const agrees = get('agrees') as HTMLInputElement;
  const contactCheck = get('check-reply');

  let currentReply = '';

  const select = (id: string) => get(id) as HTMLSelectElement;
  const keep = get('keep'),
    undo = get('undo');
  const reply = get('reply') as HTMLTextAreaElement;
  const stance = select('stance');
  let lastStance = '';
  const noContact = () => selector.value === 'trust' && state.answers[2] === '2';
  const aside = get('set-aside') as HTMLDetailsElement;
  const warning = get('stale');
  const defaultWarning = warning.textContent;
  const replaceLabel = add.textContent;
  const needsReview = () => noteKeys.some((k) => state.notes?.[k] === 'review');
  const accurate = get('repair-accurate') as HTMLInputElement;
  accurate.onchange = () => refresh(false);
  const refresh = (resetConfirmation = true) => {
    if (resetConfirmation) agrees.checked = false;
    const check = !!currentReply && !!suggested && !issue;
    get('mismatch').textContent = issue;
    get('mismatch').hidden = !issue;
    get('approval').hidden = quick;
    get('chosen-action').hidden = quick;
    contactCheck.hidden = quick || !check;
    sendCopy.hidden = !check;
    get('quick-status').textContent = 'Copies your selected line straight to your clipboard.';
    get('chosen-action').textContent = check
      ? get('outcome').textContent || 'Review your decision'
      : '';
    get('outgoing').textContent = check ? currentReply : '';

    const incomplete = !suggested;
    const space = noContact();
    const resultHeading = document.getElementById('result-heading');
    if (resultHeading) {
      resultHeading.textContent = space
        ? localText(
            'Step 3 · Your private plan (do not send)',
            'Passo 3 · O teu plano privado (não enviar)',
            'Passo 3 · Seu plano privado (não enviar)',
            'Étape 3 · Ton plan privé (ne pas envoyer)',
            'Paso 3 · Tu plan privado (no enviar)',
          )
        : !Object.hasOwn(paths, selector.value) && !check
          ? localText(
              'Step 3 · Your private decision & backup plan',
              'Passo 3 · A tua decisão privada e plano de recurso',
              'Passo 3 · Sua decisão privada e plano reserva',
              'Étape 3 · Ta décision privée et plan de secours',
              'Paso 3 · Tu decisión privada y plan de respaldo',
            )
          : t('Step 3 · Your ready-to-send reply & backup plan');
    }
    const reviewing = space && state.pending !== undefined;
    warning.hidden = !state.stale;
    warning.textContent = reviewing
      ? 'They asked for space. Keep the old draft separately or replace it. Only the private plan can be copied.'
      : defaultWarning;
    aside.hidden = !space || (!reviewing && state.archived === undefined);
    aside.open = reviewing;
    aside.querySelector('p')!.textContent = space ? (state.pending ?? state.archived ?? '') : '';
    keep.textContent = space ? 'Keep old draft separately' : 'Keep my version';
    add.textContent = space ? 'Replace old draft' : replaceLabel;
    // A previous private draft cannot stand in for a new, separately confirmed message.
    keep.hidden = !state.stale || incomplete || check || !!state.rebuild;
    if (state.rebuild && state.stale)
      warning.textContent =
        'Your edited draft belongs to an earlier plan. Compare it and use the updated plan before copying.';
    undo.hidden = state.undo === undefined;
    const repair = selector.value === 'trust' && !space && !incomplete && needsApologyActionCheck(draft.value);
    get('repair-check').hidden = !repair;
    if (resetConfirmation) accurate.checked = false;
    const needsConfirmation = (check && !quick && !agrees.checked) || (repair && !accurate.checked);
    copy.disabled =
      needsReview() ||
      !draft.value.trim() ||
      state.stale ||
      incomplete ||
      needsConfirmation ||
      !!issue;
    sendCopy.disabled = !check || copy.disabled;

    suggestion.hidden = !suggested || (!reviewing && draft.value === suggested);
    suggestion.textContent = reviewing || state.edited ? 'Compare with new plan' : 'Restore plan';
    revision.hidden = true;
    suggestion.setAttribute('aria-expanded', 'false');
    status.textContent =
      (repair && !accurate.checked ? 'Before copying, check that the action you describe is true.' : '') || issue ||
      (incomplete
        ? 'Finish the checks before copying your plan.'
        : needsConfirmation
          ? 'Confirm your decision and reply above. Copy reply includes only the message.'
          : needsReview()
            ? 'Review the earlier notes above before copying.'
            : privacy);
    queueSave();
  };
  agrees.onchange = () => refresh(false);
  draft.oninput = () => {
    state.edited = draft.value !== suggested;
    state.stale = state.edited && (state.stale || !!currentReply);
    state.text = draft.value;
    state.undo = undefined;
    refresh();
  };
  suggestion.onclick = () => {
    revision.hidden = !revision.hidden;
    revision.querySelector('p')!.textContent = suggested;
    suggestion.setAttribute('aria-expanded', String(!revision.hidden));
    if (!revision.hidden) revision.scrollIntoView({ block: 'nearest' });
  };
  add.onclick = () => {
    state.undo = noContact() ? state.pending : draft.value;
    state.pending = undefined;
    state.text = draft.value = suggested;
    state.edited = state.stale = false;
    state.rebuild = false;
    if (!Object.hasOwn(paths, selector.value) && select('method').value === 'once')
      draft.readOnly = true;
    refresh();
    remember();
    draft.focus();
  };
  undo.onclick = () => {
    if (state.undo === undefined) return;
    if (noContact()) {
      state.pending = state.undo;
      state.undo = undefined;
      state.stale = true;
      refresh();
      remember();
      return;
    }
    draft.value = state.text = state.undo;
    state.undo = undefined;
    state.edited = state.stale = true;
    if (state.recommendation) state.rebuild = true;
    draft.readOnly = false;
    refresh();
    remember();
  };
  keep.onclick = () => {
    if (noContact()) {
      if (state.pending === undefined) return;
      state.archived = state.pending;
      state.pending = undefined;
      state.undo = undefined;
    }
    state.stale = false;
    refresh();
    remember();
  };
  sendCopy.onclick = async () => {
    if (!currentReply || (!quick && !agrees.checked) || sendCopy.disabled) return;
    remember();
    try {
      await navigator.clipboard.writeText(currentReply);
      (quick ? get('quick-status') : status).textContent = 'Reply copied.';
    } catch {
      const field = quick ? tones.find((t) => t.checked)!.parentElement! : reply;
      if (field === reply) {
        get('workshop').classList.remove('reviewing');
        reply.focus();
        reply.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(field.lastChild!);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      (quick ? get('quick-status') : status).textContent =
        'Reply selected. Use Copy on your device.';
    }
  };
  copy.onclick = async () => {
    if (copy.disabled || needsReview() || state.stale || !suggested) return;
    const raw = noContact() ? suggested : draft.value;
    if (noContact() && (state.pending !== undefined || draft.value !== raw)) return;
    const value = Object.hasOwn(paths, selector.value) && !noContact() ? stripPlannerHeading(raw) : raw;
    remember();
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = Object.hasOwn(paths, selector.value) && !noContact()
        ? 'Reply copied.'
        : 'Copied. You can paste your plan into your notes.';
    } catch {
      draft.select();
      status.textContent = 'Text selected. Use Copy on your device.';
    }
  };
  get('view-result').onclick = () => {
    const missing = ownFields.find(
      (f) => ['goal', 'first', 'prefer', 'feasible'].includes(f.id) && !f.value.trim(),
    );
    const target = missing || (!suggested && get('tradeoff').hidden ? select('second') : null);
    if (issue) {
      const extra = stance.closest('details');
      if (extra) extra.open=true;
      (stance.value && !reply.value.trim() ? reply : stance).focus();
      return;
    }
    const presetMissing = document.querySelector<HTMLSelectElement>(
      '#decision-fields:not([hidden]) #motive select:invalid,#decision-fields:not([hidden]) #weigh select:invalid,#event-time:invalid',
    );
    if (presetMissing) {
      presetMissing.focus();
      return;
    }
    if (!quick && !Object.hasOwn(paths, selector.value) && target) {
      if (target.id === 'second') get('workshop').dataset.part = 'options';
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'center' });
      return;
    }
    get('workshop').classList.add('reviewing');
    get('result').focus({ preventScroll: true });
    get('result').scrollIntoView({ block: 'start' });
  };
  function render() {
    const id = location.hash.slice(1);
    const path = Object.hasOwn(paths, id) ? paths[id] : undefined;
    selector.value = path || id === 'decline' ? id : 'own';
    state = sessions.get(selector.value) ?? { answers: [], text: '', edited: false, stale: false };
    sessions.set(selector.value, state);
    quick = id === 'decline' && state.answers.length < 10;
    if (quick) {
      state.edited = false;
      state.stale = false;
      state.rebuild = false;
    }
    get('quick-no').hidden = !quick;
    get(quick ? 'quick-tools' : 'result-tools').prepend(sendCopy);
    const titleMap: Record<string, [string, string]> = {
      decline: [
        'Say no without over-explaining',
        'Hold your boundary cleanly without guilt—pick a steady line and copy it ready to send.',
      ],
      capacity: [
        'Protect your energy when stretched thin',
        'Copy a clear bandwidth limit right away, or build a self-controlled backup step.',
      ],
      trust: [
        'Repair trust cleanly, on their timeline',
        'Own what happened without begging or defending—leave with a grounded apology they can answer freely.',
      ],
      chores: [
        'Set a fair boundary at home',
        'End silent resentment—define a workable split or lock in a boundary you control yourself.',
      ],
      own: [
        'Untangle a hard choice',
        'Weigh what each option truly costs in time and energy, then leave with one clear decision and backup step.',
      ],
    };
    const [headTitle, headSub] = titleMap[selector.value] || [
      'Work through a decision',
      'Weigh real time, energy, and trade-offs—and leave with one steady reply plus a backup step you fully control.',
    ];
    get('planner-title').textContent = t(headTitle);
    get('planner-title').nextElementSibling!.textContent = t(headSub);

    // Instant-relief copyable starter cards for capacity & trust so overwhelmed users get immediate words
    const starterHost = get('preset-starters');
    const starterLines: Record<string, string[]> = {
      capacity: [
        'I’m at capacity this week, so I won’t be able to take this on.',
        'I want to give my current commitments real focus—I can revisit this next week.',
        'I can leave quick comments by Thursday, though I can’t own the full handoff.',
      ],
      trust: [
        'I didn’t keep my promise and I’m sorry I hurt you. I’m taking care of my part today—you don’t owe me a reply.',
        'What I said earlier was hurtful. I was wrong, and I’m ready to listen whenever you’re open to talking.',
      ],
    };
    const presetStarters = starterLines[selector.value];
    starterHost.replaceChildren();
    starterHost.hidden = !presetStarters;
    if (presetStarters) {
      const heading = document.createElement('strong');
      heading.textContent = t('Tap a starter line:');
      starterHost.append(heading);
      const grid = document.createElement('div');
      grid.className = 'starter-cards';
      for (const line of presetStarters) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'starter-card';
        b.textContent = t(line);
        b.onclick = () => {
          const textLine = t(line);
          draft.value = state.text = textLine;
          draft.readOnly = false;
          suggested = textLine;
          state.edited = true;
          state.stale = false;
          get('workshop').classList.add('reviewing');
          refresh(true);
          if (!copy.disabled) get('reason').textContent = t('Ready to copy — keeps your private notes to yourself.');
          get('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
        grid.append(b);
      }
      starterHost.append(grid);
    }
    get('decision-fields').hidden = quick;
    get('timing').hidden = !!path;
    get('step-box').hidden = quick || !!path;
    get('action-preview').hidden = true;
    get('note-review').hidden = true;
    get('workshop').classList.toggle('quick', quick);
    get('view-result').textContent = quick ? 'Review my private plan ↓' : 'Review my next step ↓';
    issue = '';
    draft.value = state.text;
    ownCore.hidden = ownChecks.hidden = get('outcome').hidden = !!path;
    get('tradeoff').hidden = true;
    get('reply-box').hidden = true;
    copy.textContent = 'Copy my plan';
    currentReply = '';
    if (!path) {
      (quick ? quickFields : ownFields).forEach((f, i) => {
        f.value = state.answers[i] ?? (f.id === 'method' ? 'trial' : '');
      });
      if (quick) {
        const active = state.answers[4] || '0';
        tones.forEach((t) => (t.checked = t.value === active));
      } else {
        if (state.answers[15] === undefined && reply.value)
          stance.value = Object.keys(messages).find((k) => messages[k] === reply.value) || 'own';
        if (state.starter && messages[stance.value] && reply.value === state.starter)
          state.starter = reply.value = t(messages[stance.value]);
        lastStance = stance.value;
      }
    }
    get('motive').replaceChildren();
    get('weigh').replaceChildren();
    const fields: (HTMLSelectElement | HTMLTextAreaElement | HTMLInputElement)[] = path
      ? []
      : quick
        ? quickFields
        : ownFields;
    if (path) {
      [path.goal, path.first, path.second].forEach(([title, ...options], i) => {
        const fieldId = `preset-${selector.value}-${i}`;
        const label = document.createElement('label');
        label.htmlFor = fieldId;
        label.textContent = title;
        const field = document.createElement('select');
        field.id = fieldId;
        field.required = true;
        field.add(new Option('Choose an answer', ''));
        options.forEach((o, j) => field.add(new Option(o, String(j))));
        if (state.answers[i] !== undefined) field.value = state.answers[i];

        fields.push(field);
        label.append(field);
        get(i ? 'weigh' : 'motive').append(label);
      });
    }
    if (id === 'event') {
      const label = document.createElement('label');
      label.id = 'event-time-box';
      label.textContent = 'When will you confirm?';
      const input = document.createElement('input');
      input.id = 'event-time';
      input.maxLength = 100;
      input.placeholder = 'Friday at 4 pm';
      input.value = state.answers[3] ?? '';
      fields.push(input);
      label.append(input);
      get('weigh').append(label);
    }
    if (id === 'chores') {
      const label = document.createElement('label');
      label.textContent = 'Which chore? (optional)';
      const task = document.createElement('input');
      task.id = 'chore';
      task.maxLength = 80;
      task.placeholder = 'Taking out the recycling';
      task.value = state.answers[3] ?? '';
      fields.push(task);
      label.append(task);
      get('motive').append(label);
    }
    function update(changed?: string) {
      if (!path && !quick && changed) {
        if (changed === 'reply') state.starter = undefined;
        if (changed === 'stance') {
          if (
            reply.value.trim() &&
            !Object.values(messages).some((line) => t(line) === reply.value) &&
            !confirm(t('Replace your written reply with the new response?'))
          ) {
            stance.value = lastStance;
            return;
          }
          state.starter = reply.value = t(messages[stance.value] ?? '');
          lastStance = stance.value;
        }
        if (
          [
            'prefer',
            'feasible',
            'goal',
            'first',
            'second',
            'limit',
            'benefit',
            'accept',
            'method',
          ].includes(changed)
        ) {
          if (Object.values(messages).some((line) => t(line) === reply.value)) reply.value = '';
          stance.value = lastStance = reply.value ? 'own' : '';
        }
        if (changed === 'scheduleOwner' || changed === 'reminderOwner') {
          select('prefer').value = select('feasible').value = select('accept').value = '';
        }
        // Never reuse an old judgment against different evidence.
        if (['goal', 'first', 'second', 'benefit'].includes(changed)) select('prefer').value = '';
        if (['first', 'second', 'limit'].includes(changed)) select('feasible').value = '';
        if (['first', 'second', 'goal', 'benefit', 'limit', 'prefer', 'feasible'].includes(changed))
          select('accept').value = '';
      }
      if (!path && !quick) {
        const inputs = ['goal','first','second'].map(id=>(get(id) as HTMLInputElement).value).join(' ');
        const shared = /\b(?:chores?|rota|rotations?|remind(?:er|ers|ing)?|housework|roommates?|flatmates?|roster|weekly cleaning|every (?:night|week|day)|shared kitchen|recycling|follow up|household|organis(?:e|ing) everyone|coordinat(?:ing|e)|tarefas?|escala|lembretes?|lembrar|rodízio|rodizio|limpeza|reciclagem|tâches?|ménage|colocation|rappels?|roulement|planning|rappeler|tareas?|recordatorios?|recordar|turnos?|limpieza|reciclaje|rotación)\b/iu.test(inputs);
        get('ownership').hidden=!shared;
        if (!shared) for (const name of ['scheduleOwner','reminderOwner']) (get(name) as HTMLInputElement).value='';
      }
      state.answers = fields.map((f) => f.value);
      let reason: string, text: string, follow: string;
      if (quick) {
        const tone = tones.find((t) => t.checked) ?? tones[0];
        state.answers.push(tone.value);
        currentReply = t(sentences[tones.indexOf(tone)]);
        text = refusalPlan(
          state.answers[0].trim(),
          currentReply,
          ...(state.answers.slice(1, 4).map((s) => s.trim()) as [string, string, string]),
        );
        reason = state.answers[2].trim()
          ? t('Your private plan includes your self-controlled fallback. Copy only the sentence above to reply.')
          : t(
              'Copy only the sentence above to reply. If they push back, repeat your answer once without adding extra reasons—add a fallback below for what you’ll do on your own.',
            );
        follow = '';
        get('outcome').textContent = t('Decline the request');
      } else if (path) {
        const [a, b, c] = state.answers.map(Number);
        const custom = id === 'event' && c === 2;
        if (id === 'event') {
          get('event-time-box').hidden = !custom;
          (get('event-time') as HTMLInputElement).required = custom;
        }
        [reason, text, follow] =
          custom && !state.answers[3].trim()
            ? ['Enter the date or time people can expect your answer.', '', '']
            : state.answers.slice(0, 3).includes('')
              ? ['Choose all three answers to see a draft based on your situation.', '', '']
              : path.outcome(a, b, c, state.answers[3]?.trim());
        get('draft-label').textContent =
          id === 'trust' && c === 2 ? 'Private plan · do not send' : 'Your editable draft';
        copy.textContent = id === 'trust' && c === 2 ? 'Copy my plan' : 'Copy reply';
      } else {
        const answers = Object.fromEntries(fields.map((f) => [f.id, f.value.trim()])) as Comparison;
        let result = compare(answers);
        const notes = (state.notes ??= {});
        const basis = result.recommendation;
        const changedPlan = ['scheduleOwner','reminderOwner','deadline'].includes(changed || '') ||
          (basis && state.recommendation && basis !== state.recommendation);
        for (const key of noteKeys) {
          if (!answers[key] || changed === key) delete notes[key];
          else if (changedPlan && notes[key] !== 'omit') notes[key] = 'review';
        }
        if (basis) state.recommendation = basis;
        if (state.edited && (changedPlan || needsReview() || changed === 'notes'))
          state.rebuild = true;
        const flagged = noteKeys.filter((k) => notes[k]);
        get('note-review').hidden = !basis || !flagged.length;
        get('note-title').textContent = needsReview()
          ? 'Your decision or deadline changed'
          : 'Left out of your plan';
        get('note-message').textContent = needsReview()
          ? 'Confirm, edit or leave out each earlier note before copying.'
          : 'These notes stay editable here. Confirm one to include it again.';
        get('omit-notes').hidden = flagged.length !== 2 || !needsReview();
        const resolve = () => {
          update('notes');
          remember();
          get(needsReview() ? 'note-title' : 'result').focus({ preventScroll: true });
        };
        get('omit-notes').onclick = () => {
          for (const k of flagged) notes[k] = 'omit';
          resolve();
        };
        for (const key of noteKeys) {
          const row = get('review-' + key);
          row.hidden = !notes[key];
          const control = (name: string) =>
            row.querySelector<HTMLButtonElement>('[data-note=' + name + ']')!;
          if (!notes[key]) continue;
          row.querySelector('p')!.textContent = answers[key]!;
          control('omit').hidden = notes[key] === 'omit';
          control('confirm').onclick = () => {
            delete notes[key];
            resolve();
          };
          control('omit').onclick = () => {
            notes[key] = 'omit';
            resolve();
          };
          control('edit').onclick = () => {
            const input = get(key) as HTMLInputElement;
            get('workshop').classList.remove('reviewing');
            const timing = input.closest('details');
            if (timing) timing.open = true;
            input.focus({ preventScroll: true });
            input.scrollIntoView({ block: 'center' });
            input.select();
          };
          answers[key] = '';
        }
        if (flagged.length) result = compare(answers);
        const preview = get('action-preview');
        preview.hidden = !result.text || !answers.step;
        preview.querySelector('strong')!.textContent = answers.deadline
          ? t('Act by ') + answers.deadline
          : 'My next action';
        preview.querySelector('span')!.textContent = answers.step || '';
        const once = answers.method === 'once';
        const choice = result.choice ?? '';
        currentReply = once && stance.value ? answers.reply || '' : '';
        issue = once ? replyIssue(choice, stance.value, currentReply) : '';
        get('wording').hidden = !stance.value;
        get('stance-note').textContent = choice
          ? 'Ready to copy whenever the wording feels like you.'
          : 'Accept and Decline become available when the checks settle a choice.';
        get('stance-label').textContent = choice
          ? t('What does “') + choice + t('” mean for your reply?')
          : t('How will you respond while deciding?');
        for (const option of Array.from(stance.options)) {
          option.disabled =
            ['yes', 'no'].includes(option.value) &&
            !!replyIssue(choice, option.value, messages[option.value]);
        }
        const a = answers.first || t('Option A'),
          b = answers.second || t('Wait for now');
        const short = (v: string) => (v.length > 24 ? v.slice(0, 22) + '…' : v);
        for (const key of ['prefer', 'feasible']) {
          const opts = select(key).options;
          for (const [id, name] of [
            ['a', a],
            ['b', b],
          ]) {
            const opt = Array.from(opts).find((o) => o.value === id)!;
            opt.textContent =
              (key === 'prefer' ? '' : t('Only ')) + id.toUpperCase() + ' · ' + short(name);
          }
        }
        const unresolved = result.conflict && !answers.accept;
        get('minimum').textContent =
          (answers.measure ? t('Your test — “') + answers.measure + '”. ' : '') +
          t('Is “') +
          (answers.feasible === 'a' ? a : b) +
          t('” good enough?');
        get('reply-box').hidden = answers.method !== 'once';
        copy.textContent = unresolved ? 'Copy comparison' : 'Copy my plan';
        get('tradeoff').hidden = !result.conflict;
        get('capacity-box').hidden = answers.method !== 'capacity';
        get('outcome').textContent = result.heading;
        reason = result.reason;
        text = issue ? '' : result.text;
        follow = result.follow;
      }
      if (!path) get('draft-label').textContent = 'Your private plan';
      get('reason').textContent = reason;
      get('follow').textContent = follow;
      suggested = text;
      // Old history entries can include a previously approved request to call.
      // Keep it outside the active plan even while a replacement is under review.
      if (noContact()) {
        if (state.edited && state.text.trim() && state.text !== text) state.pending = state.text;
        state.edited = false;
        state.stale = state.pending !== undefined;
      } else if (state.pending !== undefined) {
        state.archived = state.pending;
        state.pending = undefined;
        state.stale = false;
      }
      if (!state.edited) state.text = draft.value = text;
      else if (changed) state.stale = state.text !== text;
      if (changed) state.undo = undefined;
      draft.readOnly =
        noContact() ||
        quick ||
        (!path && select('method').value === 'once' && !state.edited) ||
        (!text && !state.edited);
      get('follow').hidden = quick;
      if (state.edited && currentReply && state.text !== text) state.stale = true;
      draft.placeholder = text
        ? 'Edit the plan in your own words.'
        : 'Your next step will appear here after both checks.';
      refresh();
    }
    if (quick)
      tones.forEach(
        (t) =>
          (t.onchange = () => {
            update('tone');
            remember();
          }),
      );
    fields.forEach((f) => {
      f.oninput = () => {
        update(f.id || 'preset');
        // Commit the first edit immediately and debounce subsequent keystrokes.
        if (!f.dataset.typing) remember();
        f.dataset.typing = 'true';
      };
      f.onblur = () => {
        delete f.dataset.typing;
        remember();
      };
      f.onchange = remember;
    });
    const link = get('further') as HTMLAnchorElement;
    link.href = '/' + (path?.link[0] || 'the-four-roles') + '/';
    link.textContent = (path?.link[1] || 'See the four roles in action') + ' →';
    update();
    get('workshop').hidden = false;
    get('workshop').dispatchEvent(new Event('plan-ready',{bubbles:true}));
  }
  selector.onchange = () => {
    window.clearTimeout(pendingSave);
    remember();
    location.hash = selector.value;
  };
  window.addEventListener('hashchange', restoreEntry);
  window.addEventListener('astral-language', render);
  // Initial rendering already restored this entry. A slow page load can finish
  // after the first edit, before its debounced history write has run.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restoreEntry();
  });
  const reset = get('reset-plan');
  reset.onclick = () => {
    if (!confirm(t('Clear the answers and draft for this situation in this history entry?')))
      return;
    sessions.delete(selector.value);
    render();
    remember();
    selector.focus();
  };
  // One-use handoff. Only a random token crosses the URL, never the reader's text.
  if (location.hash.startsWith('#from-')) {
    const token = location.hash.slice(6);
    history.replaceState(history.state, '', '#own');
    try {
      const data = JSON.parse(sessionStorage.getItem('journal.compare') || 'null');
      sessionStorage.removeItem('journal.compare');
      if (data?.token === token && Date.now() - data.time < 60000 && !history.state?.journalSpace) {
        const initial: Record<string,string> = { goal:data.goal, method:'trial' };
        get('workshop').dataset.fromMessage = 'true';
        sessions.set('own', { answers:ownFields.map(f => initial[f.id] || ''), text:'', edited:false, stale:false });
      }
    } catch { /* Storage unavailable. Leave the regular planner usable. */ }
  }
  restoreEntry();
  if (['#decline', '#capacity', '#trust', '#chores', '#own', '#event'].includes(location.hash)) {
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
  }
  if (sessions.has('own')) remember();
}
