import { earlierOffer, messageDraft, toneOptions, addressRecipient, repairOpening, urgentDraft, toneCue, withQuestion } from './reply';
import { conflict, isPersonal, needsCare } from './emotions';
import { t } from '../src/locale';
import { journalScenes as scenes } from '../src/replay';

// Preview only. Never treat the reader's guesses about another person as reply text.
function offerDraft(container: HTMLElement, goal: HTMLTextAreaElement, line: HTMLTextAreaElement,
  kind: () => 'clarify' | 'direct' | 'repair' | 'care' | 'facts') {
  const box = document.createElement('div');
  box.className = 'draft-bridge';
  box.hidden = true;
  box.innerHTML = `<div class="proposal"><strong>Your calmer draft, ready to shape</strong>
    <p data-personal translate="no"></p>
    <button type="button" class="question-toggle" aria-pressed="false">End with a question</button>
    <button type="button" class="use-version">Edit this version</button></div>
    <details><summary>What are the tradeoffs?</summary>
    <p>Carries your goal straight into the Planner to weigh your options.</p>
    <p role="alert" hidden></p><button type="button">Work through a decision</button></details>`;
  container.append(box);
  const proposal = box.querySelector<HTMLElement>('.proposal')!;
  const preview = proposal.querySelector('p')!;
  const question = proposal.querySelector<HTMLButtonElement>('.question-toggle')!;
  const warning = box.querySelector<HTMLElement>('[role=alert]')!;
  const decide = box.querySelector('details')!;
  const plan = decide.querySelector('button')!;
  const replay = !!line.closest('.reply-area');
  const transferText = document.createElement('blockquote');
  transferText.dataset.personal = '';
  transferText.translate = false;
  if (replay) {
    decide.querySelector('summary')!.textContent = 'Compare choices';
    decide.querySelector('p')!.textContent = 'Only the draft below becomes your starting goal. You’ll choose the options—kept privately in this tab.';
    warning.before(transferText);
    plan.textContent = 'Use the draft as a starting point';
  }
  const handoff = () => (replay ? line : goal).value.trim();
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'edit-current';
  edit.textContent = 'Edit reply';
  edit.onclick = () => {
    line.focus({ preventScroll:true });
    line.setSelectionRange(line.value.length, line.value.length);
    line.scrollIntoView({block:'center'});
  };
  if (line.closest('.own-reading')) line.closest('label')!.after(edit);
  else line.after(edit);
  const refresh = () => {
    const value = goal.value.trim();
    const mode = kind();
    box.hidden = !value || mode === 'facts';
    const base = mode === 'repair' ? t('I’m sorry my words hurt you.') :
      mode === 'care' ? value : messageDraft(value,t).line;
    const source = container.closest('.replay-panel')?.querySelector<HTMLTextAreaElement>('.own-words textarea')?.value || '';
    const option = withQuestion(base, source, t);
    question.textContent = question.getAttribute('aria-pressed') === 'true' ? t('Keep my wording') :
      option.startsWith(base) ? option.slice(base.length).replace(/^[. ]+/, '') : t('End with a question');
    question.hidden = mode === 'repair' || !option;
    const ask = !question.hidden && question.getAttribute('aria-pressed') === 'true';
    preview.textContent = ask ? option : base;
    proposal.hidden = !!line.value || box.hidden;
    decide.hidden = box.hidden || mode === 'care' || mode === 'repair' || container.hidden;
    transferText.textContent = handoff();
    plan.disabled = handoff().length > 160 || !handoff();
    warning.hidden = !plan.disabled;
    warning.textContent = plan.disabled ? 'Shorten your goal to 160 characters to take it into the planner.' : '';
  };
  question.onclick = () => {
    question.setAttribute('aria-pressed', String(question.getAttribute('aria-pressed') !== 'true'));
    refresh();
  };
  proposal.querySelector<HTMLButtonElement>('.use-version')!.onclick = () => {
    refresh();
    if (box.hidden || proposal.hidden || readFlag() || document.documentElement.classList.contains('keeping-space')) return;
    line.value = preview.textContent || '';
    line.dispatchEvent(new Event('input', { bubbles:true }));
    line.focus();
  };
  plan.onclick = () => {
    refresh();
    if (box.hidden || decide.hidden || plan.disabled || readFlag() || document.documentElement.classList.contains('keeping-space')) return;
    try {
      const token = crypto.randomUUID();
      sessionStorage.setItem('journal.compare', JSON.stringify({
        token, time:Date.now(), goal:handoff()
      }));
      location.assign('/plan/#from-' + token);
    } catch {
      warning.hidden = false;
      warning.textContent = 'Your browser blocked the transfer. Your words are still here.';
    }
  };
  goal.addEventListener('input', () => {
    question.setAttribute('aria-pressed','false');
    refresh();
  });
  line.addEventListener('input', refresh);
  window.addEventListener('astral-language', refresh);
  refresh();
  return refresh;
}

