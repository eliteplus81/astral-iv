import { loadDictionary } from './translationBundles';
import { mountReplay } from './replay';
export {
  describeTextCrossWires,
  formatFourSignTakeaway,
  getPoliteAmbiguityMirror,
} from './framework/politeAmbiguity';
export const languages = {
  en: 'English',
  'pt-BR': 'Português (Brasil)',
  'pt-PT': 'Português (Portugal · ortografia de 1945)',
  fr: 'Français',
  es: 'Español',
};
type Locale = keyof typeof languages;
type Dictionary = Record<string, string>;
let dictionary: Dictionary = {};
let locale: Locale = 'en';
let revision = 0;
const storage = 'astral.language';
const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');
export function t(source: string): string {
  if (!source || locale === 'en') return source;
  const key = normalize(source);
  if (source.includes('\n') && source.trim().includes('\n'))
    return source.split('\n').map(t).join('\n');
  const result = Object.hasOwn(dictionary, key) ? dictionary[key] : undefined;
  return result ? source.replace(source.trim(), () => result) : source;
}
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function isSign(name: string, input: string) {
  return fold(name) === fold(input) || fold(t(name)) === fold(input);
}
function formatComparison(template: string, values: Record<string, string>): string {
  // Insert names literally, even when they contain replacement tokens or field names.
  return t(template).replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
}
function display(source: string): string {
  if (locale === 'en') return source;
  const trimmed = source.trim();
  if (/^[♈-♓]/u.test(trimmed)) {
    return source.replace(
      /\b(Inner drive|Outward style|Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|Core|Balance|Exterior)\b/g,
      t,
    );
  }
  const exact = t(source);
  if (exact !== source) return exact;
  // Pattern-based dynamic UI phrases (Sign Recall, Chapter nav, Practice guides)
  const qMatch = /^Question (\d+) of (\d+)$/.exec(trimmed);
  if (qMatch) {
    const translated = `${t('Question')} ${qMatch[1]}${t(' of ')}${qMatch[2]}`;
    return source.replace(trimmed, () => translated);
  }
  const nextChMatch = /^Next chapter, (.+)$/.exec(trimmed);
  if (nextChMatch) {
    const translated = `${t('Next chapter')}, ${t(nextChMatch[1])}`;
    return source.replace(trimmed, () => translated);
  }
  const seenMatch = /^(\d+) of (\d+) seen$/.exec(trimmed);
  if (seenMatch) {
    const translated = `${seenMatch[1]}${t(' of ')}${seenMatch[2]} ${t('seen')}`;
    return source.replace(trimmed, () => translated);
  }
  const dueMatch = /^(\d+) due$/.exec(trimmed);
  if (dueMatch) {
    const translated = `${dueMatch[1]} ${t('due')}`;
    return source.replace(trimmed, () => translated);
  }
  const applyMatch = /^Apply this as (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) outward style$/.exec(trimmed);
  if (applyMatch) {
    const translated = t('Apply this as {sign} outward style').replace('{sign}', t(applyMatch[1]));
    return source.replace(trimmed, () => translated);
  }
  const yourExMatch = /^Your (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) exercise$/.exec(trimmed);
  if (yourExMatch) {
    const translated = t('Your {sign} exercise').replace('{sign}', t(yourExMatch[1]));
    return source.replace(trimmed, () => translated);
  }
  const sampleExMatch = /^(Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) sample exercise$/.exec(trimmed);
  if (sampleExMatch) {
    const translated = t('{sign} sample exercise').replace('{sign}', t(sampleExMatch[1]));
    return source.replace(trimmed, () => translated);
  }
  const wiresSameMatch =
    /^Both your (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) style and (.+?)’s (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) style tend to read brief messages as (.+?)\. Say explicitly when a message is still tentative versus settled\.$/.exec(
      trimmed,
    );
  if (wiresSameMatch) {
    const translated = formatComparison(
      'Both your {selfSign} style and {otherName}’s {otherSign} style tend to read brief messages as {read}. Say explicitly when a message is still tentative versus settled.',
      {
        selfSign: t(wiresSameMatch[1]), otherName: wiresSameMatch[2],
        otherSign: t(wiresSameMatch[3]), read: t(wiresSameMatch[4]),
      },
    );
    return source.replace(trimmed, () => translated);
  }
  const wiresDiffMatch =
    /^Your (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) messages often land like (.+?), while (.+?)’s (Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces) replies tend to read like (.+?)\. Name whether you are thinking out loud or locking in a plan\.$/.exec(
      trimmed,
    );
  if (wiresDiffMatch) {
    const translated = formatComparison(
      'Your {selfSign} messages often land like {selfRead}, while {otherName}’s {otherSign} replies tend to read like {otherRead}. Name whether you are thinking out loud or locking in a plan.',
      {
        selfSign: t(wiresDiffMatch[1]), selfRead: t(wiresDiffMatch[2]),
        otherName: wiresDiffMatch[3], otherSign: t(wiresDiffMatch[4]),
        otherRead: t(wiresDiffMatch[5]),
      },
    );
    return source.replace(trimmed, () => translated);
  }
  const parts = source.split(/(\s+·\s+|\s+—\s+|\s+\|\s+|\n|\s*→|\s*↓|←\s*|\s*↗)/);
  return parts
    .map((part) => {
      const term = t(part);
      if (term !== part) return term;
      const pTrim = part.trim();
      if (/^\d+ of \d+$/.test(pTrim)) return part.replace(' of ', t(' of '));
      const pSeen = /^(\d+) of (\d+) seen$/.exec(pTrim);
      if (pSeen) return part.replace(pTrim, `${pSeen[1]}${t(' of ')}${pSeen[2]} ${t('seen')}`);
      const pDue = /^(\d+) due$/.exec(pTrim);
      if (pDue) return part.replace(pTrim, `${pDue[1]} ${t('due')}`);
      return part.replace(
        /\b(Aries|Taurus|Gemini|Cancer|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces|Core|Balance|Exterior)\b/g,
        t,
      );
    })
    .join('');
}
const originals = new WeakMap<Node, { source: string; rendered: string }>();
function translateNode(node: Text | Attr) {
  const current = node.nodeValue || '';
  const saved = originals.get(node);
  const source = saved?.rendered === current ? saved.source : current;
  const rendered = display(source);
  if (current !== rendered) {
    originals.set(node, { source, rendered });
    node.nodeValue = rendered;
  }
}
const attrs = ['title', 'placeholder', 'aria-label', 'alt', 'aria-description', 'aria-valuetext'];
const skip =
  'script,style,textarea,code,pre,[translate=no],[contenteditable],#outgoing,#action-preview span,[data-personal],#outcome,#set-aside p,#minimum,#stance-label,#prefer option[value=a],#prefer option[value=b],#feasible option[value=a],#feasible option[value=b],#review-step p,#review-fallback p,#locker-review [data-after],.unaligned';
