import { t } from '../src/locale';
import { messageDraft } from './reply';

export type SkinToneId = 'espresso' | 'chestnut' | 'caramel' | 'olive' | 'warm' | 'porcelain';
export type HairStyleId = 'waves' | 'locs' | 'afro' | 'bob' | 'crown';
export type HairColorId = 'ink' | 'espresso' | 'auburn' | 'honey';
export type AuraId = 'rose' | 'iris' | 'garden' | 'lagoon';
export type StyleId = 'warm' | 'direct' | 'coach';

export type AvatarConfig = {
  name: string;
  skin: SkinToneId;
  hair: HairStyleId;
  hairColor: HairColorId;
  aura: AuraId;
  style: StyleId;
  voiceEnabled: boolean;
  voiceName: string;
  pitch: number;
  rate: number;
  onboarded: boolean;
};

export type AvatarAction = {
  label: string;
  run: string;
  primary?: boolean;
};

export type AvatarReply = {
  text: string;
  draft?: string;
  actions?: AvatarAction[];
  tourStep?: number;
  tourTotal?: number;
  spotlight?: string;
};

export type PageContext = {
  kind:
    | 'home'
    | 'home-drafter'
    | 'home-check'
    | 'map'
    | 'archive'
    | 'plan-own'
    | 'plan-decline'
    | 'plan-chores'
    | 'plan-capacity'
    | 'plan-trust'
    | 'plan-event'
    | 'casebook'
    | 'casebook-locker'
    | 'sign-portrait'
    | 'signs-index'
    | 'research'
    | 'artwork'
    | 'article-exercise';
  sign?: string;
  hasExercise?: boolean;
  hasDrafter?: boolean;
  hasRecall?: boolean;
  lockerStage?: 'choose' | 'draft' | 'review';
  drafterHasDraft?: boolean;
  spaceLocked?: boolean;
};

const STORAGE_KEY = 'venus.avatar.v1';

export const DEFAULT_CONFIG: AvatarConfig = {
  name: 'Vesper',
  skin: 'caramel',
  hair: 'waves',
  hairColor: 'ink',
  aura: 'rose',
  style: 'warm',
  voiceEnabled: false,
  voiceName: '',
  pitch: 1.04,
  rate: 0.98,
  onboarded: false,
};

export const NAME_PRESETS = ['Vesper', 'Cleo', 'Nadia', 'Sora', 'Lina'] as const;

export const SKIN_PALETTES: Record<SkinToneId, { base: string; shade: string; blush: string; lip: string; label: string }> = {
  espresso: { base: '#5f3a29', shade: '#402418', blush: '#8f463c', lip: '#7e3633', label: 'Deep Espresso' },
  chestnut: { base: '#8c583d', shade: '#653b27', blush: '#b45c4b', lip: '#934242', label: 'Rich Chestnut' },
  caramel: { base: '#ba7e55', shade: '#8d5938', blush: '#d67867', lip: '#a94c51', label: 'Warm Caramel' },
  olive: { base: '#d5a37b', shade: '#aa7a55', blush: '#e0897a', lip: '#b65b61', label: 'Golden Olive' },
  warm: { base: '#e8c09d', shade: '#c29773', blush: '#e9988d', lip: '#c16a70', label: 'Warm Beige' },
  porcelain: { base: '#f4dac8', shade: '#d3b099', blush: '#efa6a0', lip: '#c8777d', label: 'Soft Ivory' },
};

export const HAIR_COLORS: Record<HairColorId, { base: string; sheen: string; label: string }> = {
  ink: { base: '#1a1324', sheen: '#392c4d', label: 'Midnight' },
  espresso: { base: '#3d251d', sheen: '#634033', label: 'Espresso' },
  auburn: { base: '#7d3426', sheen: '#ab513d', label: 'Auburn' },
  honey: { base: '#b98544', sheen: '#dbb06e', label: 'Honey' },
};

export const HAIR_STYLES: Record<HairStyleId, string> = {
  waves: 'Waves',
  locs: 'Locs',
  afro: 'Afro',
  bob: 'Bob',
  crown: 'Braids',
};

export const AURA_PALETTES: Record<AuraId, { top: string; mid: string; deep: string; rim: string; glow: string; collar: string; label: string }> = {
  rose: { top: '#c43165', mid: '#68173c', deep: '#24091b', rim: '#ffe49e', glow: 'rgba(218, 72, 118, 0.42)', collar: '#4c112d', label: 'Velvet Rose' },
  iris: { top: '#8955db', mid: '#382274', deep: '#170d33', rim: '#ffe499', glow: 'rgba(138, 86, 219, 0.42)', collar: '#281754', label: 'Amethyst' },
  garden: { top: '#179b7e', mid: '#0b4b48', deep: '#072226', rim: '#ffeb9a', glow: 'rgba(23, 155, 126, 0.40)', collar: '#093836', label: 'Garden' },
  lagoon: { top: '#2b86bd', mid: '#123e63', deep: '#091d33', rim: '#aceedb', glow: 'rgba(43, 134, 189, 0.42)', collar: '#0d2d48', label: 'Lagoon' },
};

export function loadAvatarConfig(): AvatarConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>;
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 24) : DEFAULT_CONFIG.name,
      skin: parsed.skin && parsed.skin in SKIN_PALETTES ? parsed.skin : DEFAULT_CONFIG.skin,
      hair: parsed.hair && parsed.hair in HAIR_STYLES ? parsed.hair : DEFAULT_CONFIG.hair,
      hairColor: parsed.hairColor && parsed.hairColor in HAIR_COLORS ? parsed.hairColor : DEFAULT_CONFIG.hairColor,
      aura: parsed.aura && parsed.aura in AURA_PALETTES ? parsed.aura : DEFAULT_CONFIG.aura,
      style: parsed.style === 'warm' || parsed.style === 'direct' || parsed.style === 'coach' ? parsed.style : DEFAULT_CONFIG.style,
      voiceEnabled: Boolean(parsed.voiceEnabled),
      voiceName: typeof parsed.voiceName === 'string' ? parsed.voiceName : '',
      pitch: typeof parsed.pitch === 'number' && parsed.pitch >= 0.75 && parsed.pitch <= 1.35 ? parsed.pitch : DEFAULT_CONFIG.pitch,
      rate: typeof parsed.rate === 'number' && parsed.rate >= 0.75 && parsed.rate <= 1.3 ? parsed.rate : DEFAULT_CONFIG.rate,
      onboarded: Boolean(parsed.onboarded),
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveAvatarConfig(cfg: AvatarConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    /* Private browsing: keep in memory only */
  }
}