// A boundary follows the original browser history entry, including Back and reload.
const flag = 'journalSpace';
const replyActions = '.deadline-copy, .copy-line, .replay-panel .copy, .copy-mirror, .copy-portrait-mirror, #copy-draft, #copy-reply, [data-copy]';
function readFlag() {
  return history.state?.[flag] === true;
}
function setupArticleReplay(panel: HTMLElement, ownButton: HTMLButtonElement, own: HTMLElement,
  draft: HTMLTextAreaElement, locked: () => boolean) {
  const reading = document.querySelector<HTMLElement>('.own-reading');
  if (!reading) return;
  const [before, goal, other] = own.querySelectorAll('textarea');
  const add = (root: HTMLElement, title: string, action: () => void) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'into-replay';
    button.textContent = title;
    button.onclick = action;
    root.append(button);
    return button;
  };
  const use = (source: string, message: string) => {
    if (locked() || !message.trim()) return;
    if ([before, goal, other, draft].some(f => f.value.trim()) &&
      !confirm(t('Replace the current message and draft with this example?'))) return;
    panel.querySelector<HTMLButtonElement>('.confirm button:last-child')!.click();
    ownButton.click();
    before.value = source;
    goal.value = message;
    goal.dispatchEvent(new Event('input', { bubbles:true }));
    (panel as HTMLDetailsElement).open = true;
    panel.querySelector<HTMLButtonElement>('.more-outcomes button:last-child')!.click();
    draft.focus({preventScroll:true});
    draft.scrollIntoView({block:'center'});
  };
  const edit = document.querySelector<HTMLElement>('.scene-example .word-edit');
  if (edit && !location.pathname.includes('when-refining-delays-the-decision')) {
    add(edit, 'Try this rewrite', () => use(edit.querySelector('p')!.innerText,
      edit.querySelector('.edit-after p')!.textContent!));
  }
  for (const editor of document.querySelectorAll<HTMLElement>('.reply-editor')) {
    add(editor, 'Edit in Message Drafter', () => use(document.querySelector('.thread blockquote')!.textContent!,
      editor.querySelector('textarea')!.value));
  }
  const fields = reading.querySelectorAll('textarea');
  const transfer = add(reading, 'Copy my notes from above', () => {
    if (locked()) return;
    // Neither speculation nor a private note is a factual response from someone else.
    const values = [before.value, /weighing-two-perspectives|understanding-other-people/.test(location.pathname) ? '' : goal.value, '', draft.value];
    // Populate together, so an edited reply (or the decision to leave it blank)
    // cannot be replaced by an automatic suggestion when the goal changes.
    reading.dataset.transferring = 'true';
    try {
      fields.forEach((field, i) => {
        if (!field.value && values[i]) {
          field.value = values[i];
          field.dispatchEvent(new Event('input', { bubbles:true }));
        }
      });
    } finally {
      delete reading.dataset.transferring;
    }
    reading.querySelector<HTMLInputElement>('.write-actions input')!.checked = true;
    reading.querySelector<HTMLInputElement>('.write-actions input')!.dispatchEvent(new Event('input',{bubbles:true}));
    fields[0].focus();
  });
  reading.querySelector('h2')!.after(transfer);
  const update = () => {
    transfer.hidden = own.hidden || ![before,goal,draft].some(f=>f.value.trim()) || Array.from(fields).some(f=>f.value);
  };
  reading.addEventListener('input',update);
  reading.querySelector('.erase')!.addEventListener('click',update);
  panel.addEventListener('input',update);
  panel.addEventListener('click',update);
  update();
}

