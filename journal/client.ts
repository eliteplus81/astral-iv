import { formatFourSignTakeaway, initLocale, t } from '../src/locale';
import '../src/locale.css';
import './venus.css';
import { BIRTH_MONTHS } from '../src/framework/birthDate';
import { resolveBirthDateToCore, ZODIAC_SIGNS } from '../src/framework/zodiac';

import './browse';
import { installConversation } from './conversation';
import { unsafeRecipientDraft } from './message-roles';
import { localText } from './intent';
// Keep the optional guide out of the initial editor and reading bundle.
// A tap during startup takes priority over the idle load.
function scheduleGuide(){
  const triggers=['venus-open-session','venus-open-grounding'];
  let pending:Promise<void>|undefined;
  let queued:CustomEvent|undefined;
  function load(){
    pending??=import('./avatar').then(({installAvatarAgent})=>{
      installAvatarAgent();
      triggers.forEach(type=>window.removeEventListener(type,launch));
      if(queued)window.dispatchEvent(new CustomEvent(queued.type,{detail:queued.detail}));
      queued=undefined;
    }).catch(()=>{
      pending=undefined;
      if(queued){
        const host=document.querySelector('[data-checkin]')?.parentElement;
        if(host&&!host.querySelector('.guide-retry')){
          const retry=document.createElement('button');
          retry.type='button';retry.className='guide-retry';
          retry.textContent=({'pt-BR':'Tentar novamente','pt-PT':'Tentar de novo',fr:'Réessayer',es:'Reintentar'} as Record<string,string>)[document.documentElement.lang]||'Try again';
          retry.onclick=()=>location.reload();host.append(retry);
        }
      }
    });
  }
  function launch(e:Event){queued=e as CustomEvent;load()}
  triggers.forEach(type=>window.addEventListener(type,launch));
  // Let the first frame reach the screen before optional code competes
  // with the chosen language, typefaces or artwork. Taps still load now.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if('requestIdleCallback' in window)window.requestIdleCallback(load,{timeout:1100});
    else setTimeout(load,150);
  }));
}