export function renderAvatarSvg(cfg: AvatarConfig, idSuffix = 'orb'): string {
  const skin = SKIN_PALETTES[cfg.skin];
  const hair = HAIR_COLORS[cfg.hairColor];
  const aura = AURA_PALETTES[cfg.aura];
  const bgId = `va-bg-${idSuffix}`;
  const clipId = `va-clip-${idSuffix}`;
  const sheenId = `va-sheen-${idSuffix}`;
  const hairGradId = `va-hair-${idSuffix}`;

  const backHair: Record<HairStyleId, string> = {
    waves: `<path d="M22 66 C19 42, 31 18, 60 18 C89 18, 101 42, 98 66 C96 86, 89 98, 86 108 L34 108 C31 98, 24 86, 22 66 Z" fill="url(#${hairGradId})"/>`,
    locs: `<g fill="url(#${hairGradId})">
      <ellipse cx="60" cy="40" rx="35" ry="26"/>
      <rect x="24" y="42" width="11" height="58" rx="5.5"/>
      <rect x="33" y="46" width="11" height="58" rx="5.5"/>
      <rect x="76" y="46" width="11" height="58" rx="5.5"/>
      <rect x="85" y="42" width="11" height="58" rx="5.5"/>
    </g>`,
    afro: `<circle cx="60" cy="46" r="40" fill="url(#${hairGradId})"/>
      <circle cx="33" cy="34" r="16" fill="url(#${hairGradId})"/>
      <circle cx="87" cy="34" r="16" fill="url(#${hairGradId})"/>
      <circle cx="60" cy="21" r="18" fill="url(#${hairGradId})"/>`,
    bob: `<path d="M24 60 C23 35, 36 18, 60 18 C84 18, 97 35, 96 60 C96 76, 88 84, 79 86 L41 86 C32 84, 24 76, 24 60 Z" fill="url(#${hairGradId})"/>`,
    crown: `<g fill="url(#${hairGradId})">
      <circle cx="60" cy="24" r="17"/>
      <ellipse cx="60" cy="48" rx="33" ry="28"/>
      <path d="M31 37 C42 26, 78 26, 89 37" stroke="${aura.rim}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.82"/>
    </g>`,
  };

  const frontHair: Record<HairStyleId, string> = {
    waves: `<path d="M34 45 C37 28, 53 24, 66 26 C79 28, 86 36, 87 48 C81 38, 70 34, 58 36 C46 38, 39 42, 34 45 Z" fill="url(#${hairGradId})"/>`,
    locs: `<path d="M34 44 C39 28, 52 24, 60 24 C68 24, 81 28, 86 44 C78 35, 69 33, 60 33 C51 33, 42 35, 34 44 Z" fill="url(#${hairGradId})"/>`,
    afro: `<path d="M35 44 C41 31, 52 28, 60 28 C68 28, 79 31, 85 44 C77 36, 68 35, 60 35 C52 35, 43 36, 35 44 Z" fill="url(#${hairGradId})"/>`,
    bob: `<path d="M33 48 C35 28, 50 23, 62 24 C77 25, 86 33, 87 48 C81 39, 73 34, 62 35 C50 36, 40 40, 33 48 Z" fill="url(#${hairGradId})"/>`,
    crown: `<path d="M35 45 C40 30, 51 27, 60 27 C69 27, 80 30, 85 45 C77 36, 68 34, 60 34 C52 34, 43 36, 35 45 Z" fill="url(#${hairGradId})"/>`,
  };

  return `<svg class="va-face-svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${bgId}" cx="36%" cy="26%" r="76%">
        <stop offset="0%" stop-color="${aura.top}"/>
        <stop offset="56%" stop-color="${aura.mid}"/>
        <stop offset="100%" stop-color="${aura.deep}"/>
      </radialGradient>
      <linearGradient id="${hairGradId}" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="${hair.sheen}"/>
        <stop offset="48%" stop-color="${hair.base}"/>
        <stop offset="100%" stop-color="${hair.base}"/>
      </linearGradient>
      <radialGradient id="${sheenId}" cx="30%" cy="18%" r="52%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.46"/>
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="${clipId}"><circle cx="60" cy="60" r="56"/></clipPath>
    </defs>
    <circle cx="60" cy="60" r="57" fill="url(#${bgId})"/>
    <g clip-path="url(#${clipId})">
      <circle cx="88" cy="24" r="1.7" fill="${aura.rim}" opacity="0.72"/>
      <circle cx="24" cy="30" r="1.2" fill="${aura.rim}" opacity="0.58"/>
      <circle cx="96" cy="48" r="1.1" fill="#ffffff" opacity="0.45"/>
      ${backHair[cfg.hair]}
      <path d="M22 122 C24 98, 39 89, 60 89 C81 89, 96 98, 98 122 Z" fill="${aura.collar}"/>
      <path d="M46 90 Q60 100 74 90" fill="none" stroke="${aura.rim}" stroke-width="1.8" opacity="0.72"/>
      <rect x="52" y="75" width="16" height="19" rx="7" fill="${skin.shade}"/>
      <ellipse cx="36" cy="59" rx="4.2" ry="5.5" fill="${skin.shade}"/>
      <ellipse cx="84" cy="59" rx="4.2" ry="5.5" fill="${skin.shade}"/>
      <circle cx="35.5" cy="64" r="2.1" fill="${aura.rim}"/>
      <circle cx="84.5" cy="64" r="2.1" fill="${aura.rim}"/>
      <path d="M36 53 C36 37, 46 29, 60 29 C74 29, 84 37, 84 53 C84 70, 73 83, 60 83 C47 83, 36 70, 36 53 Z" fill="${skin.base}"/>
      <ellipse cx="45.5" cy="65" rx="6.2" ry="3.2" fill="${skin.blush}" opacity="0.34"/>
      <ellipse cx="74.5" cy="65" rx="6.2" ry="3.2" fill="${skin.blush}" opacity="0.34"/>
      ${frontHair[cfg.hair]}
      <path d="M43 49 Q49 46 54 48.5" fill="none" stroke="${hair.base}" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M66 48.5 Q71 46 77 49" fill="none" stroke="${hair.base}" stroke-width="2.1" stroke-linecap="round"/>
      <g class="va-eyes">
        <ellipse cx="48.5" cy="56" rx="4.1" ry="4.4" fill="#181024"/>
        <ellipse cx="71.5" cy="56" rx="4.1" ry="4.4" fill="#181024"/>
        <circle cx="49.8" cy="54.4" r="1.45" fill="#ffffff"/>
        <circle cx="72.8" cy="54.4" r="1.45" fill="#ffffff"/>
      </g>
      <path d="M58.8 62.5 Q60 65.2 61.5 62.5" fill="none" stroke="${skin.shade}" stroke-width="1.6" stroke-linecap="round"/>
      <path class="va-mouth-rest" d="M53.2 71.2 Q60 75.8 66.8 71.2" fill="none" stroke="${skin.lip}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse class="va-mouth-talk" cx="60" cy="72.4" rx="5.2" ry="3.6" fill="#3a1023" stroke="${skin.lip}" stroke-width="1.8"/>
      <circle cx="60" cy="60" r="56" fill="url(#${sheenId})"/>
    </g>
    <circle cx="60" cy="60" r="56.5" fill="none" stroke="${aura.rim}" stroke-width="2.2" opacity="0.82"/>
  </svg>`;
}

export function detectPageContext(pathname: string, hash: string, doc: Document): PageContext {
  const cleanHash = hash.split('?')[0];
  const spaceLocked = doc.documentElement.classList.contains('keeping-space');
  const openDrafter = doc.querySelector<HTMLDetailsElement>('.replay-panel[open]');
  const openCheck = doc.querySelector<HTMLDetailsElement>('.reply-check[open]');

  if (openDrafter) {
    const draftBox = openDrafter.querySelector<HTMLTextAreaElement>('.reply-area textarea');
    return {
      kind: 'home-drafter',
      drafterHasDraft: Boolean(draftBox && draftBox.value.trim() && !openDrafter.querySelector('.reply-area')?.hasAttribute('hidden')),
      spaceLocked,
    };
  }
  if (openCheck) {
    return { kind: 'home-check', spaceLocked };
  }
  if (pathname === '/plan/' || pathname.startsWith('/plan')) {
    const picker = doc.querySelector<HTMLSelectElement>('#situation');
    const val = picker?.value || cleanHash.slice(1) || 'own';
    if (val === 'decline') return { kind: 'plan-decline', spaceLocked };
    if (val === 'chores') return { kind: 'plan-chores', spaceLocked };
    if (val === 'capacity') return { kind: 'plan-capacity', spaceLocked };
    if (val === 'trust') return { kind: 'plan-trust', spaceLocked };
    if (val === 'event') return { kind: 'plan-event', spaceLocked };
    return { kind: 'plan-own', spaceLocked };
  }
  if (pathname === '/casebook/' || pathname.startsWith('/casebook/')) {
    const sample = doc.getElementById('sample');
    const reviewVisible = !doc.getElementById('locker-review')?.hasAttribute('hidden');
    const factVisible = !doc.getElementById('locker-fact')?.hasAttribute('hidden');
    const lockerStage = reviewVisible ? 'review' : factVisible ? 'draft' : 'choose';
    const inLocker = cleanHash === '#sample' || Boolean(sample && factVisible);
    return { kind: inLocker ? 'casebook-locker' : 'casebook', lockerStage, spaceLocked };
  }
  if (pathname === '/signs/') return { kind: 'signs-index', spaceLocked };
  if (pathname.startsWith('/signs/')) {
    const sign = doc.querySelector<HTMLElement>('[data-portrait-sign]')?.dataset.portraitSign || pathname.split('/')[2] || '';
    return {
      kind: 'sign-portrait',
      sign: sign ? sign.charAt(0).toUpperCase() + sign.slice(1) : '',
      hasDrafter: Boolean(doc.querySelector('.replay-panel, .own-reading')),
      spaceLocked,
    };
  }
  if (pathname === '/research/') return { kind: 'research', spaceLocked };
  if (pathname === '/artwork/') return { kind: 'artwork', spaceLocked };
  if (pathname === '/') {
    if (cleanHash === '#map' || cleanHash === '#reading') {
      const coreSel = doc.querySelector<HTMLSelectElement>('#core');
      return { kind: 'map', sign: coreSel?.value || 'Libra', spaceLocked };
    }
    if (cleanHash === '#archive') return { kind: 'archive', spaceLocked };
    return { kind: 'home', spaceLocked };
  }
  return {
    kind: 'article-exercise',
    hasExercise: Boolean(doc.getElementById('decision') || doc.querySelector('.own-reading')),
    hasDrafter: Boolean(doc.querySelector('.replay-panel')),
    hasRecall: Boolean(doc.querySelector('.practice-memory')),
    spaceLocked,
  };
}