export function installConversation() {
  let locked = readFlag();
  const notice = document.createElement('aside');
  notice.className = 'space-notice';
  notice.hidden = true;
  notice.innerHTML = `<p role="status">They asked for space. Keep this conversation private. You can still work on a different one.</p>
    <details><summary>Start a different conversation</summary>
    <p>This clears the current page’s drafts and starts fresh. Leave the other conversation alone.</p>
    <button type="button">Clear and start fresh</button></details>`;
  document.querySelector('.masthead')?.after(notice);
  notice.querySelector('button')!.onclick = () => {
    document.documentElement.dataset.restarting = 'true';
    history.replaceState(null, '', location.pathname);
    document.querySelectorAll('textarea').forEach(f => f.value = '');
    location.reload();
  };
  const workshop = document.getElementById('workshop');
  if (workshop) {
    const restart = document.createElement('a');
    restart.href = '/#replay';
    restart.textContent = 'Start a different conversation';
    notice.querySelector('details')!.replaceWith(restart);
  }
  const independentPlan = () => {
    const situation = document.querySelector<HTMLSelectElement>('#situation')?.value;
    return !!workshop && !!situation && situation !== 'trust';
  };
  const trust = () => document.querySelector<HTMLSelectElement>('#preset-trust-2')?.value === '2';
  const article = document.querySelector<HTMLDetailsElement>('[data-space-path]');
  const exempt = (button: Element) => (independentPlan() && workshop?.contains(button)) ||
    button.matches('#result-tools [data-copy]') && trust() &&
    document.querySelector<HTMLTextAreaElement>('#next-action')?.readOnly;
  const apply = () => {
    if (!locked) return;
    notice.hidden = independentPlan();
    document.documentElement.classList.toggle('keeping-space', !notice.hidden);
    for (const button of document.querySelectorAll<HTMLButtonElement>(replyActions)) {
      if (!exempt(button) && !button.disabled) button.disabled = true;
    }
    for (const control of document.querySelectorAll<HTMLInputElement>('.write-actions input')) {
      control.checked = true;
      if (!control.disabled) control.disabled = true;
    }
  };
  const protect = () => {
    locked = true;
    if (!readFlag()) {
      try { history.replaceState({...history.state,[flag]:true}, ''); } catch { /* still locked on this page */ }
    }
    apply();
  };
  document.addEventListener('click', e => {
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest('.next-options button:nth-child(3), [data-space-path] summary, [data-space]')) protect();
    const button = target?.closest(replyActions);
    if (locked && button && !exempt(button)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  workshop?.addEventListener('plan-ready', apply);
  article?.addEventListener('toggle', () => { if (article.open) protect(); });
  document.addEventListener('input', () => { if (trust()) protect(); }, true);
  new MutationObserver(() => {
    if (!locked && trust()) protect();
    else apply();
  }).observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:['disabled'] });
  const syncBoundary = () => { if (locked || readFlag() || trust()) protect(); };
  window.addEventListener('pageshow', syncBoundary);
  window.addEventListener('hashchange', syncBoundary);
  window.addEventListener('popstate', syncBoundary);
  if (trust()) protect();
  apply();

  for (const panel of document.querySelectorAll<HTMLElement>('.own-reading')) {
    const part = (name: string) => panel.querySelector<HTMLTextAreaElement>('[data-part=' + name + ']')!;
    const after = part('after');
    const holder = document.createElement('div');
    after.closest('label')!.before(holder);
    const care = location.pathname.includes('/weighing-two-perspectives/');
    const privateOnly = /understanding-other-people|when-refining-delays-the-decision/.test(location.pathname);
    const refresh = offerDraft(holder, part(care ? 'evidence' : 'goal'), after, () =>
      care ? 'care' : privateOnly ? 'facts' : 'clarify');
    // Reflect a changed intention only while the line still belongs to the composer.
    const source = part(care ? 'evidence' : 'goal');
    let automatic = '';
    const fill = () => {
      if (locked || privateOnly || panel.dataset.transferring || (after.value && after.value !== automatic)) return;
      automatic = care ? source.value.trim() : messageDraft(source.value,t).line;
      after.value = automatic;
      after.dispatchEvent(new Event('input', { bubbles:true }));
    };
    source.addEventListener('input', fill);
    after.addEventListener('input', () => { if (after.value !== automatic) automatic = ''; });
    panel.querySelector('.erase')!.addEventListener('click', () => { automatic = ''; refresh(); });

  }

  for (const host of document.querySelectorAll<HTMLElement>('[data-own-first]')) {
    const panel = host.querySelector<HTMLElement>('.replay-panel')!;
    const moments = panel.querySelector<HTMLElement>('.moment-options')!;
    const examples = document.createElement('details');
    examples.className = 'replay-examples';
    examples.innerHTML = '<summary>Use an example instead</summary>';
    moments.before(examples);
    examples.append(examples.previousElementSibling!, moments);
    const ownButton = moments.querySelector<HTMLButtonElement>('button:last-child')!;
    ownButton.addEventListener('click', () => { examples.open = false; });
    const otherExample = panel.querySelector('.sign-example')!;
    otherExample.querySelector('summary')!.after(panel.querySelector('.tone-check')!);
    const question = panel.querySelector('.sign-question')!;
    question.insertAdjacentHTML('afterend', '<p class="friend-example" hidden>Were you brainstorming while a colleague heard a promise? Try “That was an idea. I need to check my workload before I commit.”</p>');
    const sign = panel.querySelector<HTMLSelectElement>('.sign-view select');
    const showFriend = () => {
      if (sign && sign.selectedIndex > 0) {
        const choice = document.querySelectorAll<HTMLOptionElement>('#core option')[sign.selectedIndex-1];
        if (choice) {
          try { sessionStorage.setItem('astral.map.core',choice.value); } catch { /* local only */ }
          const insight = document.querySelectorAll('.sign-focus')[sign.selectedIndex-1];
          if (insight) question.textContent = insight.textContent;
        }
      }
      panel.querySelector<HTMLElement>('.friend-example')!.hidden = sign ? sign.selectedIndex !== 3 : !location.pathname.includes('/gemini/');
    };
    sign?.addEventListener('change', () => {
      showFriend();
      if(sign.selectedIndex>0) requestAnimationFrame(()=>question.scrollIntoView({block:'center'}));
    });
    showFriend();
    const guide = panel.querySelector<HTMLElement>('.own-guide')!;
    guide.innerHTML = '<strong>Turn messy notes into one steady text</strong><p>Drop rough thoughts—even in third person—and leave with one clear first-person reply that holds your boundary without over-apologizing.</p><button class="use-own" hidden type="button"></button>';
    const saved = document.createElement('div');
    saved.className = 'earlier-reply';
    saved.hidden = true;
    saved.innerHTML = `<p role="status">Your situation changed. This earlier reply is excluded from copying.</p>
      <blockquote translate="no" data-personal></blockquote>
      <button type="button">Review in the editor</button>
      <button type="button">Discard earlier reply</button>`;
    const own = panel.querySelector<HTMLElement>('.own-words')!;
    const privateNote = document.createElement('details');
    privateNote.className = 'private-note';
    privateNote.innerHTML = '<summary>Keep a private note</summary>';
    const other = own.querySelectorAll('textarea')[2];
    other.before(privateNote);
    privateNote.append(privateNote.previousElementSibling!, other);
    const lens = panel.querySelector<HTMLDetailsElement>('.sign-view')!;
    const roles = document.createElement('details');
    roles.className = 'role-notes';
    roles.innerHTML = '<summary>How the four signs fit together</summary><p>Your sign is the starting point. Two other signs suggest questions. The fourth shows how your words might sound.</p>';
    const reading = lens.querySelector('.sign-reading')!;
    const firstRole = reading.querySelector('strong')!;
    firstRole.before(roles);
    while(roles.nextElementSibling && !roles.nextElementSibling.matches('.sign-example,a')) roles.append(roles.nextElementSibling);
    panel.querySelector('.check')!.after(lens);
    panel.querySelector('.moment-body')!.prepend(saved);
    const old = saved.querySelector('blockquote')!;
    const draft = panel.querySelector<HTMLTextAreaElement>('.reply-area textarea')!;
    let generated = false;
    const put = (value: string, automatic = false) => {
      draft.value = value;
      draft.dispatchEvent(new Event('input', { bubbles:true }));
      generated = automatic;
      panel.classList.toggle('has-starter', generated);
    };
    draft.addEventListener('input', () => {
      generated = false;
      panel.classList.remove('has-starter');
    });
    const pick = document.createElement('details');
    pick.className = 'choose-lines';
    pick.hidden = true;
    pick.innerHTML = '<summary>Choose which sentences to keep</summary><p>Save the rest for later. Check that your limits are still clear.</p><div></div><button type="button" disabled>Use selected sentences</button>';
    const undo = document.createElement('button');
    undo.className = 'undo-shortening';
    undo.type = 'button';
    undo.textContent = 'Undo shortening';
    undo.hidden = true;
    const tone = document.createElement('details');
    tone.className = 'choose-lines tone-choices';
    tone.hidden = true;
    tone.innerHTML = '<summary>Adjust the tone</summary><p>Try a change before copying. Only the editor is copied.</p><div></div><blockquote translate="no" data-personal hidden></blockquote><button type="button" hidden>Use this wording</button>';
    draft.after(tone, pick, undo);
    const menu = tone.querySelector('div')!;
    const variant = tone.querySelector('blockquote')!;
    const use = tone.querySelector<HTMLButtonElement>(':scope > button')!;
    const showTone = (repair:boolean) => {
      if (locked || own.hidden || pending || privateInvite || area.hidden) return;
      for (const [name, version] of toneOptions(original.value, draft.value, t, repair)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.setAttribute('aria-pressed','false');
        button.onclick = () => {
          if (locked || area.hidden || !tone.open) return;
          for (const b of menu.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b === button));
          variant.textContent = version;
          use.hidden = variant.hidden = false;
        };
        menu.append(button);
      }
      tone.hidden = !menu.childElementCount;
    };
    use.onclick = () => {
      if (locked || area.hidden || !tone.open || !variant.textContent) return;
      const before = draft.value;
      wasGenerated = generated;
      put(variant.textContent);
      previous = before;
      undo.textContent = 'Undo wording change';
      undo.hidden = false;
      draft.focus();
    };
    const choices = pick.querySelector('div')!;
    const apply = pick.querySelector('button')!;
    let previous = '';
    let wasGenerated = false;
    const sentences = () => draft.value.trim().split(/(?<=[.!?…])\s+(?=[\p{Lu}¿¡])/u);
    draft.addEventListener('input', () => {
      tone.hidden = use.hidden = variant.hidden = true;
      tone.open = false;
      variant.textContent = '';
      menu.replaceChildren();
      pick.open = false;
      pick.hidden = sentences().length < 2;
      choices.replaceChildren();
      previous = '';
      undo.hidden = true;
    });
    pick.ontoggle = () => {
      choices.replaceChildren();
      apply.disabled = true;
      if (!pick.open || locked) return;
      const parts = sentences();
      for (const part of parts) {
        const row = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = true;
        const words = document.createElement('span');
        words.setAttribute('translate','no');
        words.dataset.personal = '';
        words.textContent = part;
        row.append(box, words);
        choices.append(row);
      }
    };
    const selected = () => Array.from(choices.querySelectorAll('input:checked + span'), el=>el.textContent);
    choices.onchange = () => {
      const count = selected().length;
      apply.disabled = !count || count === choices.childElementCount;
    };
    apply.onclick = () => {
      if (locked || area.hidden || !pick.open || apply.disabled) return;
      const before = draft.value;
      wasGenerated = generated;
      put(selected().join(' '));
      undo.textContent = 'Undo shortening';
      previous = before;
      undo.hidden = false;
      draft.focus();
    };
    undo.onclick = () => {
      if (locked || area.hidden || !previous) return;
      put(previous, wasGenerated);
      if (wasGenerated) {
        const repair = more[0].getAttribute('aria-pressed') === 'true';
        syncRepair(repair);
        showTone(repair);
        suggestRecipient();
        proposal.hidden = toggle.hidden || repair || pending || privateInvite;
      }
      draft.focus();
    };
    const archive = () => {
      if (!draft.value) return;
      old.textContent = draft.value;
      saved.hidden = false;
      draft.value = '';
      draft.dispatchEvent(new Event('input', { bubbles:true }));
    };
    window.addEventListener('astral-language', () => {
      panel.querySelector('.mirror-status')!.textContent = '';
    });
    const forget = () => { saved.hidden = true; old.textContent = ''; };
    host.addEventListener('earlier-reply', event => {
      old.textContent = (event as CustomEvent<string>).detail;
      saved.hidden = false;
    });
    saved.querySelectorAll('button')[1].onclick = forget;
    saved.querySelector('button')!.onclick = () => {
      if ((draft.value && !generated) || locked) return;
      if (draft.closest<HTMLElement>('.reply-area')!.hidden) {
        panel.querySelector<HTMLButtonElement>('.next-options button')!.focus();
        return;
      }
      draft.value = old.textContent || '';
      draft.dispatchEvent(new Event('input', { bubbles:true }));
      forget();
      draft.focus();
    };
    panel.querySelector('.confirm button:last-child')!.addEventListener('click', () => {
      forget();
      privateNote.open = false;
      quote.value = '';
      lens.removeAttribute('open');
      put('');
      ownButton.click();
      goal.focus();
    });
    const check = panel.querySelector<HTMLElement>('.check')!;
    const options = panel.querySelector<HTMLElement>('.next-options')!;
    options.insertAdjacentHTML('afterend', `<div class="more-outcomes">
      <button type="button">They told me it hurt</button><button type="button">They understood. I’m still replaying it.</button>
      <button type="button">Practice a new version</button></div><p class="outcome-note" role="status" hidden></p>`);
    const note = check.querySelector<HTMLElement>('.outcome-note')!;
    const more = check.querySelectorAll<HTMLButtonElement>('.more-outcomes button');
    const quick = document.createElement('button');
    quick.className = 'draft-now';
    quick.type = 'button';
    quick.textContent = 'Draft my reply';
    check.querySelector('strong')!.textContent = 'What’s happening in this conversation now?';
    check.prepend(quick);
    more[2].hidden = true;
    const pauseText = check.querySelector('.pause p')!;
    pauseText.textContent = 'A pause leaves their feelings unknown. If nobody needs an answer to make a plan, it’s fine to wait.';
    const urgent = document.createElement('button');
    urgent.type = 'button';
    urgent.className = 'pending-request';
    urgent.textContent = 'Something needs action now';
    check.querySelector('.pause-options')!.after(urgent);
    const refresh = offerDraft(guide, own.querySelectorAll('textarea')[1], draft, () =>
      more[0].getAttribute('aria-pressed') === 'true' ? 'repair' :
      more[2].getAttribute('aria-pressed') === 'true' ? 'direct' : 'clarify');
    const area = panel.querySelector<HTMLElement>('.reply-area')!;
    const discreet = document.createElement('button');
    discreet.type = 'button';
    discreet.className = 'discreet-reply';
    discreet.textContent = 'I’d rather talk in private';
    urgent.before(discreet);
    const hold = document.createElement('button');
    hold.type = 'button';
    hold.className = 'keep-private';
    hold.textContent = 'Keep it private for now';
    area.querySelector('.copy')!.after(hold);
    const paused = document.createElement('div');
    paused.className = 'held-draft';
    paused.hidden = true;
    paused.innerHTML = '<p role="status">You don’t need to settle this by text. Your draft is still here if you want to come back to it.</p><button type="button">Return to my draft</button>';
    area.after(paused);
    hold.onclick = () => {
      if (locked) return;
      paused.hidden = false;
      area.hidden = true;
      area.querySelector<HTMLButtonElement>('.copy')!.disabled = true;
      paused.querySelector('button')!.focus();
    };
    paused.querySelector('button')!.onclick = () => {
      if (locked) return;
      paused.hidden = true;
      area.hidden = false;
      put(draft.value);
      draft.focus();
    };
    const goal = own.querySelectorAll('textarea')[1];
    const original = own.querySelector('textarea')!;
    own.querySelectorAll('label')[1].textContent = 'What do you want to tell them directly?';
    original.placeholder = 'e.g., I can take a look.';
    goal.placeholder = 'Write as if you’re texting them. Put anything you wouldn’t send in the private note.';
    const feedback = document.createElement('div');
    feedback.className = 'reply-feedback';
    feedback.innerHTML = `<label hidden>Which words hurt? (optional)<input type="text" autocomplete="off" maxlength="72" data-personal></label>
      <div class="recipient-check" hidden><strong>Are you writing to the person you mention?</strong>
      <p translate="no" data-personal></p><button type="button">Speak to them directly</button>
      <button type="button">Keep my wording</button></div>`;
    area.prepend(feedback);
    feedback.insertAdjacentHTML('afterbegin', `<fieldset class="repair-kind" hidden>
      <legend>What do you want to own?</legend>
      <button type="button" data-kind="words">My words</button>
      <button type="button" data-kind="tone">My tone</button>
      <button type="button" data-kind="dig">A dig</button>
      <button type="button" data-kind="missing">What I left unsaid</button>
    </fieldset>`);
    const kinds = feedback.querySelector<HTMLFieldSetElement>('.repair-kind')!;
    let kind: 'words'|'tone'|'dig'|'missing' = 'words';
    const quote = feedback.querySelector('input')!;
    const quoteBox = feedback.querySelector('label')!;
    const syncRepair = (active:boolean) => {
      kinds.hidden = !active || own.hidden;
      quoteBox.hidden = kinds.hidden || kind === 'tone' || kind === 'dig';
      if (active) note.textContent = kind === 'missing' ? 'Start with what you wish you’d said. You can save the explanation for later.' : replies[0];
      quoteBox.firstChild!.textContent = kind === 'missing' ? 'What do you wish you’d said first?' : 'Which words hurt? (optional)';
      kinds.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind === kind)));
    };
    const reflect = document.createElement('p');
    reflect.className = 'context-reflection';
    lens.querySelector('summary')!.after(reflect);
    const syncReflection = () => {
      const text = goal.value;
      const prompt = more[0].getAttribute('aria-pressed') === 'true' ? 'What can you take responsibility for without asking them to comfort you?' :
        /(?:presentaras|présenter|apresentar|introduce|se enteren|contou em casa|coming out)/iu.test(text) ? 'Would it help to agree on what to say in front of other people?' :
        isPersonal(text) && needsCare(text) ? 'What belongs in a private conversation rather than on someone’s lock screen?' :

        conflict(text) ? 'What can you offer without agreeing to the part that feels wrong?' : '';
      reflect.hidden = !prompt || own.hidden || locked;
      reflect.textContent = prompt;
    };
    lens.addEventListener('toggle',syncReflection);
    goal.addEventListener('change',syncReflection);
    panel.addEventListener('click',syncReflection);
    const recipient = feedback.querySelector<HTMLElement>('.recipient-check')!;
    const alternative = recipient.querySelector('p')!;
    const suggestRecipient = () => {
      // Never rewrite the quoted apology or count its pronouns as part of the reader’s intent.
      const body = messageDraft(goal.value,t).line;
      const change = body && draft.value.endsWith(body) ? addressRecipient(body, document.documentElement.lang) : '';
      const line = change ? draft.value.slice(0,-body.length) + change : '';
      alternative.textContent = line;
      recipient.hidden = !line || locked || !generated || own.hidden;
    };
    recipient.querySelector('button')!.onclick = () => {
      if (locked || !generated || area.hidden || !alternative.textContent) return;
      put(alternative.textContent);
      recipient.hidden = true;
      draft.focus();
    };
    recipient.querySelectorAll('button')[1].onclick = () => { recipient.hidden = true; };
    draft.addEventListener('input', () => {
      recipient.hidden = true;
      kinds.hidden = true;
      if (document.activeElement !== quote) quoteBox.hidden = true;
    });
    const privacyHelp = document.createElement('p');
    privacyHelp.className = 'privacy-help';
    privacyHelp.hidden = true;
    privacyHelp.textContent = 'A request for space still stands. If your privacy is at risk, check the post’s privacy or reporting options.';
    check.querySelector('.space')!.after(privacyHelp);
    const updatePrivacy = () => {
      privacyHelp.hidden = !locked || !/\b(?:post|publish|publica|stor(?:y|ies)|fotos?|photos?|privac|picture|im[aá]ge|video|vídeo)/iu.test(original.value+' '+goal.value);
    };
    own.addEventListener('input', updatePrivacy);
    panel.addEventListener('click', updatePrivacy);
    const syncQuick = () => {
      quick.hidden = locked || !paused.hidden || !area.hidden || !check.querySelector<HTMLElement>('.pause')!.hidden ||
        !check.querySelector<HTMLElement>('.leave')!.hidden || more[1].getAttribute('aria-pressed') === 'true';
    };
    const validation = document.createElement('p');
    validation.className = 'draft-validation';
    validation.setAttribute('role', 'alert');
    validation.hidden = true;
    quick.before(validation);
    const clearValidation = () => {
      validation.hidden = true;
      validation.textContent = '';
      goal.removeAttribute('aria-invalid');
      goal.setCustomValidity('');
    };
    quick.onclick = () => {
      if (locked) return;
      if (!own.hidden && !goal.value.trim()) {
        validation.textContent = t('Add a quick thought or rough draft above to begin.');
        validation.hidden = false;
        goal.setAttribute('aria-invalid', 'true');
        goal.focus();
        return;
      }
      clearValidation();
      more[2].click();
      draft.focus({preventScroll:true});
      draft.scrollIntoView({block:'center'});
    };
    goal.addEventListener('input', clearValidation);
    panel.querySelector('.confirm button:last-child')!.addEventListener('click', clearValidation);
    panel.addEventListener('click', syncQuick);
    syncQuick();
    const shortcuts = document.createElement('div');
    shortcuts.className = 'intent-shortcuts';
    goal.before(shortcuts);
    const clean = (s:string) => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    const suggestMeanings = () => {
      shortcuts.replaceChildren();
      const quote = clean(original.value);
      if (!quote || goal.value.trim() || locked) return;
      const scene = scenes.find(row => clean(t(row[1])) === quote || clean(row[1]) === quote);
      if (!scene) return;
      for (const i of [3,5]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = t(scene[i]);
        button.onclick = () => {
          goal.value = t(scene[i+1]);
          goal.dispatchEvent(new Event('input', { bubbles:true }));
          goal.focus();
        };
        shortcuts.append(button);
      }
    };
    own.addEventListener('input', suggestMeanings);
    window.addEventListener('astral-language', suggestMeanings);
    panel.querySelector('.confirm button:last-child')!.addEventListener('click',suggestMeanings);
    const tradeoffs = guide.querySelector('details')!;
    // The original wording is the baseline. Keep the optional question beside the editor.
    tradeoffs.classList.add('replay-tradeoffs');
    area.append(tradeoffs);
    const proposal = guide.querySelector<HTMLElement>('.proposal')!;
    const toggle = proposal.querySelector<HTMLButtonElement>('.question-toggle')!;
    const suggestion = area.querySelector<HTMLElement>('.suggestion')!;
    const wording = suggestion.querySelector<HTMLElement>('.wording')!;
    const label = area.querySelector(':scope > label')!;
    label.textContent = 'Your reply · edit before copying';
    let switching = false;
    let pending = false;
    let privateInvite = false;
    const syncPause = () => {
      const answered = !paused.hidden || !area.hidden || !check.querySelector<HTMLElement>('.leave')!.hidden;
      (pauseText as HTMLElement).hidden = answered;
      urgent.hidden = locked || own.hidden || answered;
      discreet.hidden = urgent.hidden;
    };
    panel.addEventListener('click',syncPause);
    discreet.onclick = () => {
      if (locked || own.hidden) return;
      check.querySelectorAll<HTMLButtonElement>('.pause-options button')[1].click();
      privateInvite = true;
      note.textContent = 'Only the invitation is in this draft. Your explanation stays above.';
      note.hidden = false;
      prepare();
      draft.focus({preventScroll:true});
      draft.scrollIntoView({block:'center'});
    };
    urgent.onclick = () => {
      if (locked || own.hidden) return;
      check.querySelectorAll<HTMLButtonElement>('.pause-options button')[1].click();
      pending = true;
      note.textContent = 'Ask for one specific action. You don’t have to explain why.';
      note.hidden = false;
      prepare();
      draft.focus({preventScroll:true});
      draft.scrollIntoView({block:'center'});
    };
    const tip = document.createElement('aside');
    tip.className = 'reply-insight';
    tip.hidden = true;
    const prepare = () => {
      refresh();
      if (locked || area.hidden || switching || (draft.value && !generated)) return;
      const repair = more[0].getAttribute('aria-pressed') === 'true';
      const suggestionInfo = messageDraft(own.hidden ? '' : goal.value,t);
      const direct = !repair && !privateInvite && !pending && !own.hidden;
      const advice = direct ? suggestionInfo.hint : 'Tweak any word to match your voice, then copy when ready.';
      output.querySelector('p')!.textContent = advice;
      label.textContent = direct && suggestionInfo.kind!=='draft' ? 'Your reply' : 'Your draft';
      tip.hidden = !direct || !goal.value.trim() || !suggestionInfo.line;
      tip.replaceChildren();
      if (!tip.hidden && !suggestionInfo.topic) {
        tip.append('A draft can clarify what you meant. Only the other person can tell you how it landed. If your first message still says what you want, you can leave it there.');
      } else if (!tip.hidden) {
        const links = {
          split: ['aquarius-exterior','See how to share the work'],
          support: ['virgo-exterior','When help sounds like criticism'],
          shift: ['the-120-degree-shift','When helping turns into taking over']
        };
        const key = suggestionInfo.topic as keyof typeof links;
        const read = document.createElement('a');
        read.href = '/'+links[key][0]+'/';
        read.textContent = links[key][1];
        const contextByTopic = {
          split: 'If the task still waits for your reminder, you are still managing it. Include who notices when it is due.',
          support: 'Someone who wants to be heard may already have a solution. Leave room for them to choose whether they want advice.',
          shift: 'An offer to help can sound like a commitment to cover. Make clear who is responsible for the shift.'
        };
        tip.append(contextByTopic[key]);
        tip.append(read);
      }
      const value = repair ? repairOpening(own.hidden ? '' : original.value, suggestionInfo.line, quote.value, t, kind) :
        privateInvite ? t('Can we talk about this when it’s just us?') :
        pending ? urgentDraft(original.value, suggestionInfo.line, t) :
        own.hidden ? wording.textContent : goal.value.trim() ? proposal.querySelector('p')!.textContent : '';
      hideOffer();
      if (direct && suggestionInfo.kind==='question') {
        proposal.hidden = true;
        draft.placeholder=t('What would you like to say about that?');
        return;
      }
      draft.removeAttribute('placeholder');
      if (value) {
        put(value, true);
        const candidate = direct ? earlierOffer(original.value,value,t) : '';
        if (candidate && (draft.maxLength<0 || candidate.length+1+value.length<=draft.maxLength)) {
          offerText.textContent = candidate;
          prior.hidden = false;
        }
        syncRepair(repair);
        showTone(repair);
        suggestRecipient();
        proposal.hidden = toggle.hidden || repair || pending || privateInvite;
        tradeoffs.hidden = tradeoffs.hidden || privateInvite;
        suggestion.hidden = true;
      }
    };
    kinds.querySelectorAll('button').forEach(button => button.onclick = () => {
      if (locked || !generated || area.hidden || button.dataset.kind === kind) return;
      kind = button.dataset.kind as typeof kind;
      quote.value = kind === 'words' ? toneCue(original.value) : '';
      prepare();
      if (kind === 'missing') quote.focus();
    });
    quote.addEventListener('input', () => {
      if (generated && !locked) {
        put(repairOpening(original.value, messageDraft(goal.value,t).line, quote.value, t, kind), true);
        syncRepair(true);
        showTone(true);
        suggestRecipient();
      }
    });
    // Discard generated text before the shared editor archives human edits.
    own.addEventListener('input', event => {
      if (event.target === original) quote.value = '';
      if (event.target !== other && !paused.hidden) {
        paused.hidden = true;
        syncQuick();
        syncPause();
      }
      if (event.target !== other && generated) put('');
    }, true);
    own.addEventListener('input', event => {
      if (event.target !== other) prepare();
    });
    panel.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('.next-options button,.pause-options button,.more-outcomes button,.question-toggle')) prepare();
      else if (!generated) refresh();
      if (event.isTrusted && target?.closest('.next-options button,.pause-options button,.more-outcomes button')) {
        const result = !area.hidden ? area : !note.hidden ? note :
          check.querySelector<HTMLElement>('.space:not([hidden]),.pause:not([hidden]),.leave:not([hidden])');
        result?.scrollIntoView({block:'nearest'});
      }
    });
    panel.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('.moment-options button[aria-pressed=true],.intent-options button[aria-pressed=true],.next-options button[aria-pressed=true],.pause-options button[aria-pressed=true],.more-outcomes button[aria-pressed=true]') && event.isTrusted) {
        event.stopPropagation();
        return;
      }
      if (event.target instanceof Element && event.target.closest('.moment-options button,.intent-options button')) {
        if (generated) put('');
        else archive();
      }
    }, true);
    setupArticleReplay(panel, ownButton, own, draft, () => locked);
    const reset = () => {
      paused.hidden = true;
      privateInvite = false;
      kind = 'words';
      kinds.hidden = true;
      pending = false;
      quote.value = '';
      quoteBox.hidden = true;
      recipient.hidden = true;
      draft.placeholder = 'When I said … I meant … How did that sound to you?';
      note.hidden = true;
      more.forEach(b => b.setAttribute('aria-pressed','false'));
    };
    panel.addEventListener('click', e => {
      if (e.target instanceof Element && e.target.closest('.more-outcomes button,.next-options button,.pause-options button')) {
        paused.hidden = true;
        privateInvite = false;
        pending = false;
        note.hidden = true;
        if (generated) put('');
        else archive();
      }
    }, true);
    panel.querySelectorAll('.next-options button,.moment-options button,.intent-options button,.confirm button').forEach(b => b.addEventListener('click', reset));
    const replies = [
      'You can apologize for your tone and still keep your limit.',
      'No reply needed. They understood you.',
      'Practice the sentence aloud. Would you still mean it tomorrow?',
    ];
    more.forEach((button,index) => button.onclick = () => {
      if (locked) { notice.scrollIntoView(); return; }
      switching = true;
      options.querySelectorAll('button')[index === 1 ? 1 : 0].click();
      if (index === 1) check.querySelector<HTMLButtonElement>('.pause-options button')!.click();
      options.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed','false'));
      button.setAttribute('aria-pressed','true');
      switching = false;
      if (index === 0 && !own.hidden) quote.value = toneCue(original.value);
      note.textContent = replies[index];
      if (index === 0) draft.placeholder = 'I’m sorry I only wrote “OK” when you asked for help. I can call now if that helps.';
      note.hidden = index === 2;
      check.querySelector<HTMLElement>('.pause')!.hidden = true;
      if (index === 1) check.querySelector<HTMLElement>('.leave')!.hidden = true;
      check.querySelector<HTMLElement>('.suggestion')!.hidden = true;
    });
    // Keep the next step beside the text. The reaction branches are optional.
    const top = panel.querySelector<HTMLElement>(':scope > summary')!;
    top.textContent = 'Write a clearer message';
    const progress = document.createElement('ol');
    progress.className = 'task-track';
    progress.innerHTML = '<li>Your words</li><li>Your draft</li>';
    const prompt = document.createElement('p');
    prompt.className = 'start-prompt';
    prompt.textContent = 'Drop your rough thoughts below—even in third person. We’ll shape them into one calm first-person reply you can edit and copy, while private notes stay just for you.';
    examples.before(progress,prompt);
    const saidLabel = own.querySelectorAll('label')[0];
    const meantLabel = own.querySelectorAll('label')[1];
    saidLabel.textContent = 'What did you send? (optional)';
    meantLabel.textContent = 'What did you mean to say?';
    // Put the required message intent FIRST visually and in Tab order so users
    // who haven't sent anything yet never type into the optional box by mistake.
    own.prepend(meantLabel, goal);
    const sample = host.closest('.essay-reply')?.querySelector('blockquote');
    if (sample) {
      original.removeAttribute('placeholder');
      const matchEssay = () => { goal.placeholder = sample.textContent || ''; };
      matchEssay();
      window.addEventListener('astral-language', matchEssay);
    } else goal.placeholder = 'I can help find someone, but I can’t cover Saturday.';
    privateNote.querySelector('summary')!.textContent = 'Private note (just for you)';
    privateNote.querySelector('label')!.textContent = 'What feels hard to say out loud?';
    original.after(privateNote);
    panel.querySelector(':scope > div > small')!.textContent = 'Private on your device.';
    const context = document.createElement('details');
    context.className = 'context-options';
    context.innerHTML = '<summary>What if they already replied or went quiet?</summary>';
    const branches = panel.querySelector<HTMLElement>('.more-outcomes')!;
    check.querySelector(':scope > strong')!.remove();
    check.append(context);
    context.append(options,branches);
    // Keep an explicit request for space reachable before and after drafting.
    const space = document.createElement('button');
    space.type = 'button';
    space.className = 'space-first';
    space.textContent = 'They asked for space';
    space.onclick = () => options.querySelectorAll('button')[2].click();
    check.append(space);
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Edit what I meant';
    edit.className = 'edit-intent';
    area.after(edit);
    edit.onclick = () => {
      if (!panel.classList.toggle('revising')) {draft.focus();return;}
      (own.hidden ? panel.querySelector<HTMLElement>('.intent-options button')! : goal).focus();
    };
    const output = document.createElement('div');
    output.className = 'draft-heading';
    output.innerHTML = '<p>Tweak any word to match your voice, then copy when ready.</p>';
    label.textContent = 'Your draft';
    label.before(output);
    const prior = document.createElement('aside');
    prior.className = 'recipient-check prior-offer';
    prior.hidden = true;
    prior.innerHTML = '<strong>Does your earlier offer still stand?</strong><p translate="no"></p><button type="button">Include my offer</button><button type="button">Leave it out</button>';
    output.after(prior);
    const offerText = prior.querySelector('p')!;
    const hideOffer = () => { prior.hidden=true; offerText.textContent=''; };
    prior.querySelectorAll('button')[1].onclick = hideOffer;
    prior.querySelector('button')!.onclick = () => {
      if (locked || area.hidden || prior.hidden || !generated) return;
      const confirmed = earlierOffer(original.value,draft.value,t);
      if (!confirmed || confirmed!==offerText.textContent) return;
      const merged=confirmed+' '+draft.value;
      if (draft.maxLength>0 && merged.length>draft.maxLength) return;
      put(merged);
      output.querySelector('p')!.textContent='Check that the offer and the limit still fit.';
      draft.focus({preventScroll:true});
    };
    draft.addEventListener('input',()=>{
      hideOffer();
      if (document.activeElement===draft) label.textContent='Your reply';
    });
    own.addEventListener('input',e=>{ if(e.target!==other) hideOffer(); },true);

    const tools = document.createElement('details');
    tools.className = 'edit-tools';
    tools.innerHTML = '<summary>More ways to edit</summary>';
    tools.append(guide);
    const edits = document.createElement('div');
    edits.className = 'line-edits';
    edits.append(tone,pick);
    area.append(tip,edits);
    // Move optional material below the action without changing the shared form.
    const moreHelp = document.createElement('details');
    moreHelp.className = 'extra-help';
    moreHelp.innerHTML = '<summary>More options</summary>';
    lens.before(moreHelp);
    moreHelp.append(context,examples,tools);
    moreHelp.before(lens);
    moreHelp.append(tradeoffs);
    const comparePosition = document.createComment('planner');
    moreHelp.before(comparePosition);
    const repairHere = document.createElement('button');
    repairHere.type = 'button';
    repairHere.className = 'context-repair';
    repairHere.textContent = 'They told me it hurt';
    repairHere.onclick = () => more[0].click();
    space.before(repairHere);
    moreHelp.addEventListener('toggle', () => {
      if (!moreHelp.open) context.open = false;
    });
    moments.addEventListener('click',()=>{
      if (own.hidden) moreHelp.open = false;
    });
    const syncStage = () => {
      panel.classList.toggle('showing-draft',!area.hidden);
      panel.classList.toggle('has-outcome',!paused.hidden || !check.querySelector<HTMLElement>('.pause')!.hidden ||
        !check.querySelector<HTMLElement>('.leave')!.hidden || !note.hidden);
      const result = !area.hidden && !panel.classList.contains('revising');
      progress.hidden = locked || own.hidden || (!result && panel.classList.contains('has-outcome'));
      progress.querySelectorAll('li').forEach((item,i)=>item.toggleAttribute('data-current',i===Number(result)));
      tools.hidden = proposal.hidden;
      lens.hidden = !result && !locked;
      tradeoffs.hidden = !result || locked || !draft.value.trim() || privateInvite || more[0].getAttribute('aria-pressed')==='true';
      const split = !tip.hidden && !!tip.querySelector('a[href="/aquarius-exterior/"]');
      if (split && tradeoffs.parentElement===moreHelp) comparePosition.before(tradeoffs);
      if (!split && tradeoffs.parentElement!==moreHelp) moreHelp.append(tradeoffs);
      if(!result && !locked) { tradeoffs.open=false; lens.open=false; }
      space.hidden = locked;
      repairHere.hidden = locked || own.hidden || more[0].getAttribute('aria-pressed')==='true' ||
        !/(?:critic|crític|critiqu|hurt|upset|mago|machu|hice daño|dolió|blessé|vexé|joke|broma|piada|blague)/iu.test(original.value+' '+goal.value);
      if (locked && top.textContent !== t('Keep this private')) top.textContent = t('Keep this private');
      privateNote.hidden = own.hidden;
      context.hidden = check.hidden || locked;
      prompt.hidden = locked || own.hidden || panel.classList.contains('has-outcome');
      tools.hidden ||= area.hidden;
      edit.hidden = area.hidden || locked;
      if (area.hidden) panel.classList.remove('revising');
      const editText = t(panel.classList.contains('revising') ? 'Your draft' : 'Edit what I meant');
      if(edit.textContent!==editText) edit.textContent=editText;
    };
    const demo = document.querySelector<HTMLButtonElement>('.demo-start');
    const inlineDemo = document.createElement('button');
    inlineDemo.type = 'button';
    inlineDemo.className = 'inline-demo-btn';
    inlineDemo.textContent = 'See messy notes become one calm reply';
    meantLabel.before(inlineDemo);
    const useOwn = document.createElement('button');
    useOwn.textContent = 'Use my own message';
    useOwn.type = 'button';
    useOwn.className = 'use-personal';
    useOwn.hidden = true;
    check.after(useOwn);
    const stopDemo = () => {
      panel.classList.remove('demo-mode');
      useOwn.hidden = true;
      prompt.textContent = 'Drop your rough thoughts below—even in third person. We’ll shape them into one calm first-person reply you can edit and copy, while private notes stay just for you.';
    };
    const clear = panel.querySelector<HTMLButtonElement>('.clear')!;
    const refreshDemo = () => {
      const empty = saved.hidden && !own.hidden && area.hidden && !panel.classList.contains('has-outcome') &&
        ![original,goal,other,draft].some(f=>f.value.trim());
      clear.hidden = empty && panel.querySelector<HTMLElement>('.confirm')!.hidden;
      if (demo) demo.hidden = locked || !empty;
      inlineDemo.hidden = locked || !empty || panel.classList.contains('demo-mode');
    };
    const runDemoSample = () => {
      refreshDemo();
      if (locked) return;
      original.value = '';
      goal.value = t('Need to tell Alex I can’t cover Saturday night, I’m exhausted from this week, still happy to swap next Friday');
      goal.dispatchEvent(new Event('input',{bubbles:true}));
      panel.classList.add('demo-mode');
      prompt.textContent = 'Here’s a rough third-person note. Tap “Draft my reply” to see it become a calm, sendable first-person boundary.';
      useOwn.hidden = false;
      inlineDemo.hidden = true;
      (panel as HTMLDetailsElement).open = true;
      quick.focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    };
    inlineDemo.onclick = runDemoSample;
    if (demo) {
      demo.onclick = () => {
        refreshDemo();
        if (demo.hidden) return;
        runDemoSample();
      };
      useOwn.onclick = () => {
        if (locked) return;
        panel.querySelector<HTMLButtonElement>('.confirm button:last-child')!.click();
      };
    }
    panel.addEventListener('input',e => {
        if (e.isTrusted && panel.classList.contains('demo-mode')) stopDemo();
        refreshDemo();
      });
    panel.addEventListener('toggle',refreshDemo);
    goal.addEventListener('input',syncStage);
    original.addEventListener('input',syncStage);
    refreshDemo();
    panel.addEventListener('click',event => {
      if (!(event.target instanceof Element)) return;
      if(event.target.closest('.next-options button,.more-outcomes button,.pause-options button,.moment-options button,.intent-options button,.confirm button:last-child')){
        context.open = false;
        tools.open = false;
        panel.classList.remove('revising');
        moreHelp.open = false;
      }
      if(event.target.closest('.confirm button:last-child')){
        stopDemo();
        moreHelp.open = false;
        refreshDemo();
      }
      syncStage();
      refreshDemo();
      if (event.target.closest('.space-first,.pause-options button,.more-outcomes button,.next-options button')) {
        const visible = check.querySelector<HTMLElement>('.space:not([hidden]),.pause:not([hidden]),.leave:not([hidden]),.outcome-note:not([hidden]),.reply-area:not([hidden])');
        visible?.scrollIntoView({block:'nearest'});
      }
    });
    window.addEventListener('astral-language', () => {
      syncStage();
      // Refresh optional suggestions without changing the draft or its undo history.
      if (!tone.hidden) {
        menu.replaceChildren();
        variant.textContent = '';
        variant.hidden = use.hidden = true;
        showTone(more[0].getAttribute('aria-pressed') === 'true');
      }
      if (!recipient.hidden) suggestRecipient();
    });
    new MutationObserver(syncStage).observe(area,{attributes:true,attributeFilter:['hidden']});
    draft.addEventListener('input',e=>{
      if(e.isTrusted){
        tip.hidden=true;
        output.querySelector('p')!.textContent=t('Tweak any word to match your voice, then copy when ready.');
      }
      queueMicrotask(syncStage);
    });
    syncStage();

  }
}
