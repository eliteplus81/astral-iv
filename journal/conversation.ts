import {localVersions} from './local-versions';
import {gaps,contradicts} from './meaning-check.js';
import { earlierOffer, messageDraft, toneOptions, addressRecipient, repairOpening, urgentDraft, toneCue, withQuestion } from './reply';
import { conflict, isPersonal, needsCare } from './emotions';
import { t } from '../src/locale';
import { installSecondLook } from './second-look';
import { installReturn, rememberSign, savedSign, signNames } from './return';
import {tracker} from './patterns';
import {sensitive,unsafeRecipientDraft} from './message-roles';
import {focusQuestion,track} from './dialogue';
import {observe,feelingPrompt} from './context';
import {reflectionQuestion,situationReading,practiceReply} from './perspective';
import {pathway} from './pathways';
import { afterthought, contextualLens, localText, respectsSpace, containsInstructions } from './intent';
import { buildSignBridge, interpretMessage, missingDetailPrompt, signGuidedDraft, type ToneClarifier } from './interpret';
import { BIRTH_MONTHS } from '../src/framework/birthDate';
import { resolveBirthDateToCore } from '../src/framework/zodiac';
import { journalScenes as scenes } from '../src/replay';

// Preview only. Never treat the reader's guesses about another person as reply text.
function offerDraft(container: HTMLElement, goal: HTMLTextAreaElement, line: HTMLTextAreaElement,
  kind: () => 'clarify' | 'direct' | 'repair' | 'care' | 'facts',before:HTMLTextAreaElement) {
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
  edit.textContent = line.closest('.own-reading') ? localText('Compare my drafts','Comparar versões','Comparar versões','Comparer mes textes','Comparar mis versiones') : 'Edit reply';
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
      mode === 'care' ? value : messageDraft(value,t,before.value).line;
    const source = before.value;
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
  before.addEventListener('input',refresh);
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
  installReturn();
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
      care ? 'care' : privateOnly ? 'facts' : 'clarify',part('before'));
    // Reflect a changed intention only while the line still belongs to the composer.
    const source = part(care ? 'evidence' : 'goal');
    const comparison=panel.querySelector<HTMLElement>('.compare-words > p:last-child');
    const pattern=document.querySelector<HTMLElement>('[data-portrait-sign]')?.dataset.portraitSign;
    const signMirror = document.createElement('section');
    signMirror.className = 'vd-heard-mirror';
    signMirror.setAttribute('aria-live', 'polite');
    signMirror.translate = false;
    signMirror.hidden = true;
    part('before').closest('label')?.after(signMirror);
    let portraitTone: ToneClarifier = '';
    const renderPortraitMirror = () => {
      const idx = pattern ? signNames.indexOf(pattern) : -1;
      const reading = !locked ? interpretMessage(part('before').value, source.value, idx, portraitTone) : null;
      signMirror.hidden = !reading;
      if (!reading) { signMirror.replaceChildren(); return; }
      const nodes: HTMLElement[] = [];
      const heading = document.createElement('strong');
      heading.className = 'vd-heard-title';
      heading.textContent = localText('What they might have heard', 'Como pode ter soado', 'Como pode ter soado', 'Ce que l’autre a pu entendre', 'Cómo pudo sonarles');
      nodes.push(heading);
      if (reading.cue) {
        const cueEl = document.createElement('p');
        cueEl.className = 'vd-heard-cue';
        cueEl.textContent = localText('Key phrasing: ', 'Expressão-chave: ', 'Expressão-chave: ', 'Formule clé : ', 'Expresión clave: ') + reading.cue;
        nodes.push(cueEl);
      }
      const noteLine = document.createElement('p');
      noteLine.className = 'vd-heard-note';
      noteLine.textContent = reading.disclaimer;
      const leadLine = document.createElement('p');
      leadLine.className = 'vd-heard-headline';
      leadLine.textContent = reading.headline;
      const list = document.createElement('ul');
      list.className = 'vd-heard-angles';
      for (const angle of reading.angles) {
        const li = document.createElement('li');
        const h = document.createElement('b');
        h.textContent = angle.title;
        const p = document.createElement('span');
        p.textContent = angle.body;
        li.append(h, p);
        list.append(li);
      }
      nodes.push(noteLine, leadLine, list);
      if (reading.uncertain && reading.clarifyOptions.length) {
        const clarBox = document.createElement('div');
        clarBox.className = 'vd-heard-clarify';
        const q = document.createElement('p');
        q.textContent = reading.clarifyingQuestion;
        const row = document.createElement('div');
        row.className = 'vd-heard-clarify-btns';
        for (const opt of reading.clarifyOptions) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'vd-clarify-btn';
          btn.textContent = opt.label;
          btn.onclick = () => { portraitTone = opt.id; renderPortraitMirror(); };
          row.append(btn);
        }
        clarBox.append(q, row);
        nodes.push(clarBox);
      } else if (portraitTone) {
        const resetTone = document.createElement('button');
        resetTone.type = 'button';
        resetTone.className = 'vd-clarify-reset';
        resetTone.textContent = localText('Change tone', 'Mudar o tom', 'Mudar o tom', 'Changer le ton', 'Cambiar el tono');
        resetTone.onclick = () => { portraitTone = ''; renderPortraitMirror(); };
        nodes.push(resetTone);
      }
      signMirror.replaceChildren(...nodes);
    };
    part('before').addEventListener('input', () => { portraitTone = ''; renderPortraitMirror(); });
    source.addEventListener('input', renderPortraitMirror);
    panel.querySelector('.erase')?.addEventListener('click', () => { portraitTone = ''; renderPortraitMirror(); });
    window.addEventListener('astral-language', renderPortraitMirror);
    renderPortraitMirror();
    if(comparison && pattern){
      const index=signNames.indexOf(pattern);
      const log=tracker(comparison.parentElement!,source,()=>index,()=>!!locked);
      const roles=Array.from(panel.querySelectorAll<HTMLElement>('#role-0 + p,.reader-pair div p,#role-2 + p'));
      const original=roles.map(r=>r.textContent);
      const rehearsal=document.createElement('blockquote');rehearsal.className='vd-practice';rehearsal.translate=false;
      after.closest('label')!.after(rehearsal);
      const personal=()=>{
        const text=source.value.trim()||part('before').value.trim()||after.value.trim();
        // Their words inform the comparison. They are never input to the draft.
        const evidence=part('evidence').value.trim();
        const reflection=[text,part('before').value,evidence,after.value].join('. ');
        const context=track(reflection,part('before').value)==='listen'?reflection:text;
        const active=!!text&&!locked&&!respectsSpace(reflection)&&!sensitive(reflection);
        log.box.hidden=!active;
        const scene=observe(context,part('before').value);
        const focus=active?focusQuestion(context,part('before').value,after.value):'';
        const insight=active&&!focus?(practiceReply(scene)||afterthought(text)):null;
        comparison.translate=false;
        comparison.textContent=active?(focus||insight?.[0]||feelingPrompt(scene)||contextualLens(text,index)):'';
        roles.forEach((r,j)=>{
          r.translate=!active;
          r.textContent=active?(situationReading(scene,index,j)||pathway(text,(index+[0,3,9,4][j])%12,localText,j>0)||contextualLens(j===0?text:'reflection',(index+[0,3,9,4][j])%12)):t(original[j]||'');
        });
        rehearsal.hidden=!insight;
        rehearsal.textContent=insight?'“'+insight[1]+'” → “'+insight[2]+'”':'';
      };
      personal();
      part('before').addEventListener('input',personal);
      part('evidence').addEventListener('input',personal);
      panel.querySelector('.erase')!.addEventListener('click',()=>{log.render();personal()});
      source.addEventListener('input',personal);
      after.addEventListener('input',personal);
      window.addEventListener('astral-language',personal);
    }
    let automatic = '';
    const fill = () => {
      if (locked || privateOnly || panel.dataset.transferring || (after.value && after.value !== automatic)) return;
      automatic = care ? source.value.trim() : messageDraft(source.value,t,part('before').value).line;
      after.value = automatic;
      after.dispatchEvent(new Event('input', { bubbles:true }));
    };
    part('before').addEventListener('input',fill);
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
    const quickTones = document.createElement('div');
    quickTones.className = 'vd-quick-tones';
    quickTones.translate = false;
    quickTones.hidden = true;
    draft.after(quickTones, tone, pick, undo);
    const menu = tone.querySelector('div')!;
    const variant = tone.querySelector('blockquote')!;
    const use = tone.querySelector<HTMLButtonElement>(':scope > button')!;
    const showTone = (repair:boolean) => {
      quickTones.replaceChildren();
      quickTones.hidden = true;
      const versions=localVersions(goal.value,original.value);
      const ownVersion=versions.includes(draft.value);
      if(!ownVersion&&(observe(goal.value,original.value).tension||track(goal.value,original.value)||['terms','respect','repair','permission','belonging'].includes(observe(goal.value,original.value).situation))){tone.hidden=true;return}
      if (locked || own.hidden || pending || privateInvite || area.hidden) return;
      const options:[string,string][]=ownVersion?versions.map((line,i)=>[i?localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'):localText('Warmer','Mais próxima','Mais acolhedora','Plus doux','Más cálido'),line]):toneOptions(original.value, draft.value, t, repair);
      const opts = options.filter(([,line])=>line!==draft.value).filter(([,line])=>!contradicts(goal.value,line)&&!gaps(goal.value,line).length);
      for (const [name, version] of opts) {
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
        // Also surface instant local one-tap tone switches directly below the draft (zero network / zero 429).
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'vd-tone-chip';
        chip.textContent = name;
        chip.onclick = () => {
          if (locked || area.hidden) return;
          const before = draft.value;
          wasGenerated = generated;
          put(version);
          previous = before;
          undo.textContent = localText('Undo wording change', 'Anular alteração', 'Desfazer mudança', 'Annuler la modification', 'Deshacer cambio');
          undo.hidden = false;
          draft.focus();
        };
        quickTones.append(chip);
      }
      tone.hidden = !menu.childElementCount;
      quickTones.hidden = !quickTones.childElementCount;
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
      quickTones.replaceChildren();
      quickTones.hidden = true;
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
      more[2].getAttribute('aria-pressed') === 'true' ? 'direct' : 'clarify',own.querySelector('textarea')!);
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
    const draftCopyBtn = area.querySelector<HTMLButtonElement>('.copy')!;
    const copyGuard = document.createElement('aside');
    copyGuard.className = 'vd-copy-guard';
    copyGuard.setAttribute('role', 'alert');
    copyGuard.translate = false;
    copyGuard.hidden = true;
    draftCopyBtn.before(copyGuard);
    let localUncertain = false;
    let adviceIsWarning = false;
    let guardKey = '';
    const applyClarifierAnswer = (promptKey: 'private' | 'addressee' | 'promise' | 'want', rawAnswer: string) => {
      const answer = rawAnswer.trim();
      if (!answer || locked) return;
      if (promptKey === 'private') {
        other.value = other.value.trim() ? `${other.value.trim()} ${answer}` : answer;
        privateNote.open = true;
        // Strip self-doubt / worry sentences from goal so recipient text stays clean
        const cleanedParts = goal.value
          .split(/(?<=[.!?])\s+|\r?\n/u)
          .map(p => p.trim())
          .filter(p => p && !/\b(?:afraid|worried|scared|embarrassed|ashamed|needy|desperate|guilty|medo|vergonha|receio|peur|honte|miedo|vergüenza)\b/iu.test(p));
        if (cleanedParts.length) {
          goal.value = cleanedParts.join(' ');
          goal.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } else if (promptKey === 'promise') {
        original.value = answer;
        original.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (promptKey === 'addressee') {
        const direct = addressRecipient(goal.value.trim(), document.documentElement.lang, true);
        if (direct && !unsafeRecipientDraft(direct)) {
          goal.value = direct;
          goal.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          // Prefix recipient cleanly for opt-in AI or direct editing without echoing third-person notes
          const lead = localText(`To ${answer}: `, `Para ${answer}: `, `Para ${answer}: `, `Pour ${answer} : `, `Para ${answer}: `);
          if (!goal.value.trim().toLowerCase().startsWith(lead.trim().toLowerCase())) {
            goal.value = lead + goal.value.trim();
            goal.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      } else {
        const sep = /[.!?…]$/.test(goal.value.trim()) ? ' ' : '. ';
        goal.value = goal.value.trim() ? `${goal.value.trim()}${sep}${answer}` : answer;
        goal.dispatchEvent(new Event('input', { bubbles: true }));
      }
      guardKey = '';
      prepare();
      syncStage();
      syncCopyGuard();
      if (draft.value.trim()) {
        draft.focus({ preventScroll: true });
      }
    };
    const syncCopyGuard = () => {
      const draftVal = draft.value.trim();
      const draftReason = !locked ? unsafeRecipientDraft(draftVal) : '';
      const noteReason = !locked && !draftReason && !draftVal && !own.hidden && !area.hidden
        ? unsafeRecipientDraft(goal.value)
        : '';
      const uncertainFallback = !locked && !draftReason && !noteReason && !draftVal && !own.hidden && !area.hidden && localUncertain;
      const reason = draftReason || noteReason;
      if (!reason && !uncertainFallback) {
        guardKey = '';
        copyGuard.hidden = true;
        copyGuard.replaceChildren();
        // Clear any stale third-person/uncertain local warning once a valid reply is placed (e.g., via opt-in AI or edit).
        if (draftVal && adviceIsWarning) {
          adviceIsWarning = false;
          localUncertain = false;
          output.querySelector('p')!.textContent = t('Tweak any word to match your voice, then copy when ready.');
          label.textContent = t('Your draft');
        }
        return;
      }
      draftCopyBtn.disabled = true;
      copyGuard.hidden = false;
      const promptInfo = missingDetailPrompt(original.value, goal.value, other.value, reason);
      const nextKey = `${reason}|${uncertainFallback}|${promptInfo.key}|${document.documentElement.lang}`;
      if (guardKey === nextKey && copyGuard.childElementCount > 0) return;
      guardKey = nextKey;
      const head = document.createElement('strong');
      head.textContent = uncertainFallback
        ? localText(
            'One quick detail will make this clearer',
            'Um detalhe rápido torna isto mais claro',
            'Um detalhe rápido deixa isso mais claro',
            'Un détail rapide va clarifier ton message',
            'Un detalle rápido aclarará tu mensaje',
          )
        : localText(
            'Private note — copying paused',
            'Nota privada — cópia em pausa',
            'Nota privada — cópia pausada',
            'Note privée — copie bloquée',
            'Nota privada — copia bloqueada',
          );
      const detail = document.createElement('p');
      detail.textContent = reason === 'private-fear'
        ? localText(
            'Your notes still hold private worries meant for you, not them. Separate what stays private below, or try opt-in AI.',
            'As tuas notas ainda contêm receios privados. Separa abaixo o que fica em privado ou usa a IA opcional.',
            'Suas notas ainda têm medos privados. Separe abaixo o que fica no privado ou use a IA opcional.',
            'Tes notes contiennent encore des craintes privées. Sépare ce qui reste privé ci-dessous ou lance l’IA optionnelle.',
            'Tus notas aún tienen miedos privados. Separa abajo lo que queda en privado o usa la IA opcional.',
          )
        : reason === 'mixed-pronouns'
        ? localText(
            'This mixes “you” with third person (“she/he”). Confirm who you’re texting below, or use opt-in AI.',
            'Isto mistura segunda e terceira pessoa. Confirma abaixo a quem escreves ou usa a IA opcional.',
            'Isso mistura “você” e terceira pessoa. Confirme abaixo para quem escreve ou use a IA opcional.',
            'Ce texte mélange « tu » et la troisième personne. Précise à qui tu écris ci-dessous ou lance l’IA optionnelle.',
            'Esto mezcla «tú» y tercera persona. Aclara abajo a quién escribes o usa la IA opcional.',
          )
        : reason === 'third-person'
        ? localText(
            'This still reads like background notes rather than a direct text. Answer one quick question below, or use opt-in AI.',
            'Isto ainda soa a notas de contexto em vez de uma mensagem directa. Responde à pergunta abaixo ou usa a IA opcional.',
            'Isso ainda parece nota de contexto em vez de mensagem direta. Responda à pergunta abaixo ou use a IA opcional.',
            'Cela ressemble encore à des notes plutôt qu’à un message direct. Réponds à la question ci-dessous ou essaie l’IA optionnelle.',
            'Esto aún suena a notas de contexto en vez de un mensaje directo. Responde abajo o usa la IA opcional.',
          )
        : localText(
            'Local rules didn’t want to guess what you meant. One quick detail below sharpens your draft—or try opt-in AI right away.',
            'As regras locais preferiram não adivinhar. Um detalhe rápido abaixo afina o rascunho—ou experimenta a IA opcional.',
            'As regras locais preferiram não adivinhar. Um detalhe rápido abaixo ajusta o rascunho—ou teste a IA opcional.',
            'Les règles locales n’ont pas voulu deviner. Un détail rapide ci-dessous précise ton brouillon—ou essaie l’IA optionnelle.',
            'Las reglas locales prefirieron no adivinar. Un detalle rápido abajo afina tu borrador—o prueba la IA opcional.',
          );
      // Proactive single clarifying question (addressee / prior promise / desired outcome / private part)
      const clarifier = document.createElement('div');
      clarifier.className = 'vd-clarifier-box';
      const qLabel = document.createElement('label');
      qLabel.className = 'vd-clarifier-label';
      qLabel.textContent = promptInfo.question;
      const qRow = document.createElement('div');
      qRow.className = 'vd-clarifier-row';
      const qInput = document.createElement('input');
      qInput.type = 'text';
      qInput.className = 'vd-clarifier-input';
      qInput.autocomplete = 'off';
      qInput.maxLength = 180;
      qInput.dataset.personal = '';
      qInput.placeholder = promptInfo.placeholder;
      const qApply = document.createElement('button');
      qApply.type = 'button';
      qApply.className = 'vd-clarifier-apply';
      qApply.textContent = localText('Update draft', 'Atualizar rascunho', 'Atualizar rascunho', 'Mettre à jour', 'Actualizar borrador');
      qApply.onclick = () => applyClarifierAnswer(promptInfo.key, qInput.value);
      qInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); applyClarifierAnswer(promptInfo.key, qInput.value); }
      });
      qRow.append(qInput, qApply);
      qLabel.append(qRow);
      clarifier.append(qLabel);
      if (promptInfo.chips.length) {
        const chipRow = document.createElement('div');
        chipRow.className = 'vd-clarifier-chips';
        for (const chipText of promptInfo.chips) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'vd-clarifier-chip';
          chip.textContent = chipText;
          chip.onclick = () => applyClarifierAnswer(promptInfo.key, chipText);
          chipRow.append(chip);
        }
        clarifier.append(chipRow);
      }
      const aiBtn = document.createElement('button');
      aiBtn.type = 'button';
      aiBtn.className = 'vd-guard-ai';
      aiBtn.textContent = localText(
        'Rewrite with opt-in AI',
        'Reescrever com IA opcional',
        'Reescrever com IA opcional',
        'Reformuler avec l’IA optionnelle',
        'Reescribir con IA opcional',
      );
      aiBtn.onclick = () => {
        const aiBox = panel.querySelector<HTMLDetailsElement>('details.vd-inline');
        if (aiBox) {
          aiBox.hidden = false;
          aiBox.open = true;
          const aiField = aiBox.querySelector<HTMLTextAreaElement>('textarea');
          if (aiField && !aiField.value.trim()) {
            aiField.value = (draft.value.trim() || goal.value.trim());
            aiField.dispatchEvent(new Event('input', { bubbles: true }));
          }
          const runBtn = aiBox.querySelector<HTMLButtonElement>(':scope > button') || aiBox.querySelector('summary');
          runBtn?.focus({ preventScroll: true });
          aiBox.scrollIntoView({ block: 'start' });
        }
      };
      copyGuard.replaceChildren(head, detail, clarifier, aiBtn);
    };
    draft.addEventListener('input', syncCopyGuard);
    panel.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('.vd-copy-guard')) return;
      queueMicrotask(syncCopyGuard);
    });
    draftCopyBtn.addEventListener('click', (e) => {
      if (unsafeRecipientDraft(draft.value)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        syncCopyGuard();
        draft.focus();
      }
    }, true);
    window.addEventListener('astral-language', syncCopyGuard);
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
      const scene=observe(text,original.value);
      const personal = sign && sign.selectedIndex>0 ? (situationReading(scene,Number(sign.value),0)||contextualLens(text,Number(sign.value))) : '';
      const prompt = personal || feelingPrompt(scene) || (more[0].getAttribute('aria-pressed') === 'true' ? 'What can you take responsibility for without asking them to comfort you?' :
        (/(?:presentaras|présenter|apresentar|introduce|se enteren|contou em casa|coming out)/iu.test(text) && !/\b(?:estágio|estagio|projeto|projecto|trabalho|slides|relatório|relatorio|proposta|internship|presentation|project|reunião|orientador|supervisor)\b/iu.test(text)) ? 'Would it help to agree on what to say in front of other people?' :
        isPersonal(text) && needsCare(text) ? 'What belongs in a private conversation rather than on someone’s lock screen?' :

        conflict(text) ? 'What can you offer without agreeing to the part that feels wrong?' : '');
      question.toggleAttribute('hidden',!!personal && !own.hidden);
      if (sign && personal) panel.querySelector<HTMLElement>('.friend-example')!.hidden = true;
      reflect.hidden = !prompt || own.hidden || locked;
      reflect.translate=!personal&&!feelingPrompt(scene);
      if(reflect.textContent!==prompt)reflect.textContent = prompt;
      lens.querySelectorAll<HTMLElement>('.role-notes [data-role]').forEach((role,i)=>{
        let note=role.querySelector<HTMLElement>('.vd-path');
        const generic=role.querySelector('span');
        if(generic)generic.hidden=Boolean(personal&&sign&&!locked&&situationReading(scene,+sign.value,i));
        if(!personal || !sign || locked){note?.remove();return}
        if(!note){note=document.createElement('p');note.className='vd-path';note.translate=false;role.append(note)}
        const active=situationReading(scene,+sign.value,i);
        const angle=active||pathway(text,(+sign.value+[0,3,9,4][i])%12,localText,true)||contextualLens('reflection',(+sign.value+[0,3,9,4][i])%12);
        if(note.textContent!==angle)note.textContent=angle;
      });
    };
    sign?.addEventListener('change',syncReflection);
    window.addEventListener('astral-language',syncReflection);
    lens.addEventListener('toggle',syncReflection);
    // Only explanatory text waits for a pause. Keep draft safety, copy
    // eligibility and no-contact state synchronous with every input.
    let reflectionTimer=0;
    const queueReflection=()=>{
      clearTimeout(reflectionTimer);
      reflectionTimer=window.setTimeout(()=>{
        reflectionTimer=0;
        syncReflection();
        syncHeardAndSign();
      },90);
    };
    goal.addEventListener('input',queueReflection);
    original.addEventListener('input',queueReflection);
    const flushReflection=()=>{
      if(!reflectionTimer)return;
      clearTimeout(reflectionTimer);reflectionTimer=0;
      syncReflection();syncHeardAndSign();
    };
    original.addEventListener('blur',flushReflection);
    goal.addEventListener('blur',flushReflection);
    goal.addEventListener('change',syncReflection);
    panel.addEventListener('click',syncReflection);
    const recipient = feedback.querySelector<HTMLElement>('.recipient-check')!;
    const alternative = recipient.querySelector('p')!;
    const suggestRecipient = () => {
      // Never rewrite the quoted apology or offer a suggestion that still mixes pronouns or leaks private fears.
      const body = messageDraft(goal.value,t,original.value).line;
      const change = body && draft.value.endsWith(body) ? addressRecipient(body, document.documentElement.lang) : '';
      const line = change ? draft.value.slice(0,-body.length) + change : '';
      alternative.textContent = !line || unsafeRecipientDraft(line) || contradicts(goal.value,line) || gaps(goal.value,line).length ? '' : line;
      recipient.hidden = !alternative.textContent || locked || !generated || own.hidden;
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
      syncCopyGuard();
      draft.focus({preventScroll:true});
      requestAnimationFrame(() => {
        syncCopyGuard();
        if (!panel.querySelector('details.vd-inline[open]')) {
          (!copyGuard.hidden ? copyGuard : draft).scrollIntoView({block:'center'});
        }
      });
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
      const suggestionInfo = messageDraft(own.hidden ? '' : goal.value,t,own.hidden?'':original.value);
      const direct = !repair && !privateInvite && !pending && !own.hidden;
      const advice = direct ? suggestionInfo.hint : 'Tweak any word to match your voice, then copy when ready.';
      localUncertain = Boolean(direct && suggestionInfo.kind === 'question' && goal.value.trim());
      adviceIsWarning = localUncertain;
      output.querySelector('p')!.textContent = advice;
      label.textContent = direct && suggestionInfo.kind!=='draft' ? 'Your reply' : 'Your draft';
      tip.hidden = sensitive(goal.value) || !direct || !goal.value.trim() || respectsSpace(goal.value) || respectsSpace(original.value) || (!suggestionInfo.line&&!afterthought(goal.value)&&!practiceReply(observe(goal.value,original.value)));
      tip.replaceChildren();
      const focus=reflectionQuestion(observe(goal.value,original.value),3)||focusQuestion(goal.value,original.value,suggestionInfo.line);
      const thought=focus?null:practiceReply(observe(goal.value,original.value))||afterthought(goal.value);
      if (!tip.hidden && thought) {
        const rehearsal=document.createElement('details');
        const heading=document.createElement('summary');
        heading.textContent=localText('If they push back','Se houver resistência','Se houver resistência','En cas de désaccord','Si insiste');
        const objection=document.createElement('blockquote');
        objection.textContent='“'+thought[1]+'”';
        const reply=document.createElement('p');
        reply.textContent=thought[2];
        rehearsal.append(heading,objection,reply);
        const point=document.createElement('span');point.className='vd-point';point.textContent=thought[0];
        tip.append(point,rehearsal);
      } else if (!tip.hidden && !suggestionInfo.topic) {
        tip.append(focus||feelingPrompt(observe(goal.value,original.value))||'A draft can clarify what you meant. Only the other person can tell you how it landed. If your first message still says what you want, you can leave it there.');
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
      helper.hidden=true;
      fragment.value='';
      if (direct && suggestionInfo.kind==='question') {
        helper.hidden = !!focus||respectsSpace(original.value)||['repair','respect','belonging','permission'].includes(observe(goal.value,original.value).situation)||sensitive(goal.value) || respectsSpace(goal.value) || !goal.value.trim() || !/(?:how (?:do|can|should)|ask|request|pedir|demander|pido|preguntar|solicitar)/iu.test(goal.value) || /(?:volunteered|signed me up|every |weekly|appointment|prioriti|date\b)/iu.test(goal.value);
        if (!helper.hidden) setHelperCopy();
        proposal.hidden = true;
        if (generated) put('');
        draft.placeholder=t('What would you like to say about that?');
        syncCopyGuard();
        return;
      }
      draft.removeAttribute('placeholder');
      if (value) {
        put(value, true);
        const candidate = direct && !focus && !['terms','repair','respect','belonging','permission'].includes(observe(goal.value,original.value).situation) ? earlierOffer(original.value,value,t) : '';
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
        put(repairOpening(original.value, messageDraft(goal.value,t,original.value).line, quote.value, t, kind), true);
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
        const result = !area.hidden ? (!copyGuard.hidden ? copyGuard : area) : !note.hidden ? note :
          check.querySelector<HTMLElement>('.space:not([hidden]),.pause:not([hidden]),.leave:not([hidden])');
        result?.scrollIntoView({block:'start'});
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
    progress.className = 'task-track task-track-five';
    progress.translate = false;
    const renderProgress = () => {
      const labels = [
        localText('What you said', 'O que disseste', 'O que você disse', 'Ce que tu as dit', 'Lo que dijiste'),
        localText('How it may land', 'Como pode soar', 'Como pode soar', 'Comment ça sonne', 'Cómo pudo sonar'),
        localText('What you meant', 'O que quiseste dizer', 'O que você quis dizer', 'Ton intention', 'Lo que querías decir'),
        localText('Your sign lens', 'O teu signo', 'Seu signo', 'Ton signe', 'Tu signo'),
        localText('What to say now', 'O que dizer agora', 'O que dizer agora', 'Quoi dire maintenant', 'Qué decir ahora'),
      ];
      progress.replaceChildren(...labels.map((label, i) => {
        const li = document.createElement('li');
        li.dataset.step = String(i + 1);
        li.textContent = label;
        return li;
      }));
    };
    renderProgress();
    const prompt = document.createElement('p');
    prompt.className = 'start-prompt';
    prompt.translate = false;
    prompt.textContent = localText(
      'Start with what you sent (optional) to see how it might have landed, then add what you actually meant. Your sign shows why you may phrase things this way.',
      'Começa pelo que enviaste (opcional) para veres como pode ter soado e escreve o que querias dizer. O teu signo ajuda a perceber o teu estilo.',
      'Comece pelo que você enviou (opcional) para ver como pode ter soado e escreva o que quis dizer. Seu signo ajuda a entender seu estilo.',
      'Commence par ce que tu as envoyé (facultatif) pour voir comment ça a pu sonner, puis écris ton intention. Ton signe éclaire ton style.',
      'Empieza por lo que enviaste (opcional) para ver cómo pudo sonar y escribe lo que realmente querías decir. Tu signo aclara tu estilo.',
    );
    const stepCaption = document.createElement('p');
    stepCaption.className = 'vd-step-caption';
    stepCaption.translate = false;
    examples.before(stepCaption, progress, prompt);
    const saidLabel = own.querySelectorAll('label')[0];
    const meantLabel = own.querySelectorAll('label')[1];
    saidLabel.textContent = 'What did you send? (optional)';
    meantLabel.translate = false;
    const syncFieldCopy = () => {
      meantLabel.textContent = localText(
        'What did you actually mean?',
        'O que querias dizer de facto?',
        'O que você realmente quis dizer?',
        'Ce que tu voulais vraiment dire',
        '¿Qué querías decir en realidad?',
      );
      original.placeholder = localText(
        'e.g., “yeah idk if we should submit this anymore” or “let’s play it by ear”',
        'ex.: «não sei se devíamos enviar isto» ou «vamos vendo»',
        'ex.: “não sei se devíamos enviar isso” ou “vamos vendo”',
        'ex. : « je sais pas si on devrait envoyer ça » ou « on verra »',
        'ej.: «no sé si deberíamos enviar esto» o «ya veremos»',
      );
      if (!sample) {
        goal.placeholder = localText(
          'What you feel, intend, or need—even in rough notes. E.g., “I do want to submit it, just after removing a private voicemail.”',
          'O que sentes, queres ou precisas—mesmo em notas soltas. Ex.: «Quero ir, mas não quero falar de trabalho.»',
          'O que você sente, quer ou precisa—mesmo em notas soltas. Ex.: “Quero ir, mas não quero falar de trabalho.”',
          'Ce que tu ressens, veux ou limites—même en vrac. Ex. : « Je veux bien venir, mais sans parler boulot. »',
          'Lo que sientes, quieres o necesitas—aunque sean notas sueltas. Ej.: «Sí quiero ir, pero sin hablar de trabajo.»',
        );
      }
    };
    // Present the five connected elements in natural order:
    // 1. What you said -> 2. What they might have heard -> 3. What you actually meant -> 4. Your 4-sign lens -> 5. What you could say now.
    own.prepend(saidLabel, original);
    const heardMirror = document.createElement('section');
    heardMirror.className = 'vd-heard-mirror';
    heardMirror.setAttribute('aria-live', 'polite');
    heardMirror.translate = false;
    heardMirror.hidden = true;
    original.after(heardMirror, meantLabel, goal);
    const sample = host.closest('.essay-reply')?.querySelector('blockquote');
    syncFieldCopy();
    window.addEventListener('astral-language', syncFieldCopy);
    if (sample) {
      const matchEssay = () => { goal.placeholder = sample.textContent || ''; };
      matchEssay();
      window.addEventListener('astral-language', matchEssay);
    }
    privateNote.querySelector('summary')!.textContent = 'Private note (just for you)';
    privateNote.querySelector('label')!.textContent = 'What feels hard to say out loud?';
    goal.after(privateNote);

    // Step 4: Always-reachable inline four-sign personalization bar + birthday quick-finder.
    const signRibbon = document.createElement('section');
    signRibbon.className = 'vd-sign-ribbon';
    signRibbon.translate = false;
    const ribbonHead = document.createElement('div');
    ribbonHead.className = 'vd-sign-ribbon-head';
    const ribbonTitle = document.createElement('strong');
    const ribbonControls = document.createElement('div');
    ribbonControls.className = 'vd-sign-ribbon-controls';
    const ribbonSelect = document.createElement('select');
    ribbonSelect.className = 'vd-ribbon-sign';
    ribbonSelect.autocomplete = 'off';
    const ribbonSave = document.createElement('button');
    ribbonSave.type = 'button';
    ribbonSave.className = 'vd-ribbon-save';
    const bdayDetails = document.createElement('details');
    bdayDetails.className = 'vd-bday-lookup';
    const bdaySummary = document.createElement('summary');
    const bdayRow = document.createElement('div');
    bdayRow.className = 'vd-bday-row';
    const bdayMonth = document.createElement('select');
    bdayMonth.autocomplete = 'off';
    const bdayDay = document.createElement('select');
    bdayDay.autocomplete = 'off';
    const bdayApply = document.createElement('button');
    bdayApply.type = 'button';
    bdayRow.append(bdayMonth, bdayDay, bdayApply);
    bdayDetails.append(bdaySummary, bdayRow);
    ribbonControls.append(ribbonSelect, ribbonSave);
    ribbonHead.append(ribbonTitle, ribbonControls);
    const signBridgeCard = document.createElement('div');
    signBridgeCard.className = 'vd-sign-bridge-card';
    signRibbon.append(ribbonHead, bdayDetails, signBridgeCard);
    // Surface astrology right alongside the conversation (above the draft buttons), never buried below.
    privateNote.after(signRibbon);

    const activeSignIndex = (): number => {
      const val = sign?.value ?? ribbonSelect.value;
      if (val !== '' && !Number.isNaN(Number(val))) return Number(val);
      const stored = savedSign();
      return stored !== '' ? Number(stored) : -1;
    };

    const populateRibbonOptions = () => {
      const current = activeSignIndex();
      ribbonSelect.replaceChildren();
      ribbonSelect.add(new Option(localText('Choose your sign (optional)', 'Escolhe o teu signo (opcional)', 'Escolha seu signo (opcional)', 'Choisis ton signe (facultatif)', 'Elige tu signo (opcional)'), ''));
      signNames.forEach((name, idx) => ribbonSelect.add(new Option(t(name), String(idx))));
      if (current >= 0) ribbonSelect.value = String(current);
      const prevMonth = bdayMonth.value;
      const prevDay = bdayDay.value;
      bdayMonth.replaceChildren();
      bdayMonth.add(new Option(localText('Month', 'Mês', 'Mês', 'Mois', 'Mes'), ''));
      BIRTH_MONTHS.forEach(m => bdayMonth.add(new Option(t(m.label), String(m.value))));
      if (prevMonth) bdayMonth.value = prevMonth;
      const syncDays = () => {
        const mVal = Number(bdayMonth.value);
        const max = BIRTH_MONTHS[mVal - 1]?.days || 31;
        const keep = Number(bdayDay.value);
        bdayDay.replaceChildren();
        bdayDay.add(new Option(localText('Day', 'Dia', 'Dia', 'Jour', 'Día'), ''));
        for (let d = 1; d <= max; d++) bdayDay.add(new Option(String(d), String(d)));
        if (keep >= 1 && keep <= max) bdayDay.value = String(keep);
      };
      syncDays();
      if (prevDay && Number(prevDay) <= 31) bdayDay.value = prevDay;
      bdayMonth.onchange = syncDays;
    };

    let toneOverride: ToneClarifier = '';
    const renderHeardCard = (target: HTMLElement, reading: ReturnType<typeof interpretMessage>, onClarify?: (choice: ToneClarifier) => void) => {
      target.hidden = !reading;
      if (!reading) { target.replaceChildren(); return; }
      const nodes: HTMLElement[] = [];
      const titleEl = document.createElement('strong');
      titleEl.className = 'vd-heard-title';
      titleEl.textContent = reading.kind === 'mixedJoyHurt'
        ? localText(
            'Two feelings at once',
            'Dois sentimentos ao mesmo tempo',
            'Dois sentimentos ao mesmo tempo',
            'Deux émotions en même temps',
            'Dos sentimientos a la vez',
          )
        : localText(
            'What they might have heard',
            'Como pode ter soado para a outra pessoa',
            'Como pode ter soado para a outra pessoa',
            'Ce que l’autre a pu entendre',
            'Cómo pudo haberles sonado',
          );
      nodes.push(titleEl);
      if (reading.cue) {
        const cueEl = document.createElement('p');
        cueEl.className = 'vd-heard-cue';
        cueEl.textContent = localText('Key phrasing: ', 'Expressão-chave: ', 'Expressão-chave: ', 'Formule clé : ', 'Expresión clave: ') + reading.cue;
        nodes.push(cueEl);
      }
      if (reading.contradiction) {
        const gapEl = document.createElement('p');
        gapEl.className = 'vd-heard-contradiction';
        const gb = document.createElement('b');
        gb.textContent = localText('The gap: ', 'O desencontro: ', 'O desencontro: ', 'Le décalage : ', 'El desajuste: ');
        gapEl.append(gb, reading.contradiction);
        nodes.push(gapEl);
      }
      const noteEl = document.createElement('p');
      noteEl.className = 'vd-heard-note';
      noteEl.textContent = reading.disclaimer;
      const headEl = document.createElement('p');
      headEl.className = 'vd-heard-headline';
      headEl.textContent = reading.headline;
      const list = document.createElement('ul');
      list.className = 'vd-heard-angles';
      for (const angle of reading.angles) {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = angle.title;
        const span = document.createElement('span');
        span.textContent = angle.body;
        li.append(b, span);
        list.append(li);
      }
      nodes.push(noteEl, headEl, list);
      if (reading.draftStarters?.length) {
        const starterRow = document.createElement('div');
        starterRow.className = 'vd-heard-starters';
        for (const starter of reading.draftStarters) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'vd-starter-btn';
          btn.textContent = starter.label;
          btn.onclick = () => {
            if (locked) return;
            more[2].click();
            put(starter.line);
            adviceIsWarning = false;
            localUncertain = false;
            syncStage();
            syncCopyGuard();
            draft.focus({ preventScroll: true });
            draft.scrollIntoView({ block: 'center' });
          };
          starterRow.append(btn);
        }
        nodes.push(starterRow);
      }
      if (reading.signBridge) {
        const signLine = document.createElement('p');
        signLine.className = 'vd-heard-sign-inline';
        const sb = document.createElement('b');
        sb.textContent = reading.signBridge.signName + ' · ';
        signLine.append(sb, reading.signBridge.coreQuestion);
        nodes.push(signLine);
      }
      if (onClarify && reading.uncertain && reading.clarifyingQuestion) {
        const clarifyBox = document.createElement('div');
        clarifyBox.className = 'vd-heard-clarify';
        const q = document.createElement('p');
        q.className = 'vd-clarify-q';
        q.textContent = reading.clarifyingQuestion;
        const row = document.createElement('div');
        row.className = 'vd-clarify-row';
        for (const opt of reading.clarifyOptions) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'vd-clarify-btn';
          btn.textContent = opt.label;
          btn.onclick = () => onClarify(opt.id);
          row.append(btn);
        }
        clarifyBox.append(q, row);
        nodes.push(clarifyBox);
      } else if (onClarify && toneOverride) {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'vd-clarify-reset';
        resetBtn.textContent = localText('Try another tone', 'Escolher outro tom', 'Escolher outro tom', 'Essayer un autre ton', 'Probar otro tono');
        resetBtn.onclick = () => onClarify('');
        nodes.push(resetBtn);
      }
      target.replaceChildren(...nodes);
    };

    const syncHeardAndSign = () => {
      const idx = activeSignIndex();
      if (sign && idx >= 0 && sign.value !== String(idx)) {
        sign.value = String(idx);
      }
      if (ribbonSelect.value !== (idx >= 0 ? String(idx) : '')) {
        ribbonSelect.value = idx >= 0 ? String(idx) : '';
      }
      ribbonTitle.textContent = localText(
        'Why you might communicate this way',
        'Porque comunicas assim',
        'Por que você comunica assim',
        'Pourquoi tu formules ça ainsi',
        'Por qué te expresas así',
      );
      bdaySummary.textContent = localText('Find by birthday', 'Descobrir pela data de nascimento', 'Descobrir pelo aniversário', 'Trouver par date de naissance', 'Buscar por cumpleaños');
      bdayApply.textContent = localText('Use my sign', 'Usar o meu signo', 'Usar meu signo', 'Utiliser mon signe', 'Usar mi signo');
      ribbonSelect.setAttribute('aria-label', localText('Your sign', 'O teu signo', 'Seu signo', 'Ton signe', 'Tu signo'));
      bdayMonth.setAttribute('aria-label', localText('Birth month', 'Mês de nascimento', 'Mês de nascimento', 'Mois de naissance', 'Mes de nacimiento'));
      bdayDay.setAttribute('aria-label', localText('Birth day', 'Dia de nascimento', 'Dia de nascimento', 'Jour de naissance', 'Día de nacimiento'));
      ribbonSave.hidden = idx < 0;
      const isSaved = idx >= 0 && savedSign() === String(idx);
      ribbonSave.textContent = isSaved
        ? localText('Saved on device', 'Guardado aqui', 'Salvo aqui', 'Enregistré ici', 'Guardado aquí')
        : localText('Remember sign', 'Guardar signo', 'Salvar signo', 'Mémoriser', 'Recordar signo');
      ribbonSave.setAttribute('aria-pressed', String(isSaved));

      // Update Step 2: What they might have heard (live possibilities + clarifying question on uncertain phrasing)
      const reading = (!locked && !own.hidden) ? interpretMessage(original.value, goal.value, idx, toneOverride) : null;
      renderHeardCard(heardMirror, reading, (choice) => {
        toneOverride = choice;
        syncHeardAndSign();
      });

      // Update Step 4: Four-sign personalized bridge card (leading with the sign's sharp personal question)
      const bridge = idx >= 0 ? buildSignBridge(idx, original.value, goal.value) : null;
      if (bridge) {
        const h = document.createElement('p');
        h.className = 'vd-bridge-head';
        h.textContent = bridge.heading;
        const pQ = document.createElement('p');
        pQ.className = 'vd-bridge-question';
        pQ.textContent = bridge.coreQuestion;
        const pExt = document.createElement('p');
        pExt.className = 'vd-bridge-line';
        const bExt = document.createElement('b');
        bExt.textContent = localText('How it can land: ', 'Como pode soar: ', 'Como pode soar: ', 'Comment ça peut sonner : ', 'Cómo puede sonar: ');
        pExt.append(bExt, bridge.exteriorLine);
        signBridgeCard.replaceChildren(h, pQ, pExt);
      } else {
        const invite = document.createElement('p');
        invite.className = 'vd-bridge-invite';
        invite.textContent = localText(
          'Pick your sign (optional) for one personal mirror question right here—like Libra’s “If it felt fair to you too, what would you ask for?”',
          'Escolhe o teu signo (opcional) para uma pergunta pessoal aqui mesmo—como em Balança: «Se fosse justo também para ti, o que pedirias?»',
          'Escolha seu signo (opcional) para uma pergunta pessoal aqui mesmo—como em Libra: “Se fosse justo para você também, o que pediria?”',
          'Choisis ton signe (facultatif) pour une question miroir ici—comme pour Balance : « Si c’était juste pour toi aussi, que demanderais-tu ? »',
          'Elige tu signo (opcional) para una pregunta personal aquí mismo—como en Libra: «Si fuera justo para ti también, ¿qué pedirías?»',
        );
        signBridgeCard.replaceChildren(invite);
      }
      signRibbon.hidden = locked || own.hidden;
    };

    const setSignChoice = (val: string) => {
      if (sign) {
        sign.value = val;
        sign.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        ribbonSelect.value = val;
      }
      syncHeardAndSign();
    };
    ribbonSelect.addEventListener('change', () => setSignChoice(ribbonSelect.value));
    ribbonSave.addEventListener('click', () => {
      const idx = activeSignIndex();
      if (idx < 0) return;
      const next = savedSign() === String(idx) ? '' : String(idx);
      rememberSign(next);
      syncHeardAndSign();
    });
    bdayApply.addEventListener('click', () => {
      const m = Number(bdayMonth.value);
      const d = Number(bdayDay.value);
      if (!m || !d) return;
      const { coreIndex } = resolveBirthDateToCore(m, d);
      setSignChoice(String(coreIndex));
      rememberSign(String(coreIndex));
      bdayDetails.open = false;
    });
    sign?.addEventListener('change', syncHeardAndSign);
    original.addEventListener('input', () => { toneOverride = ''; });
    window.addEventListener('venus-return', syncHeardAndSign);
    window.addEventListener('astral-language', () => {
      renderProgress();
      populateRibbonOptions();
      syncHeardAndSign();
    });
    populateRibbonOptions();
    syncHeardAndSign();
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
    const draftRecap = document.createElement('aside');
    draftRecap.className = 'vd-draft-recap';
    draftRecap.translate = false;
    draftRecap.hidden = true;
    const signUpgrade = document.createElement('aside');
    signUpgrade.className = 'vd-sign-upgrade';
    signUpgrade.translate = false;
    signUpgrade.hidden = true;
    const output = document.createElement('div');
    output.className = 'draft-heading';
    output.innerHTML = '<p>Tweak any word to match your voice, then copy when ready.</p>';
    label.textContent = 'Your draft';
    label.before(draftRecap, signUpgrade, output);
    // A single missing action is safer to ask for than guessing from a story.
    const helper=document.createElement('div');
    helper.className='intent-helper';
    helper.hidden=true;
    const promptLabel=document.createElement('label');
    const fragment=document.createElement('input');
    fragment.autocomplete='off';
    fragment.maxLength=200;
    fragment.dataset.personal='';
    const makeRequest=document.createElement('button');
    makeRequest.type='button';
    const setHelperCopy=()=>{
      promptLabel.textContent=localText('Need to ask for something? Name the action.','O que queres pedir à pessoa que faça?','O que você quer pedir que a pessoa faça?','Quelle action veux-tu demander ?','¿Qué quieres pedirle que haga?');
      fragment.placeholder=localText('send me the dates by Friday','enviar-me as datas até sexta','me enviar as datas até sexta','m’envoyer les dates avant vendredi','enviarme las fechas antes del viernes');
      makeRequest.textContent=localText('Turn this into a request','Formular o pedido','Criar pedido','Formuler ma demande','Formular la petición');
      promptLabel.append(fragment);
      makeRequest.disabled=true;
    };
    fragment.oninput=()=>{makeRequest.disabled=!fragment.value.trim() || containsInstructions(fragment.value) || respectsSpace(fragment.value);};
    makeRequest.onclick=()=>{
      if(locked || helper.hidden || area.hidden || draft.value || !fragment.value.trim() || makeRequest.disabled)return;
      const action=fragment.value.trim().replace(/[.?!]+$/,'');
      const prefix=localText('Could you ','Podes ','Você pode ','Est-ce que tu pourrais ','¿Podrías ');
      const request=prefix+action+localText('?','?','?',' ?','?');
      if(draft.maxLength>0 && request.length>draft.maxLength)return;
      helper.hidden=true;
      fragment.value='';
      put(request);
      draft.focus();
    };
    helper.append(promptLabel,makeRequest);
    window.addEventListener('astral-language',()=>{if(!helper.hidden){setHelperCopy();fragment.dispatchEvent(new Event('input'));}});
    panel.querySelector('.confirm button:last-child')!.addEventListener('click',()=>{fragment.value='';helper.hidden=true;});
    output.after(helper);
    draft.addEventListener('input',()=>{if(draft.value)helper.hidden=true;});
    goal.addEventListener('input',()=>{helper.hidden=true;fragment.value='';});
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
    panel.querySelector('.reply-area .keep-private')!.after(lens);
    const extras=installSecondLook(panel,goal,draft,paused,put,()=>Boolean(locked || respectsSpace(original.value) || own.hidden || area.hidden || pending || privateInvite));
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
      stepCaption.hidden = progress.hidden;
      const activeStep = result ? 4 : activeSignIndex() >= 0 && goal.value.trim() ? 3 : goal.value.trim() ? 2 : original.value.trim() ? 1 : 0;
      const stepItems = progress.querySelectorAll('li');
      stepItems.forEach((item, i) => {
        item.toggleAttribute('data-current', i === activeStep);
        item.toggleAttribute('data-complete', i < activeStep);
      });
      const stepLabel = stepItems[activeStep]?.textContent || '';
      stepCaption.textContent = localText(
        `Step ${activeStep + 1} of 5 · ${stepLabel}`,
        `Passo ${activeStep + 1} de 5 · ${stepLabel}`,
        `Passo ${activeStep + 1} de 5 · ${stepLabel}`,
        `Étape ${activeStep + 1} sur 5 · ${stepLabel}`,
        `Paso ${activeStep + 1} de 5 · ${stepLabel}`,
      );
      tools.hidden = proposal.hidden;
      lens.hidden = !result || locked || own.hidden;
      signRibbon.hidden = locked || own.hidden || result;
      if (result && !heardMirror.hidden) heardMirror.hidden = true;
      else if (!result) syncHeardAndSign();
      const recapReading = result && !locked && !own.hidden ? interpretMessage(original.value, goal.value, activeSignIndex(), toneOverride) : null;
      const recapBridge = result && !locked && !own.hidden ? buildSignBridge(activeSignIndex(), original.value, goal.value) : null;
      draftRecap.hidden = !recapReading && !recapBridge;
      if (recapReading || recapBridge) {
        const recapNodes: HTMLElement[] = [];
        if (original.value.trim()) {
          const q = document.createElement('p');
          q.className = 'vd-recap-said';
          const qb = document.createElement('b');
          qb.textContent = localText('What you said: ', 'O que disseste: ', 'O que você disse: ', 'Ce que tu as dit : ', 'Lo que dijiste: ');
          const qVal = document.createElement('span');
          qVal.dataset.personal = '';
          qVal.textContent = '“' + original.value.trim().slice(0, 140) + '”';
          q.append(qb, qVal);
          recapNodes.push(q);
        }
        if (recapReading?.contradiction) {
          const c = document.createElement('p');
          c.className = 'vd-recap-gap';
          const cb = document.createElement('b');
          cb.textContent = localText('The gap: ', 'O desencontro: ', 'O desencontro: ', 'Le décalage : ', 'El desajuste: ');
          c.append(cb, recapReading.contradiction);
          recapNodes.push(c);
        } else if (recapReading) {
          const h = document.createElement('p');
          h.className = 'vd-recap-heard';
          const hb = document.createElement('b');
          hb.textContent = localText('How it may have landed: ', 'Como pode ter soado: ', 'Como pode ter soado: ', 'Comment ça a pu sonner : ', 'Cómo pudo sonar: ');
          h.append(hb, recapReading.headline);
          recapNodes.push(h);
        }
        if (recapBridge) {
          const sq = document.createElement('p');
          sq.className = 'vd-recap-sign-q';
          const sb = document.createElement('b');
          sb.textContent = `${recapBridge.signName} · `;
          sq.append(sb, recapBridge.coreQuestion);
          recapNodes.push(sq);
        }
        draftRecap.replaceChildren(...recapNodes);
      } else {
        draftRecap.replaceChildren();
      }
      const guided = result && !locked && !own.hidden ? signGuidedDraft(activeSignIndex(), original.value, goal.value, draft.value) : null;
      const canApply = Boolean(guided && !contradicts(goal.value,guided.line) && !gaps(goal.value,guided.line).length && guided.line.trim() && guided.line.trim() !== draft.value.trim());
      signUpgrade.hidden = !canApply;
      if (canApply && guided) {
        const whyP = document.createElement('p');
        whyP.className = 'vd-sign-upgrade-why';
        whyP.textContent = guided.why;
        const previewP = document.createElement('p');
        previewP.className = 'vd-sign-upgrade-line';
        previewP.dataset.personal = '';
        previewP.textContent = '“' + guided.line + '”';
        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'vd-sign-apply';
        applyBtn.textContent = localText(
          `Apply your ${guided.signName} insight`,
          `Aplicar a lente de ${guided.signName}`,
          `Aplicar o ajuste de ${guided.signName}`,
          `Appliquer l’ajustement ${guided.signName}`,
          `Aplicar tu ajuste de ${guided.signName}`,
        );
        applyBtn.onclick = () => {
          if (locked) return;
          put(guided.line);
          draft.focus({ preventScroll: true });
          syncStage();
        };
        signUpgrade.replaceChildren(whyP, previewP, applyBtn);
      } else {
        signUpgrade.replaceChildren();
      }
      extras.sync();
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
    inlineDemo.translate = false;
    const syncInlineDemo = () => {
      inlineDemo.textContent = localText(
        'Try an example: see how a text gets misread',
        'Ver um exemplo: como uma mensagem pode ser mal entendida',
        'Ver um exemplo: como uma mensagem pode ser mal interpretada',
        'Voir un exemple : comment un message peut être mal compris',
        'Ver un ejemplo: cómo un mensaje puede malinterpretarse',
      );
    };
    syncInlineDemo();
    window.addEventListener('astral-language', () => {
      syncInlineDemo();
      if (!panel.classList.contains('demo-mode')) stopDemo();
    });
    saidLabel.before(inlineDemo);
    const useOwn = document.createElement('button');
    useOwn.textContent = 'Use my own message';
    useOwn.type = 'button';
    useOwn.className = 'use-personal';
    useOwn.hidden = true;
    check.after(useOwn);
    const stopDemo = () => {
      panel.classList.remove('demo-mode');
      useOwn.hidden = true;
      prompt.textContent = localText(
        'Start with what you sent (optional) to see how it might have landed, then add what you actually meant. Your sign shows why you may phrase things this way.',
        'Começa pelo que enviaste (opcional) para veres como pode ter soado e escreve o que querias dizer. O teu signo ajuda a perceber o teu estilo.',
        'Comece pelo que você enviou (opcional) para ver como pode ter soado e escreva o que quis dizer. Seu signo ajuda a entender seu estilo.',
        'Commence par ce que tu as envoyé (facultatif) pour voir comment ça a pu sonner, puis écris ton intention. Ton signe éclaire ton style.',
        'Empieza por lo que enviaste (opcional) para ver cómo pudo sonar y escribe lo que realmente querías decir. Tu signo aclara tu estilo.',
      );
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
      original.value = localText(
        'yeah idk if we should submit this anymore',
        'não sei se devíamos enviar isto ainda',
        'não sei se a gente devia enviar isso ainda',
        'ouais je sais pas si on devrait encore soumettre ça',
        'no sé si deberíamos enviar esto ya',
      );
      goal.value = localText(
        'I actually want to submit our short film after removing a private voicemail from my mother. I’m not ready for strangers to hear her voice.',
        'Quero mesmo enviar a nossa curta-metragem depois de tirar uma mensagem de voz privada da minha mãe. Não estou pronta para que estranhos ouçam a voz dela.',
        'Eu quero sim enviar nosso curta depois de tirar um áudio privado da minha mãe. Não estou pronta para estranhos ouvirem a voz dela.',
        'Je veux vraiment soumettre notre court-métrage après avoir retiré un message vocal privé de ma mère. Je ne suis pas prête à ce que des inconnus entendent sa voix.',
        'Sí quiero enviar nuestro cortometraje después de quitar un audio privado de mi madre. No estoy lista para que desconocidos escuchen su voz.',
      );
      original.dispatchEvent(new Event('input',{bubbles:true}));
      goal.dispatchEvent(new Event('input',{bubbles:true}));
      panel.classList.add('demo-mode');
      prompt.textContent = localText(
        'Example loaded: see how “idk if we should submit this anymore” can be misread below, then tap “Draft my reply” to bridge what was said with what was meant.',
        'Exemplo carregado: vê abaixo como a mensagem pode ser mal interpretada e toca em «Redigir resposta» para ligar o que disseste ao que querias dizer.',
        'Exemplo carregado: veja abaixo como a mensagem pode ser mal interpretada e toque em “Rascunhar resposta” para ligar o que disse ao que quis dizer.',
        'Exemple chargé : vois ci-dessous comment ce message peut être interprété, puis clique sur « Rédiger » pour relier tes mots à ton intention.',
        'Ejemplo cargado: mira abajo cómo pudo malinterpretarse el mensaje y pulsa «Redactar respuesta» para unir lo que dijiste con lo que querías decir.',
      );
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
    draft.addEventListener('input',syncStage);
    sign?.addEventListener('change',syncStage);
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
        (visible === area && !copyGuard.hidden ? copyGuard : visible)?.scrollIntoView({block:'start'});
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