function voiceStylePrefix(style: StyleId, warm: string, direct: string, coach: string): string {
  if (style === 'direct') return direct;
  if (style === 'coach') return coach;
  return warm;
}

export function getOnboardingSteps(cfg: AvatarConfig): AvatarReply[] {
  const name = cfg.name || 'Vesper';
  return [
    {
      tourStep: 1,
      tourTotal: 4,
      text: t('Hi, I’m {name}. Venus in Drafts helps you decide whether to reply—and say what you mean without overthinking. Everything stays private in your browser.').replace('{name}', name),
      actions: [
        { label: t('Next: the two doors →'), run: 'tour:1', primary: true },
        { label: t('Customize me'), run: 'open:customize' },
      ],
    },
    {
      tourStep: 2,
      tourTotal: 4,
      spotlight: '.quick-paths',
      text: t('Start with two doors: “Write a clearer message” turns messy notes into one usable text, and “Do I need to reply?” helps you pause when silence is healthier.'),
      actions: [
        { label: t('Next: sign map →'), run: 'tour:2', primary: true },
        { label: t('Try the drafter now'), run: 'act:open-drafter' },
      ],
    },
    {
      tourStep: 3,
      tourTotal: 4,
      spotlight: '.sign-carousel-band',
      text: t('The 12 signs here aren’t horoscopes—they are a plain-English mirror: your motive (Core), two checks (Balance), and how your text actually lands (Exterior).'),
      actions: [
        { label: t('Next: plans & cases →'), run: 'tour:3', primary: true },
        { label: t('Open my sign map'), run: 'go:/#map' },
      ],
    },
    {
      tourStep: 4,
      tourTotal: 4,
      spotlight: '.edition-desks',
      text: t('Use Planner when a choice feels tangled—it builds a self-controlled next step even if someone says no. Use Casebook to practice on real group-chat dilemmas.'),
      actions: [
        { label: t('Finish tour'), run: 'tour:done', primary: true },
        { label: t('Open Planner'), run: 'go:/plan/' },
        { label: t('Try Last Locker'), run: 'go:/casebook/#sample' },
      ],
    },
  ];
}

export function getContextBrief(ctx: PageContext, cfg: AvatarConfig): AvatarReply {
  if (ctx.spaceLocked) {
    return {
      text: t('You marked that they asked for space. Copying is paused to protect that boundary—you can still reflect privately or start a different conversation.'),
      actions: [
        { label: t('Open Planner'), run: 'go:/plan/' },
        { label: t('Customize me'), run: 'open:customize' },
      ],
    };
  }
  switch (ctx.kind) {
    case 'home-drafter':
      return ctx.drafterHasDraft
        ? {
            text: voiceStylePrefix(
              cfg.style,
              t('Your draft is ready to review. Check that every day, limit, and offer still sounds like you—or tap “Keep it private for now” if you don’t need to send it.'),
              t('Verify dates and limits before copying. Trim extra sentences if it feels long.'),
              t('Step 2: Read your draft out loud once. If a detail is missing, tap “Edit what I meant” or shorten it below.'),
            ),
            actions: [
              { label: t('Check if I even need to reply'), run: 'act:open-check' },
              { label: t('Compare choices in Planner'), run: 'go:/plan/' },
            ],
          }
        : {
            text: voiceStylePrefix(
              cfg.style,
              t('Type rough notes however they come out—even third-person like “Tell my boss I can review Friday, can’t own the rollout.” I’ll help shape a first-person draft.'),
              t('Write what you want them to hear, or paste rough notes. Keep private feelings in the private note below.'),
              t('Step 1: Enter what you meant to say in the second box, then tap “Draft my reply.” Want me to load a quick example?'),
            ),
            actions: [
              { label: t('Try a messy note example'), run: 'act:sample-note', primary: true },
              { label: t('Do I even need to reply?'), run: 'act:open-check' },
            ],
          };
    case 'home-check':
      return {
        text: t('You don’t have to send a message just to ease discomfort. Pick what’s true right now—if nobody is waiting on a concrete plan, pausing is a valid answer.'),
        actions: [
          { label: t('Switch to drafting a reply'), run: 'act:open-drafter' },
          { label: t('Work through a decision'), run: 'go:/plan/' },
        ],
      };
    case 'map':
      return {
        text: t('You’re viewing {sign}. Core is your inner motive, the two Balance signs are reality checks, and Exterior is how your reply lands from their side.').replace('{sign}', t(ctx.sign || 'Libra')),
        actions: [
          { label: t('Spin to next sign'), run: 'act:next-sign', primary: true },
          { label: t('Open full portrait'), run: 'act:open-portrait' },
          { label: t('Replay intro tour'), run: 'tour:0' },
        ],
      };
    case 'archive':
      return {
        text: t('Browse all essays by situation, or tell me what happened and I’ll point you to the closest reading or exercise.'),
        actions: [
          { label: t('Write a clearer message'), run: 'go:/#replay', primary: true },
          { label: t('Try Last Locker'), run: 'go:/casebook/#sample' },
        ],
      };
    case 'plan-decline':
      return {
        text: t('Pick the cleanest sentence that fits. Keep reasons in your private notes—and add a fallback below for what you’ll do on your own if they push back.'),
        actions: [
          { label: t('Focus my fallback step'), run: 'act:focus-fallback', primary: true },
          { label: t('Compare two options instead'), run: 'go:/plan/#own' },
        ],
      };
    case 'plan-chores':
      return {
        text: t('Pick what’s really happening—including “They won’t take turns.” When someone refuses to cooperate, the plan shifts to a boundary you control yourself.'),
        actions: [
          { label: t('Walk me through this'), run: 'act:coach-plan', primary: true },
          { label: t('Try Last Locker'), run: 'go:/casebook/#sample' },
        ],
      };
    case 'plan-capacity':
    case 'plan-trust':
    case 'plan-event':
      return {
        text: t('Answer all three prompts to build an editable draft. Notice the follow-up note below it—it covers what to do on your own if they push back or stay quiet.'),
        actions: [
          { label: t('Focus next question'), run: 'act:coach-plan', primary: true },
          { label: t('Compare my own options'), run: 'go:/plan/#own' },
        ],
      };
    case 'plan-own':
      return {
        text: voiceStylePrefix(
          cfg.style,
          t('Start with what you want to protect, then add option A (leave B blank to compare against waiting). Your choices—not the notes—drive the recommendation.'),
          t('Fill Goal, Option A, Benefit, and Limit. Add your own self-controlled fallback in case they say no.'),
          t('Step 1: Name what matters most and one option in A. Tap “Walk me through this” and I’ll guide you field by field.'),
        ),
        actions: [
          { label: t('Walk me through this'), run: 'act:coach-plan', primary: true },
          { label: t('Just help me say no'), run: 'go:/plan/#decline' },
        ],
      };
    case 'casebook-locker':
      return ctx.lockerStage === 'review'
        ? {
            text: t('Look at Before vs. After: once the schedules arrived, the scarce resource shifted from space to time. Ready to apply this check to your own decision?'),
            actions: [
              { label: t('Work through my decision'), run: 'go:/plan/', primary: true },
              { label: t('Write a clearer message'), run: 'go:/#replay' },
            ],
          }
        : ctx.lockerStage === 'draft'
          ? {
              text: t('New fact unlocked: both teams take gear home and practice on different days. Draft what you’d tell them now, then tap “See why the schedule matters.”'),
              actions: [
                { label: t('Focus the draft box'), run: 'act:focus-locker', primary: true },
              ],
            }
          : {
              text: t('The Last Locker takes 30 seconds: pick your first instinct above, then reveal the missing schedule fact to see how one new detail changes a fair answer.'),
              actions: [
                { label: t('Focus the first choice'), run: 'act:focus-locker', primary: true },
              ],
            };
    case 'casebook':
      return {
        text: t('Try the quiet group chat above first, then scroll to The Last Locker to practice updating a decision when one new fact arrives.'),
        actions: [
          { label: t('Jump to The Last Locker'), run: 'act:focus-locker', primary: true },
          { label: t('Work through my own plan'), run: 'go:/plan/' },
        ],
      };
    case 'sign-portrait':
      return {
        text: t('This is the {sign} portrait. Check the Polite Ambiguity Mirror to see how polite wording can land differently, then try the exercise on your own message.').replace('{sign}', t(ctx.sign || '')),
        actions: [
          { label: t('Jump to the mirror & exercise'), run: 'act:jump-exercise', primary: true },
          { label: t('Explore my sign map'), run: 'go:/#map' },
        ],
      };
    case 'signs-index':
      return {
        text: t('Pick any communication pattern you recognize—you don’t need to match your birthday. Or use “Find it by birthday” to jump straight to your starting sign.'),
        actions: [
          { label: t('Open interactive sign map'), run: 'go:/#map', primary: true },
          { label: t('Write a clearer message'), run: 'go:/#replay' },
        ],
      };
    case 'research':
      return {
        text: t('This page explains why brief wording, waiting before replying, and pre-decided fallbacks reduce overthinking. Ask me about any concept here.'),
        actions: [
          { label: t('Try the message drafter'), run: 'go:/#replay', primary: true },
          { label: t('Open Planner'), run: 'go:/plan/' },
        ],
      };
    case 'artwork':
      return {
        text: t('Every photograph and plate in Venus in Drafts is credited here on one clean page so the reading experience stays calm and uncluttered.'),
        actions: [
          { label: t('Back to home'), run: 'go:/', primary: true },
        ],
      };
    case 'article-exercise':
      return {
        text: ctx.hasExercise
          ? t('This reading has an interactive exercise built in. Read the turning point, then try rewriting the message in your own words—nothing leaves your browser.')
          : t('Ask me to explain any idea on this page in plain English, or jump straight into drafting your own reply.'),
        actions: [
          ...(ctx.hasExercise ? [{ label: t('Jump to the exercise'), run: 'act:jump-exercise', primary: true }] : []),
          ...(ctx.hasRecall ? [{ label: t('Start closed-book practice'), run: 'act:open-recall' }] : []),
          { label: t('Write a clearer message'), run: 'go:/#replay' },
        ],
      };
    default:
      return {
        text: voiceStylePrefix(
          cfg.style,
          t('Need a hand? I can walk you through the app, turn messy notes into a clear text, or help you decide whether to reply at all.'),
          t('Pick a task below, or paste rough notes and I’ll draft a clean first-person reply.'),
          t('Where should we start? Take the 4-step tour, draft a tricky message, or check if you even need to reply.'),
        ),
        actions: [
          { label: t('Start intro tour'), run: 'tour:0', primary: true },
          { label: t('Write a clearer message'), run: 'act:open-drafter' },
          { label: t('Do I need to reply?'), run: 'act:open-check' },
        ],
      };
  }
}