// Lesson headings must exist before building the table of contents.
export function startJournal(installRecall?: () => void) {
  const sharedLanguage = document.documentElement.dataset.sharedLanguage;
  const previewTitle = document.querySelector('title')?.dataset.source;
  const caseTitle = document.querySelector('.case-heading h1')?.textContent;
  const sourceTitle = previewTitle || caseTitle;
  if (sourceTitle) window.addEventListener('astral-language', () => {
    document.title = t(sourceTitle) + ' | Venus in Drafts';
  });
  if (sharedLanguage) {
    const canonical = new URL(location.href);
    canonical.pathname = canonical.pathname.replace('/share/' + sharedLanguage + '/', '/');
    canonical.searchParams.set('lang', sharedLanguage);
    history.replaceState(history.state, '', canonical);
  }
  if (location.hash === '#case-study' && document.querySelector('.separate-case')) {
    location.replace('/casebook' + location.pathname + location.search);
  }
  function normalize(text: string) {
    return text
      .normalize('NFKD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
      .trim();
  }

  const article = document.querySelector<HTMLElement>('.post');
  const articleBody = article?.querySelector('.post-body');
  const headings = Array.from(articleBody?.querySelectorAll<HTMLHeadingElement>('h2:not(.worked h2, .personal-option h2, .study h2)') ?? []);

  if (article && articleBody && headings.length) {
    const contents = document.createElement('details');
    contents.className = 'article-contents';
    const wideLayout = matchMedia('(min-width: 840px)');
    contents.open = false;
    wideLayout.addEventListener('change', () => {
      contents.open = false;
    });
    const summary = document.createElement('summary');
    summary.textContent = 'On this page';
    const navigation = document.createElement('nav');
    navigation.setAttribute('aria-label', 'On this page');
    const list = document.createElement('ol');

    const targets = headings.map((heading, index) => {
      const target = heading.id ? heading : (heading.closest<HTMLElement>('section[id], .path-reading[id], .own-reading') ?? heading);
      if (!target.id) {
        const base =
          normalize(heading.textContent ?? '').replaceAll(' ', '-') || `section-${index + 1}`;
        let id = base;
        let suffix = 2;
        while (document.getElementById(id)) id = `${base}-${suffix++}`;
        target.id = id;
      }

      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${encodeURIComponent(target.id)}`;
      link.textContent = heading.textContent;
      target.tabIndex = -1;
      link.addEventListener('click', () => {
        contents.open = false;
        document.querySelector<HTMLDetailsElement>('.article-actions')!.open = false;
        target.focus({ preventScroll: true });
      });
      item.append(link);
      list.append(item);
      return { heading, link };
    });

    navigation.append(list);
    contents.append(summary, navigation);
    const host = document.querySelector('.article-actions')!;
    host.append(contents);
    document.addEventListener('click', (e) => {
      if (!wideLayout.matches && !contents.contains(e.target as Node)) contents.open = false;
    });
    document.addEventListener('keydown', (e) => {
      if (!wideLayout.matches && e.key === 'Escape' && contents.open) {
        contents.open = false;
        summary.focus();
      }
    });
    summary.textContent = 'Contents';


    const progress = document.createElement('div');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    (document.querySelector('.masthead') ?? document.body).append(progress);

    let pending = false;
    const readingArticle = article;
    function updateReadingPosition() {
      pending = false;
      const articleBounds = readingArticle.getBoundingClientRect();
      const travel = Math.max(1, articleBounds.height - window.innerHeight);
      progress.style.setProperty(
        '--completed',
        String(Math.min(1, Math.max(0, -articleBounds.top / travel))),
      );
      const active = targets.findLastIndex(
        ({ heading }) => heading.getBoundingClientRect().top <= 136,
      );
      targets.forEach(({ link }, index) => {
        if (index === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    function scheduleReadingUpdate() {
      if (document.hidden) {
        updateReadingPosition();
        return;
      }
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateReadingPosition);
    }

    window.addEventListener('scroll', scheduleReadingUpdate, { passive: true });
    window.addEventListener('resize', scheduleReadingUpdate);
    window.addEventListener('pageshow', updateReadingPosition);
    updateReadingPosition();

    // The page can be opened directly at a chapter generated by this module.
    const fragment = window.location.hash.slice(1);
    if (fragment && targets.some(({ link }) => link.hash.slice(1) === fragment)) {
      document.getElementById(decodeURIComponent(fragment))?.scrollIntoView();
    }
  }

  const birthday = document.querySelector<HTMLFormElement>('#portrait-birth');
  if (birthday) {
    const month = birthday.querySelector<HTMLSelectElement>('#birth-month')!;
    const day = birthday.querySelector<HTMLSelectElement>('#birth-day')!;
    const output = document.querySelector<HTMLElement>('.birth-answer')!;
    const entries = document.querySelectorAll<HTMLAnchorElement>('.sign-shelf a');
    birthday.closest('details')!.hidden = false;
    for (const item of BIRTH_MONTHS) month.add(new Option(item.label, String(item.value)));
    month.onchange = () => {
      output.replaceChildren();
      const count = BIRTH_MONTHS[Number(month.value) - 1]?.days || 0;
      day.replaceChildren(new Option('Day', ''));
      day.disabled = !count;
      for (let i = 1; i <= count; i++) day.add(new Option(String(i), String(i)));
    };
    day.onchange = () => output.replaceChildren();
    birthday.onsubmit = (event) => {
      event.preventDefault();
      if (!month.value || !day.value) return;
      const { coreIndex, cuspAlternateCoreIndex } = resolveBirthDateToCore(
        Number(month.value),
        Number(day.value),
      );
      const link = (index: number, exterior = false) => {
        const a = document.createElement('a');
        const name = ZODIAC_SIGNS[index].name;
        a.href = exterior ? '/' + name.toLowerCase() + '-exterior/' : entries[index].href;
        a.textContent = exterior ? 'Explore ' + name + ' Exterior →' : 'Read ' + name + ' Core →';
        return a;
      };
      const pair = (i: number) => {
        const span = document.createElement('span');
        span.append(link(i), link((i + 4) % entries.length, true));
        return span;
      };
      output.replaceChildren(pair(coreIndex));
      if (cuspAlternateCoreIndex !== null)
        output.append('Near a sign boundary? Compare this reading.', pair(cuspAlternateCoreIndex));
    };
  }

  document.querySelectorAll<HTMLButtonElement>('.copy-portrait-mirror').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.coreIndex);
      if (!Number.isInteger(idx)) return;
      const status = btn.parentElement?.querySelector<HTMLElement>('.portrait-copy-status');
      const block = btn.closest('.portrait-text-section');
      const labels = Array.from(block?.querySelectorAll('dl > div') ?? [], row =>
        [row.querySelector('dt')?.textContent, row.querySelector('dd')?.textContent].join(' — '));
      const summary = [...formatFourSignTakeaway(idx, t).split('\n').slice(0, 5), ...labels].join('\n');
      try {
        await navigator.clipboard.writeText(summary);
        if (status) {
          status.textContent = 'Copied 4-sign takeaway — none of your private notes were included.';
        }
      } catch {
        if (status) status.textContent = 'Use Copy on your device';
      }
    });
  });

  const portraitSign = document.querySelector<HTMLElement>('[data-portrait-sign]')?.dataset.portraitSign;
  if (portraitSign) {
    try { sessionStorage.setItem('astral.map.core',portraitSign); } catch { /* local only */ }
  }
  const lookup = document.querySelector<HTMLFormElement>('#lookup');
  const core = document.querySelector<HTMLSelectElement>('#core');
  if (lookup && core) {
    const readings = document.querySelectorAll<HTMLElement>('[data-core]');
    const nodes = document.querySelectorAll<HTMLButtonElement>('.orbit-node');
    const chart = document.querySelector<HTMLElement>('.astrolabe')!;
    try {
      const previous = sessionStorage.getItem('astral.map.core');
      if (previous && Array.from(core.options).some((option) => option.value === previous))
        core.value = previous;
    } catch {
      /* Use the default reading. */
    }
    let angle = 60;
    const stepCount = document.getElementById('map-step-count');
    const mapPrev = document.getElementById('map-prev') as HTMLButtonElement | null;
    const mapNext = document.getElementById('map-next') as HTMLButtonElement | null;
    const mapPlay = document.getElementById('map-play') as HTMLButtonElement | null;
    let mapTimer = 0;
    const stopMapAuto = () => {
      if (mapTimer) {
        window.clearInterval(mapTimer);
        mapTimer = 0;
      }
      if (mapPlay) {
        mapPlay.setAttribute('aria-pressed', 'false');
        mapPlay.dataset.state = 'paused';
        mapPlay.setAttribute('aria-label', t('Play slideshow'));
      }
    };
    const stepMap = (delta: number, fromAuto = false) => {
      if (!fromAuto) stopMapAuto();
      core.selectedIndex = (core.selectedIndex + delta + core.options.length) % core.options.length;
      rememberMap(false);
    };
    mapPrev?.addEventListener('click', () => stepMap(-1));
    mapNext?.addEventListener('click', () => stepMap(1));
    mapPlay?.addEventListener('click', () => {
      if (mapTimer) {
        stopMapAuto();
      } else {
        mapPlay.setAttribute('aria-pressed', 'true');
        mapPlay.dataset.state = 'playing';
        mapPlay.setAttribute('aria-label', t('Pause slideshow'));
        mapTimer = window.setInterval(() => {
          if (document.hidden || document.getElementById('map')?.hidden) return;
          stepMap(1, true);
        }, 3800);
      }
    });
    window.addEventListener('astral-language', () => {
      if (mapPlay) mapPlay.setAttribute('aria-label', t(mapTimer ? 'Pause slideshow' : 'Play slideshow'));
    });
    // Interactive drag-to-spin, horizontal swipe & trackpad wheel directly on the zodiac wheel
    let wheelDrag: { id: number; mode: 'touch' | 'pointer'; startX: number; startY: number; lastX: number; lastAngle: number; accum: number; swipeAccum: number; useLinear: boolean; startIndex: number; locked: 'spin' | 'y' | null; moved: boolean } | null = null;
    let wheelRecentTouchUntil = 0;
    let wheelScrollCooldownUntil = 0;
    let wheelScrollAccum = 0;
    let wheelScrollLastAt = 0;
    let suppressNodeClickUntil = 0;
    const wheelPolar = (clientX: number, clientY: number) => {
      const rect = chart.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      return {
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
        distRatio: Math.hypot(dx, dy) / Math.max(1, Math.min(rect.width, rect.height) * 0.5),
      };
    };
    const startWheel = (id: number, mode: 'touch' | 'pointer', x: number, y: number) => {
      const p = wheelPolar(x, y);
      wheelDrag = {
        id, mode, startX: x, startY: y, lastX: x, lastAngle: p.angle,
        accum: 0, swipeAccum: 0, useLinear: p.distRatio < 0.42, startIndex: core.selectedIndex, locked: null, moved: false,
      };
    };
    const moveWheel = (x: number, y: number, pointerId?: number) => {
      if (!wheelDrag || wheelDrag.locked === 'y') return false;
      const dx = x - wheelDrag.startX;
      const dy = y - wheelDrag.startY;
      const dist = Math.hypot(dx, dy);
      if (!wheelDrag.locked && dist >= 9) {
        if (wheelDrag.mode === 'touch' && wheelDrag.useLinear && Math.abs(dy) > Math.abs(dx) * 1.1) {
          wheelDrag.locked = 'y';
          return false;
        }
        wheelDrag.locked = 'spin';
        wheelDrag.moved = true;
        chart.classList.add('is-spinning');
        if (pointerId !== undefined) {
          try { chart.setPointerCapture?.(pointerId); } catch { /* ignore */ }
        }
        stopMapAuto();
      }
      if (!wheelDrag.moved) return false;
      if (wheelDrag.useLinear) {
        wheelDrag.swipeAccum += x - wheelDrag.lastX;
        wheelDrag.lastX = x;
        if (Math.abs(wheelDrag.swipeAccum) >= 38) {
          const steps = wheelDrag.swipeAccum < 0 ? 1 : -1;
          wheelDrag.swipeAccum = 0;
          stepMap(steps);
        }
      } else {
        const nextA = wheelPolar(x, y).angle;
        let deltaA = nextA - wheelDrag.lastAngle;
        if (deltaA > 180) deltaA -= 360;
        if (deltaA < -180) deltaA += 360;
        wheelDrag.lastAngle = nextA;
        wheelDrag.accum += deltaA;
        if (Math.abs(wheelDrag.accum) >= 26) {
          const steps = wheelDrag.accum > 0 ? Math.floor(wheelDrag.accum / 26) : Math.ceil(wheelDrag.accum / 26);
          wheelDrag.accum -= steps * 26;
          stepMap(steps);
        }
      }
      return true;
    };
    const endWheel = (cancelled = false) => {
      if (!wheelDrag) return;
      const { moved, startIndex } = wheelDrag;
      wheelDrag = null;
      chart.classList.remove('is-spinning');
      if (cancelled && moved && core.selectedIndex !== startIndex) {
        core.selectedIndex = startIndex;
        rememberMap(false);
      } else if (moved) {
        suppressNodeClickUntil = performance.now() + 280;
      }
    };
    chart.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      wheelRecentTouchUntil = performance.now() + 500;
      const t0 = e.touches[0];
      startWheel(t0.identifier, 'touch', t0.clientX, t0.clientY);
    }, { passive: true });
    chart.addEventListener('touchmove', (e) => {
      if (!wheelDrag || wheelDrag.mode !== 'touch') return;
      const t0 = Array.from(e.touches).find((item) => item.identifier === wheelDrag!.id);
      if (!t0) return;
      if (moveWheel(t0.clientX, t0.clientY)) e.preventDefault();
    }, { passive: false });
    chart.addEventListener('touchend', () => {
      if (wheelDrag?.mode === 'touch') {
        wheelRecentTouchUntil = performance.now() + 450;
        endWheel(false);
      }
    });
    chart.addEventListener('touchcancel', () => {
      if (wheelDrag?.mode === 'touch') endWheel(true);
    });
    chart.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'touch' && performance.now() < wheelRecentTouchUntil) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startWheel(e.pointerId, 'pointer', e.clientX, e.clientY);
    });
    chart.addEventListener('pointermove', (e) => {
      if (!wheelDrag || wheelDrag.mode !== 'pointer' || wheelDrag.id !== e.pointerId) return;
      moveWheel(e.clientX, e.clientY, e.pointerType === 'touch' ? undefined : e.pointerId);
    });
    const endWheelPointer = (cancelled: boolean) => (e: PointerEvent) => {
      if (!wheelDrag || wheelDrag.mode !== 'pointer' || wheelDrag.id !== e.pointerId) return;
      try { if (chart.hasPointerCapture?.(e.pointerId)) chart.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      endWheel(cancelled);
    };
    chart.addEventListener('pointerup', endWheelPointer(false));
    chart.addEventListener('pointercancel', endWheelPointer(true));
    chart.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2 || Math.abs(e.deltaX) < 5) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelScrollLastAt > 180) wheelScrollAccum = 0;
      wheelScrollLastAt = now;
      wheelScrollAccum += e.deltaX;
      if (now >= wheelScrollCooldownUntil && Math.abs(wheelScrollAccum) >= 40) {
        stepMap(wheelScrollAccum > 0 ? 1 : -1);
        wheelScrollAccum = 0;
        wheelScrollCooldownUntil = now + 400;
      }
    }, { passive: false });
    nodes.forEach((button, index) => {
      button.disabled = false;
      button.onclick = () => {
        if (performance.now() < suppressNodeClickUntil) return;
        stopMapAuto();
        core.selectedIndex = index;
        core.dispatchEvent(new Event('change'));
      };
    });
    const update = () => {
      const index = core.selectedIndex;
      if (stepCount) stepCount.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(core.options.length);
      const portrait = document.querySelector<HTMLAnchorElement>('#my-portrait')!;
      portrait.href = '/signs/' + core.value.toLowerCase() + '/';
      portrait.textContent = 'Read my ' + core.value + ' portrait →';
      document.getElementById('map-question')!.textContent = document.querySelectorAll('.sign-focus')[index].textContent;
      core.dispatchEvent(new Event('readingchange'));
      try {
        sessionStorage.setItem('astral.map.core', core.value);
      } catch {
        /* Selection still works. */
      }
      angle += ((index * 30 - (angle % 360) + 540) % 360) - 180;
      chart.style.setProperty('--angle', angle + 'deg');
      nodes.forEach((button, position) => {
        const offset = (position - index + 12) % 12;
        const roles: Record<number, string> = {
          0: 'core',
          3: 'balance',
          4: 'exterior',
          9: 'balance',
        };
        button.dataset.role = roles[offset] ?? '';
        button.setAttribute('aria-pressed', String(offset === 0));
      });
      for (const reading of readings) reading.hidden = reading.dataset.core !== core.value;
    };
    const loadMap = () => {
      const [section, params] = location.hash.slice(1).split('?');
      if (!['reading', 'map'].includes(section)) return;
      const chosen = new URLSearchParams(params).get('core');
      let remembered: string|null = null;
      try { remembered = sessionStorage.getItem('astral.map.core'); } catch { /* local only */ }
      if (!chosen && remembered && Array.from(core.options).some(o=>o.value===remembered)) core.value = remembered;
      if (chosen && Array.from(core.options).some((option) => option.value === chosen))
        core.value = chosen;
      update();
      if (section === 'reading') document.getElementById('reading')?.scrollIntoView();
    };
    const rememberMap = (push = false) => {
      if (/^#(map|reading)([?]|$)/.test(location.hash)) {
        document.getElementById('reading')!.hidden = true;
        const nextHash = '#map?core=' + core.value;
        if (push && location.hash !== nextHash) history.pushState(history.state, '', nextHash);
        else history.replaceState(history.state, '', nextHash);
      }
      update();
    };
    lookup.hidden = false;
    const month = lookup.querySelector<HTMLSelectElement>('#month')!;
    const day = lookup.querySelector<HTMLSelectElement>('#day')!;
    const result = lookup.querySelector<HTMLElement>('#date-result')!;
    for (const item of BIRTH_MONTHS) month.add(new Option(item.label, String(item.value)));
    const fillDays = () => {
      const previous = day.value;
      day.replaceChildren();
      const count = BIRTH_MONTHS[month.selectedIndex].days;
      for (let i = 1; i <= count; i++) day.add(new Option(String(i), String(i)));
      if (previous && Number(previous) <= count) day.value = previous;
      else if (previous) day.selectedIndex = -1;
      result.textContent = '';
    };
    fillDays();
    month.addEventListener('change', fillDays);
    day.addEventListener('change', () => {
      result.textContent = '';
    });
    core.addEventListener('change', () => {
      result.textContent = '';
      rememberMap(true);
    });
    lookup.addEventListener('submit', (event) => {
      event.preventDefault();
      const { coreIndex, cuspAlternateCoreIndex } = resolveBirthDateToCore(
        Number(month.value),
        Number(day.value),
      );
      core.selectedIndex = coreIndex;
      rememberMap();
      const link = document.createElement('a');
      link.href = '/signs/' + core.value.toLowerCase() + '/';
      link.textContent = 'Read your ' + core.value + ' portrait →';
      result.replaceChildren(link);
      if (cuspAlternateCoreIndex !== null) {
        const alternate = core.options[cuspAlternateCoreIndex].value;
        result.textContent +=
          ' This date is near a boundary. You can also select ' + alternate + ' above to compare.';
      }
    });
    window.addEventListener('pageshow', loadMap);
    window.addEventListener('hashchange', loadMap);
    update();
    loadMap();
  }

  const answer = document.getElementById('answer');
  if (answer) {
    answer.hidden = false;
    const draft = answer.querySelector<HTMLTextAreaElement>('#draft')!;
    const copy = answer.querySelector<HTMLButtonElement>('#copy-draft')!;
    const unlock = document.querySelector<HTMLButtonElement>('#unlock')!;
    const fact = document.getElementById('locker-fact')!;
    const solution = document.querySelector<HTMLDetailsElement>('.solution')!;
    const review = document.getElementById('locker-review')!;
    const afterLocker = document.getElementById('after-locker')!;
    const choices = Array.from(answer.querySelectorAll<HTMLInputElement>('input[name=allocation]'));
    const [before, after] = review.querySelectorAll('p');
    const answers = choices.map((c) => c.parentElement!.textContent!);
    const feedback = document.getElementById('locker-feedback')!;
    const reveal = answer.querySelector<HTMLButtonElement>('#locker-compare')!;
    const selected = () => choices.findIndex((item) => item.checked);
    const unlockHint = document.getElementById('unlock-hint');
    const trackSteps = answer.querySelectorAll<HTMLLIElement>('.task-track li');
    const syncLockerTrack = (stepIdx: number) => {
      trackSteps.forEach((li, i) => {
        li.toggleAttribute('data-current', i === stepIdx);
        if (i === stepIdx) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
    };
    solution.hidden = true;
    unlock.disabled = selected() < 0;
    if (unlockHint) unlockHint.hidden = !unlock.disabled;
    syncLockerTrack(0);
    choices.forEach(
      (item) =>
        (item.onchange = () => {
          unlock.disabled = false;
          if (unlockHint) unlockHint.hidden = true;
          afterLocker.hidden = review.hidden = solution.hidden = fact.hidden = true;
          solution.open = false;
          unlock.hidden = false;
          syncLockerTrack(0);
        }),
    );
    unlock.onclick = () => {
      unlock.hidden = true;
      if (unlockHint) unlockHint.hidden = true;
      fact.hidden = false;
      syncLockerTrack(1);
      fact.querySelector<HTMLElement>('.locker-schedule')!.focus();
    };
    reveal.onclick = () => {
      const index = selected();
      if (index < 0) return;
      before.textContent = answers[index];
      after.toggleAttribute('data-personal', !!draft.value.trim());
      after.textContent = draft.value.trim() || 'Answered aloud or left blank';
      feedback.textContent = [
        'Both teams need the entire locker, but on different days. What could you divide besides space?',
        'Arrival order would shut out a team even when the locker is empty. What does the timetable let you offer?',
        'You asked about timing first. Now check who returns the key and when.',
      ][index];
      afterLocker.hidden = review.hidden = solution.hidden = false;
      solution.open = true;
      syncLockerTrack(2);
      review.querySelector('h2')!.focus();
    };
    copy.disabled = true;
    draft.addEventListener('input', () => {
      copy.disabled = !draft.value.trim();
      if (!review.hidden) after.toggleAttribute('data-personal', !!draft.value.trim());
      after.textContent = draft.value.trim() || 'Answered aloud or left blank';
      copy.textContent = 'Copy my reply';
    });
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(draft.value);
        copy.textContent = 'Reply copied';
      } catch {
        draft.select();
        copy.textContent = 'Select Copy on your device';
      }
    };
  }

  const share = document.querySelector<HTMLButtonElement>('#share');
  if (share && navigator.clipboard) {
    share.hidden = false;
    share.onclick = async () => {
      try {
        const shared = new URL(location.pathname, location.origin);
        const language = document.documentElement.lang;
        if (language === 'en') shared.searchParams.set('lang', language);
        else shared.pathname = '/share/' + language + shared.pathname;
        shared.hash = location.hash;
        await navigator.clipboard.writeText(shared.href);
        share.textContent = 'Link copied';
      } catch {
        share.textContent = 'Copy the URL from your browser';
      }
    };
  }

  const save = document.querySelector<HTMLButtonElement>('#save');

  const prefix = 'astral.journal.saved.';
  const articleKey = prefix + location.pathname.replace(/\/$/, '') + '/';
  if (save) {
    try {
      const refresh = () => {
        if (save) {
          const active = localStorage.getItem(articleKey) === '1';
          save.hidden = false;
          save.textContent = active ? 'Remove from saved' : 'Save article';
          save.setAttribute('aria-pressed', String(active));
        }
      };
      refresh();
      window.addEventListener('pageshow', refresh);
      window.addEventListener('storage', refresh);
      if (save)
        save.onclick = () => {
          try {
            if (localStorage.getItem(articleKey)) localStorage.removeItem(articleKey);
            else localStorage.setItem(articleKey, '1');
            refresh();
          } catch {
            save.textContent = 'Storage unavailable';
          }
        };
    } catch {
      if (save) save.hidden = true;
    }
  }

  // A reply belongs only to its own branch. Private outcomes have no editor or copy action.
  const branches = document.querySelectorAll<HTMLDetailsElement>('.reply-path');
  for (const branch of branches) {
    branch.addEventListener('toggle', () => {
      if (branch.open) for (const other of branches) if (other !== branch) other.open = false;
    });
  }
  for (const editor of document.querySelectorAll<HTMLElement>('.reply-editor')) {
    const branch = editor.closest('details')!;
    const field = editor.querySelector('textarea')!;
    const copy = editor.querySelector('button')!;
    const status = editor.querySelector('small')!;
    const original = branch.querySelector('p')!.textContent!;
    let edited = false;
    function syncReply() {
      if (!edited) field.value = t(original);
      copy.disabled = !branch.open || !field.value.trim();
      status.textContent = '';
    }
    field.oninput = () => { edited = true; syncReply(); };
    branch.addEventListener('toggle', syncReply);
    window.addEventListener('astral-language', syncReply);
    copy.onclick = async () => {
      if (!branch.open || !field.value.trim()) return;
      try {
        await navigator.clipboard.writeText(field.value);
        status.textContent = 'Reply copied';
      } catch {
        field.select();
        status.textContent = 'Use Copy on your device';
      }
    };
    syncReply();
    editor.hidden = false;
  }
  const plan = document.querySelector<HTMLElement>('.takeaway');
  if (plan) {
    const field = plan.querySelector<HTMLTextAreaElement>('textarea')!;
    const copy = plan.querySelector<HTMLButtonElement>('[data-copy]')!;
    const example = plan.querySelector<HTMLButtonElement>('[data-example]')!;
    const getSample = () =>
      t(plan.dataset.exampleText || plan.querySelector('template')!.content.textContent!);
    let inserted = '';
    // Synchronize only a pristine generated draft. User edits always take priority.
    plan.addEventListener('examplechange', () => {
      if (inserted && field.value === inserted) field.value = inserted = getSample();
      updatePlan();
    });
    plan.addEventListener('useplan', () => {
      if (!field.value.trim()) field.value = inserted = getSample();
      updatePlan();
    });
    plan.querySelector<HTMLElement>('.plan-tools')!.hidden = false;
    const updatePlan = () => {
      copy.disabled = !field.value.trim();
      copy.textContent = 'Copy my plan';
      example.disabled = field.value.includes(getSample());
      example.textContent = example.disabled
        ? 'Draft added'
        : field.value.trim()
          ? 'Add example'
          : 'Use an example';
    };
    field.oninput = () => {
      inserted = '';
      updatePlan();
    };
    example.onclick = () => {
      const sample = getSample();
      const value = field.value.trim();
      if (value.length + sample.length + 2 > field.maxLength) {
        example.textContent = 'Example needs more space';
        return;
      }
      inserted = value ? '' : sample;
      field.value = value ? value + '\n' + sample : sample;
      updatePlan();
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    };
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(field.value);
        copy.textContent = 'Plan copied';
      } catch {
        field.select();
        copy.textContent = 'Use Copy on your device';
      }
    };
    updatePlan();
    window.addEventListener('pageshow', updatePlan);
  }

  installRecall?.();

  const scene = document.querySelector<HTMLElement>('.scene-choice');
  if (scene) {
    const part = (id: string) => scene.querySelector<HTMLElement>('#scene-' + id)!;
    const reset = part('reset');
    const options = part('options');
    const change = part('change');
    const result = part('result');
    const showStart = () => {
      change.hidden = result.hidden = reset.hidden = true;
      options.hidden = false;
    };
    showStart();
    scene.hidden = false;
    reset.onclick = () => {
      showStart();
      scene.querySelector<HTMLElement>('#choice-prompt')!.focus();
    };
    for (const button of options.querySelectorAll('button')) {
      const original = button.textContent;
      button.onclick = () => {
        if (change.hidden) {
          part('first').textContent = 'First choice — ' + original;
          change.hidden = reset.hidden = false;
          part('fact').focus();
        } else {
          part('after').textContent = 'After the new fact — ' + original;
          part('feedback').textContent = button.dataset.response!;
          options.hidden = true;
          result.hidden = false;
          part('after').focus();
        }
      };
    }
  }

  const masthead = document.querySelector<HTMLElement>('.masthead');
  if (masthead) {
    const syncMastheadHeight = (knownHeight?: number) => {
      const h = Math.ceil(knownHeight ?? masthead.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--masthead-h', `${h}px`);
    };
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver((entries) => {
        const entry = entries[0];
        const block = entry?.borderBoxSize?.[0]?.blockSize ?? entry?.contentRect.height;
        syncMastheadHeight(block);
      }).observe(masthead);
    } else {
      requestAnimationFrame(() => syncMastheadHeight());
      window.addEventListener('resize', () => syncMastheadHeight(), { passive: true });
    }
    window.addEventListener('astral-language', () => requestAnimationFrame(() => syncMastheadHeight()));
  }

  for (const panel of document.querySelectorAll<HTMLElement>('.own-reading')) {
    const fields = panel.querySelectorAll('textarea');
    const before = panel.querySelector<HTMLTextAreaElement>('[data-part=before]')!;
    const after = panel.querySelector<HTMLTextAreaElement>('[data-part=after]')!;
    const compare = panel.querySelector<HTMLElement>('.compare-words')!;
    const lines = compare.querySelectorAll('p[data-personal]');
    const privacy = panel.querySelector('input')!;
    const copy = panel.querySelector<HTMLButtonElement>('.copy-line')!;
    const status = panel.querySelector<HTMLElement>('[role=status]')!;
    const copyGuard = document.createElement('aside');
    copyGuard.className = 'vd-copy-guard';
    copyGuard.setAttribute('role', 'alert');
    copyGuard.translate = false;
    copyGuard.hidden = true;
    copy.before(copyGuard);
    const update = () => {
      if (privacy.disabled) privacy.checked = true;
      const value = after.value.trim();
      const unsafeReason = value ? unsafeRecipientDraft(value) : '';
      compare.hidden = !value;
      lines[0].textContent = before.value;
      lines[1].textContent = after.value;
      for (const line of panel.querySelectorAll<HTMLElement>('[data-reference]')) {
        const field = panel.querySelector<HTMLTextAreaElement>('[data-part="'+line.dataset.reference+'"]')!;
        line.textContent = field.value;
        line.parentElement!.hidden = !field.value.trim();
      }
      if (unsafeReason) {
        copyGuard.hidden = false;
        copyGuard.textContent = localText(
          'Private note — copying paused. Edit this into a direct first-person message without third-person notes, mixed pronouns, or private fears before copying.',
          'Nota privada — cópia em pausa. Edita para uma mensagem directa na primeira pessoa antes de copiar.',
          'Nota privada — cópia pausada. Edite para uma mensagem direta na primeira pessoa antes de copiar.',
          'Note privée — copie bloquée. Reformule en message direct à la première personne avant de copier.',
          'Nota privada — copia bloqueada. Edita esto como un mensaje directo en primera persona antes de copiar.',
        );
      } else {
        copyGuard.hidden = true;
        copyGuard.textContent = '';
      }
      copy.disabled = privacy.checked || !value || !!unsafeReason;
      status.textContent = '';
    };
    panel.addEventListener('input', event => {
      if (event.target !== privacy) {
        if (event.target !== after) privacy.checked = true;
        panel.querySelector<HTMLElement>('.finished')!.hidden = true;
      }
      update();
    });
    panel.querySelector<HTMLButtonElement>('.leave-here')!.onclick = () => {
      privacy.checked = true;
      update();
      panel.querySelector<HTMLElement>('.finished')!.hidden = false;
    };
    panel.querySelector<HTMLElement>('.write-actions')!.hidden = false;
    panel.querySelector<HTMLButtonElement>('.erase')!.onclick = () => {
      for (const field of fields) field.value = '';
      panel.querySelector<HTMLElement>('.finished')!.hidden = true;
      privacy.checked = true;
      update();
      before.focus();
    };
    copy.onclick = async () => {
      if (privacy.disabled || privacy.checked || !after.value.trim() || unsafeRecipientDraft(after.value)) {
        update();
        return;
      }
      try {
        await navigator.clipboard.writeText(after.value);
        status.textContent = t('Reply copied');
      } catch {
        after.select();
        status.textContent = t('Use Copy on your device');
      }
    };
    update();
  }

  function revealExample() {
    const target = document.getElementById(location.hash.slice(1));
    const example = target?.closest<HTMLDetailsElement>('details.worked, .personal-option, .your-conversation');
    const separate = document.querySelector<HTMLDetailsElement>('.separate-case');
    if (separate) {
      separate.hidden = example !== separate;
      if (separate.hidden) separate.open = false;
      else requestAnimationFrame(() => target?.scrollIntoView());
    }
    if (example && !example.open) {
      example.open = true;
      target?.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealExample);
  revealExample();

  // Count the reading path after translation. Hidden exercises and tools are optional.
  function updateReadingTime() {
    const time = article?.querySelector<HTMLElement>('.reading-time');
    if (!article || !time) return;
    const prose = article.querySelectorAll<HTMLElement>('.opening > p, .post-body :is(p,h2,h3,blockquote,.essay-note)');
    let words = 0;
    for (const node of prose) {
      if (node.closest('details,template,form,[hidden],[data-replay],.reading-tools') ||
          !node.getClientRects().length || node.parentElement?.closest('blockquote,.essay-note')) continue;
      words += node.innerText.trim().match(/\S+/g)?.length ?? 0;
    }
    const minutes = Math.max(1, Math.ceil(words / 220));
    time.textContent = t('{n} min read').replace('{n}', String(minutes));
    time.hidden = !words;
  }
  window.addEventListener('astral-language', () => requestAnimationFrame(updateReadingTime));
  initLocale(navigator.language);
  requestAnimationFrame(updateReadingTime);
  installConversation();
  for (const host of document.querySelectorAll('[data-own-first]')) {
    host.querySelector<HTMLButtonElement>('.moment-options button:last-child')?.click();
  }
  const group = document.querySelector<HTMLElement>('.group-case');
  if (group) {
    const buttons = group.querySelectorAll('.check-choices button');
    const reveal = group.querySelector<HTMLElement>('.group-reveal')!;
    const groupCopy = group.querySelector<HTMLButtonElement>('.group-copy');
    const groupCopyStatus = group.querySelector<HTMLElement>('.group-copy-status');
    const groupQuote = reveal.querySelector('blockquote');
    buttons.forEach((button,i)=> (button as HTMLButtonElement).onclick=()=>{
      buttons.forEach((other,j)=>other.setAttribute('aria-pressed',String(i===j)));
      const points = reveal.querySelectorAll('p');
      points[1].hidden=i!==0;
      points[2].hidden=i!==1;
      reveal.hidden=false;
      if (groupCopyStatus) groupCopyStatus.textContent = '';
      reveal.focus({preventScroll:true});
      reveal.scrollIntoView({block:'nearest'});
    });
    if (groupCopy && groupQuote) {
      groupCopy.onclick = async () => {
        const line = (groupQuote.textContent || '').trim().replace(/^[“«"]|[”»"]$/g, '');
        try {
          await navigator.clipboard.writeText(line);
          if (groupCopyStatus) groupCopyStatus.textContent = t('Reply copied');
        } catch {
          if (groupCopyStatus) groupCopyStatus.textContent = t('Use Copy on your device');
        }
      };
    }
  }
  const deadlineForm = document.querySelector<HTMLFormElement>('.deadline-editor form');
  if (deadlineForm) {
    const cutoff = deadlineForm.elements.namedItem('cutoff') as HTMLInputElement;
    const fallback = deadlineForm.elements.namedItem('fallback') as HTMLInputElement;
    const answer = deadlineForm.querySelector<HTMLElement>('.deadline-answer')!;
    const line = answer.querySelector('textarea')!;
    const copy = answer.querySelector('button')!;
    const generate = deadlineForm.querySelector('button')!;
    const status = deadlineForm.querySelector<HTMLElement>('[role=status]')!;
    const signature = () => JSON.stringify([cutoff.value.trim(),fallback.value.trim()]);
    let basis = '', original = '';
    const protectedEntry = () => history.state?.journalSpace || document.documentElement.classList.contains('keeping-space');
    const sync = () => {
      const stale = !!basis && signature()!==basis;
      copy.disabled = !basis || protectedEntry() || stale || !line.value.trim();
      status.textContent = stale ? t('The details changed. Update your draft before copying.') : '';
      generate.textContent = t(basis ? 'Update my draft' : 'Draft my reply');
      generate.hidden = !!basis && !stale;
    };
    deadlineForm.oninput = sync;
    window.addEventListener('astral-language',sync);
    deadlineForm.onsubmit = event => {
      event.preventDefault();
      if (protectedEntry()) return;
      const time = cutoff.value.trim().replace(/[?!]+$/u,'').replace(/^(?:by|até)\s+/iu,'');
      const action = fallback.value.trim();
      if (!time || !action) { (!time?cutoff:fallback).focus();return; }
      if (line.value && line.value!==original && !confirm(t('Replace your edits with a new draft?'))) return;
      const language = document.documentElement.lang;
      const natural = (source:string) => source.replace(/^\p{Lu}/u, letter=>letter.toLowerCase());
      // Bare action verbs describe what the sender will do, not an instruction
      // to the recipient. Never turn a tentative statement into a commitment.
      let clause = action.replace(/^(?:(?:Vou|Eu|Je|Yo|Cancelaré)(?=\s|$)|J['’])/u, word=>word.toLowerCase());
      if (language==='en' && /^(?:release|cancel|book|confirm|reserve|go|order|pay|send|leave|skip|assume|wait|make|keep|take|give|move|let|drop|pass|buy)\s/iu.test(action))
        clause='I’ll '+natural(action);
      if (language.startsWith('pt') && /^(?:cancelar|reservar|confirmar|libertar|liberar|comprar|enviar|ficar|manter|deixar)\s/iu.test(action))
        clause='vou '+natural(action);
      if (language==='fr' && /^(?:annuler|réserver|confirmer|libérer|envoyer|laisser|garder|acheter)\s/iu.test(action))
        clause='je vais '+natural(action);
      if (language==='es' && /^(?:cancelar|reservar|confirmar|liberar|comprar|enviar|dejar|mantener)\s/iu.test(action))
        clause='voy a '+natural(action);
      const question = t('Could you let me know by {time}?').replace('{time}',()=>time);
      const next = t('If I don’t hear back, {action}').replace('{action}',()=>clause);
      original = question+' '+next+(/[.!?…]$/u.test(next)?'':'.');
      line.value=original;
      basis=signature();
      answer.hidden=false;
      sync();
      line.focus();
    };
    copy.onclick = async () => {
      sync();
      if (copy.disabled) return;
      const text=line.value;
      try {
        await navigator.clipboard.writeText(text);
        if (!copy.disabled && text===line.value) status.textContent=t('Reply copied');
      } catch { line.focus();line.select();status.textContent=t('Reply selected. Use Copy on your device.'); }
    };
  }
  const replyCheck = document.querySelector<HTMLDetailsElement>('.reply-check');
  if (replyCheck) {
    const panel = document.querySelector<HTMLDetailsElement>('.library-intro .replay-panel')!;
    const results = replyCheck.querySelectorAll<HTMLElement>('.check-result');
    const options = replyCheck.querySelectorAll<HTMLButtonElement>('.check-choice');
    options.forEach((button,i) => button.onclick = () => {
      options.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)));
      results.forEach((result,j)=>result.hidden = i!==j);
      results[i].focus({preventScroll:true});
      results[i].scrollIntoView({block:'nearest'});
    });
    const openEditor = () => {
      replyCheck.open = false;
      panel.open = true;
      panel.querySelector('summary')!.focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    };
    replyCheck.querySelectorAll<HTMLButtonElement>('.check-write').forEach(button=>button.onclick=openEditor);
    replyCheck.querySelector<HTMLButtonElement>('.check-space')!.onclick = () => {
      openEditor();
      panel.querySelector<HTMLButtonElement>('.space-first')!.click();
    };
    const closure = replyCheck.querySelector<HTMLElement>('.check-closure');
    const closureDone = replyCheck.querySelector<HTMLButtonElement>('.check-closure-done');
    const checkChoices = replyCheck.querySelector<HTMLElement>('.check-choices');
    const checkSpace = replyCheck.querySelector<HTMLButtonElement>('.check-space');
    replyCheck.querySelectorAll<HTMLButtonElement>('.check-finish').forEach(button=>button.onclick=()=>{
      if (closure) {
        results.forEach(r => r.hidden = true);
        if (checkChoices) checkChoices.hidden = true;
        if (checkSpace) checkSpace.hidden = true;
        closure.hidden = false;
        closure.focus({ preventScroll: true });
        closure.scrollIntoView({ block: 'nearest' });
      } else {
        replyCheck.open = false;
        replyCheck.querySelector('summary')!.focus();
      }
    });
    if (closureDone) {
      closureDone.onclick = () => {
        replyCheck.open = false;
        replyCheck.querySelector('summary')!.focus();
      };
    }
    panel.addEventListener('toggle',()=>{
      if(panel.open) {
        replyCheck.open=false;
        if (location.pathname === '/' && !['#replay','#friendship','#space'].includes(location.hash)) {
          history.replaceState(history.state, '', '#replay');
        }
      } else if (location.pathname === '/' && location.hash === '#replay') {
        history.replaceState(history.state, '', location.pathname + location.search);
      }
    });
    replyCheck.addEventListener('toggle',()=>{
      if(replyCheck.open) {
        panel.open=false;
        replyCheck.scrollIntoView({block:'start'});
      } else {
        results.forEach(result=>result.hidden=true);
        options.forEach(button=>button.setAttribute('aria-pressed','false'));
        if (closure) closure.hidden = true;
        if (checkChoices) checkChoices.hidden = false;
        if (checkSpace) checkSpace.hidden = false;
      }
    });
  }
  function openReplay() {
    const panel = document.querySelector<HTMLDetailsElement>('.library-intro .replay-panel, #replay .replay-panel');
    if (!panel) return;
    if (!['#replay','#friendship','#space'].includes(location.hash)) {
      if (location.pathname === '/' && panel.open) panel.open = false;
      return;
    }
    panel.open = true;
    if (location.hash === '#replay') {
      requestAnimationFrame(() => panel.scrollIntoView({block:'start'}));
      return;
    }
    panel.querySelector<HTMLButtonElement>(location.hash === '#friendship' ? '.moment-options button:nth-child(2)' : '.moment-options button:last-child')?.click();
    if (location.hash === '#space') panel.querySelector<HTMLButtonElement>('.next-options button:nth-child(3)')?.click();
    requestAnimationFrame(() => panel.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange', openReplay);
  window.addEventListener('popstate', openReplay);
  window.addEventListener('pageshow', openReplay);
  openReplay();

  // Keep navigation out of the task. Same-page links must also close the menu.
  const menu = document.querySelector<HTMLDetailsElement>('.site-menu');
  if (menu) {
    const trigger = menu.querySelector('summary')!;
    menu.querySelector('.start-message')?.addEventListener('click', () => {
      if (location.pathname === '/' && location.hash === '#replay') openReplay();
    });
    document.addEventListener('click', e => {
      if (menu.open && e.target instanceof Element && (!menu.contains(e.target) || e.target.closest('a'))) menu.open = false;
    });
    document.addEventListener('keydown', e => {
      if (menu.open && e.key === 'Escape') { menu.open = false; trigger.focus(); }
    });
    menu.addEventListener('focusout', e => {
      if (e.relatedTarget instanceof Node && !menu.contains(e.relatedTarget)) menu.open = false;
    });
    const brand = document.querySelector<HTMLAnchorElement>('.wordmark')!;
    if (location.pathname === '/') brand.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (location.hash) location.hash = '';
      if (replyCheck) replyCheck.open = false;
      document.querySelector<HTMLDetailsElement>('.library-intro .replay-panel')!.open = false;
      window.scrollTo(0,0);
    };
  }
  const fold = (title:string, ...nodes:HTMLElement[]) => {
    const details = document.createElement('details');
    details.className = 'optional-section';
    const titleNode = document.createElement('summary');
    titleNode.textContent = title;
    nodes[0].before(details);
    details.append(titleNode,...nodes);
    return details;
  };
  const strip = document.querySelector<HTMLElement>('.sign-strip');
  if (strip) fold('How the four signs fit together',strip);
  const followUp = document.querySelector<HTMLElement>('.after-note .actual-text');
  if (followUp) fold('Other ways to use this example',followUp,...Array.from(followUp.parentElement!.querySelectorAll<HTMLElement>(':scope > a')));
  const revealDestination = () => {
    const node = document.getElementById(location.hash.slice(1).split('?')[0]);
    if (!node) return;
    let parent = node.parentElement?.closest('details');
    while (parent) {
      parent.open = true;
      parent = parent.parentElement?.closest('details');
    }
    if (node.id === 'cases') requestAnimationFrame(() => node.scrollIntoView());
    if (node.matches('.photo-sources li')) requestAnimationFrame(() => node.scrollIntoView({block:'center'}));
  };
  window.addEventListener('hashchange',revealDestination);
  revealDestination();
  const planner = document.querySelector<HTMLElement>('.planner');
  if (planner) {
    const byId = (id:string) => document.getElementById(id)!;
    const field = (id:string) => byId(id) as HTMLInputElement;
    const wrap = byId('workshop');
    const personal = planner.querySelector<HTMLElement>('.personal-option');
    if (personal) wrap.after(personal);
    const study = planner.querySelector<HTMLElement>('.plan-study')!;
    study.append(planner.querySelector('.sample-link')!);
    const goal = field('goal'), first = field('first');
    const track = document.createElement('ol');
    track.className = 'task-track';
    track.innerHTML = '<li>Options</li><li>Checks</li><li>Plan</li>';
    wrap.prepend(track);
    const optionsList = document.createElement('dl');
    optionsList.className = 'plan-recap';
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'compare-options';
    next.textContent = 'Compare my options';
    byId('own-core').append(next);
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'change-options';
    back.textContent = 'Back to my options';
    byId('own-checks').prepend(optionsList,back);
    const advanced = fold('More details for your plan',byId('method').closest('label')!,byId('reply-box'),byId('capacity-box'),byId('measure').closest('label')!);
    const recap = () => {
      optionsList.replaceChildren();
      for (const [letter,text] of [['A',first.value],['B',field('second').value.trim()||t('Wait for now')]]) {
        const key = document.createElement('dt');
        key.textContent=letter;
        const value = document.createElement('dd');
        value.dataset.personal='';
        value.translate=false;
        value.textContent=text;
        optionsList.append(key,value);
      }
    };
    for (const id of ['benefit','limit']) {
      const label = byId(id).closest('label')!;
      label.parentElement!.append(fold('Add private notes',label));
    }
    const timing = fold('Add a deadline or next step',byId('timing'));
    const extras = fold('Add private notes',byId('request').closest('label')!);
    extras.previousElementSibling?.remove();
    const descriptions = ['Choice A','Choice B (optional)'];
    planner.querySelectorAll('.options label').forEach((el,i)=>{ if(descriptions[i]) el.firstChild!.textContent = descriptions[i]; });
    const step = (part:string) => {
      wrap.dataset.part = part;
      track.hidden = part==='preset';
      if(part==='checks') recap();
    };
    const change = document.createElement('button');
    change.className = 'change-options';
    change.type = 'button';
    change.textContent = 'Change my answers';
    byId('result').prepend(change);
    change.onclick = () => {
      wrap.classList.remove('reviewing');
      byId('situation').focus();
      wrap.scrollIntoView({block:'start'});
    };

    const ready = () => goal.value.trim() && first.value.trim();
    const update = () => {
      const own = field('situation').value === 'own';
      if (own && !ready()) step('options');
      wrap.classList.toggle('can-review',own ? !!(field('prefer').value && field('feasible').value) :
        !planner.querySelector('#decision-fields:not([hidden]) select:invalid'));
      timing.hidden = byId('timing').hidden;
    };
    const start = () => {
      wrap.classList.remove('reviewing');
      // Completing the first two inputs doesn't mean the reader has finished
      // choosing options. Resume a comparison only if they already began one.
      const situation = field('situation').value;
      document.querySelectorAll<HTMLElement>('.print-supplement').forEach(item=>{
        item.hidden = item.classList.contains('household') ? situation !== 'chores' :
          !['own','capacity','decline'].includes(situation);
      });
      const startedChecks = ready() && (field('prefer').value || field('feasible').value);
      step(field('situation').value !== 'own' ? 'preset' : startedChecks ? 'checks' : 'options');
      if(wrap.dataset.fromMessage && field('situation').value==='own' && !first.value) {
        const trip = /(?:viagem|viaje|voyage|trip)/iu.test(goal.value);
        first.placeholder = t(trip ? 'Find places to stay' : 'Describe one action you could take');
        field('second').placeholder = t(trip ? 'Collect everyone’s dates' : 'Describe another, or leave blank to wait');
        byId('planner-title').nextElementSibling!.textContent = t('First, describe the two things you could do. You can edit the goal from your message.');
      }
      advanced.open = field('method').value!=='trial' || !!field('measure').value;
      timing.open = ['step','deadline','fallback','when'].some(id=>!!field(id).value);
      update();
    };
    next.onclick = () => {
      for(const el of [goal,first]){
        if (!el.value.trim()) {
          el.setCustomValidity(t(el===goal?'What do you want to protect or achieve?':'Choice A'));
          el.reportValidity();
          el.addEventListener('input',()=>el.setCustomValidity(''),{once:true});
          return;
        }
      }
      step('checks');
      update();
      back.focus();
      wrap.scrollIntoView({block:'start'});
    };
    back.onclick = () => {step('options');goal.focus();wrap.scrollIntoView({block:'start'});};
    planner.addEventListener('input',update);
    planner.addEventListener('change',update);
    // Planner emits plan-ready after restoring history and switching situations.
    // A late initial pageshow must not change the active step.
    planner.addEventListener('plan-ready',start);
    start();
  }

  // Cross-device tactile swipe/drag gesture engine (iOS/Android touch, mouse, stylus & trackpad wheel)
  function attachSwipeDeck(
    surface: HTMLElement,
    onStep: (delta: number) => void,
    opts?: {
      dragTarget?: HTMLElement;
      onDragChange?: (dragging: boolean) => void;
      ignoreSelector?: string;
    },
  ) {
    const visual = opts?.dragTarget ?? surface;
    const ignore = opts?.ignoreSelector ?? 'button, input, textarea, select, summary';
    type GestureState = {
      id: number;
      mode: 'touch' | 'pointer';
      pointerType: string;
      x: number;
      y: number;
      lastX: number;
      t: number;
      locked: 'x' | 'y' | null;
    };
    let gesture: GestureState | null = null;
    let recentTouchUntil = 0;
    let suppressClickUntil = 0;
    let wheelAccum = 0;
    let wheelLastAt = 0;
    let wheelCooldownUntil = 0;

    const shouldIgnore = (target: EventTarget | null, clientX: number, clientY: number) => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.closest(ignore)) return true;
      if (surface instanceof HTMLDialogElement && target === surface) {
        const rect = surface.getBoundingClientRect();
        if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
          return true;
        }
      }
      return false;
    };

    const applyDrag = (dx: number) => {
      const clamped = Math.max(-135, Math.min(135, dx * 0.72));
      visual.style.setProperty('--drag-x', `${clamped}px`);
      visual.style.setProperty('--drag-tilt', `${(clamped * 0.016).toFixed(2)}deg`);
    };

    const clearDrag = () => {
      visual.classList.remove('is-dragging');
      visual.style.removeProperty('--drag-x');
      visual.style.removeProperty('--drag-tilt');
    };

    const completeGesture = (g: GestureState, endX: number, cancelled: boolean) => {
      const dx = endX - g.x;
      const dt = Math.max(1, performance.now() - g.t);
      clearDrag();
      if (g.locked === 'x') {
        opts?.onDragChange?.(false);
        if (cancelled) return;
        if (Math.abs(dx) > 10) suppressClickUntil = performance.now() + 300;
        const passed = Math.abs(dx) >= 36 || (Math.abs(dx) >= 18 && Math.abs(dx) / dt >= 0.25);
        if (passed) onStep(dx < 0 ? 1 : -1);
      }
    };

    surface.addEventListener('dragstart', (e) => e.preventDefault());
    surface.addEventListener('click', (e) => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // 1. Native Touch Events (non-passive touchmove locks horizontal swipe so iOS/Android never cancel it)
    surface.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t0 = e.touches[0];
      if (shouldIgnore(e.target, t0.clientX, t0.clientY)) return;
      recentTouchUntil = performance.now() + 550;
      gesture = {
        id: t0.identifier, mode: 'touch', pointerType: 'touch',
        x: t0.clientX, y: t0.clientY, lastX: t0.clientX, t: performance.now(), locked: null,
      };
    }, { passive: true });

    surface.addEventListener('touchmove', (e) => {
      if (!gesture || gesture.mode !== 'touch') return;
      if (e.touches.length > 1) {
        const g = gesture;
        gesture = null;
        clearDrag();
        if (g.locked === 'x') opts?.onDragChange?.(false);
        return;
      }
      const t0 = Array.from(e.touches).find((item) => item.identifier === gesture!.id);
      if (!t0) return;
      const dx = t0.clientX - gesture.x;
      const dy = t0.clientY - gesture.y;
      gesture.lastX = t0.clientX;
      if (!gesture.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        gesture.locked = Math.abs(dx) > Math.abs(dy) * 1.05 ? 'x' : 'y';
        if (gesture.locked === 'x') {
          visual.classList.add('is-dragging');
          opts?.onDragChange?.(true);
        }
      }
      if (gesture.locked === 'x') {
        e.preventDefault();
        applyDrag(dx);
      }
    }, { passive: false });

    const onTouchFinish = (cancelled: boolean) => (e: TouchEvent) => {
      if (!gesture || gesture.mode !== 'touch') return;
      const t0 = Array.from(e.changedTouches).find((item) => item.identifier === gesture!.id);
      if (!t0 && !cancelled) return;
      const g = gesture;
      gesture = null;
      recentTouchUntil = performance.now() + 500;
      completeGesture(g, t0 ? t0.clientX : g.lastX, cancelled);
    };
    surface.addEventListener('touchend', onTouchFinish(false));
    surface.addEventListener('touchcancel', onTouchFinish(true));

    // 2. Mouse, Stylus & Synthetic Pointer Events
    surface.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'touch' && performance.now() < recentTouchUntil) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (shouldIgnore(e.target, e.clientX, e.clientY)) return;
      gesture = {
        id: e.pointerId, mode: 'pointer', pointerType: e.pointerType,
        x: e.clientX, y: e.clientY, lastX: e.clientX, t: performance.now(), locked: null,
      };
    });

    surface.addEventListener('pointermove', (e) => {
      if (!gesture || gesture.mode !== 'pointer' || gesture.id !== e.pointerId) return;
      const dx = e.clientX - gesture.x;
      const dy = e.clientY - gesture.y;
      gesture.lastX = e.clientX;
      if (!gesture.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        gesture.locked = Math.abs(dx) > Math.abs(dy) * 1.05 ? 'x' : 'y';
        if (gesture.locked === 'x') {
          visual.classList.add('is-dragging');
          if (gesture.pointerType !== 'touch') {
            try { surface.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
          }
          opts?.onDragChange?.(true);
        }
      }
      if (gesture.locked === 'x') applyDrag(dx);
    });

    const onPointerFinish = (cancelled: boolean) => (e: PointerEvent) => {
      if (!gesture || gesture.mode !== 'pointer' || gesture.id !== e.pointerId) return;
      const g = gesture;
      gesture = null;
      try { if (surface.hasPointerCapture?.(e.pointerId)) surface.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      completeGesture(g, e.clientX || g.lastX, cancelled);
    };
    surface.addEventListener('pointerup', onPointerFinish(false));
    surface.addEventListener('pointercancel', onPointerFinish(true));

    // 3. Laptop Trackpad Two-Finger Horizontal Swipe (Wheel)
    surface.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.25 || Math.abs(e.deltaX) < 5) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelLastAt > 180) wheelAccum = 0;
      wheelLastAt = now;
      wheelAccum += e.deltaX;
      if (now >= wheelCooldownUntil && Math.abs(wheelAccum) >= 44) {
        onStep(wheelAccum > 0 ? 1 : -1);
        wheelAccum = 0;
        wheelCooldownUntil = now + 440;
      }
    }, { passive: false });
  }

  // Interactive editorial slideshows (hero cover plates, draft slips, folio spreads, sign carousel)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const host of document.querySelectorAll<HTMLElement>('[data-slideshow]')) {
    const slides = Array.from(host.querySelectorAll<HTMLElement>('[data-slide]'));
    if (slides.length < 2) continue;
    const metas = Array.from(host.querySelectorAll<HTMLElement>('[data-slide-meta]'));
    const dots = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-slide-to]'));
    const jumps = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-slide-jump]'));
    const prevBtn = host.querySelector<HTMLButtonElement>('[data-slide-prev]');
    const nextBtn = host.querySelector<HTMLButtonElement>('[data-slide-next]');
    const toggleBtn = host.querySelector<HTMLButtonElement>('[data-slide-toggle]');
    const figure = host.querySelector<HTMLElement>('.venus-cover');
    const dragTarget =
      figure ??
      host.querySelector<HTMLElement>('.folio-viewport') ??
      host.querySelector<HTMLElement>('.draft-slip-slides') ??
      host;
    const swipeSurface =
      host.classList.contains('venus-cover-stage') || host.classList.contains('draft-slip-deck')
        ? host
        : dragTarget;
    const intervalMs = Math.max(3500, Number(host.dataset.interval) || 6800);
    host.style.setProperty('--slide-ms', `${intervalMs}ms`);
    let current = 0;
    let paused = reduceMotion.matches || host.classList.contains('venus-cover-stage');
    let hovering = false;
    let focused = false;
    let dragging = false;
    let inView = true;
    let timer = 0;

    const syncToggle = () => {
      host.classList.toggle('is-paused', paused || hovering || focused || dragging || !inView);
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', String(paused));
      toggleBtn.dataset.state = paused ? 'paused' : 'playing';
      toggleBtn.setAttribute('aria-label', t(paused ? 'Play slideshow' : 'Pause slideshow'));
    };
    const show = (nextIndex: number, dir?: 1 | -1) => {
      const prev = current;
      current = (nextIndex + slides.length) % slides.length;
      const moveDir = dir ?? (current === prev ? undefined : 1);
      slides.forEach((slide, i) => {
        const active = i === current;
        if (slide.hidden !== !active) slide.hidden = !active;
        slide.toggleAttribute('data-active', active);
        if (active && moveDir && !reduceMotion.matches) {
          slide.dataset.dir = moveDir < 0 ? 'prev' : 'next';
        } else {
          delete slide.dataset.dir;
        }
      });
      metas.forEach((meta) => {
        const hide = Number(meta.dataset.slideMeta) !== current;
        if (meta.hidden !== hide) meta.hidden = hide;
      });
      const shouldTick = !paused && !hovering && !focused && !dragging && inView;
      dots.forEach((dot) => {
        const active = Number(dot.dataset.slideTo) === current;
        dot.setAttribute('aria-selected', String(active));
        dot.classList.remove('is-ticking');
      });
      const targetDot = shouldTick
        ? dots.find((dot) => Number(dot.dataset.slideTo) === current)
        : undefined;
      if (targetDot) {
        requestAnimationFrame(() => {
          if (targetDot.getAttribute('aria-selected') === 'true' && !host.classList.contains('is-paused')) {
            targetDot.classList.add('is-ticking');
          }
        });
      }
      const plate = slides[current].dataset.plate;
      if (plate && figure) {
        figure.dataset.plate = plate;
        figure.style.setProperty('--plate-angle', `${current * 36}deg`);
      }
      if (plate && host.classList.contains('folio-stage')) {
        host.dataset.print = plate;
      }
    };
    const clearTimer = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    };
    const editorOpen = () =>
      Boolean(document.querySelector('.library-intro .replay-panel[open], .library-intro .reply-check[open]'));
    const startTimer = () => {
      clearTimer();
      syncToggle();
      if (paused || hovering || focused || dragging || !inView) return;
      timer = window.setInterval(() => {
        if (document.hidden || !inView || editorOpen() || host.closest('[hidden]')) return;
        show(current + 1, 1);
      }, intervalMs);
    };
    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(
        (entries) => {
          const nextInView = entries.some((entry) => entry.isIntersecting);
          if (nextInView === inView) return;
          inView = nextInView;
          if (!inView) {
            clearTimer();
            syncToggle();
          } else {
            show(current);
            startTimer();
          }
        },
        { threshold: 0.05 },
      ).observe(host);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimer();
      else if (inView) startTimer();
    });
    prevBtn?.addEventListener('click', () => { show(current - 1, -1); startTimer(); });
    nextBtn?.addEventListener('click', () => { show(current + 1, 1); startTimer(); });
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const targetIdx = Number(dot.dataset.slideTo) || 0;
        show(targetIdx, targetIdx < current ? -1 : 1);
        startTimer();
      });
    });
    jumps.forEach((jump) => {
      jump.addEventListener('click', () => {
        show(Number(jump.dataset.slideJump) || 0, 1);
        startTimer();
      });
    });
    toggleBtn?.addEventListener('click', () => {
      paused = !paused;
      show(current);
      startTimer();
    });
    attachSwipeDeck(
      swipeSurface,
      (delta) => { show(current + delta, delta < 0 ? -1 : 1); startTimer(); },
      {
        dragTarget,
        ignoreSelector: 'button, input, textarea, select, summary, .slide-controls',
        onDragChange: (isDrag) => {
          dragging = isDrag;
          if (isDrag) { clearTimer(); syncToggle(); }
          else { show(current); startTimer(); }
        },
      },
    );
    host.addEventListener('pointerenter', () => { hovering = true; clearTimer(); syncToggle(); });
    host.addEventListener('pointerleave', () => { hovering = false; show(current); startTimer(); });
    host.addEventListener('focusin', () => { focused = true; clearTimer(); syncToggle(); });
    host.addEventListener('focusout', (e) => {
      if (!(e.relatedTarget instanceof Node) || !host.contains(e.relatedTarget)) {
        focused = false;
        show(current);
        startTimer();
      }
    });
    host.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1, -1); startTimer(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1, 1); startTimer(); }
    });
    reduceMotion.addEventListener('change', (e) => {
      paused = e.matches;
      show(current);
      startTimer();
    });
    window.addEventListener('astral-language', syncToggle);
    show(0);
    startTimer();
    const warmSlides = () => {
      if(document.hidden || !host.getClientRects().length || (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
      if(slides.length>1&&inView){
        const img = slides[(current+1)%slides.length].querySelector<HTMLImageElement>('img');
        if (img && img.loading === 'lazy') img.loading = 'eager';
        img?.decode?.().catch(() => { /* ignore */ });
      }
    };
    const rIC = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    if (typeof rIC === 'function') rIC(warmSlides, { timeout: 1200 });
    else window.setTimeout(warmSlides, 450);
  }

  // 12-Sign Carousel: button stepping + mouse/stylus click-and-drag scrolling
  for (const band of document.querySelectorAll<HTMLElement>('.sign-carousel-band')) {
    const track = band.querySelector<HTMLElement>('.sign-carousel-track');
    const prevBtn = band.querySelector<HTMLButtonElement>('[data-carousel-prev]');
    const nextBtn = band.querySelector<HTMLButtonElement>('[data-carousel-next]');
    if (!track) continue;
    const stepScroll = (dir: number) => {
      const card = track.querySelector<HTMLElement>('.sign-plate-card');
      const delta = (card ? card.getBoundingClientRect().width + 16 : 300) * 2;
      const behavior: ScrollBehavior = reduceMotion.matches ? 'auto' : 'smooth';
      if (dir > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
        track.scrollTo({ left: 0, behavior });
      } else if (dir < 0 && track.scrollLeft <= 8) {
        track.scrollTo({ left: track.scrollWidth, behavior });
      } else {
        track.scrollBy({ left: dir * delta, behavior });
      }
    };
    prevBtn?.addEventListener('click', () => stepScroll(-1));
    nextBtn?.addEventListener('click', () => stepScroll(1));

    let dragState: { id: number; startX: number; scrollLeft: number; moved: boolean } | null = null;
    let blockTrackClickUntil = 0;
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('click', (e) => {
      if (performance.now() < blockTrackClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || !e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if ((e.target as HTMLElement).closest('button')) return;
      dragState = { id: e.pointerId, startX: e.clientX, scrollLeft: track.scrollLeft, moved: false };
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.id !== e.pointerId) return;
      const dx = e.clientX - dragState.startX;
      if (!dragState.moved && Math.abs(dx) > 7) {
        dragState.moved = true;
        track.classList.add('is-grabbing');
        try { track.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      }
      if (dragState.moved) {
        track.scrollLeft = dragState.scrollLeft - dx;
      }
    });
    const endTrackDrag = (e: PointerEvent) => {
      if (!dragState || dragState.id !== e.pointerId) return;
      const moved = dragState.moved;
      dragState = null;
      track.classList.remove('is-grabbing');
      try { if (track.hasPointerCapture?.(e.pointerId)) track.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      if (moved) blockTrackClickUntil = performance.now() + 280;
    };
    track.addEventListener('pointerup', endTrackDrag);
    track.addEventListener('pointercancel', endTrackDrag);
  }

  // App-Store-style Quick Preview Bottom Sheet (cross-device swipe anywhere + drag handle down to dismiss)
  const qpDialog = document.getElementById('quick-preview') as HTMLDialogElement | null;
  if (qpDialog) {
    const qpBody = document.getElementById('qp-body')!;
    const qpImg = document.getElementById('qp-img') as HTMLImageElement;
    const qpTitle = document.getElementById('qp-title')!;
    const qpDesc = document.getElementById('qp-desc')!;
    const qpOpen = document.getElementById('qp-open') as HTMLAnchorElement;
    const qpCount = document.getElementById('qp-count')!;
    const qpPrev = document.getElementById('qp-prev') as HTMLButtonElement;
    const qpNext = document.getElementById('qp-next') as HTMLButtonElement;
    const qpClose = document.getElementById('qp-close') as HTMLButtonElement;
    const qpHandle = qpDialog.querySelector<HTMLElement>('[data-qp-handle]');

    type PreviewItem = { title: string; desc: string; href: string; img: string; print: string };
    let activeGroup = 'signs';
    let activeItems: PreviewItem[] = [];
    let activeIdx = 0;

    const readGroupItems = (group: string): { items: PreviewItem[]; nodes: Element[] } => {
      if (group === 'signs') {
        const cards = Array.from(document.querySelectorAll<HTMLElement>('.sign-plate-card'));
        return {
          nodes: cards,
          items: cards.map((card) => ({
            title: card.querySelector('strong')?.textContent?.trim() ?? '',
            desc: card.querySelector('p')?.textContent?.trim() ?? '',
            href: card.querySelector<HTMLAnchorElement>('a.sign-plate-main')?.getAttribute('href') ?? '/signs/',
            img: card.dataset.previewImg ?? '/art/the-twelve-signs.webp',
            print: card.dataset.print ?? 'iris',
          })),
        };
      }
      if (group === 'folio') {
        const slides = Array.from(document.querySelectorAll<HTMLElement>('.folio-slide'));
        return {
          nodes: slides,
          items: slides.map((slide) => ({
            title: slide.querySelector('h3')?.textContent?.trim() ?? '',
            desc: slide.querySelector('p')?.textContent?.trim() ?? '',
            href: slide.querySelector<HTMLAnchorElement>('.folio-cta')?.getAttribute('href') ?? '/',
            img: slide.dataset.previewImg ?? slide.querySelector<HTMLImageElement>('img')?.getAttribute('src') ?? '/art/print-breakfast.webp',
            print: slide.dataset.plate ?? 'vermillion',
          })),
        };
      }
      const rows = Array.from(document.querySelectorAll<HTMLElement>('.catalogue li:not([hidden])'));
      const swatches = ['vermillion', 'garden', 'iris', 'lagoon'];
      return {
        nodes: rows,
        items: rows.map((row, i) => ({
          title: row.querySelector('h2')?.textContent?.trim() ?? '',
          desc: row.querySelector('p')?.textContent?.trim() ?? '',
          href: row.querySelector<HTMLAnchorElement>('a.book')?.getAttribute('href') ?? '/#archive',
          img: row.querySelector<HTMLImageElement>('img')?.getAttribute('src') ?? '/art/journal-city.webp',
          print: swatches[i % 4],
        })),
      };
    };

    const renderPreview = (index: number, dir?: 1 | -1) => {
      if (!activeItems.length) return;
      activeIdx = (index + activeItems.length) % activeItems.length;
      const item = activeItems[activeIdx];
      qpDialog.dataset.print = item.print;
      qpImg.src = item.img;
      qpImg.alt = item.title;
      qpImg.parentElement?.classList.toggle('is-cutout', /\/art\/print-(?:stage|cover-|folio-|portrait-)/.test(item.img));
      qpTitle.textContent = item.title;
      qpDesc.textContent = item.desc;
      qpOpen.href = item.href;
      qpCount.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(activeItems.length).padStart(2, '0')}`;
      if (dir && !reduceMotion.matches) {
        qpBody.classList.remove('qp-enter-next', 'qp-enter-prev');
        const cls = dir < 0 ? 'qp-enter-prev' : 'qp-enter-next';
        requestAnimationFrame(() => qpBody.classList.add(cls));
      }
    };

    const closePreview = () => {
      qpDialog.style.removeProperty('--sheet-y');
      qpBody.classList.remove('qp-enter-next', 'qp-enter-prev');
      if (qpDialog.open) qpDialog.close();
    };

    document.addEventListener('click', (e) => {
      const trigger = (e.target as Element | null)?.closest<HTMLButtonElement>('[data-preview-trigger]');
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      const group = trigger.dataset.previewGroup || 'archive';
      activeGroup = group;
      const { items, nodes } = readGroupItems(group);
      const card = trigger.closest('.sign-plate-card, .folio-slide, li');
      const idx = card ? Math.max(0, nodes.indexOf(card)) : 0;
      activeItems = items;
      renderPreview(idx);
      if (!qpDialog.open) qpDialog.showModal();
      qpClose.focus();
    });

    qpPrev.addEventListener('click', () => renderPreview(activeIdx - 1, -1));
    qpNext.addEventListener('click', () => renderPreview(activeIdx + 1, 1));
    qpClose.addEventListener('click', closePreview);
    qpOpen.addEventListener('click', closePreview);
    window.addEventListener('hashchange', closePreview);
    qpDialog.addEventListener('click', (e) => {
      if (e.target === qpDialog) closePreview();
    });
    qpDialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); renderPreview(activeIdx - 1, -1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); renderPreview(activeIdx + 1, 1); }
    });
    attachSwipeDeck(
      qpDialog,
      (delta) => renderPreview(activeIdx + delta, delta < 0 ? -1 : 1),
      {
        dragTarget: qpBody,
        ignoreSelector: 'button, a, input, textarea, select, [data-qp-handle]',
      },
    );

    // Cross-device drag down on grab handle to dismiss bottom sheet (touch + mouse/pen)
    let dismissDrag: { id: number; mode: 'touch' | 'pointer'; startY: number; lastY: number } | null = null;
    let dismissTouchUntil = 0;
    const handleTarget = qpHandle ?? qpDialog;
    handleTarget.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t0 = e.touches[0];
      dismissTouchUntil = performance.now() + 500;
      dismissDrag = { id: t0.identifier, mode: 'touch', startY: t0.clientY, lastY: t0.clientY };
      qpDialog.classList.add('is-dismissing');
    }, { passive: true });
    handleTarget.addEventListener('touchmove', (e) => {
      if (!dismissDrag || dismissDrag.mode !== 'touch') return;
      const t0 = Array.from(e.touches).find((item) => item.identifier === dismissDrag!.id);
      if (!t0) return;
      e.preventDefault();
      dismissDrag.lastY = t0.clientY;
      const dy = Math.max(0, t0.clientY - dismissDrag.startY);
      qpDialog.style.setProperty('--sheet-y', `${dy}px`);
    }, { passive: false });
    const endTouchDismiss = (cancelled: boolean) => (e: TouchEvent) => {
      if (!dismissDrag || dismissDrag.mode !== 'touch') return;
      const t0 = Array.from(e.changedTouches).find((item) => item.identifier === dismissDrag!.id);
      const dy = (t0 ? t0.clientY : dismissDrag.lastY) - dismissDrag.startY;
      dismissDrag = null;
      dismissTouchUntil = performance.now() + 450;
      qpDialog.classList.remove('is-dismissing');
      if (!cancelled && dy > 52) closePreview();
      else qpDialog.style.removeProperty('--sheet-y');
    };
    handleTarget.addEventListener('touchend', endTouchDismiss(false));
    handleTarget.addEventListener('touchcancel', endTouchDismiss(true));
    handleTarget.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'touch' && performance.now() < dismissTouchUntil) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dismissDrag = { id: e.pointerId, mode: 'pointer', startY: e.clientY, lastY: e.clientY };
      qpDialog.classList.add('is-dismissing');
      if (e.pointerType !== 'touch') {
        try { handleTarget.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      }
    });
    handleTarget.addEventListener('pointermove', (e) => {
      if (!dismissDrag || dismissDrag.mode !== 'pointer' || dismissDrag.id !== e.pointerId) return;
      dismissDrag.lastY = e.clientY;
      const dy = Math.max(0, e.clientY - dismissDrag.startY);
      qpDialog.style.setProperty('--sheet-y', `${dy}px`);
    });
    const endPointerDismiss = (cancelled: boolean) => (e: PointerEvent) => {
      if (!dismissDrag || dismissDrag.mode !== 'pointer' || dismissDrag.id !== e.pointerId) return;
      const dy = (e.clientY || dismissDrag.lastY) - dismissDrag.startY;
      dismissDrag = null;
      qpDialog.classList.remove('is-dismissing');
      try { if (handleTarget.hasPointerCapture?.(e.pointerId)) handleTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      if (!cancelled && dy > 52) closePreview();
      else qpDialog.style.removeProperty('--sheet-y');
    };
    handleTarget.addEventListener('pointerup', endPointerDismiss(false));
    handleTarget.addEventListener('pointercancel', endPointerDismiss(true));

    window.addEventListener('astral-language', () => {
      if (!qpDialog.open) return;
      activeItems = readGroupItems(activeGroup).items;
      renderPreview(activeIdx);
    });
  }

  // Mobile Bottom App Navigation Dock active state
  const appDock = document.querySelector<HTMLElement>('.app-tab-bar');
  if (appDock) {
    const syncDock = () => {
      const hash = location.hash.split('?')[0];
      const path = location.pathname;
      let active = 'home';
      if (path === '/plan/') active = 'plan';
      else if (path === '/casebook/' || path.startsWith('/casebook/')) active = 'casebook';
      else if (path !== '/') active = 'archive';
      else if (hash === '#archive' || hash === '#map' || hash === '#reading') active = 'archive';
      else if (hash === '#replay' || hash === '#friendship' || hash === '#space') active = 'replay';
      appDock.querySelectorAll<HTMLAnchorElement>('[data-dock]').forEach((a) => {
        if (a.dataset.dock === active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('hashchange', syncDock);
    syncDock();
  }

  // Real-time 3D pointer parallax & specular sheen (cached rect — zero layout reads per move frame)
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointer.matches && !reduceMotion.matches) {
    const attachTilt = (el: HTMLElement, maxRot: number, parallaxPx = 0) => {
      let raf = 0;
      let lastX = 0;
      let lastY = 0;
      let cachedRect: DOMRect | null = null;
      const apply = () => {
        raf = 0;
        if (!cachedRect || el.classList.contains('is-dragging') || el.classList.contains('is-spinning')) return;
        if (!cachedRect.width || !cachedRect.height) return;
        const nx = Math.max(-1, Math.min(1, ((lastX - cachedRect.left) / cachedRect.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((lastY - cachedRect.top) / cachedRect.height) * 2 - 1));
        el.style.setProperty('--rx', `${(-ny * maxRot).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(nx * maxRot).toFixed(2)}deg`);
        el.style.setProperty('--gx', `${(nx * 50 + 50).toFixed(1)}%`);
        el.style.setProperty('--gy', `${(ny * 50 + 50).toFixed(1)}%`);
        if (parallaxPx) {
          el.style.setProperty('--px', `${(nx * parallaxPx).toFixed(1)}px`);
          el.style.setProperty('--py', `${(ny * parallaxPx * 0.78).toFixed(1)}px`);
        }
      };
      el.addEventListener('pointerenter', () => {
        cachedRect = el.getBoundingClientRect();
        el.classList.add('is-tilting');
      }, { passive: true });
      el.addEventListener('pointermove', (ev) => {
        if (!cachedRect) cachedRect = el.getBoundingClientRect();
        lastX = ev.clientX;
        lastY = ev.clientY;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        cachedRect = null;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        el.classList.remove('is-tilting');
        el.style.removeProperty('--rx');
        el.style.removeProperty('--ry');
        el.style.removeProperty('--px');
        el.style.removeProperty('--py');
        el.style.removeProperty('--gx');
        el.style.removeProperty('--gy');
      }, { passive: true });
    };

    const bindTilts = () => {
      document.querySelectorAll<HTMLElement>('.venus-cover').forEach((el) => attachTilt(el, 6.5, 14));
      document.querySelectorAll<HTMLElement>('.draft-slip-deck').forEach((el) => attachTilt(el, 3.6, 0));
      document.querySelectorAll<HTMLElement>('.folio-slide .print-photo').forEach((el) => attachTilt(el, 5.2, 0));
      document.querySelectorAll<HTMLElement>('.sign-plate-card, .desk-tile, .portraits .sign-shelf a').forEach((el) => attachTilt(el, 5.5, 0));
      document.querySelectorAll<HTMLElement>('#map .astrolabe').forEach((el) => attachTilt(el, 6, 0));
    };
    const rIC = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    if (typeof rIC === 'function') rIC(bindTilts, { timeout: 600 });
    else requestAnimationFrame(bindTilts);
  }

  // Celestial 3D Sliding-Orb Theme Toggle with Radial Eclipse Transition (5-language aware)
  const themeToggle = document.getElementById('theme-toggle') as HTMLButtonElement | null;
  if (themeToggle) {
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    let shiftPulseTimer = 0;
    const syncThemeUi = () => {
      const mode = getTheme();
      const nextLabel = mode === 'light' ? t('Dark mode') : t('Light mode');
      const sep = document.documentElement.lang === 'fr' ? ' : ' : ': ';
      const fullLabel = `${t('Switch color theme')}${sep}${nextLabel}`;
      themeToggle.setAttribute('aria-checked', String(mode === 'light'));
      themeToggle.setAttribute('aria-label', fullLabel);
      themeToggle.title = nextLabel;
      if (themeMeta) themeMeta.content = mode === 'light' ? '#ebe7f5' : '#120a22';
    };
    const commitTheme = (next: 'light' | 'dark') => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('venus.theme', next); } catch { /* private mode */ }
      syncThemeUi();
    };
    if (!document.documentElement.dataset.theme) {
      document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    let eclipseWave: HTMLDivElement | null = null;
    let eclipseTimer = 0;
    themeToggle.addEventListener('click', () => {
      const next = getTheme() === 'light' ? 'dark' : 'light';
      const rect = themeToggle.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.ceil(Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)));
      document.documentElement.style.setProperty('--theme-x', `${cx}px`);
      document.documentElement.style.setProperty('--theme-y', `${cy}px`);
      document.documentElement.style.setProperty('--theme-scale', (maxR / 55).toFixed(2));
      themeToggle.classList.remove('is-shifting');
      requestAnimationFrame(() => themeToggle.classList.add('is-shifting'));
      window.clearTimeout(shiftPulseTimer);
      shiftPulseTimer = window.setTimeout(() => themeToggle.classList.remove('is-shifting'), 360);

      commitTheme(next);
      if (!reduceMotion.matches) {
        if (!eclipseWave) {
          eclipseWave = document.createElement('div');
          eclipseWave.className = 'theme-eclipse-wave';
          eclipseWave.setAttribute('aria-hidden', 'true');
          document.body.append(eclipseWave);
        }
        eclipseWave.classList.remove('is-active');
        requestAnimationFrame(() => eclipseWave?.classList.add('is-active'));
        window.clearTimeout(eclipseTimer);
        eclipseTimer = window.setTimeout(() => eclipseWave?.classList.remove('is-active'), 400);
      }
    });
    window.addEventListener('astral-language', syncThemeUi);
    syncThemeUi();
  }

  // Therapy Check-In interactive doors on homepage — launch directly in Vesper's in-bubble therapy studio
  document.querySelectorAll<HTMLElement>('[data-checkin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e instanceof MouseEvent && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
      const target = btn.dataset.checkin;
      const sessionMap: Record<string, string> = {
        ground: 'tx:ground:0',
        decline: 'tx:bound:decline',
        capacity: 'tx:bound:capacity',
        trust: 'tx:repair:0',
      };
      if (target && sessionMap[target]) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('venus-open-session', { detail: { session: sessionMap[target] } }));
        return;
      }
      const drafter = document.querySelector<HTMLDetailsElement>('.library-intro .replay-panel');
      const check = document.querySelector<HTMLDetailsElement>('.library-intro .reply-check');
      if (target === 'reply-check' && check) {
        if (drafter) drafter.open = false;
        check.open = true;
        check.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        check.querySelector<HTMLButtonElement>('.check-choice')?.focus();
      } else if (target === 'drafter' && drafter) {
        if (check) check.open = false;
        drafter.open = true;
        drafter.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        drafter.querySelector<HTMLTextAreaElement>('textarea[id$="-meant"]')?.focus();
      }
    });
  });

  // Escape closes focus sheets (Write a clearer message / Do I need to reply?) cleanly
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('dialog[open]') || document.querySelector('#venus-avatar-root.is-open')) return;
    const sheet = document.querySelector<HTMLDetailsElement>('.library-intro .replay-panel[open], .library-intro .reply-check[open]');
    if (!sheet) return;
    e.preventDefault();
    sheet.open = false;
    sheet.querySelector<HTMLElement>(':scope > summary')?.focus();
  });

  scheduleGuide();
}
