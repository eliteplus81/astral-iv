import { t as labelText } from '../src/locale';
import { suggestPath } from './planner';
const query = document.querySelector<HTMLInputElement>('#journal-search');
const category = document.querySelector<HTMLSelectElement>('#topic');
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const matches: Record<string, string> = {
  'the-four-roles':
    'astral iv beginner start introduction meaning explain definition birth chart birthday core balance exterior framework map ride lift promised pickup',
  'when-refining-delays-the-decision':
    'overthinking perfectionism stuck stop revising finishing procrastination editing sending send draft endlessly',
  'how-to-take-an-l-with-dignity':
    'joke apologise apology sorry embarrassed hurt friend ex piada desculpa desculpas blague pardon broma disculpa',
  'connection-and-compatibility':
    'compatibility love friends relationship listen partner help advice listening support',
  'maras-ledger-and-idris-tape':
    'birthday dinner cost money deposit expensive budget afford broke restaurant aniversário jantar orçamento diner anniversaire budget cena cumpleaños presupuesto',
  'the-open-chord':
    'dating date interest maybe second mixed signals reject flirty crush encontro talvez rendez vous amoureux cita salir quizas',
  'the-120-degree-shift':
    'work coworker colleague slides review boss misunderstood offer help assumed assumption trabalho equipa equipe travail travail collègue trabajo colega',
  'the-next-person-in-the-chain':
    'teamwork collaboration draft handoff hand off files colleague editable transfer',
  'weighing-two-perspectives':
    'decision decide between jobs tough choice options priorities deadline work life balance job paying pay commute salary longer better travel',
  'understanding-other-people':
    'friend cancelled cancels canceled reschedule conversation dinner plans late flake unreliable twice rescheduling',
  'disagree-without-leaving-it-open':
    'boundaries set limit say saying no polite politely refuse decline turn down extra work shift overtime weekend cover additional hours',
  'whose-view-is-missing': 'meeting ask perspective feedback ignored cut off interrupted',
  'initiative-and-consistency': 'initiative café routine tell team change warn supplier',
  'learning-and-creative-work':
    'study recall creativity learning skills exam test blank memory reread notes revise revision forget quiz class school homework memorise memorize remember',
  'the-twelve-signs': 'zodiac reference astrology birth chart action use',
  'turning-a-decision-into-a-chord':
    'voice note angry rude upset tone audio mensagem voz tom vocal ton nota voz tono',
  'leo-exterior': 'presentation credit team acknowledge recognition',
  'aquarius-exterior': 'shift rota schedule fairness weekend unfair',
  'pisces-exterior': 'game house mood players lighting',
  'libra-exterior': 'promise boundaries booking double booked accidentally',
  'the-quietest-person-already-decided': 'ignored silence left read group chat friends plans organising message grupo visualizado groupe lu mensaje visto',
  'the-value-people-can-use': 'offer useful client customer value',
  'aries-exterior': 'revive restart stalled project',
  'taurus-exterior': 'train new employee training watching onboarding instructions',
  'virgo-exterior': 'spreadsheet error same making recurring formula percentage sister family sibling brother criticism critical advice hermana hermano familia crítica consejos irmã irmão família conselho soeur sœur frère famille critique conseil',
  'cancer-exterior': 'grieving grief bereaved support friend',
  'scorpio-exterior': 'partner texting texts less messages distant',
  'sagittarius-exterior': 'validate idea investing investment prototype',
  'gemini-exterior': 'taxi fare cheaper comparison',
  'the-tempo-flip': 'pace habits planning rush decision rushed fast sudden thinks',
};
const filler = new Set(
  'i my me your we the a an is am do does to how what why who can t cant where it wants keeps them this someone and or again in at need want with gets really of keep make two for on you should'.split(
    ' ',
  ),
);
const aliases: Record<string, string> = {
  cancelling: 'cancel',
  canceling: 'cancel',
  cancellations: 'cancel',
  cancellation: 'cancel',
  exams: 'exam',
  tests: 'test',
  blanking: 'blank',
  rereading: 'reread',
  forgetting: 'forget',
  quizzes: 'quiz',
  figures: 'numbers',
  delivery: 'deliver',
  delivering: 'deliver',
  reports: 'report',
  boundaries: 'boundary',
  decisions: 'decision',
  choices: 'choice',
  deadlines: 'deadline',
  friends: 'friend',
  projects: 'project',
  shifts: 'shift',
  signs: 'sign',
  promises: 'promise',
  replying: 'reply',
  replies: 'reply',
  stopped: 'stop',
  stops: 'stop',
  cancelled: 'cancel',
  canceled: 'cancel',
  cancels: 'cancel',
  saying: 'say',
  studying: 'study',
  studies: 'study',
  relationships: 'relationship',
  overthink: 'overthinking',
  prioritize: 'priorities',
  prioritise: 'priorities',
  telling: 'tell',
  begin: 'start',
  job: 'jobs',
  starting: 'start',
  late: 'late',
};
function tokens(text: string) {
  return normalize(text)
    .split(' ')
    .filter(Boolean)
    .map((t) => (Object.hasOwn(aliases, t) ? aliases[t] : t));
}
const key = 'astral.library.return';
if (query && category) {
  const search = query,
    topic = category;
  const shelf = document.querySelector<HTMLElement>('#archive')!;
  const map = document.querySelector<HTMLElement>('#map')!;
  const status = document.querySelector<HTMLElement>('.archive-status')!;
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-category]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.catalogue li'), (node) => {
    const link = node.querySelector('a')!;
    const slug = link.pathname.split('/')[1];
    const label = tabs.find((t) => t.dataset.category === node.dataset.topic)?.textContent;
    const words = tokens(
      [
        node.dataset.topic === 'conversations' ? '' : slug,
        label,
        node.querySelector('h2')?.textContent,
        node.querySelector('p')?.textContent,
        matches[slug],
        node.dataset.tags,
      ].join(' '),
    );
    return { node, link, slug, words, indexed:'', terms:words, heading: tokens(node.querySelector('h2')!.textContent!) };
  });
  const pager = document.querySelector<HTMLElement>('.pager')!;
  const prev = document.querySelector<HTMLButtonElement>('#prev')!;
  const next = document.querySelector<HTMLButtonElement>('#next')!;
  const nothing = document.querySelector<HTMLElement>('#nothing')!;
  const quick = document.querySelector<HTMLAnchorElement>('.match-plan')!;
  const size = 6;
  let page = 1;
  const remember = () => {
    try {
      sessionStorage.setItem(key, location.hash || '#archive');
    } catch {
      /* session storage may be blocked */
    }
  };
  function refresh() {
    // Match a request for an extension as one idea, before scoring single words like “time”.
    const phrase = normalize(search.value)
      .replace(/\b(dizer nao|recusar|dire non|refuser|decir que no|rechazar)\b/g, 'say no')
      .replace(
        /\b(fora (?:do |de )?horario|fora de horas|(?:depois|fora) do expediente|apos o expediente|limites? no trabalho|trabalho extra|hors (?:des )?horaires?|apres le travail|limites? au travail|travail en plus|fuera (?:de|del) horario|despues del trabajo|limites? en el trabajo|trabajo extra)\b/g,
        'after hours',
      )
      .replace(/\b(confianca|confiance|confianza)\b/g, 'trust')
      .replace(/\b(tarefas|taches|tareas)\b/g, 'chores')
      .replace(/\b(aniversario|anniversaire|cumpleanos)\b/g, 'birthday')
      .replace(/\b(nucleo|noyau|sou|soy|je suis|meu signo|mon signe|mi signo)\b/g, 'core')
      .replace(/\b(retrato|portrait)\b/g, 'portrait')
      .replace(/\b(decisao|decision)\b/g, 'decision')
      .replace(/\b(more time|push back|move the date)\b/g, 'extension');
    const terms = Array.from(new Set(tokens(phrase).filter((w) => !filler.has(w))));
    const signs = Array.from(
      document.querySelectorAll<HTMLOptionElement>('#core option'),
      (o) => o.value,
    );
    const signAliases: Record<string, number> = {
      aries: 0, carneiro: 0, belier: 0,
      taurus: 1, touro: 1, tauro: 1, taureau: 1,
      gemini: 2, gemeos: 2, gemeaux: 2, geminis: 2,
      cancer: 3, caranguejo: 3,
      leo: 4, leao: 4, lion: 4,
      virgo: 5, virgem: 5, vierge: 5,
      libra: 6, balanca: 6,
      scorpio: 7, escorpiao: 7, scorpion: 7, escorpio: 7,
      sagittarius: 8, sagitario: 8, sagittaire: 8,
      capricorn: 9, capricornio: 9, capricorne: 9,
      aquarius: 10, aquario: 10, verseau: 10, acuario: 10,
      pisces: 11, peixes: 11, poissons: 11, piscis: 11,
    };
    const coreOptions = Array.from(document.querySelectorAll('#core option'));
    const index = signs.findIndex((s, i) => {
      const localSign = normalize(coreOptions[i]?.textContent || '');
      return (
        terms.includes(s.toLowerCase()) ||
        (localSign && terms.includes(localSign)) ||
        terms.some((term) => Object.hasOwn(signAliases, term) && signAliases[term] === i)
      );
    });
    const canonicalSign = index >= 0 ? signs[index].toLowerCase() : '';
    const matchTerms = Array.from(
      new Set(
        terms.map((term) => {
          if (index >= 0) {
            const localSign = normalize(coreOptions[index]?.textContent || '');
            if (term === localSign || (Object.hasOwn(signAliases, term) && signAliases[term] === index)) {
              return canonicalSign;
            }
          }
          return term;
        }),
      ),
    );
    const matchIntent = matchTerms.join(' ');
    const byBirth =
      index >= 0 &&
      !terms.includes('exterior') &&
      /\b(i am|i m|my|born|birthday|birth sign|core|sun sign)\b/.test(phrase);
    const signBox = document.querySelector<HTMLElement>('.sign-match')!;
    const showSign =
      index >= 0 &&
      topic.value !== 'saved' &&
      (byBirth ||
        terms.length === 1 ||
        terms.includes('exterior') ||
        /personality|understand|traits|meaning|myself|portrait|relationships|identity/.test(
          phrase,
        ));
    signBox.hidden = !showSign;
    const mapLink = document.querySelector<HTMLAnchorElement>('.ed-nav a[href^="/#map"]')!;
    mapLink.href = showSign && !terms.includes('exterior') ? '/#map?core=' + signs[index] : '/#map';
    if (showSign) {
      const sign = signs[index],
        portrait = '/signs/' + sign.toLowerCase() + '/';
      const start = signBox.querySelector<HTMLAnchorElement>('.start-reading')!;
      const other = signBox.querySelector<HTMLAnchorElement>('.other-reading')!;
      start.href = portrait;
      start.textContent = 'Understand my ' + sign + ' Core →';
      other.href = '/' + sign.toLowerCase() + '-exterior/';
      other.textContent = 'Explore ' + sign + ' as an action →';
    }
    const learn =
      /^(how (does|do) (this|it|astral iv|the signs|the framework) work|examples?|start here|how to use (this|it|astral iv)|what is astral iv|getting started|how do i start)$/.test(
        phrase,
      );
    if (/\b(give|need|needs|some)\b.*\bspace\b|\bback off\b/.test(phrase)) terms.push('quiet');
    const showMap = terms.some((t) =>
      ['birthday', 'birth', 'zodiac', 'map', 'horoscope'].includes(t),
    );
    document.querySelector<HTMLElement>('.find-birthday')!.hidden = !showMap;
    const route = suggestPath(phrase);
    const direct = document.querySelector<HTMLElement>('.situation-links')!;
    direct.hidden = !!phrase || !['people', 'framework'].includes(topic.value);
    direct
      .querySelectorAll('a')
      .forEach(
        (a) => (a.hidden = topic.value === 'people' ? a.hash === '#event' : a.hash !== '#event'),
      );
    const guides: Record<string, [string, string, string]> = {
      trust: [
        'Apologize and repair trust',
        'Take responsibility, offer a repair and respect their space.',
        'how-to-take-an-l-with-dignity',
      ],
      event: [
        'Should you postpone the event?',
        'Weigh the uncertainty and draft an update for everyone affected.',
        'the-tempo-flip',
      ],
      decline: [
        'Say no to a request',
        'Choose a short reply. Keep deadlines and backup plans private.',
        'disagree-without-leaving-it-open',
      ],
      capacity: [
        'Set a work or Slack boundary',
        'Name your capacity, state what you can realistically offer, and stop over-apologizing.',
        'disagree-without-leaving-it-open',
      ],
      chores: [
        'Talk about sharing chores',
        'Ask for a fair split and agree on a trial at home.',
        'aquarius-exterior',
      ],
    };
    const guide = guides[route];
    const scores = cards.map((item) => {
      const { node, link, slug, heading } = item;
      // Re-index only a changed card or a changed translation.
      if(terms.length){
        const content=(node.textContent||'')+' '+labelText(matches[slug]||'');
        if(content!==item.indexed){
          item.indexed=content;
          item.terms=Array.from(new Set([...item.words,...tokens(content)]));
        }
      }
      const words=item.terms;
      let inGroup =
        topic.value === 'all' ||
        node.dataset.topic === topic.value ||
        node.dataset.also === topic.value;
      if (topic.value === 'saved') {
        try {
          inGroup = localStorage.getItem('astral.journal.saved.' + link.pathname) === '1';
        } catch {
          inGroup = false;
        }
      }
      let hits = 0,
        score = 0;
      for (const t of matchTerms) {
        if (words.includes(t)) {
          hits++;
          score += heading.includes(t) ? 6 : 4;
        } else if (t.length >= 3 && words.some((w) => w.startsWith(t))) {
          hits++;
          score += 2;
        }
      }
      if (guide && slug === guide[2] && inGroup) {
        hits = Math.max(hits, matchTerms.length);
        score += 10;
      }
      if (matchTerms.length && hits === matchTerms.length) score += 15;
      if (slug === matchIntent + '-exterior' || slug === matchIntent.replaceAll(' ', '-')) score += 40;
      if (
        slug === 'the-four-roles' &&
        /^(start|exterior|core|balance|astral iv|sign|framework|birthday)$/.test(matchIntent)
      )
        score += 50;
      if (slug === 'weighing-two-perspectives' && ['decision', 'choice', 'decide'].includes(matchIntent))
        score += 40;
      if (slug === 'disagree-without-leaving-it-open' && matchTerms.includes('no')) score += 10;
      if (slug === 'aries-exterior' && matchTerms.includes('project') && matchTerms.includes('start'))
        score += 12;
      if (slug === 'learning-and-creative-work' && matchTerms.includes('test')) score += 4;
      if (slug === 'the-twelve-signs' && matchTerms.includes('zodiac')) score += 12;
      if (
        (byBirth && slug === signs[(index + 4) % 12].toLowerCase() + '-exterior') ||
        (learn && slug === 'the-four-roles')
      ) {
        hits = Math.max(matchTerms.length, 1);
        score += 100;
      }
      return { item, score, hits, inGroup };
    });
    
    // Match everyday expressions as a whole before common words can outscore them.
    const intentRoutes: [RegExp, string][] = [
      [/\b(asked for space|needs? space|no contact|dont contact|don t contact|pediu espaco|pediu distancia|laisser de l espace|besoin d espace|demande de l espace|pidio espacio|necesita espacio)\b/, 'space'],
      [/\b(overshar\w*|said too much|falei demais|contei demais|falei de mais|trop dit|trop parle|conte demasiado|hable de mas)\b/, 'privacy'],
      [/\b(being friendly|just friendly|flirting|juste sympa|gentille|simpatic[ao]|so fui gentil|solo era amable|solo estaba siendo amable)\b/, 'friendly'],
      [/\b(desperate|too eager|too needy|clingy|carente|desesperad[ao]|desesperee|trop enthousiaste|intens[ao])\b/, 'eager'],
      [/\b(no worries|sem problema|na boa|pas de souci|no pasa nada)\b/, 'friendship'],
      [/\b(froze|freeze|travei|bloqueei|bloqueada|me quede en blanco|bloque|bloquee|perdu mes mots)\b/, 'learning-and-creative-work'],
      [/\b(joking|joked|joke|plaisant\w*|blague|piada|brincando|brincar|brome\w*|broma)\b/, 'how-to-take-an-l-with-dignity'],
      [/\b(left on read|dejo en visto|deixou no vacuo|deixou no visto|laisse en vu|laissee en vu|visualizou)\b/, 'the-quietest-person-already-decided'],
      [/\b(double text\w*|text again|another text|regrette mon message|mandar outra mensagem|enviar otra vez|outro texto)\b/, 'when-refining-delays-the-decision'],
      [/\b(rude|cold|grossa|fria|seca|frio|grosseir[ao]|froide|brusque|sonar mal)\b/, 'tone'],
    ];
    const match = intentRoutes.find(([pattern]) => pattern.test(phrase))?.[1];
    const spotlight = document.querySelector<HTMLElement>('.spotlight')!;
    const featured = Array.from(spotlight.querySelectorAll<HTMLElement>('[data-intent]'));
    for (const node of featured) node.hidden = node.dataset.intent !== match;
    spotlight.hidden = topic.value === 'saved' || !featured.some(n => !n.hidden);
    if (match && spotlight.hidden) for (const result of scores) {
      if (result.item.slug === match) {
        result.hits = matchTerms.length;
        result.score += 500;
      }
    }
    const best = Math.max(0, ...scores.filter((x) => x.inGroup).map((x) => x.hits));
    const filtered = scores
      .filter((x) => x.inGroup && (!terms.length || (x.hits > 0 && x.hits === best)))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
    if (!spotlight.hidden) filtered.length = 0;
    const partial = !match && best > 0 && best < terms.length;
    quick.hidden =
      showSign ||
      !search.value.trim() ||
      (!guide && filtered.length > 0 && !partial) ||
      topic.value === 'saved';
    if (!spotlight.hidden) quick.hidden = true;
    quick.href = guide ? '/plan/#' + route : '/#replay';
    quick.querySelector('strong')!.textContent = guide?.[0] || 'Write about what happened';
    quick.querySelector('span')!.textContent = guide?.[1] || 'Start with your own words';
    const list = document.querySelector('.catalogue')!;

    const max = Math.max(1, Math.ceil(filtered.length / size));
    page = Math.min(Math.max(1, page), max);
    const visible = new Set(filtered.slice((page - 1) * size, page * size));
    // Let hidden rows keep their place. Moving 35 results per keystroke
    // used to trigger translation and mount observers for the whole library.
    for (const item of cards) {
      const hidden=!visible.has(item);
      if(item.node.hidden!==hidden)item.node.hidden=hidden;
    }
    let cursor=list.querySelector('li:not([hidden])');
    for(const item of visible){
      if(item.node!==cursor)list.insertBefore(item.node,cursor);
      else{
        cursor=cursor?.nextElementSibling??null;
        while(cursor&&cursor.hasAttribute('hidden'))cursor=cursor.nextElementSibling;
      }
    }
    for (const t of tabs)
      t.setAttribute('aria-pressed', String(topic.value === t.dataset.category));
    pager.hidden = max === 1;
    prev.disabled = page === 1;
    next.disabled = page === max;
    pager.querySelector('span')!.textContent = labelText('Page ') + page + labelText(' of ') + max;
    status.textContent =
      filtered.length +
      labelText(partial ? ' related' : filtered.length === 1 ? ' article' : ' articles');
    nothing.hidden = !spotlight.hidden || filtered.length > 0 || (!!guide && !quick.hidden);
    if (!spotlight.hidden) status.textContent = labelText('Read this first');
    if (showSign) status.textContent = 'Birth sign or action';
    if (guide && !quick.hidden)
      status.textContent = filtered.length ? 'Plan + reading' : '1 guided plan';
    const elsewhere =
      topic.value !== 'all' && terms.length > 0 && scores.some((x) => !x.inGroup && x.hits);
    nothing.dataset.elsewhere = String(elsewhere);
    nothing.querySelector('button')!.textContent = elsewhere
      ? 'Search all topics'
      : 'Show all articles';
    nothing.querySelector('p')!.textContent =
      topic.value === 'saved' && !terms.length
        ? 'Save an article to find it here on this device.'
        : 'No matches here. Try another topic or clear your search.';
  }
  function sync(push = false) {
    refresh();
    const args = new URLSearchParams();
    if (topic.value !== 'all') args.set('topic', topic.value);
    if (search.value) args.set('q', search.value);
    if (page > 1) args.set('page', String(page));
    const nextUrl = location.pathname + '#archive' + (args.size ? '?' + args : '');
    if (push && nextUrl !== location.pathname + location.hash) history.pushState(history.state, '', nextUrl);
    else history.replaceState(history.state, '', nextUrl);
    remember();
  }
  function setHeadingTag(selector: string, tag: 'h1' | 'h2') {
    const current = document.querySelector<HTMLHeadingElement>(selector);
    if (!current || current.tagName.toLowerCase() === tag) return;
    const replacement = document.createElement(tag);
    for (const attr of current.attributes) replacement.setAttribute(attr.name, attr.value);
    replacement.append(...current.childNodes);
    current.replaceWith(replacement);
  }
  function restore() {
    const [target, raw] = location.hash.slice(1).split('?');
    const atMap = ['reading', 'map'].includes(target);
    const browsing = target === 'archive' || tabs.some(tab => tab.dataset.category === target);
    shelf.querySelector<HTMLElement>('.library-intro')!.hidden = browsing;
    shelf.querySelector<HTMLElement>('.shelf')!.hidden = !browsing;
    document.getElementById('reading')!.hidden = target !== 'reading';
    map.hidden = !atMap;
    shelf.hidden = atMap;
    delete document.documentElement.dataset.view;
    // Keep exactly one visible top-level heading across /, /#archive, and /#map.
    setHeadingTag('.shelf-heading > h1, .shelf-heading > h2', browsing && !atMap ? 'h1' : 'h2');
    setHeadingTag('#map-title', atMap ? 'h1' : 'h2');
    document.querySelectorAll('.ed-nav a').forEach((link) => link.removeAttribute('aria-current'));
    if (atMap || browsing) document
      .querySelector('.ed-nav a[href^="/#' + (atMap ? 'map' : browsing ? 'archive' : 'replay') + '"]')
      ?.setAttribute('aria-current', 'page');
    if (atMap) {
      const mapLink = document.querySelector<HTMLAnchorElement>('.ed-nav a[href^="/#map"]')!;
      mapLink.href = '/#map';
      mapLink.setAttribute('aria-current', 'page');
      try {
        const ref = sessionStorage.getItem(key);
        if (ref?.startsWith('#archive?'))
          document.querySelector<HTMLAnchorElement>('.ed-nav a[href^="/#archive"]')!.href = '/' + ref;
      } catch {
        /* use default */
      }
      if (target === 'map') window.scrollTo(0, 0);
      else document.getElementById('reading')?.scrollIntoView();
      return;
    }
    document.querySelector<HTMLAnchorElement>('.ed-nav a[href^="/#archive"]')!.href = '/#archive';
    const args = new URLSearchParams(raw);
    const requested = args.get('topic') || target;
    topic.value = tabs.some((t) => t.dataset.category === requested) ? requested : 'all';
    search.value = args.get('q') || '';
    page = parseInt(args.get('page') || '1', 10) || 1;
    refresh();
    remember();
  }
  function go(n: number) {
    page = n;
    sync(true);
    document
      .querySelector<HTMLElement>('.catalogue li:not([hidden]) a')
      ?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  search.form!.hidden = false;
  document.querySelector<HTMLElement>('.topics')!.hidden = false;
  search.form!.onsubmit = (e) => {
    e.preventDefault();
    const entry = document.querySelector<HTMLAnchorElement>(
      '.sign-match:not([hidden]) .start-reading',
    );
    if (entry && !/exterior/i.test(search.value)) {
      sync();
      entry.focus({ preventScroll: true });
      entry.scrollIntoView({ block: 'center' });
    } else if (!quick.hidden && (quick.hash || !nothing.hidden)) {
      sync();
      quick.focus({ preventScroll: true });
      quick.scrollIntoView({ block: 'center' });
    } else go(1);
  };
  search.oninput = () => {
    page = 1;
    sync();
  };
  topic.onchange = () => {
    page = 1;
    sync();
  };
  tabs.forEach(
    (t) =>
      (t.onclick = () => {
        topic.value = t.dataset.category!;
        page = 1;
        sync();
      }),
  );
  prev.onclick = () => go(page - 1);
  next.onclick = () => go(page + 1);
  nothing.querySelector('button')!.onclick = () => {
    topic.value = 'all';
    if (nothing.dataset.elsewhere !== 'true') search.value = '';
    page = 1;
    sync();
    search.focus();
  };
  function openLibrary() {
    if (!shelf.hidden && location.hash.startsWith('#archive')) {
      document.querySelector('.shelf-heading')?.scrollIntoView({block:'start'});
    }
  }
  document.querySelector('.ed-nav a[href^="/#archive"]')?.addEventListener('click', () => {
    requestAnimationFrame(openLibrary);
  });
  window.addEventListener('load', openLibrary);
  window.addEventListener('hashchange', () => {
    restore();
    openLibrary();
    if (!location.hash) window.scrollTo(0,0);
  });
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', refresh);
  window.addEventListener('astral-language', refresh);
  restore();
} else {
  try {
    const last = sessionStorage.getItem(key);
    if (last?.startsWith('#archive?')) {
      document
        .querySelectorAll<HTMLAnchorElement>('.ed-nav a[href="/#archive"],.return-library')
        .forEach((a) => (a.href = '/' + last));
    }
  } catch {
    /* keep the default library link */
  }
}