export function answerAvatarQuery(rawInput: string, ctx: PageContext, cfg: AvatarConfig): AvatarReply {
  const input = rawInput.trim();
  if (!input) return getContextBrief(ctx, cfg);

  const low = input.toLowerCase();

  // 1. Check for direct UI / customization / theme / tour commands first
  if (/\b(?:tour|onboard|intro(?:duce|duction)?|walkthrough|how (?:does )?this app work|new here|start here|começar|empezar|commencer|visite|guia|guía)\b/iu.test(low)) {
    return getOnboardingSteps(cfg)[0];
  }
  if (/\b(?:customiz|customis|change (?:your |my )?(?:voice|look|face|hair|name|color|colour|skin|avatar)|mudar (?:voz|nome|avatar)|personnaliser|personalizar)\b/iu.test(low)) {
    return {
      text: t('Opening my customization studio—you can change my name, appearance, orb aura, voice, pitch, pace, and tone anytime.'),
      actions: [{ label: t('Customize me'), run: 'open:customize', primary: true }],
    };
  }
  if (/\b(?:dark mode|light mode|theme|modo escuro|modo claro|mode sombre|mode clair|tema)\b/iu.test(low)) {
    return {
      text: t('You can switch between Nocturne dark mode and sunlit light mode with the pill switch in the top-right bar—or tap below.'),
      actions: [{ label: t('Switch color theme'), run: 'act:toggle-theme', primary: true }],
    };
  }

  // 2. Check if the user pasted messy rough notes or a third-person message to draft right now!
  const looksLikeDraftRequest = /^(?:(?:i\s+)?(?:need to|want to|should|have to)\s+(?:tell|let|ask|remind|text|message|explain)|tell\s+|let\s+\S+\s+know|ask\s+\S+\s+(?:if|whether|to)|remind\s+|explain\s+to\s+|diz\s+|dizer\s+|preciso\s+dizer|dis\s+à|dire\s+à|dile\s+|decirle\s+|she\s+keeps|he\s+keeps|my\s+(?:boss|manager|roommate|friend|sister|partner)\s+(?:wants|asked|expects|thinks))/iu.test(input);
  if (looksLikeDraftRequest) {
    const res = messageDraft(input, t);
    if (res.kind === 'draft' && res.line) {
      return {
        text: t('Here’s a first-person draft that keeps your limits intact. Check the details before sending:'),
        draft: res.line,
        actions: [
          { label: t('Copy draft'), run: 'act:copy-inline-draft', primary: true },
          { label: t('Open in Message Drafter'), run: 'act:send-to-drafter' },
        ],
      };
    }
    return {
      text: t('That still reads like background notes. Tell me the one limit, day, or offer you actually want them to hear, and I’ll turn it into a sendable message.'),
      actions: [{ label: t('Open Message Drafter'), run: 'act:open-drafter', primary: true }],
    };
  }

  // 3. Knowledge & coaching intents across the entire app
  if (/\b(?:privacy|private|data|save|store|server|track|privac|privé|privad|dados|datos|données)\b/iu.test(low)) {
    return {
      text: t('Everything you type stays on your own device—nothing is sent to a server or anyone else. Leaving a page clears drafts, and copying never sends a message.'),
      actions: [{ label: t('Write a clearer message'), run: 'act:open-drafter' }],
    };
  }
  if (/\b(?:do i need to reply|should i reply|not reply|silence|ghost|pause|space|overthink|10:30|11\s*pm|late night|responder|répondre)\b/iu.test(low)) {
    return {
      text: t('If nobody is waiting on a plan, pausing is allowed. Use “Do I need to reply?” to check whether silence protects your peace better than another text.'),
      actions: [
        { label: t('Open “Do I need to reply?”'), run: 'act:open-check', primary: true },
        { label: t('Say no cleanly'), run: 'go:/plan/#decline' },
      ],
    };
  }
  if (/\b(?:4[- ]sign|four[- ]sign|core|balance|exterior|astrolog|zodiac|sign map|birthday|horoscope|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces|signo|signe)\b/iu.test(low)) {
    return {
      text: t('The four-sign map is a practical communication check: Core is your motive, two Balance signs test benefit vs. real limits, and Exterior shows how your text lands from their side.'),
      actions: [
        { label: t('Explore your sign map'), run: 'go:/#map', primary: true },
        { label: t('Read the 12 portraits'), run: 'go:/signs/' },
      ],
    };
  }
  if (/\b(?:say no|decline|refus|push\s*back|boundary|boundaries|limit|slack|workplace|after hours|boss|overcommit|dizer não|decir que no|dire non|limite|límite)\b/iu.test(low)) {
    return {
      text: t('A clean no works best in one short sentence without extra excuses. If they push back, repeat your boundary once and move to a next step you control yourself.'),
      actions: [
        { label: t('Say no to a request'), run: 'go:/plan/#decline', primary: true },
        { label: t('Set a work boundary'), run: 'go:/plan/#capacity' },
      ],
    };
  }
  if (/\b(?:chore|roommate|housemate|dishes|fair|split|turn|tarefa|ménage|tarea)\b/iu.test(low)) {
    return {
      text: t('If you’re still sending reminders, the work isn’t truly shared. In Planner → Chores, you can even pick “They won’t take turns” to get a self-controlled boundary.'),
      actions: [{ label: t('Open Chores planner'), run: 'go:/plan/#chores', primary: true }],
    };
  }
  if (/\b(?:trust|sorry|apolog|repair|hurt|secret|confian|desculp|excuse|perdón)\b/iu.test(low)) {
    return {
      text: t('A solid repair names what you did, owns the impact, states one concrete step you control, and leaves them free to respond—or not—on their own timetable.'),
      actions: [{ label: t('Open Repairing Trust'), run: 'go:/plan/#trust', primary: true }],
    };
  }
  if (/\b(?:locker|casebook|case|group chat|exercise|practice|quiz|recall|exercicio|exercício|exercice|ejercicio)\b/iu.test(low)) {
    return {
      text: t('Each exercise trains one habit: pausing when one new fact changes the fair answer. Start with The Last Locker (30 seconds) or jump straight to the exercise on this page.'),
      actions: [
        ...(ctx.hasExercise || ctx.kind === 'casebook-locker' ? [{ label: t('Guide this exercise'), run: ctx.kind === 'casebook-locker' ? 'act:focus-locker' : 'act:jump-exercise', primary: true }] : []),
        { label: t('Try The Last Locker'), run: 'go:/casebook/#sample' },
        { label: t('Work through a decision'), run: 'go:/plan/' },
      ],
    };
  }
  if (/\b(?:plan|decide|decision|fallback|option|tradeoff|decis|plano|planifier)\b/iu.test(low)) {
    return {
      text: t('In Planner, compare Option A against Option B (or waiting), check what helps vs. what fits, and add a self-controlled step in case they say no.'),
      actions: [
        { label: t('Open Planner'), run: 'go:/plan/', primary: true },
        { label: t('Walk me through this'), run: 'act:coach-plan' },
      ],
    };
  }
  if (/\b(?:language|idioma|langue|português|français|español|english)\b/iu.test(low)) {
    return {
      text: t('Tap the language pill in the top-right bar to switch between English, Português (Brasil & Portugal), Français, and Español—my voice adapts to your language too.'),
      actions: [{ label: t('Customize my voice'), run: 'open:customize', primary: true }],
    };
  }

  // Fallback: contextual guide + invitation to paste notes or take tour
  const brief = getContextBrief(ctx, cfg);
  return {
    text: t('I can help with anything here—ask about the 4-sign model, an exercise, setting a boundary, or paste rough notes like “Tell my boss I can review Friday, can’t own the rollout.”'),
    actions: [
      ...(brief.actions?.slice(0, 2) || []),
      { label: t('Replay intro tour'), run: 'tour:0' },
    ],
  };
}