function syncCrossOriginLink(node: HTMLAnchorElement) {
  if (
    /^https:\/\/(?:astral-iv(?:-journal)?|venus-in-drafts)\.pages\.dev\//.test(node.href) &&
    node.origin !== location.origin
  ) {
    const url = new URL(node.href);
    url.searchParams.set('lang', locale);
    if (node.href !== url.href) node.href = url.href;
  }
}
function visit(node: Node) {
  if (node instanceof Text) {
    if (node.data.trim() && !node.parentElement?.closest(skip)) translateNode(node);
    return;
  }
  if (!(node instanceof Element) || node.closest('[translate=no]')) return;
  if (node instanceof HTMLOptionElement && !node.hasAttribute('value')) node.value = node.text;
  for (const key of attrs) {
    const attr = node.getAttributeNode(key);
    if (attr) translateNode(attr);
  }
  if (node instanceof HTMLAnchorElement) syncCrossOriginLink(node);
  if (node.matches('script,style,textarea')) return;
  node.childNodes.forEach(visit);
}
function syncAllCrossOriginLinks(root: ParentNode = document) {
  if (root instanceof HTMLAnchorElement) syncCrossOriginLink(root);
  root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(syncCrossOriginLink);
}
function picker(host: Element) {
  const label = document.createElement('label');
  label.className = 'language-control';
  label.translate = false;
  const code = document.createElement('span');
  code.ariaHidden = 'true';
  const select = document.createElement('select');
  for (const [id, name] of Object.entries(languages)) {
    const option = new Option(name, id);
    option.lang = id;
    select.add(option);
  }
  select.onchange = () => void change(select.value, true);
  label.append(code, select);
  const siteMenu = host.matches('.masthead') ? host.querySelector('.site-menu') : null;
  if (siteMenu) siteMenu.before(label);
  else host.append(label);
  sync(label);
}
function sync(label: Element) {
  const select = label.querySelector('select')!;
  select.value = locale;
  select.setAttribute('aria-label', t('Language'));
  select.title = languages[locale];
  label.querySelector('span')!.textContent = locale.toUpperCase();
}
const hostSelector = '.masthead,.arrival-head,.arrival-header-actions,.display-settings-header';
const wiredDetails = new WeakSet<HTMLDetailsElement>();
function wireDetails(el: HTMLDetailsElement) {
  if (wiredDetails.has(el)) return;
  const summary = el.querySelector<HTMLElement>(':scope > summary');
  if (!summary) return;
  wiredDetails.add(el);
  summary.setAttribute('aria-expanded', String(el.open));
  el.addEventListener('toggle', () => {
    summary.setAttribute('aria-expanded', String(el.open));
  });
}
function mount(node: Element) {
  if (node instanceof HTMLDetailsElement) wireDetails(node);
  node.querySelectorAll<HTMLDetailsElement>('details').forEach(wireDetails);
  if (node instanceof HTMLElement && node.hasAttribute('data-replay')) mountReplay(node, t);
  node.querySelectorAll<HTMLElement>('[data-replay]').forEach((el) => mountReplay(el, t));
  if (node.matches(hostSelector) && !node.querySelector('.language-control')) picker(node);
  node.querySelectorAll(hostSelector).forEach((host) => {
    if (!host.querySelector('.language-control')) picker(host);
  });
  syncAllCrossOriginLinks(node);
}
async function change(id: string, persist: boolean) {
  if (!Object.hasOwn(languages, id)) return;
  const ticket = ++revision;
  const replays = document.querySelectorAll<HTMLElement>('[data-own-first]');
  for (const host of replays) host.inert = true;
  let data: Dictionary;
  try {
    data = id === 'en' ? {} : await loadDictionary(id);
  } catch {
    if (ticket !== revision) return;
    for (const host of replays) host.inert = false;
    document.querySelectorAll('.language-control').forEach(sync);
    window.alert(t('Language unavailable. Please try again.'));
    return;
  }
  if (ticket !== revision) return;
  dictionary = data;
  locale = id as Locale;
  document.documentElement.lang = id;
  if (persist) {
    try {
      localStorage.setItem(storage, id);
    } catch {
      /* selection still works on this page */
    }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      history.replaceState(history.state, '', url);
    }
  }
  document.querySelectorAll('.language-control').forEach(sync);
  visit(document.documentElement);
  syncAllCrossOriginLinks(document);
  window.dispatchEvent(new Event('astral-language'));
  for (const host of replays) host.inert = false;
}
export function initLocale(browserLanguage = '') {
  const requested = new URLSearchParams(location.search).get('lang');
  let stored = '';
  try {
    stored = localStorage.getItem(storage) || '';
  } catch {
    /* optional preference */
  }
  mount(document.body);
  syncAllCrossOriginLinks(document);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList') {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement && node.isConnected) mount(node);
          if (locale !== 'en' && node.isConnected) visit(node);
        });
      } else if (record.type === 'attributes') {
        const el = record.target as Element;
        if (record.attributeName === 'data-replay' && el instanceof HTMLElement) {
          mountReplay(el, t);
          continue;
        }
        if (record.attributeName === 'href' && el instanceof HTMLAnchorElement) {
          syncCrossOriginLink(el);
          continue;
        }
        const attr = el.getAttributeNode(record.attributeName!);
        if (attr && !el.closest('[translate=no]')) translateNode(attr);
      } else visit(record.target);
    }
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: [...attrs, 'data-replay', 'href'],
  });
  if (requested && Object.hasOwn(languages, requested)) void change(requested, true);
  else if (Object.hasOwn(languages, stored)) {
    if (stored !== 'en') void change(stored, false);
  } else if (browserLanguage) {
    const [language, region] = browserLanguage.toLowerCase().split('-');
    const preferred = language === 'pt' ? (region === 'br' ? 'pt-BR' : 'pt-PT') : language;
    if (preferred !== 'en' && Object.hasOwn(languages, preferred)) void change(preferred, false);
  }
}