function bcp47ForLocale(lang: string): string {
  if (lang === 'pt-BR') return 'pt-BR';
  if (lang === 'pt-PT') return 'pt-PT';
  if (lang.startsWith('fr')) return 'fr-FR';
  if (lang.startsWith('es')) return 'es-ES';
  return 'en-US';
}

class AvatarVoice {
  private speaking = false;
  private pulseTimer = 0;
  private onSpeakState: (active: boolean) => void;

  constructor(onSpeakState: (active: boolean) => void) {
    this.onSpeakState = onSpeakState;
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  getVoices(lang: string): SpeechSynthesisVoice[] {
    if (!this.isSupported()) return [];
    const all = window.speechSynthesis.getVoices();
    if (!all.length) return [];
    const target = bcp47ForLocale(lang).toLowerCase();
    const prefix = target.split('-')[0];
    const exact = all.filter((v) => v.lang.toLowerCase() === target);
    const sameLang = all.filter((v) => v.lang.toLowerCase().startsWith(prefix) && v.lang.toLowerCase() !== target);
    const rest = all.filter((v) => !v.lang.toLowerCase().startsWith(prefix));
    return [...exact, ...sameLang, ...rest].slice(0, 24);
  }

  stop(): void {
    window.clearTimeout(this.pulseTimer);
    this.pulseTimer = 0;
    if (this.isSupported()) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    if (this.speaking) {
      this.speaking = false;
      this.onSpeakState(false);
    }
  }

  speak(text: string, cfg: AvatarConfig, forceVoice = false): void {
    this.stop();
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const useVoice = (cfg.voiceEnabled || forceVoice) && this.isSupported();
    if (!useVoice) {
      // Visual-only brief mouth pulse matching bubble cadence so the bubble visibly emerges from the orb.
      this.speaking = true;
      this.onSpeakState(true);
      const ms = Math.min(2600, Math.max(950, clean.length * 16));
      this.pulseTimer = window.setTimeout(() => {
        this.speaking = false;
        this.onSpeakState(false);
      }, ms);
      return;
    }
    try {
      const lang = document.documentElement.lang || 'en';
      const utt = new SpeechSynthesisUtterance(clean);
      utt.lang = bcp47ForLocale(lang);
      utt.pitch = cfg.pitch;
      utt.rate = cfg.rate;
      const voices = this.getVoices(lang);
      const picked = cfg.voiceName ? voices.find((v) => v.name === cfg.voiceName) : voices[0];
      if (picked) utt.voice = picked;
      utt.onstart = () => {
        this.speaking = true;
        this.onSpeakState(true);
      };
      utt.onend = () => {
        this.speaking = false;
        this.onSpeakState(false);
      };
      utt.onerror = () => {
        this.speaking = false;
        this.onSpeakState(false);
      };
      this.speaking = true;
      this.onSpeakState(true);
      window.speechSynthesis.speak(utt);
    } catch {
      this.speaking = false;
      this.onSpeakState(false);
    }
  }
}

export function installAvatarAgent(): void {
  if (typeof document === 'undefined' || document.getElementById('venus-avatar-root')) return;

  let cfg = loadAvatarConfig();
  let mode: 'closed' | 'bubble' | 'customize' = 'closed';
  let currentReply: AvatarReply = getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg);
  let activeSpotlight: HTMLElement | null = null;
  let whisperTimer = 0;

  const root = document.createElement('aside');
  root.id = 'venus-avatar-root';
  root.className = 'va-root';
  root.dataset.aura = cfg.aura;
  root.setAttribute('aria-label', t('Personal guide'));

  root.innerHTML = `
    <div class="va-bubble" id="va-bubble" role="dialog" aria-modal="false" aria-labelledby="va-bubble-title" hidden>
      <header class="va-bubble-head">
        <div class="va-bubble-id">
          <span class="va-status-dot" aria-hidden="true"></span>
          <strong id="va-bubble-title" translate="no"></strong>
          <span class="va-step-pill" id="va-step-pill" hidden></span>
        </div>
        <div class="va-head-tools">
          <button type="button" class="va-icon-btn" id="va-speak-btn" aria-label="Speak aloud" title="Speak aloud">
            <svg class="va-ico-vol" viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7H6.5L10.5 3.8V14.2L6.5 11H3.5Z"/><path d="M13 6.5C14.1 7.6 14.1 10.4 13 11.5"/><path d="M15 4.5C17 6.8 17 11.2 15 13.5"/></svg>
          </button>
          <button type="button" class="va-icon-btn" id="va-custom-btn" aria-label="Customize avatar" title="Customize avatar">
            <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5.5" r="2"/><path d="M8 5.5H15.5M2.5 5.5H4"/><circle cx="12" cy="12.5" r="2"/><path d="M2.5 12.5H10M14 12.5H15.5"/></svg>
          </button>
          <button type="button" class="va-icon-btn" id="va-close-btn" aria-label="Close guide" title="Close guide">
            <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"/></svg>
          </button>
        </div>
      </header>

      <div class="va-view-chat" id="va-view-chat">
        <div class="va-speech-body">
          <p class="va-speech-text" id="va-speech-text" aria-live="polite"></p>
          <blockquote class="va-inline-draft" id="va-inline-draft" translate="no" data-personal hidden></blockquote>
        </div>
        <div class="va-chips" id="va-chips"></div>
        <form class="va-ask-form" id="va-ask-form" autocomplete="off">
          <label class="va-sr" for="va-ask-input">Ask your guide or paste rough notes</label>
          <input id="va-ask-input" type="text" maxlength="260" placeholder="Ask anything or paste rough notes…">
          <button type="submit" class="va-send-btn" aria-label="Send">
            <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9H14.5M10 4.5L14.5 9L10 13.5"/></svg>
          </button>
        </form>
      </div>

      <div class="va-view-custom" id="va-view-custom" hidden>
        <div class="va-custom-preview">
          <div class="va-mini-orb" id="va-mini-orb"></div>
          <div class="va-custom-intro">
            <label for="va-name-input">Name</label>
            <input id="va-name-input" type="text" maxlength="24" autocomplete="off" translate="no">
            <div class="va-preset-row" id="va-name-presets"></div>
          </div>
        </div>

        <fieldset class="va-fieldset">
          <legend>Skin tone</legend>
          <div class="va-swatch-row" id="va-skin-swatches"></div>
        </fieldset>

        <fieldset class="va-fieldset">
          <legend>Hair style &amp; shade</legend>
          <div class="va-pill-row" id="va-hair-styles"></div>
          <div class="va-swatch-row va-swatch-sm" id="va-hair-colors"></div>
        </fieldset>

        <fieldset class="va-fieldset">
          <legend>Orb aura</legend>
          <div class="va-swatch-row" id="va-aura-swatches"></div>
        </fieldset>

        <fieldset class="va-fieldset">
          <legend>Communication style</legend>
          <div class="va-pill-row" id="va-style-pills"></div>
        </fieldset>

        <fieldset class="va-fieldset va-voice-box">
          <legend>Voice</legend>
          <label class="va-toggle-row">
            <input type="checkbox" id="va-voice-toggle">
            <span>Speak responses aloud</span>
          </label>
          <label class="va-select-label" for="va-voice-select">
            <span>Voice</span>
            <select id="va-voice-select"></select>
          </label>
          <div class="va-sliders">
            <label><span>Pitch</span><input type="range" id="va-pitch" min="0.80" max="1.30" step="0.02"></label>
            <label><span>Pace</span><input type="range" id="va-rate" min="0.82" max="1.24" step="0.02"></label>
          </div>
          <div class="va-voice-actions">
            <button type="button" class="va-chip" id="va-test-voice">Test voice</button>
            <button type="button" class="va-chip is-primary" id="va-done-custom">Done</button>
          </div>
        </fieldset>
      </div>
      <span class="va-bubble-tail" aria-hidden="true"></span>
    </div>

    <button type="button" class="va-whisper" id="va-whisper" hidden>
      <span id="va-whisper-text"></span>
    </button>

    <button type="button" class="va-orb" id="va-orb" aria-expanded="false" aria-controls="va-bubble" aria-label="Open personal guide">
      <span class="va-orb-pulse" aria-hidden="true"></span>
      <span class="va-orb-art" id="va-orb-art"></span>
      <span class="va-orb-badge" id="va-orb-badge" hidden aria-hidden="true"></span>
    </button>
  `;

  document.body.append(root);

  const bubble = root.querySelector<HTMLElement>('#va-bubble')!;
  const titleEl = root.querySelector<HTMLElement>('#va-bubble-title')!;
  const stepPill = root.querySelector<HTMLElement>('#va-step-pill')!;
  const speakBtn = root.querySelector<HTMLButtonElement>('#va-speak-btn')!;
  const customBtn = root.querySelector<HTMLButtonElement>('#va-custom-btn')!;
  const closeBtn = root.querySelector<HTMLButtonElement>('#va-close-btn')!;
  const viewChat = root.querySelector<HTMLElement>('#va-view-chat')!;
  const viewCustom = root.querySelector<HTMLElement>('#va-view-custom')!;
  const speechText = root.querySelector<HTMLElement>('#va-speech-text')!;
  const inlineDraft = root.querySelector<HTMLElement>('#va-inline-draft')!;
  const chipsEl = root.querySelector<HTMLElement>('#va-chips')!;
  const askForm = root.querySelector<HTMLFormElement>('#va-ask-form')!;
  const askInput = root.querySelector<HTMLInputElement>('#va-ask-input')!;
  const orbBtn = root.querySelector<HTMLButtonElement>('#va-orb')!;
  const orbArt = root.querySelector<HTMLElement>('#va-orb-art')!;
  const orbBadge = root.querySelector<HTMLElement>('#va-orb-badge')!;
  const whisperBtn = root.querySelector<HTMLButtonElement>('#va-whisper')!;
  const whisperText = root.querySelector<HTMLElement>('#va-whisper-text')!;

  const miniOrb = root.querySelector<HTMLElement>('#va-mini-orb')!;
  const nameInput = root.querySelector<HTMLInputElement>('#va-name-input')!;
  const namePresets = root.querySelector<HTMLElement>('#va-name-presets')!;
  const skinRow = root.querySelector<HTMLElement>('#va-skin-swatches')!;
  const hairStyleRow = root.querySelector<HTMLElement>('#va-hair-styles')!;
  const hairColorRow = root.querySelector<HTMLElement>('#va-hair-colors')!;
  const auraRow = root.querySelector<HTMLElement>('#va-aura-swatches')!;
  const styleRow = root.querySelector<HTMLElement>('#va-style-pills')!;
  const voiceToggle = root.querySelector<HTMLInputElement>('#va-voice-toggle')!;
  const voiceSelect = root.querySelector<HTMLSelectElement>('#va-voice-select')!;
  const pitchRange = root.querySelector<HTMLInputElement>('#va-pitch')!;
  const rateRange = root.querySelector<HTMLInputElement>('#va-rate')!;
  const testVoiceBtn = root.querySelector<HTMLButtonElement>('#va-test-voice')!;
  const doneCustomBtn = root.querySelector<HTMLButtonElement>('#va-done-custom')!;

  const voice = new AvatarVoice((active) => {
    root.classList.toggle('is-speaking', active);
    speakBtn.classList.toggle('is-active', active || cfg.voiceEnabled);
  });

  const clearSpotlight = () => {
    if (activeSpotlight) {
      activeSpotlight.classList.remove('va-spotlight');
      activeSpotlight = null;
    }
  };

  const setSpotlight = (selector?: string) => {
    clearSpotlight();
    if (!selector) return;
    const el = document.querySelector<HTMLElement>(selector);
    if (!el || el.offsetParent === null) return;
    activeSpotlight = el;
    el.classList.add('va-spotlight');
    el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  };

  const renderVisuals = () => {
    root.dataset.aura = cfg.aura;
    const aura = AURA_PALETTES[cfg.aura];
    root.style.setProperty('--va-rim', aura.rim);
    root.style.setProperty('--va-glow', aura.glow);
    root.style.setProperty('--va-top', aura.top);
    root.style.setProperty('--va-deep', aura.deep);
    orbArt.innerHTML = renderAvatarSvg(cfg, 'orb');
    miniOrb.innerHTML = renderAvatarSvg(cfg, 'mini');
    titleEl.textContent = cfg.name;
    orbBtn.setAttribute('aria-label', t('Ask {name}').replace('{name}', cfg.name));
    speakBtn.classList.toggle('is-active', cfg.voiceEnabled);
    speakBtn.setAttribute('aria-pressed', String(cfg.voiceEnabled));
    orbBadge.hidden = cfg.onboarded || mode !== 'closed';
  };

  const populateVoices = () => {
    const lang = document.documentElement.lang || 'en';
    const list = voice.getVoices(lang);
    voiceSelect.replaceChildren();
    voiceSelect.add(new Option(t('Automatic (matches language)'), ''));
    for (const v of list) {
      const label = `${v.name.replace(/Microsoft |Google /g, '')} (${v.lang})`;
      voiceSelect.add(new Option(label, v.name));
    }
    voiceSelect.value = cfg.voiceName && list.some((v) => v.name === cfg.voiceName) ? cfg.voiceName : '';
    const supported = voice.isSupported();
    voiceToggle.disabled = !supported;
    voiceSelect.disabled = !supported;
    testVoiceBtn.disabled = !supported;
  };

  const renderCustomizer = () => {
    nameInput.value = cfg.name;
    namePresets.replaceChildren();
    for (const preset of NAME_PRESETS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-chip va-chip-sm';
      b.textContent = preset;
      b.setAttribute('translate', 'no');
      b.setAttribute('aria-pressed', String(cfg.name === preset));
      b.onclick = () => {
        cfg = { ...cfg, name: preset };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      namePresets.append(b);
    }

    skinRow.replaceChildren();
    for (const [id, info] of Object.entries(SKIN_PALETTES) as [SkinToneId, (typeof SKIN_PALETTES)[SkinToneId]][]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-swatch';
      b.style.background = info.base;
      b.setAttribute('aria-label', t(info.label));
      b.title = t(info.label);
      b.setAttribute('aria-pressed', String(cfg.skin === id));
      b.onclick = () => {
        cfg = { ...cfg, skin: id };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      skinRow.append(b);
    }

    hairStyleRow.replaceChildren();
    for (const [id, label] of Object.entries(HAIR_STYLES) as [HairStyleId, string][]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-chip va-chip-sm';
      b.textContent = t(label);
      b.setAttribute('aria-pressed', String(cfg.hair === id));
      b.onclick = () => {
        cfg = { ...cfg, hair: id };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      hairStyleRow.append(b);
    }

    hairColorRow.replaceChildren();
    for (const [id, info] of Object.entries(HAIR_COLORS) as [HairColorId, (typeof HAIR_COLORS)[HairColorId]][]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-swatch';
      b.style.background = info.base;
      b.setAttribute('aria-label', t(info.label));
      b.title = t(info.label);
      b.setAttribute('aria-pressed', String(cfg.hairColor === id));
      b.onclick = () => {
        cfg = { ...cfg, hairColor: id };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      hairColorRow.append(b);
    }

    auraRow.replaceChildren();
    for (const [id, info] of Object.entries(AURA_PALETTES) as [AuraId, (typeof AURA_PALETTES)[AuraId]][]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-swatch';
      b.style.background = `radial-gradient(circle at 35% 30%, ${info.top}, ${info.deep})`;
      b.setAttribute('aria-label', t(info.label));
      b.title = t(info.label);
      b.setAttribute('aria-pressed', String(cfg.aura === id));
      b.onclick = () => {
        cfg = { ...cfg, aura: id };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      auraRow.append(b);
    }

    styleRow.replaceChildren();
    const styles: [StyleId, string][] = [
      ['warm', t('Warm & brief')],
      ['direct', t('Direct & crisp')],
      ['coach', t('Step-by-step')],
    ];
    for (const [id, label] of styles) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-chip va-chip-sm';
      b.textContent = label;
      b.setAttribute('aria-pressed', String(cfg.style === id));
      b.onclick = () => {
        cfg = { ...cfg, style: id };
        saveAvatarConfig(cfg);
        renderCustomizer();
      };
      styleRow.append(b);
    }

    voiceToggle.checked = cfg.voiceEnabled;
    pitchRange.value = String(cfg.pitch);
    rateRange.value = String(cfg.rate);
    populateVoices();
  };

  const renderReply = (reply: AvatarReply, shouldSpeak = true) => {
    currentReply = reply;
    speechText.textContent = reply.text;
    if (reply.draft) {
      inlineDraft.textContent = reply.draft;
      inlineDraft.hidden = false;
    } else {
      inlineDraft.textContent = '';
      inlineDraft.hidden = true;
    }
    if (reply.tourStep && reply.tourTotal) {
      stepPill.textContent = `${reply.tourStep} / ${reply.tourTotal}`;
      stepPill.hidden = false;
    } else {
      stepPill.hidden = true;
    }
    chipsEl.replaceChildren();
    for (const act of reply.actions || []) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `va-chip${act.primary ? ' is-primary' : ''}`;
      btn.textContent = act.label;
      btn.onclick = () => executeAction(act.run);
      chipsEl.append(btn);
    }
    setSpotlight(reply.spotlight);
    if (shouldSpeak) voice.speak(reply.draft ? `${reply.text} ${reply.draft}` : reply.text, cfg);
  };

  const setMode = (next: 'closed' | 'bubble' | 'customize', reply?: AvatarReply, speakNow = true) => {
    mode = next;
    whisperBtn.hidden = true;
    window.clearTimeout(whisperTimer);
    if (next === 'closed') {
      bubble.hidden = true;
      orbBtn.setAttribute('aria-expanded', 'false');
      root.classList.remove('is-open');
      clearSpotlight();
      voice.stop();
      renderVisuals();
      return;
    }
    bubble.hidden = false;
    orbBtn.setAttribute('aria-expanded', 'true');
    root.classList.add('is-open');
    const isCustom = next === 'customize';
    viewChat.hidden = isCustom;
    viewCustom.hidden = !isCustom;
    customBtn.classList.toggle('is-active', isCustom);
    if (isCustom) {
      stepPill.hidden = true;
      clearSpotlight();
      renderCustomizer();
    } else {
      const r = reply || getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg);
      renderReply(r, speakNow);
    }
    renderVisuals();
  };

  const coachCurrentPlanner = () => {
    const picker = document.querySelector<HTMLSelectElement>('#situation');
    const sit = picker?.value || 'own';
    if (sit === 'own') {
      const goal = document.getElementById('goal') as HTMLTextAreaElement | null;
      const first = document.getElementById('first') as HTMLInputElement | null;
      const prefer = document.getElementById('prefer') as HTMLSelectElement | null;
      const feasible = document.getElementById('feasible') as HTMLSelectElement | null;
      const fallback = document.getElementById('fallback') as HTMLInputElement | null;
      if (goal && !goal.value.trim()) {
        goal.scrollIntoView({ behavior: 'smooth', block: 'center' });
        goal.focus();
        renderReply({ text: t('Step 1: Write what you want to protect or achieve in the Goal box—just one plain sentence.') });
        return;
      }
      if (first && !first.value.trim()) {
        first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        first.focus();
        renderReply({ text: t('Now add Option A. You can leave Option B blank if waiting for now is a real choice.') });
        return;
      }
      const compareBtn = document.querySelector<HTMLButtonElement>('button.compare-options');
      if (compareBtn && compareBtn.offsetParent !== null) {
        compareBtn.click();
      }
      if (prefer && !prefer.value) {
        prefer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        prefer.focus();
        renderReply({ text: t('Step 2: Pick which option serves your goal better—or choose “I’m unsure” if you still need evidence.') });
        return;
      }
      if (feasible && !feasible.value) {
        feasible.scrollIntoView({ behavior: 'smooth', block: 'center' });
        feasible.focus();
        renderReply({ text: t('Now check real limits: which option actually fits your time, budget, or energy?') });
        return;
      }
      if (fallback && !fallback.value.trim()) {
        const det = fallback.closest('details');
        if (det) det.open = true;
        fallback.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fallback.focus();
        renderReply({ text: t('Smart move: add a self-controlled fallback step here in case they say no or plans change.') });
        return;
      }
      document.getElementById('view-result')?.click();
      renderReply({ text: t('Your Step 3 plan is ready! Review the refusal fallback and copy only what you want to keep or send.') });
      return;
    }
    const missingSelect = document.querySelector<HTMLSelectElement>('#decision-fields select:invalid, #decision-fields select[value=""]');
    if (missingSelect) {
      missingSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
      missingSelect.focus();
      renderReply({ text: t('Pick the option that best matches your situation—your draft will update right below.') });
      return;
    }
    document.getElementById('next-action')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderReply({ text: t('Your draft is ready below. Edit any wording so it sounds like you, and note the self-controlled next step underneath.') });
  };

  const executeAction = async (cmd: string) => {
    if (cmd === 'open:customize') {
      setMode('customize');
      return;
    }
    if (cmd.startsWith('tour:')) {
      const arg = cmd.slice(5);
      if (arg === 'done') {
        cfg = { ...cfg, onboarded: true };
        saveAvatarConfig(cfg);
        setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
        return;
      }
      const idx = Number(arg) || 0;
      const steps = getOnboardingSteps(cfg);
      cfg = { ...cfg, onboarded: true };
      saveAvatarConfig(cfg);
      setMode('bubble', steps[Math.min(steps.length - 1, Math.max(0, idx))], true);
      return;
    }
    if (cmd.startsWith('go:')) {
      const dest = cmd.slice(3);
      clearSpotlight();
      if (dest.startsWith('/#') && location.pathname === '/') {
        location.hash = dest.slice(1);
        window.setTimeout(() => {
          setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
        }, 120);
      } else {
        location.assign(dest);
      }
      return;
    }
    if (cmd === 'act:open-drafter') {
      const panel = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (!panel) {
        location.assign('/#replay');
        return;
      }
      panel.open = true;
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const goal = panel.querySelectorAll<HTMLTextAreaElement>('.own-words textarea')[1];
      goal?.focus();
      setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
      return;
    }
    if (cmd === 'act:open-check') {
      const check = document.querySelector<HTMLDetailsElement>('.reply-check');
      if (!check) {
        location.assign('/');
        return;
      }
      const drafter = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (drafter) drafter.open = false;
      check.open = true;
      check.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
      return;
    }
    if (cmd === 'act:sample-note') {
      const panel = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (panel) {
        panel.open = true;
        const goal = panel.querySelectorAll<HTMLTextAreaElement>('.own-words textarea')[1];
        if (goal) {
          goal.value = t('Need to tell Sarah I can’t make dinner Saturday, budget is tight, still want to catch up next week');
          goal.dispatchEvent(new Event('input', { bubbles: true }));
          panel.querySelector<HTMLButtonElement>('.draft-now')?.click();
          window.setTimeout(() => {
            renderReply({
              text: t('See how your rough third-person notes became a calm first-person draft with every constraint kept? Try typing your own message next.'),
              actions: [{ label: t('Got it'), run: 'act:close', primary: true }],
            });
          }, 120);
        }
      }
      return;
    }
    if (cmd === 'act:copy-inline-draft' && currentReply.draft) {
      try {
        await navigator.clipboard.writeText(currentReply.draft);
        renderReply({
          text: t('Copied! Paste it into your text app and review once before sending.'),
          draft: currentReply.draft,
          actions: [{ label: t('Open in Message Drafter'), run: 'act:send-to-drafter' }],
        });
      } catch {
        renderReply({ text: t('Select the text above and use Copy on your device.'), draft: currentReply.draft });
      }
      return;
    }
    if (cmd === 'act:send-to-drafter' && currentReply.draft) {
      const panel = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (panel) {
        panel.open = true;
        const goal = panel.querySelectorAll<HTMLTextAreaElement>('.own-words textarea')[1];
        if (goal) {
          goal.value = currentReply.draft;
          goal.dispatchEvent(new Event('input', { bubbles: true }));
          panel.querySelector<HTMLButtonElement>('.draft-now')?.click();
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setMode('closed');
        }
      } else {
        location.assign('/#replay');
      }
      return;
    }
    if (cmd === 'act:next-sign') {
      document.getElementById('map-next')?.click();
      window.setTimeout(() => {
        renderReply(getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg));
      }, 90);
      return;
    }
    if (cmd === 'act:open-portrait') {
      const link = document.querySelector<HTMLAnchorElement>('#my-portrait');
      if (link) location.assign(link.href);
      return;
    }
    if (cmd === 'act:focus-fallback') {
      const fb = document.getElementById('fallback') as HTMLInputElement | null;
      if (fb) {
        const det = fb.closest('details');
        if (det) det.open = true;
        fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
        fb.focus();
      }
      return;
    }
    if (cmd === 'act:coach-plan') {
      coachCurrentPlanner();
      return;
    }
    if (cmd === 'act:focus-locker') {
      const sample = document.getElementById('sample');
      if (sample) {
        sample.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const draft = document.getElementById('draft') as HTMLTextAreaElement | null;
        const radio = sample.querySelector<HTMLInputElement>('#allocation input[type="radio"]');
        if (draft && !document.getElementById('locker-fact')?.hasAttribute('hidden')) draft.focus();
        else radio?.focus();
      }
      return;
    }
    if (cmd === 'act:jump-exercise') {
      const target =
        document.getElementById('text-pattern') ||
        document.getElementById('decision') ||
        document.querySelector<HTMLElement>('.own-reading') ||
        document.getElementById('replay');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setMode('closed');
      }
      return;
    }
    if (cmd === 'act:open-recall') {
      document.querySelector<HTMLButtonElement>('.practice-memory')?.click();
      setMode('closed');
      return;
    }
    if (cmd === 'act:toggle-theme') {
      document.getElementById('theme-toggle')?.click();
      return;
    }
    if (cmd === 'act:close') {
      setMode('closed');
    }
  };

  orbBtn.addEventListener('click', () => {
    if (mode !== 'closed') {
      setMode('closed');
      return;
    }
    if (!cfg.onboarded && location.pathname === '/') {
      cfg = { ...cfg, onboarded: true };
      saveAvatarConfig(cfg);
      setMode('bubble', getOnboardingSteps(cfg)[0], true);
    } else {
      setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
    }
  });

  whisperBtn.addEventListener('click', () => {
    cfg = { ...cfg, onboarded: true };
    saveAvatarConfig(cfg);
    setMode('bubble', getOnboardingSteps(cfg)[0], true);
  });

  closeBtn.addEventListener('click', () => setMode('closed'));

  customBtn.addEventListener('click', () => {
    setMode(mode === 'customize' ? 'bubble' : 'customize');
  });

  doneCustomBtn.addEventListener('click', () => {
    setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), false);
  });

  speakBtn.addEventListener('click', () => {
    if (root.classList.contains('is-speaking') && cfg.voiceEnabled) {
      cfg = { ...cfg, voiceEnabled: false };
      saveAvatarConfig(cfg);
      voice.stop();
      renderVisuals();
      return;
    }
    cfg = { ...cfg, voiceEnabled: !cfg.voiceEnabled };
    saveAvatarConfig(cfg);
    voiceToggle.checked = cfg.voiceEnabled;
    renderVisuals();
    if (cfg.voiceEnabled) {
      voice.speak(currentReply.draft ? `${currentReply.text} ${currentReply.draft}` : currentReply.text, cfg, true);
    } else {
      voice.stop();
    }
  });

  askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = askInput.value.trim();
    if (!q) return;
    askInput.value = '';
    const ctx = detectPageContext(location.pathname, location.hash, document);
    renderReply(answerAvatarQuery(q, ctx, cfg), true);
  });

  nameInput.addEventListener('input', () => {
    const clean = nameInput.value.trim().slice(0, 24);
    cfg = { ...cfg, name: clean || DEFAULT_CONFIG.name };
    saveAvatarConfig(cfg);
    renderVisuals();
  });

  voiceToggle.addEventListener('change', () => {
    cfg = { ...cfg, voiceEnabled: voiceToggle.checked };
    saveAvatarConfig(cfg);
    renderVisuals();
    if (!cfg.voiceEnabled) voice.stop();
  });

  voiceSelect.addEventListener('change', () => {
    cfg = { ...cfg, voiceName: voiceSelect.value };
    saveAvatarConfig(cfg);
  });

  pitchRange.addEventListener('input', () => {
    cfg = { ...cfg, pitch: Number(pitchRange.value) };
    saveAvatarConfig(cfg);
  });

  rateRange.addEventListener('input', () => {
    cfg = { ...cfg, rate: Number(rateRange.value) };
    saveAvatarConfig(cfg);
  });

  testVoiceBtn.addEventListener('click', () => {
    const line = t('Hi, I’m {name}. I’m here whenever you want help drafting a message or working through a decision.').replace('{name}', cfg.name);
    voice.speak(line, cfg, true);
  });

  if (voice.isSupported()) {
    window.speechSynthesis.addEventListener?.('voiceschanged', populateVoices);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode !== 'closed') {
      setMode('closed');
      orbBtn.focus();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) voice.stop();
  });
  window.addEventListener('pagehide', () => voice.stop());

  window.addEventListener('hashchange', () => {
    if (mode === 'bubble') {
      renderReply(getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), false);
    }
  });

  window.addEventListener('astral-language', () => {
    renderVisuals();
    populateVoices();
    if (mode === 'bubble') {
      renderReply(getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), false);
    } else if (mode === 'customize') {
      renderCustomizer();
    }
  });

  renderVisuals();

  // First-visit gentle whisper bubble emerging from the circular orb (non-blocking)
  if (!cfg.onboarded && location.pathname === '/' && !location.hash) {
    whisperTimer = window.setTimeout(() => {
      if (mode !== 'closed') return;
      if (document.querySelector('.replay-panel[open], .reply-check[open], dialog[open]')) return;
      whisperText.textContent = t('Hi, I’m {name} · Tap for a quick tour').replace('{name}', cfg.name);
      whisperBtn.hidden = false;
      window.setTimeout(() => {
        if (!whisperBtn.hidden) whisperBtn.hidden = true;
      }, 9000);
    }, 1400);
  }
}
