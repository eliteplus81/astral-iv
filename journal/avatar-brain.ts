import { t } from '../src/locale';
import { getArchetypeByCore, resolveBirthDateToCore, ZODIAC_SIGNS } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { validateBirthDate } from '../src/framework/birthDate';
import { adjust } from './context';
import { messageDraft } from './reply';
import { localText, needsReview, composeIntent, respectsSpace, subjectOf, containsInstructions, backgroundOnly } from './intent';
import {
  buildInlineDraftReply,
  getTherapyStudioMenu,
  L,
  runTherapyCommand,
  STUDIO_DECK,
  STUDIO_UI,
  tryInlineDraftFromNotes,
  type QuickTabId,
} from './avatar-therapy';

export { getTherapyStudioMenu, L, runTherapyCommand, STUDIO_DECK, STUDIO_UI, tryInlineDraftFromNotes, type QuickTabId };

export type AppLocale = 'en' | 'pt-BR' | 'pt-PT' | 'fr' | 'es';
export const APP_LOCALES: readonly AppLocale[] = ['en', 'pt-BR', 'pt-PT', 'fr', 'es'];

export type OrbFormId = 'sculpted' | 'crystal';
export type SkinToneId = 'espresso' | 'chestnut' | 'caramel' | 'olive' | 'warm' | 'porcelain';
export type HairStyleId = 'waves' | 'locs' | 'afro' | 'bob' | 'crown';
export type HairColorId = 'ink' | 'espresso' | 'auburn' | 'honey';
export type AuraId = 'rose' | 'iris' | 'garden' | 'lagoon';
export type StyleId = 'warm' | 'direct' | 'coach';

export type AvatarConfig = {
  name: string;
  form: OrbFormId;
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
  /** Clear named session & step orientation (e.g. "Say No Cleanly · Step 1 of 2"). */
  stage?: string;
  /** Transparent explanation of what is happening and why this technique works. */
  why?: string;
  /** Concrete next step the user controls themselves even if the other person refuses or goes quiet. */
  fallback?: string;
  draft?: string;
  actions?: AvatarAction[];
  /** Optional immediate live command executed automatically when this reply is triggered from user input. */
  execute?: string;
  /** Optional interactive 30-second breathing visual ring for grounding Step 1. */
  breathing?: boolean;
  /** Marks draft as a private self-controlled plan (not meant to be copied/sent). */
  privateDraft?: boolean;
  /** Renders the swipeable 3D therapy session card deck instead of a button wall. */
  showDeck?: boolean;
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
  title?: string;
  hasExercise?: boolean;
  hasDrafter?: boolean;
  hasRecall?: boolean;
  lockerStage?: 'choose' | 'draft' | 'review';
  drafterHasDraft?: boolean;
  spaceLocked?: boolean;
};

export const APP_LANGUAGE_LABELS: Record<AppLocale, string> = {
  en: 'English',
  'pt-BR': 'Português (Brasil)',
  'pt-PT': 'Português (Portugal)',
  fr: 'Français',
  es: 'Español',
};

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

function tonePick(style: StyleId, warm: string, direct: string, coach: string): string {
  if (style === 'direct') return direct;
  if (style === 'coach') return coach;
  return warm;
}

/** 12 zodiac signs recognized across all 5 hand-selected languages (EN, PT-BR, PT-PT, FR, ES). */
const SIGN_ALIASES: readonly { index: number; slug: string; english: string; terms: readonly string[] }[] = [
  { index: 0, slug: 'aries', english: 'Aries', terms: ['aries', 'carneiro', 'belier'] },
  { index: 1, slug: 'taurus', english: 'Taurus', terms: ['taurus', 'touro', 'taureau', 'tauro'] },
  { index: 2, slug: 'gemini', english: 'Gemini', terms: ['gemini', 'gemeos', 'gemeaux', 'geminis'] },
  { index: 3, slug: 'cancer', english: 'Cancer', terms: ['cancer', 'caranguejo'] },
  { index: 4, slug: 'leo', english: 'Leo', terms: ['leo', 'leao', 'lion'] },
  { index: 5, slug: 'virgo', english: 'Virgo', terms: ['virgo', 'virgem', 'vierge'] },
  { index: 6, slug: 'libra', english: 'Libra', terms: ['libra', 'balanca', 'balance'] },
  { index: 7, slug: 'scorpio', english: 'Scorpio', terms: ['scorpio', 'escorpiao', 'scorpion', 'escorpio'] },
  { index: 8, slug: 'sagittarius', english: 'Sagittarius', terms: ['sagittarius', 'sagitario', 'sagittaire'] },
  { index: 9, slug: 'capricorn', english: 'Capricorn', terms: ['capricorn', 'capricornio', 'capricorne'] },
  { index: 10, slug: 'aquarius', english: 'Aquarius', terms: ['aquarius', 'aquario', 'verseau', 'acuario'] },
  { index: 11, slug: 'pisces', english: 'Pisces', terms: ['pisces', 'peixes', 'poissons', 'piscis'] },
];

export function findSignIndexByName(name?: string): number {
  if (!name) return -1;
  const f = fold(name.trim());
  for (const s of SIGN_ALIASES) {
    if (s.slug === f || s.terms.includes(f)) return s.index;
  }
  return -1;
}

export function findSignInQuery(raw: string): number {
  const f = fold(raw);
  for (const s of SIGN_ALIASES) {
    for (const term of s.terms) {
      // Avoid matching English "balance" when user is explicitly asking about the 4-sign Balance role
      if (term === 'balance' && /\b(?:4[- ]sign|four[- ]sign|core|exterior|work[- ]life|inner)\b/.test(f)) continue;
      if (new RegExp(`\\b${term}\\b`, 'i').test(f)) return s.index;
    }
  }
  return -1;
}

/** Multilingual month table across all 5 hand-selected languages (EN, PT-BR, PT-PT, FR, ES). */
const MONTH_TOKENS: Record<string, number> = {
  jan: 1, january: 1, janeiro: 1, janvier: 1, enero: 1, ene: 1,
  feb: 2, february: 2, fev: 2, fevereiro: 2, fevrier: 2, febrero: 2,
  mar: 3, march: 3, marco: 3, mars: 3, marzo: 3,
  apr: 4, april: 4, abr: 4, abril: 4, avr: 4, avril: 4,
  may: 5, mai: 5, maio: 5, mayo: 5,
  jun: 6, june: 6, junho: 6, juin: 6, junio: 6,
  jul: 7, july: 7, julho: 7, juillet: 7, julio: 7,
  aug: 8, august: 8, ago: 8, agosto: 8, aout: 8,
  sep: 9, sept: 9, september: 9, set: 9, setembro: 9, septembre: 9, septiembre: 9,
  oct: 10, october: 10, out: 10, outubro: 10, octobre: 10, octubre: 10,
  nov: 11, november: 11, novembro: 11, novembre: 11, noviembre: 11,
  dec: 12, december: 12, dez: 12, dezembro: 12, decembre: 12, dic: 12, diciembre: 12,
};

export function parseBirthdayQuery(raw: string): { month: number; day: number } | null {
  const f = fold(raw);
  // Pattern 1: "Oct 14", "October 14th", "outubro 14"
  const monthFirst = f.match(/\b([a-z]{3,12})\s+(\d{1,2})(?:st|nd|rd|th)?\b/);
  if (monthFirst && MONTH_TOKENS[monthFirst[1]]) {
    return validateBirthDate(MONTH_TOKENS[monthFirst[1]], Number(monthFirst[2]));
  }
  // Pattern 2: "14 Oct", "14 de outubro", "14 octobre", "14 de octubre"
  const dayFirst = f.match(/\b(\d{1,2})(?:st|nd|rd|th|er)?\s+(?:of\s+|de\s+)?([a-z]{3,12})\b/);
  if (dayFirst && MONTH_TOKENS[dayFirst[2]]) {
    return validateBirthDate(MONTH_TOKENS[dayFirst[2]], Number(dayFirst[1]));
  }
  // Pattern 3: numeric "10/14" or "14-10" when accompanied by birthday / born / sign cue
  if (/\b(?:birth|born|bday|sign|aniversario|nasci|naissance|ne\b|nee\b|cumple|naci|signo|signe)\b/.test(f)) {
    const num = f.match(/\b(\d{1,2})[/-](\d{1,2})\b/);
    if (num) {
      const a = Number(num[1]);
      const b = Number(num[2]);
      if (a > 12 && b >= 1 && b <= 12) return validateBirthDate(b, a);
      if (b > 12 && a >= 1 && a <= 12) return validateBirthDate(a, b);
      // Respect European/PT/FR/ES day-first cue when explicitly written with non-US wording, else month/day
      const dayFirstLocale = /\b(?:nasci|aniversario|naissance|cumple|naci)\b/.test(f);
      return dayFirstLocale ? validateBirthDate(b, a) : validateBirthDate(a, b);
    }
  }
  return null;
}

export function buildSignReply(coreIndex: number, birthdayNote?: string): AvatarReply {
  const arch = getArchetypeByCore(coreIndex);
  const mirror = getPoliteAmbiguityMirror(coreIndex);
  const coreName = t(arch.core.name);
  const balA = t(arch.internals[0].name);
  const balB = t(arch.internals[1].name);
  const extName = t(arch.exterior.name);
  const slug = SIGN_ALIASES[coreIndex].slug;
  const extSlug = SIGN_ALIASES[arch.exterior.index].slug;

  const headline = birthdayNote
    ? `${birthdayNote} `
    : '';
  const body = t('{core} pairs your inner drive with {balA} & {balB} reality checks, and lands outside like {ext}. Typical text: {polite} — {reading}')
    .replace('{core}', coreName)
    .replace('{balA}', balA)
    .replace('{balB}', balB)
    .replace('{ext}', extName)
    .replace('{polite}', t(mirror.politeLine))
    .replace('{reading}', t(mirror.outsideReading));

  return {
    text: `${headline}${body}`,
    draft: t(mirror.cleanRewrite),
    actions: [
      { label: L(STUDIO_UI.copyDraft), run: 'act:copy-inline-draft', primary: true },
      { label: L(['Next pattern →', 'Padrão seguinte →', 'Próximo padrão →', 'Schéma suivant →', 'Siguiente patrón →']), run: `tx:pattern:sign:${(coreIndex + 1) % 12}` },
      { label: t('Open {sign} portrait').replace('{sign}', coreName), run: `go:/signs/${slug}/` },
      { label: t('Spin map to {sign}').replace('{sign}', coreName), run: `act:spin-sign:${arch.core.name}` },
      { label: t('Read {sign} exterior').replace('{sign}', extName), run: `go:/${extSlug}-exterior/` },
    ],
  };
}

export function getGroundingSteps(): AvatarReply[] {
  return [
    {
      tourStep: 1,
      tourTotal: 3,
      breathing: true,
      text: t('Take thirty slow seconds—drop your shoulders and unclench your jaw. Urgency in your chest does not mean anyone needs a reply this minute.'),
      actions: [
        { label: t('Next: check what’s real'), run: 'ground:1', primary: true },
        { label: L(['Body anchor (5-4-3-2-1)', 'Ancorar o corpo', 'Ancorar o corpo', 'Ancrage corporel', 'Anclar el cuerpo']), run: 'tx:ground:1' },
        { label: t('Open “Do I need to reply?”'), run: 'tx:check:0' },
      ],
    },
    {
      tourStep: 2,
      tourTotal: 3,
      text: t('Ask yourself one honest question: is someone actually waiting on a concrete time or plan—or am I texting just to quiet discomfort?'),
      actions: [
        { label: t('Next: pick one calm move'), run: 'ground:2', primary: true },
        { label: t('Open “Do I need to reply?”'), run: 'tx:check:0' },
      ],
    },
    {
      tourStep: 3,
      tourTotal: 3,
      text: t('You only have two healthy moves right now: send one short, clear boundary line, or leave the thread closed until morning. Which feels lighter?'),
      actions: [
        { label: t('Write a clearer message'), run: 'tx:draft:0', primary: true },
        { label: t('Say no cleanly'), run: 'tx:bound:decline' },
        { label: t('I’ll pause for tonight'), run: 'tx:check:wait' },
      ],
    },
  ];
}

export function getOnboardingSteps(cfg: AvatarConfig): AvatarReply[] {
  const name = cfg.name || 'Vesper';
  return [
    {
      tourStep: 1,
      tourTotal: 4,
      text: t('Hey — I’m {name}. Whenever a text or boundary feels heavy, I’m here to help you pause, breathe, and find one calm line—completely private on your device.').replace('{name}', name),
      actions: [
        { label: t('Show me the two doors'), run: 'tour:1', primary: true },
        { label: t('30-second grounding pause'), run: 'ground:0' },
      ],
    },
    {
      tourStep: 2,
      tourTotal: 4,
      spotlight: '.quick-paths',
      text: t('Start at either door: “Write a clearer message” turns rough third-person notes into a sendable text, and “Do I need to reply?” gives you permission to pause when silence is healthier.'),
      actions: [
        { label: t('Next: the sign map'), run: 'tour:2', primary: true },
        { label: t('Try the drafter now'), run: 'act:open-drafter' },
      ],
    },
    {
      tourStep: 3,
      tourTotal: 4,
      spotlight: '.sign-carousel-band',
      text: t('Think of the 12 signs here as mirrors for tone: what you meant (Core), two grounded checks (Balance), and how your message reads on someone else’s screen (Exterior).'),
      actions: [
        { label: t('Next: plans & practice'), run: 'tour:3', primary: true },
        { label: t('Explore my sign map'), run: 'go:/#map' },
      ],
    },
    {
      tourStep: 4,
      tourTotal: 4,
      spotlight: '.edition-desks',
      text: t('Planner builds a next step you still control even if someone says no. Casebook lets you practice on real group-chat dilemmas. And you can ask me anything—theme, language, birthday, or a messy note.'),
      actions: [
        { label: t('I’m ready'), run: 'tour:done', primary: true },
        { label: t('Open Planner'), run: 'go:/plan/' },
        { label: t('Try The Last Locker'), run: 'go:/casebook/#sample' },
      ],
    },
  ];
}

export function getPresetTopicsMenu(ctx: PageContext): AvatarReply {
  return {
    text: t('Every guide, draft pattern, and exercise here is built right into the app. Tap any topic below, or type a birthday, a sign, a rough note, or a request like “dark mode” or “switch to French.”'),
    actions: [
      { label: t('30-second grounding pause'), run: 'tx:ground:0', primary: true },
      { label: t('Do I need to reply?'), run: 'tx:check:0' },
      { label: t('Write a clearer message'), run: 'tx:draft:0' },
      { label: t('Say no & refusal backup'), run: 'tx:bound:0' },
      { label: L(['Repair trust calmly', 'Reparar confiança', 'Reparar confiança', 'Réparer la confiance', 'Reparar la confianza']), run: 'tx:repair:0' },
      { label: L(['Untangle a hard choice', 'Destrinçar uma escolha', 'Desembaraçar uma escolha', 'Démêler un choix', 'Aclarar una decisión']), run: 'tx:decide:0' },
      { label: t('Try The Last Locker'), run: 'tx:rehearse:locker:0' },
      { label: t('Check my sign / birthday'), run: 'tx:pattern:0' },
      { label: t('Explain this page'), run: 'act:summarize-page' },
      { label: t('Switch color theme'), run: 'act:toggle-theme' },
      { label: t('5 app languages'), run: 'preset:languages' },
      { label: t('Customize my look & voice'), run: 'open:customize' },
      ...(ctx.hasExercise || ctx.kind.startsWith('plan-') || ctx.kind === 'casebook-locker'
        ? [{ label: t('Walk me through this'), run: ctx.kind.startsWith('plan-') ? 'act:coach-plan' : ctx.kind === 'casebook-locker' ? 'act:focus-locker' : 'act:jump-exercise' }]
        : []),
    ],
  };
}

export function getContextBrief(ctx: PageContext, cfg: AvatarConfig): AvatarReply {
  const name = cfg.name || 'Vesper';
  if (ctx.spaceLocked) {
    return {
      text: t('You marked that they asked for space, so copying stays paused to honor that boundary. You can still sort out your own next step privately here.'),
      actions: [
        { label: t('Open Planner'), run: 'go:/plan/', primary: true },
        { label: t('Browse all topics'), run: 'preset:topics' },
      ],
    };
  }
  switch (ctx.kind) {
    case 'home-drafter':
      return ctx.drafterHasDraft
        ? {
            text: tonePick(
              cfg.style,
              t('That reads much calmer already. Give the dates and limits one quick scan—and if you feel lighter just seeing it written, you’re completely allowed to keep it private.'),
              t('Check every day and limit before copying. Trim any line that starts over-explaining.'),
              t('Step 2: Read it once as if you received it. Tap “Read aloud” to hear how the tone lands, or edit what you meant.'),
            ),
            actions: [
              { label: t('Read draft aloud'), run: 'act:read-page', primary: true },
              { label: t('Copy draft'), run: 'act:copy-page-draft' },
              { label: t('Do I even need to reply?'), run: 'act:open-check' },
            ],
          }
        : {
            text: tonePick(
              cfg.style,
              t('Don’t polish it yet—just drop your messy notes however they sound in your head, even in third person. I’ll help turn them into one calm first-person text.'),
              t('Drop your rough notes in the second box. Keep private feelings in the private note below.'),
              t('Step 1: Type what you meant in the second box, then tap “Draft my reply.” Want to see how a messy note transforms first?'),
            ),
            actions: [
              { label: t('Try a messy note example'), run: 'act:sample-note', primary: true },
              { label: t('Do I even need to reply?'), run: 'act:open-check' },
            ],
          };
    case 'home-check':
      return {
        text: t('You never owe a fast reply just to quiet an awkward pause. Check what’s actually waiting on you—sometimes not sending is the clearest answer of all.'),
        actions: [
          { label: t('Switch to drafting a reply'), run: 'act:open-drafter', primary: true },
          { label: t('Work through a decision'), run: 'go:/plan/' },
        ],
      };
    case 'map': {
      const idx = findSignIndexByName(ctx.sign || 'Libra');
      if (idx >= 0) {
        const arch = getArchetypeByCore(idx);
        const mirror = getPoliteAmbiguityMirror(idx);
        return {
          text: t('{core} pairs your inner drive with {balA} & {balB} reality checks, and lands outside like {ext}. Typical text: {polite} — {reading}')
            .replace('{core}', t(arch.core.name))
            .replace('{balA}', t(arch.internals[0].name))
            .replace('{balB}', t(arch.internals[1].name))
            .replace('{ext}', t(arch.exterior.name))
            .replace('{polite}', t(mirror.politeLine))
            .replace('{reading}', t(mirror.outsideReading)),
          actions: [
            { label: t('Spin to next sign'), run: 'act:next-sign', primary: true },
            { label: t('Open full portrait'), run: 'act:open-portrait' },
            { label: t('Browse all topics'), run: 'preset:topics' },
          ],
        };
      }
      return {
        text: t('Spin the wheel or tell me a birthday—I’ll show your Core motive, two Balance checks, and how your replies tend to land from the outside.'),
        actions: [
          { label: t('Spin to next sign'), run: 'act:next-sign', primary: true },
          { label: t('Open full portrait'), run: 'act:open-portrait' },
        ],
      };
    }
    case 'sign-portrait': {
      const idx = findSignIndexByName(ctx.sign);
      if (idx >= 0) {
        const arch = getArchetypeByCore(idx);
        const mirror = getPoliteAmbiguityMirror(idx);
        return {
          text: t('{sign} often texts {polite} — {reading} Want to try rewriting a line of your own?').replace('{sign}', t(arch.core.name)).replace('{polite}', t(mirror.politeLine)).replace('{reading}', t(mirror.outsideReading)),
          actions: [
            { label: L(['Practice this pattern here', 'Praticar este padrão aqui', 'Praticar este padrão aqui', 'Pratiquer ce schéma ici', 'Practicar este patrón aquí']), run: `tx:pattern:sign:${idx}`, primary: true },
            { label: t('Jump to the mirror & exercise'), run: 'act:jump-exercise' },
            { label: t('Read {sign} exterior').replace('{sign}', t(arch.exterior.name)), run: `go:/${SIGN_ALIASES[arch.exterior.index].slug}-exterior/` },
          ],
        };
      }
      return {
        text: t('Notice how polite wording can land differently than you intended—then test a real line of your own in the exercise below.'),
        actions: [
          { label: t('Jump to the mirror & exercise'), run: 'act:jump-exercise', primary: true },
          { label: t('Explore my sign map'), run: 'go:/#map' },
        ],
      };
    }
    case 'archive':
      return {
        text: t('Tell me what’s going on—a friend who cancelled, splitting a bill, a quiet group chat, or over-editing a text—and I’ll pull up the closest guide right away.'),
        actions: [
          { label: t('Write a clearer message'), run: 'go:/#replay', primary: true },
          { label: t('Browse all topics'), run: 'preset:topics' },
        ],
      };
    case 'plan-decline':
      return {
        text: t('One clean sentence beats a long apology. Pick the line that fits, keep your private reasons to yourself, and jot down what you’ll do if they push back.'),
        actions: [
          { label: L(['Build my no right here', 'Construir o meu não aqui', 'Montar meu não aqui', 'Préparer mon non ici', 'Preparar mi no aquí']), run: 'tx:bound:decline', primary: true },
          { label: t('Focus my fallback step'), run: 'act:focus-fallback' },
        ],
      };
    case 'plan-chores':
      return {
        text: t('When you’re still sending reminders, the work isn’t actually shared. Pick what’s really happening—even “They won’t take turns”—for a boundary you control yourself.'),
        actions: [
          { label: L(['Build chores boundary here', 'Criar limite aqui', 'Montar limite aqui', 'Poser ma limite ici', 'Crear límite aquí']), run: 'tx:bound:chores', primary: true },
          { label: t('Walk me through this'), run: 'act:coach-plan' },
          { label: t('Try The Last Locker'), run: 'tx:rehearse:locker:0' },
        ],
      };
    case 'plan-capacity':
    case 'plan-trust':
    case 'plan-event':
      return {
        text: t('Answer the three short prompts and your editable message builds itself below—along with a self-controlled backup step if they push back or stay quiet.'),
        actions: [
          {
            label: L(['Do this right here in chat', 'Fazer aqui no balão', 'Fazer aqui no balão', 'Le faire ici dans la bulle', 'Hacerlo aquí en la burbuja']),
            run: ctx.kind === 'plan-trust' ? 'tx:repair:0' : ctx.kind === 'plan-capacity' ? 'tx:bound:capacity' : 'tx:bound:event',
            primary: true,
          },
          { label: t('Walk me through this'), run: 'act:coach-plan' },
        ],
      };
    case 'plan-own':
      return {
        text: tonePick(
          cfg.style,
          t('Start with what you’re trying to protect, then put your real option in A (leave B blank if waiting is a genuine choice). We’ll also set a backup you control if they say no.'),
          t('Fill Goal, Option A, Benefit, and Limit—plus a fallback you control if they refuse.'),
          t('Step 1: Name what matters most in Goal, then add Option A. Tap “Walk me through this” and we’ll go one box at a time.'),
        ),
        actions: [
          { label: t('Walk me through this'), run: 'act:coach-plan', primary: true },
          { label: t('Just help me say no'), run: 'go:/plan/#decline' },
        ],
      };
    case 'casebook-locker':
      return ctx.lockerStage === 'review'
        ? {
            text: t('Look how cleanly that shifted: once the practice schedules arrived, the real bottleneck stopped being space and became time. Ready to try that check on your own choice?'),
            actions: [
              { label: t('Work through my decision'), run: 'go:/plan/', primary: true },
              { label: t('Write a clearer message'), run: 'go:/#replay' },
            ],
          }
        : ctx.lockerStage === 'draft'
          ? {
              text: t('Everything just changed: both teams take gear home and practice on different days. Write what you’d tell them now, then check how your first and second answers compare.'),
              actions: [{ label: t('Focus the draft box'), run: 'act:focus-locker', primary: true }],
            }
          : {
              text: t('Give this 30 seconds: go with your gut first, then unlock the missing schedule detail and watch how one new fact transforms what “fair” looks like.'),
              actions: [{ label: t('Focus the first choice'), run: 'act:focus-locker', primary: true }],
            };
    case 'casebook':
      return {
        text: t('Start with the quiet group chat above, then jump into The Last Locker to practice updating a decision the moment one missing detail shows up.'),
        actions: [
          { label: t('Jump to The Last Locker'), run: 'act:focus-locker', primary: true },
          { label: t('Work through my own plan'), run: 'go:/plan/' },
        ],
      };
    case 'signs-index':
      return {
        text: t('You don’t even have to start with your birthday—pick whichever texting pattern feels uncannily familiar, or tell me your birthday right here and I’ll map it for you.'),
        actions: [
          { label: t('Open interactive sign map'), run: 'go:/#map', primary: true },
          { label: t('Write a clearer message'), run: 'go:/#replay' },
        ],
      };
    case 'research':
      return {
        text: t('Here’s the psychology behind why shorter texts, deliberate pauses, and self-controlled fallbacks quiet the late-night replay loop. Ask me to explain any section in plain English.'),
        actions: [
          { label: t('Explain this page'), run: 'act:summarize-page', primary: true },
          { label: t('Open Planner'), run: 'go:/plan/' },
        ],
      };
    case 'artwork':
      return {
        text: t('Every photograph and visual credit lives calmly on this one page so the readings themselves stay uncluttered. Ask me if you want to jump back into any guide.'),
        actions: [
          { label: t('Back to home'), run: 'go:/', primary: true },
          { label: t('Browse all topics'), run: 'preset:topics' },
        ],
      };
    case 'article-exercise': {
      const heading = ctx.title ? `“${ctx.title}”` : '';
      return {
        text: ctx.hasExercise
          ? (heading
              ? t('We’re inside {title}. Read up to the turning point, then try rewriting the message in your own voice below—nothing ever leaves your browser.').replace('{title}', heading)
              : t('Read up to the turning point, then try rewriting the message in your own voice below—nothing ever leaves your browser.'))
          : (heading
              ? t('We’re reading {title}. Tap “Explain this page” for the short takeaway, or tell me the real situation you’re dealing with.').replace('{title}', heading)
              : t('Tap “Explain this page” for the short takeaway, or tell me the real situation you’re dealing with.')),
        actions: [
          ...(ctx.hasExercise ? [{ label: t('Jump to the exercise'), run: 'act:jump-exercise', primary: true }] : [{ label: t('Explain this page'), run: 'act:summarize-page', primary: true }]),
          ...(ctx.hasRecall ? [{ label: t('Start closed-book practice'), run: 'act:open-recall' }] : []),
          { label: t('Write a clearer message'), run: 'go:/#replay' },
        ],
      };
    }
    default:
      return getTherapyStudioMenu(name);
  }
}

/** Extract a clean, zero-AI live summary from the currently open DOM page. */
export function summarizeCurrentPage(doc: Document, ctx: PageContext): AvatarReply {
  const h1 = doc.querySelector<HTMLElement>('main h1, article h1, h1')?.textContent?.trim() || '';
  const lead =
    doc.querySelector<HTMLElement>('.coda, .takeaway, .mirror-rewrite dd, #outcome, #locker-feedback, .post-lead, .hero-copy p, main p')?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const snippet = lead.length > 210 ? lead.slice(0, 207).replace(/\s+\S*$/, '') + '…' : lead;
  if (h1 && snippet && fold(h1) !== fold(snippet)) {
    return {
      text: `${h1} — ${snippet}`,
      actions: [
        ...(ctx.hasExercise ? [{ label: t('Jump to the exercise'), run: 'act:jump-exercise', primary: true }] : []),
        { label: t('Read aloud'), run: 'act:read-page' },
        { label: t('Browse all topics'), run: 'preset:topics' },
      ],
    };
  }
  return getContextBrief(ctx, {
    name: 'Vesper', form: 'sculpted', skin: 'caramel', hair: 'waves', hairColor: 'ink',
    aura: 'rose', style: 'warm', voiceEnabled: false, voiceName: '', pitch: 1, rate: 0.96, onboarded: true,
  });
}

/** Complete verified preset directory of all 35 guides, essays, and case studies (zero AI, zero 404s). */
type PresetGuide = {
  route: string;
  label: string;
  reply: string;
  keywords: RegExp;
  secondary?: AvatarAction;
};

const PRESET_GUIDES: readonly PresetGuide[] = [
  {
    route: '/friendship-after-a-move/',
    label: 'When a friendship loses its usual time and place',
    reply: 'Long-distance friendships rarely fade from lack of care—they just lose their automatic routine. One honest, low-pressure invitation works better than apologizing for being busy.',
    keywords: /\b(?:moved away|long distance|drifting apart|losing touch|far away|another city|different city|mudanca|mudança|demenagement|mudanza|amizade a distancia|amitie a distance)\b/i,
  },
  {
    route: '/family-on-call/',
    label: 'How did I become the person everyone calls?',
    reply: 'Being the dependable one in the family easily turns into being on call 24/7. You can love them and still state clearly when you’re free to talk—and when you’re not.',
    keywords: /\b(?:family|mom|mum|mother|dad|father|parents|sister|brother|sibling|familia|famille|mae|mãe|pai|mere|pere|madre|padre|hermana|hermano|irma|irmã|irmao|soeur|frere)\b/i,
    secondary: { label: 'Say no to a request', run: 'go:/plan/#decline' },
  },
  {
    route: '/sharing-costs/',
    label: 'When everyone says the price is fine',
    reply: 'When everyone nods that a price is “fine,” the person feeling stretched goes silent. Naming your actual budget early keeps resentment out of the evening.',
    keywords: /\b(?:split(?:ting)? (?:the )?bill|dinner bill|expensive|price|sharing cost|afford|group trip|dividir (?:a )?conta|preco|preço|addition|partager les frais|compartir gastos|caro|presupuesto|orcamento|orçamento)\b/i,
    secondary: { label: 'The birthday dinner I can’t afford', run: 'go:/maras-ledger-and-idris-tape/' },
  },
  {
    route: '/maras-ledger-and-idris-tape/',
    label: 'The birthday dinner I can’t afford',
    reply: 'Group birthday dinners get awkward fast when deposits or pricey menus go unspoken. State what you can happily spend—or offer a part of the night you can join.',
    keywords: /\b(?:birthday dinner|deposit|restaurant|broke|budget|jantar de aniversario|diner d anniversaire|cena de cumpleanos|mara|idris)\b/i,
  },
  {
    route: '/invisible-work/',
    label: 'The work that disappears when you do it well',
    reply: 'When you quietly absorb the extra logistics so everything runs smoothly, people stop noticing there’s work being done. Make the real effort visible without keeping score.',
    keywords: /\b(?:invisible work|mental load|unappreciated|taken for granted|doing everything|quietly fixing|trabalho invisivel|charge mentale|trabajo invisible)\b/i,
    secondary: { label: 'Open Chores planner', run: 'go:/plan/#chores' },
  },
  {
    route: '/the-open-chord/',
    label: 'Did my “maybe” sound like a no?',
    reply: 'An upbeat “maybe soon!” often hides genuine hesitation. Look at concrete follow-through—or offer one clear day and let their answer tell you the rest.',
    keywords: /\b(?:dating|crush|mixed signals|flirt|second date|text(?:ing)? first|maybe soon|encontro|rendez vous|cita|salir|flert|paquera)\b/i,
  },
  {
    route: '/the-quietest-person-already-decided/',
    label: 'Left on read in the group chat',
    reply: 'In a quiet group chat, silence usually isn’t cruelty—it’s polite hesitation. Stop chasing consensus; propose one clean time and let whoever’s in join.',
    keywords: /\b(?:group chat|left on read|ignored|nobody replied|no one replied|seen|read receipt|grupo silencioso|visualizado|vu\b|visto|groupe|chat grupal)\b/i,
    secondary: { label: 'Open Casebook', run: 'go:/casebook/' },
  },
  {
    route: '/turning-a-decision-into-a-chord/',
    label: 'My voice note sounded angry',
    reply: 'A five-minute voice note or sharp text dumps your processing onto someone else’s afternoon. Pause, pull out the single request, and send just that.',
    keywords: /\b(?:voice note|voicemail|audio message|angry text|rude tone|harsh tone|mensagem de voz|nota de voz|message vocal|vocal)\b/i,
  },
  {
    route: '/how-to-take-an-l-with-dignity/',
    label: 'I made a joke and it hurt',
    reply: 'When a joke lands badly or you slip up, skip the defensive essay. Name what missed, own the impact in one calm line, and give them room.',
    keywords: /\b(?:bad joke|awkward joke|embarrassed|take an l|dignity|messed up|foot in mouth|piada|blague|broma|vergonha|verguenza)\b/i,
    secondary: { label: 'Open Repairing Trust', run: 'go:/plan/#trust' },
  },
  {
    route: '/the-120-degree-shift/',
    label: 'When “I can look” becomes “I’ll do it”',
    reply: 'Jumping in to polish someone’s slides feels helpful from inside—yet from outside it can land like an uninvited takeover. Ask before touching their scope.',
    keywords: /\b(?:coworker|colleague|slides|deck|taking over|micromanag|offered help|uninvited|colega|collegue|equipa|equipe)\b/i,
  },
  {
    route: '/when-refining-delays-the-decision/',
    label: 'Do I really need to send another text?',
    reply: 'Rewriting a three-line text ten times rarely makes it kinder—it just delays the moment of hitting send. Check clarity once, then send or close the draft.',
    keywords: /\b(?:perfectionis|over-?edit|revising|rewriting|stuck drafting|procrastinat|cant hit send|can t hit send|never good enough|perfeccion|revisando|reecrire)\b/i,
    secondary: { label: 'Write a clearer message', run: 'act:open-drafter' },
  },
  {
    route: '/understanding-other-people/',
    label: 'Do we need the same amount of contact?',
    reply: 'When someone cancels twice, guessing their motive only wears you out. Name the pattern gently and let them propose the next concrete day.',
    keywords: /\b(?:cancel(?:led|ed|s)?|flak(?:y|ed)|reschedul|bailed|stood up|cancelou|annule|cancelo|desmarcou)\b/i,
  },
  {
    route: '/connection-and-compatibility/',
    label: 'Did they want advice or company?',
    reply: 'Sometimes someone venting doesn’t want a five-step plan—they just want company. Asking “Do you want comfort or ideas right now?” saves both of you.',
    keywords: /\b(?:compatib|listen(?:ing)?|vent(?:ing)?|unsolicited advice|fixing|support|ouvir|escutar|ecouter|escuchar|compatibil)\b/i,
  },
  {
    route: '/weighing-two-perspectives/',
    label: 'What to do when the right answer comes too late',
    reply: 'When two offers both look good on paper—like higher pay vs. a calmer commute—separate what excites you from what actually fits your real week.',
    keywords: /\b(?:job offer|two jobs|salary|commute|career|tough choice|between two|emprego|salario|emploi|trabajo|sueldo|oferta)\b/i,
    secondary: { label: 'Compare options in Planner', run: 'go:/plan/#own' },
  },
  {
    route: '/disagree-without-leaving-it-open/',
    label: 'How to say no without leaving the door open',
    reply: 'Softening a no with “maybe next time” invites a second round of pressure. Disagree warmly, state your limit once, and close the door cleanly.',
    keywords: /\b(?:disagree|overtime|weekend shift|extra work|unpaid|pushy|discordar|desacuerdo|desaccord|horas extra)\b/i,
    secondary: { label: 'Say no cleanly', run: 'go:/plan/#decline' },
  },
  {
    route: '/learning-and-creative-work/',
    label: 'What can you recall before the exam?',
    reply: 'Re-reading notes feels smooth, yet real memory builds when you close the page and recall one concrete line from scratch. Try the built-in recall quiz there.',
    keywords: /\b(?:study|exam|test|blank(?:ing)?|memory|recall|memoriz|creativ|estudar|exame|prova|examen|etudier|estudiar|memoria|memoire)\b/i,
  },
  {
    route: '/whose-view-is-missing/',
    label: 'Did I cut them off?',
    reply: 'In fast meetings, the quietest angle is often the one that spots the flaw. One calm question—“What haven’t we checked yet?”—opens space without fighting for airtime.',
    keywords: /\b(?:meeting|interrupted|cut off|talked over|unheard|reuniao|reunião|reunion)\b/i,
  },
  {
    route: '/the-next-person-in-the-chain/',
    label: 'When both people think it’s the other’s turn',
    reply: 'A good handoff leaves the next person ready to move without hunting for context—editable files, one decision noted, and what still needs checking.',
    keywords: /\b(?:handoff|hand off|editable|teamwork|collaborat|delegat|repassar|passar tarefa|delegar)\b/i,
  },
  {
    route: '/initiative-and-consistency/',
    label: 'If I stop reaching out, will we drift?',
    reply: 'Improving a shared routine quietly surprises the people relying on the old rhythm. Give a short heads-up before changing how things run.',
    keywords: /\b(?:routine|supplier|change process|heads up|rotina|rutina)\b/i,
  },
  {
    route: '/the-value-people-can-use/',
    label: 'How to be honest without sounding harsh',
    reply: 'People rarely say yes to vague goodwill—they say yes to something specific and immediately usable. Name the exact help you’re offering and when.',
    keywords: /\b(?:client|customer|pitch|offer useful|proposal|cliente|proposta|propuesta)\b/i,
  },
  {
    route: '/the-tempo-flip/',
    label: 'Did my answer feel sudden to them?',
    reply: 'When one person decides fast and the other thinks slowly, urgency feels like pressure and caution feels like rejection. Name the clock out loud.',
    keywords: /\b(?:rush(?:ed|ing)?|too fast|too slow|pace|tempo|apressad|pressa|rythme|ritmo|prisa)\b/i,
  },
  {
    route: '/cancer-exterior/',
    label: 'Can I check in without asking for a reply?',
    reply: '“Let me know if you need anything” puts the work back on someone who is exhausted. Offer one small concrete thing they can accept with a single yes—like dropping off soup.',
    keywords: /\b(?:grief|grieving|bereaved|loss|soup|funeral|luto|deuil|duelo)\b/i,
  },
  {
    route: '/scorpio-exterior/',
    label: 'When their replies get shorter: facts vs. assumptions',
    reply: 'Three slow replies can feel like a hidden verdict. Before writing a whole story in your head, check in plainly about the week instead of testing their silence.',
    keywords: /\b(?:text(?:ing|s)? less|late replies|slow repl|distant|pulling away|cold text|demora(?:ndo)? para responder|repond moins|tarda en responder)\b/i,
  },
  {
    route: '/libra-exterior/',
    label: 'How your preference disappears when you try to be flexible',
    reply: 'Double-booking someone hurts less when you own it the second you notice and offer a clear new slot instead of juggling both poorly.',
    keywords: /\b(?:double[- ]book|two people|tuesday at six|overlapping plans|compromisso duplo|doble cita)\b/i,
  },
  {
    route: '/leo-exterior/',
    label: 'Did I make room for their good news?',
    reply: 'Naming who actually built the work on slide one costs nothing and builds lasting trust. If your contribution got glossed over, add it calmly in the recap.',
    keywords: /\b(?:credit|first slide|recognition|took credit|credito|crédito|reconhecimento|reconnaissance|reconocimiento)\b/i,
  },
  {
    route: '/aquarius-exterior/',
    label: 'Why am I always the one making plans?',
    reply: 'If the same person always closes on Fridays, goodwill runs dry fast. Move the conversation from personal favors to a visible rotation everyone shares.',
    keywords: /\b(?:rota|shift|schedule|friday night|unfair turns|escala|turnos|planning)\b/i,
  },
];

export function answerAvatarQuery(
  rawInput: string,
  ctx: PageContext,
  cfg: AvatarConfig,
  doc?: Document,
): AvatarReply {
  const input = rawInput.trim();
  if (!input) return getContextBrief(ctx, cfg);

  const f = fold(input);
  if (ctx.spaceLocked) return getContextBrief(ctx,cfg);
  if (respectsSpace(input)) return {text:L(['They asked for space. Leave this unsent.','Pediram espaço. Não envies a mensagem.','Pediram espaço. Não envie a mensagem.','La personne a demandé de l’espace. N’envoie rien.','Te han pedido espacio. No envíes nada.'])};
  const reading=adjust(input,'');
  if(reading)return reading.line?buildInlineDraftReply(reading.line):{text:reading.hint,actions:[{label:t('Write a clearer message'),run:'act:compose-notes'}]};
  const composed = composeIntent(input);
  if (composed) return buildInlineDraftReply(composed);
  if(subjectOf(input)==='guests' && /(?:roommate|flatmate|housemate|guests?|partner|boyfriend|girlfriend|visitas?|invités?|coloc)/iu.test(input)) {
    return {text:L(['Which nights do you want to keep free of guests? Ask for that time together before debating who is welcome.','Em que noites preferes não ter visitas? Começa pelo tempo de que precisas em casa.','Em quais noites prefere não receber visitas? Comece pelo tempo que precisa em casa.','Quels soirs voudrais-tu garder sans invités ? Commence par le temps dont tu as besoin chez toi.','¿Qué noches prefieres no tener visitas? Empieza por el tiempo que necesitas en casa.']),actions:[{label:t('Write a clearer message'),run:'act:compose-notes'}]};
  }
  if((needsReview(input) || containsInstructions(input) || backgroundOnly(input)) && !/^(?:how (?:do|can|should) i (?:handle|deal with|cope|manage|say no|decline|stop|calm|breathe|apologize|set a boundary)|what is|why |how does)/i.test(input) && input.length>25 && !/\b(?:should i reply|do i need to reply|left on read|went quiet)\b/i.test(input)){
    const candidate=messageDraft(input,t);
    if(candidate.kind==='draft' && candidate.line) return buildInlineDraftReply(candidate.line);
    return {text:L(['What’s the one thing you want them to do or understand? Start with that. Leave the backstory out of the reply.','O que queres que a pessoa faça ou perceba? Começa por aí.','O que você quer que a pessoa faça ou entenda? Comece por aí.','Que veux-tu que la personne fasse ou comprenne ? Commence par là.','¿Qué quieres que haga o entienda la otra persona? Empieza por ahí.']),actions:[{label:t('Write a clearer message'),run:'act:compose-notes'}]};
  }

  // ── 1. LIVE APP REQUEST FULFILLMENT (Zero AI, instant preset execution) ──

  // 1a. Theme switching (dark / light / toggle)
  if (/\b(?:dark mode|nocturne|night mode|modo escuro|modo oscuro|mode sombre|tema escuro|tema oscuro)\b/i.test(f)) {
    return {
      text: t('Switched to Nocturne dark mode for you. Let me know if you want sunlit light mode back.'),
      execute: 'act:set-theme:dark',
      actions: [{ label: t('Switch back to light'), run: 'act:set-theme:light' }],
    };
  }
  if (/\b(?:light mode|day mode|sunlit|modo claro|mode clair|tema claro)\b/i.test(f)) {
    return {
      text: t('Switched to sunlit light mode. Tap below anytime if you prefer dark mode.'),
      execute: 'act:set-theme:light',
      actions: [{ label: t('Switch back to dark'), run: 'act:set-theme:dark' }],
    };
  }
  if (/\b(?:switch|toggle|change|mudar|trocar|changer|cambiar).*\b(?:theme|color|colour|tema|cor|couleur)\b|\b(?:theme|tema)\b/i.test(f)) {
    return {
      text: t('Flipped the color theme for you.'),
      execute: 'act:toggle-theme',
      actions: [{ label: t('Toggle theme again'), run: 'act:toggle-theme' }],
    };
  }

  // 1b. Hand-selected 5-language switching (EN, PT-BR, PT-PT, FR, ES)
  const wantsLangSwitch = /\b(?:switch|change|set|speak|use|translate|idioma|lingua|langue|language|mudar|trocar|fala|parle|habla|passar|en|em)\b/i.test(f) || f.split(/\s+/).length <= 3;
  if (wantsLangSwitch) {
    if (/\b(?:pt-?pt|portugues de portugal|european portuguese|ortografia de 1945|portugal)\b/i.test(f)) {
      return {
        text: t('Switched to {lang}. My voice and guidance now match it too.').replace('{lang}', APP_LANGUAGE_LABELS['pt-PT']),
        execute: 'act:set-lang:pt-PT',
        actions: [{ label: 'Português (Brasil)', run: 'act:set-lang:pt-BR' }, { label: 'English', run: 'act:set-lang:en' }],
      };
    }
    if (/\b(?:pt-?br|portugues do brasil|brazilian portuguese|brasil|brazil)\b/i.test(f)) {
      return {
        text: t('Switched to {lang}. My voice and guidance now match it too.').replace('{lang}', APP_LANGUAGE_LABELS['pt-BR']),
        execute: 'act:set-lang:pt-BR',
        actions: [{ label: 'Português (Portugal)', run: 'act:set-lang:pt-PT' }, { label: 'English', run: 'act:set-lang:en' }],
      };
    }
    if (/\b(?:portugues|portuguese)\b/i.test(f)) {
      return {
        text: t('Venus in Drafts supports both hand-crafted Portuguese editions—pick Brasil or Portugal below:'),
        actions: [
          { label: 'Português (Brasil)', run: 'act:set-lang:pt-BR', primary: true },
          { label: 'Português (Portugal)', run: 'act:set-lang:pt-PT' },
        ],
      };
    }
    if (/\b(?:french|francais|frances|fr)\b/i.test(f) && !/\b(?:friend|friday)\b/i.test(f)) {
      return {
        text: t('Switched to {lang}. My voice and guidance now match it too.').replace('{lang}', APP_LANGUAGE_LABELS.fr),
        execute: 'act:set-lang:fr',
        actions: [{ label: 'English', run: 'act:set-lang:en' }, { label: 'Español', run: 'act:set-lang:es' }],
      };
    }
    if (/\b(?:spanish|espanol|espanhol|castellano|es)\b/i.test(f)) {
      return {
        text: t('Switched to {lang}. My voice and guidance now match it too.').replace('{lang}', APP_LANGUAGE_LABELS.es),
        execute: 'act:set-lang:es',
        actions: [{ label: 'English', run: 'act:set-lang:en' }, { label: 'Français', run: 'act:set-lang:fr' }],
      };
    }
    if (/\b(?:english|ingles|anglais)\b/i.test(f)) {
      return {
        text: t('Switched to {lang}. My voice and guidance now match it too.').replace('{lang}', APP_LANGUAGE_LABELS.en),
        execute: 'act:set-lang:en',
        actions: [{ label: 'Português (Brasil)', run: 'act:set-lang:pt-BR' }, { label: 'Français', run: 'act:set-lang:fr' }],
      };
    }
    if (/\b(?:german|deutsch|italian|italiano|japanese|chinese|mandarin|korean|arabic|russian|hindi|dutch|turkish|polish)\b/i.test(f)) {
      return {
        text: t('Venus in Drafts is carefully hand-crafted in five languages: English, Português (Brasil), Português (Portugal), Français, and Español. Pick any of the five below:'),
        actions: [
          { label: 'English', run: 'act:set-lang:en', primary: true },
          { label: 'Português (BR)', run: 'act:set-lang:pt-BR' },
          { label: 'Português (PT)', run: 'act:set-lang:pt-PT' },
          { label: 'Français', run: 'act:set-lang:fr' },
          { label: 'Español', run: 'act:set-lang:es' },
        ],
      };
    }
  }
  if (/\b(?:language|languages|idioma|idiomas|langue|langues|lingua|linguas)\b/i.test(f)) {
    return {
      text: t('Venus in Drafts is carefully hand-crafted in five languages—and my voice picker focuses exclusively on them. Switch right here:'),
      actions: [
        { label: 'English', run: 'act:set-lang:en', primary: true },
        { label: 'Português (BR)', run: 'act:set-lang:pt-BR' },
        { label: 'Português (PT)', run: 'act:set-lang:pt-PT' },
        { label: 'Français', run: 'act:set-lang:fr' },
        { label: 'Español', run: 'act:set-lang:es' },
      ],
    };
  }

  // 1c. Live voice, name, and appearance commands
  const renameMatch = input.match(/(?:call yourself|rename yourself|your name is|be called|chama-?te|seu nome e|teu nome e|appelle-?toi|llam[ae]te)\s+([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ' -]{1,20})/iu);
  if (renameMatch) {
    const newName = renameMatch[1].trim().replace(/[.!?]+$/, '');
    return {
      text: t('Done—you can call me {name} from now on.').replace('{name}', newName),
      execute: `act:rename:${newName}`,
      actions: [{ label: t('Customize me'), run: 'open:customize' }],
    };
  }
  if (/\b(?:mute|be quiet|stop talking|voice off|turn off voice|silence voice|silencio|desativar voz|couper la voix|silenciar|callate)\b/i.test(f)) {
    return {
      text: t('Voice muted—I’ll stick to quiet speech bubbles until you tap the speaker button again.'),
      execute: 'act:voice:off',
      actions: [{ label: t('Turn voice back on'), run: 'act:voice:on' }],
    };
  }
  if (/\b(?:turn on voice|voice on|speak aloud|talk to me|ativar voz|falar em voz alta|activer la voix|activar voz)\b/i.test(f)) {
    return {
      text: t('Voice is on now—I’ll pick the most natural voice available in your selected language.'),
      execute: 'act:voice:on',
      actions: [{ label: t('Tune voice & pace'), run: 'open:customize' }],
    };
  }
  if (/\b(?:speak slower|slower|slow down|mais devagar|moins vite|mas despacio)\b/i.test(f)) {
    return {
      text: t('Slowed my speaking pace down so it feels calmer and easier to follow.'),
      execute: 'act:voice:slower',
      actions: [{ label: t('Tune voice & pace'), run: 'open:customize' }],
    };
  }
  if (/\b(?:speak faster|faster|speed up|mais rapido|plus vite|mas rapido)\b/i.test(f)) {
    return {
      text: t('Picked up my speaking pace slightly.'),
      execute: 'act:voice:faster',
      actions: [{ label: t('Tune voice & pace'), run: 'open:customize' }],
    };
  }
  if (/\b(?:deeper voice|lower pitch|voz mais grave|voix plus grave|voz mas grave)\b/i.test(f)) {
    return {
      text: t('Lowered my voice pitch a notch.'),
      execute: 'act:voice:deeper',
      actions: [{ label: t('Tune voice & pace'), run: 'open:customize' }],
    };
  }
  if (/\b(?:higher voice|higher pitch|brighter voice|voz mais aguda|voix plus aigue|voz mas aguda)\b/i.test(f)) {
    return {
      text: t('Lifted my voice pitch a notch.'),
      execute: 'act:voice:higher',
      actions: [{ label: t('Tune voice & pace'), run: 'open:customize' }],
    };
  }
  if (/\b(?:crystal orb|crystal mode|glass orb|celestial orb|esfera de cristal|sphere de cristal)\b/i.test(f)) {
    return {
      text: t('Switched to my 3D celestial crystal orb form.'),
      execute: 'act:form:crystal',
      actions: [{ label: t('Switch to 3D portrait'), run: 'act:form:sculpted' }],
    };
  }
  if (/\b(?:sculpted|portrait mode|human face|retrato 3d|portrait 3d)\b/i.test(f)) {
    return {
      text: t('Switched to my 3D sculpted portrait form.'),
      execute: 'act:form:sculpted',
      actions: [{ label: t('Switch to 3D crystal'), run: 'act:form:crystal' }],
    };
  }
  if (/\b(?:read (?:this )?(?:page|aloud|draft|it)|le esta pagina|leia|lis cette page|lee esta pagina)\b/i.test(f)) {
    return {
      text: t('Reading the key takeaway from this page aloud now.'),
      execute: 'act:read-page',
      actions: [{ label: t('Mute voice'), run: 'act:voice:off' }],
    };
  }

  // 1d. Live page explanation, exercise coaching, copy/clear, quiz, search, topics, tour
  if (/\b(?:explain this|summarize|summary|what is this page|tldr|tl;dr|resum|explica esta|explique cette)\b/i.test(f)) {
    return doc ? summarizeCurrentPage(doc, ctx) : getContextBrief(ctx, cfg);
  }
  if (/\b(?:copy (?:my )?draft|copy message|copiar rascunho|copier|copiar borrador)\b/i.test(f)) {
    return {
      text: t('Copying your current draft to the clipboard.'),
      execute: 'act:copy-page-draft',
      actions: [{ label: t('Write a clearer message'), run: 'act:open-drafter' }],
    };
  }
  if (/\b(?:clear draft|reset draft|start over|limpar|effacer|borrar)\b/i.test(f)) {
    return {
      text: t('Cleared the active draft so you have a fresh slate.'),
      execute: 'act:clear-draft',
      actions: [{ label: t('Write a clearer message'), run: 'act:open-drafter' }],
    };
  }
  if (/\b(?:what can you do|all topics|topics|menu|capabilities|o que sabes fazer|o que voce faz|que peux tu faire|que puedes hacer)\b/i.test(f)) {
    return getPresetTopicsMenu(ctx);
  }
  if (/\b(?:tour|onboard|intro(?:duce|duction)?|walkthrough|how (?:does )?this app work|new here|start here|comecar|empezar|commencer|visite|guia)\b/i.test(f)) {
    return getOnboardingSteps(cfg)[0];
  }
  if (/\b(?:customiz|customis|change (?:your |my )?(?:voice|look|face|hair|name|skin|avatar|orb|aura)|mudar (?:voz|nome|avatar|cabelo)|personnaliser|personalizar)\b/i.test(f)) {
    return {
      text: t('Opening my customization studio—pick 3D portrait or crystal orb, tune aura, skin, hair, name, communication tone, and natural voice.'),
      execute: 'open:customize',
      actions: [{ label: t('Customize me'), run: 'open:customize', primary: true }],
    };
  }
  const searchCmd = input.match(/^(?:search|find|look up|procurar|buscar|chercher)\s+(?:for\s+|about\s+|por\s+|sobre\s+)?(.+)$/iu);
  if (searchCmd && searchCmd[1].trim().length >= 2) {
    const term = searchCmd[1].trim();
    return {
      text: t('Searching the Library for “{term}” now.').replace('{term}', term),
      execute: `act:search:${term}`,
      actions: [{ label: t('Open Library'), run: 'go:/#archive', primary: true }],
    };
  }

  // ── 2. INSTANT ROUGH-NOTE TO FIRST-PERSON MESSAGE DRAFTER (Zero AI) ──
  const isAdviceQuestion = /\?$/.test(input) || /\b(?:how do i|what should i|should i|can you help|como posso|comment|como debo)\b/i.test(f);
  const looksLikeDraftRequest =
    !isAdviceQuestion &&
    /^(?:(?:i\s+)?(?:need to|want to|should|have to)\s+(?:tell|let|ask|remind|text|message|explain)|tell\s+|let\s+\S+\s+know|ask\s+\S+\s+(?:if|whether|to)|remind\s+|explain\s+to\s+|diz\s+|dizer\s+|preciso\s+dizer|dis\s+a|dire\s+a|dile\s+|decirle\s+|she\s+keeps|he\s+keeps|my\s+(?:boss|manager|roommate|friend|sister|partner)\s+(?:wants|asked|expects|thinks))/iu.test(f);
  if (looksLikeDraftRequest) {
    const res = messageDraft(input, t);
    if (res.kind === 'draft' && res.line) {
      return buildInlineDraftReply(res.line);
    }
    return {
      text: t('That still reads like background notes rather than a text. Give me the one day, limit, or offer you actually want them to hear, and I’ll shape it for you.'),
      actions: [{ label: t('Open Message Drafter'), run: 'tx:draft:0', primary: true }],
    };
  }

  // ── 3. INSTANT 5-LANGUAGE BIRTHDAY RESOLVER (Zero AI) ──
  const bday = parseBirthdayQuery(input);
  if (bday) {
    const res = resolveBirthDateToCore(bday.month, bday.day);
    const cuspText = res.isCusp && res.cuspAlternateCoreIndex !== null
      ? t('(Right on the cusp with {alt}—worth glancing at both!)').replace('{alt}', t(ZODIAC_SIGNS[res.cuspAlternateCoreIndex].name))
      : '';
    return buildSignReply(res.coreIndex, cuspText);
  }

  // ── 4. INSTANT 12-SIGN DEEP GUIDE (All 5 Languages) ──
  const mentionedSign = findSignInQuery(input);
  if (mentionedSign >= 0) {
    return buildSignReply(mentionedSign);
  }

  // ── 5. CORE APP FAQs & TOOLS (Therapy scope, Grounding, Zero AI, Privacy, PWA, 4-Sign, Reply Check, Planner) ──
  if (/\b(?:therapy|therapist|counsel|clinical|mental health|what is this app|main focus|what is venus|terapia|terapeuta|therapie|therapeute)\b/i.test(f)) {
    return {
      text: localText('Venus in Drafts is a self-guided communication studio. It draws on behavioral psychology for reflection. It does not provide therapy, diagnosis or clinical support. Signs are optional prompts.','O Venus in Drafts ajuda-te a reflectir sobre conversas. Não oferece terapia, diagnóstico ou acompanhamento clínico. Os signos são sugestões opcionais.','O Venus in Drafts ajuda a refletir sobre conversas. Não oferece terapia, diagnóstico ou acompanhamento clínico. Os signos são opcionais.','Venus in Drafts aide à réfléchir à tes conversations. Il ne propose ni thérapie, ni diagnostic, ni suivi clinique. Les signes sont facultatifs.','Venus in Drafts te ayuda a reflexionar sobre tus conversaciones. No ofrece terapia, diagnósticos ni atención clínica. Los signos son opcionales.'),
      actions: [
        { label: t('30-second grounding pause'), run: 'tx:ground:0', primary: true },
        { label: t('Do I need to reply?'), run: 'tx:check:0' },
        { label: t('Write a clearer message'), run: 'tx:draft:0' },
        { label: L(STUDIO_UI.studioMenu), run: 'tx:menu' },
      ],
    };
  }
  if (/\b(?:ground|breathe|anxious|anxiety|spiral\w*|overwhelm\w*|panic\w*|stressed|crying|guilty|guilt|nervous|freaking out|ansios\w*|ansiedad\w*|angoiss\w*|sobrecarreg\w*|agobiad\w*|culpa|respir\w*|paniqu\w*)\b/i.test(f)) {
    return getGroundingSteps()[0];
  }
  if (/\b(?:left (?:me )?on read|read receipt|no reply|didn['’]?t reply|hasn['’]?t replied|haven['’]?t replied|visto e não respondeu|visualizou e não|vu sans réponse|dejó en visto|en visto)\b/i.test(f)) {
    return {
      text: t('If nobody is actually waiting on a plan, you’re allowed to pause. “Do I need to reply?” walks you through three honest checks so silence feels calm, not guilty.'),
      actions: [
        { label: L(['Check if I need to reply', 'Verificar se devo responder', 'Checar se devo responder', 'Vérifier si je dois répondre', 'Ver si debo responder']), run: 'tx:check:silence', primary: true },
        { label: t('30-second grounding pause'), run: 'tx:ground:0' },
      ],
    };
  }
  if (/\b(?:are you ai|use ai|chatgpt|llm|openai|gemini|claude|robot|bot|usa ia|inteligencia artificial|utilise l ia)\b/i.test(f)) {
    return {
      text: L(['Vesper uses local rules. In the editor you can separately request an AI rewrite. Only the text you review and submit goes to Cloudflare Workers AI.', 'O Vesper usa regras locais. Só o texto que revês e envias na opção de IA do editor segue para o Cloudflare Workers AI.', 'Vesper usa regras locais. Só o texto que você revisa e envia na opção de IA do editor vai para o Cloudflare Workers AI.', 'Vesper fonctionne en local. Seul le texte que tu vérifies et envoies via l’option IA de l’éditeur est transmis à Cloudflare Workers AI.', 'Vesper usa reglas locales. Solo el texto que revisas y envías en la opción de IA del editor va a Cloudflare Workers AI.']),
      actions: [
        { label: t('Browse all topics'), run: 'preset:topics', primary: true },
        { label: t('Read the research'), run: 'go:/research/' },
      ],
    };
  }
  if (/\b(?:privacy|private|data|save|store|server|track|free|paywall|price|cost|subscription|privac|prive|privad|dados|datos|donnees|gratis|gratuit)\b/i.test(f) && !/\b(?:dinner|bill|trip|split|my friend|my boss|my cousin|photo|boyfriend|girlfriend|she said|i can|i am free|i want)\b/i.test(f)) {
    return {
      text: L(['The free editor runs on your device by default. Only text you submit for an AI rewrite goes to Cloudflare Workers AI. A saved reply stays in this browser for up to 24 hours. You can erase it from Home.','O editor é gratuito e local. Só o texto enviado para a opção de IA segue para o Cloudflare Workers AI. Uma resposta guardada fica até 24 horas neste navegador. Podes apagá-la no início.','O editor é gratuito e local. Só o texto enviado para a opção de IA vai para o Cloudflare Workers AI. Uma resposta salva fica até 24 horas neste navegador. Você pode apagar no início.','L’éditeur est gratuit et local. Seul le texte soumis pour une reformulation IA est envoyé à Cloudflare Workers AI. Une réponse enregistrée reste accessible 24 h dans ce navigateur. Efface-la depuis l’accueil.','El editor es gratuito y local. Solo el texto enviado para una versión con IA va a Cloudflare Workers AI. Una respuesta guardada queda disponible 24 h en este navegador. Puedes borrarla en Inicio.']),
      actions: [{ label: t('Write a clearer message'), run: 'act:open-drafter', primary: true }],
    };
  }
  if (/\b(?:install|app store|google play|home screen|offline|pwa|instalar|installer|tela inicial)\b/i.test(f)) {
    return {
      text: t('You can add Venus in Drafts right to your Home Screen like a native app: tap Share → Add to Home Screen on iPhone Safari, or the browser menu → Install app on Android Chrome.'),
      actions: [{ label: t('Browse all topics'), run: 'preset:topics', primary: true }],
    };
  }
  if (/^(?:artwork|photos?|pictures?|credits|source|photographer|imagem|imagens|fotos|creditos)$|\b(?:artwork credits|image credits|photo credits|credits page|who took (?:the|these) photos|photos on (?:this|the) (?:site|app)|créditos das imagens|crédits photo|créditos de las fotos)\b/i.test(f)) {
    return {
      text: t('Every photograph in Venus in Drafts is a credited real-world photograph, with all attributions kept together on one clean Artwork & Credits page.'),
      actions: [{ label: t('Open Artwork & Credits'), run: 'go:/artwork/', primary: true }],
    };
  }
  if (/\b(?:research|science|psychology|evidence|why does this work|pesquisa|investigacao|recherche|investigacion|psicologia)\b/i.test(f)) {
    return {
      text: t('The Research page unpacks why brief wording, pausing before texting, and pre-deciding a self-controlled fallback quiet the overthinking loop.'),
      actions: [{ label: t('Open Research'), run: 'go:/research/', primary: true }],
    };
  }
  if (/\b(?:do i need to reply|should i reply|not reply|dont reply|don t reply|silence|ghost|pause|space|overthink|10:30|11\s*pm|late night|responder|repondre)\b/i.test(f)) {
    return {
      text: t('If nobody is actually waiting on a plan, you’re allowed to pause. “Do I need to reply?” walks you through three honest checks so silence feels calm, not guilty.'),
      actions: [
        { label: t('Open “Do I need to reply?”'), run: 'tx:check:0', primary: true },
        { label: t('Say no cleanly'), run: 'tx:bound:decline' },
      ],
    };
  }
  if (/\b(?:4[- ]sign|four[- ]sign|core|balance|exterior|astrolog|zodiac|sign map|birthday|horoscope|astral iv|signo|signe|aniversario|cumpleanos|naissance)\b/i.test(f) && !/\b(?:birthday dinner|jantar de aniversario|diner d anniversaire|cena de cumpleanos)\b/i.test(f)) {
    return {
      text: t('The four-sign map isn’t fortune-telling—it’s a practical lens: Core is your motive, two Balance signs test benefit vs. real limits, and Exterior is how your text lands from their side. Drop a birthday (like “Oct 14”) to see yours right now!'),
      actions: [
        { label: L(['Explore 12 patterns here', 'Explorar os 12 padrões aqui', 'Explorar os 12 padrões aqui', 'Explorer les 12 schémas ici', 'Explorar los 12 patrones aquí']), run: 'tx:pattern:0', primary: true },
        { label: t('Explore your sign map'), run: 'go:/#map' },
        { label: t('Read the 12 portraits'), run: 'go:/signs/' },
      ],
    };
  }
  if (/\b(?:chores?|dishes|laundry|housework|washing up|tareas domésticas|tâches ménagères|tarefas domésticas|tareas domesticas|taches menageres|tarefas domesticas|menage)\b/i.test(f)) {
    return {
      text: t('If you’re still sending reminders, the chores aren’t truly shared. In Planner → Chores, you can pick “They won’t take turns” for a boundary you control yourself.'),
      actions: [
        { label: L(['Build chores boundary here', 'Criar limite de tarefas aqui', 'Montar limite de tarefas aqui', 'Poser ma limite ici', 'Crear límite de tareas aquí']), run: 'tx:bound:chores', primary: true },
        { label: t('Open Chores planner'), run: 'go:/plan/#chores' },
      ],
    };
  }
  if (/\b(?:trust|sorry|apolog|repair|hurt|secret|confian|desculp|excuse|perdon)\b/i.test(f) && !/\b(?:joke|piada|blague|broma)\b/i.test(f)) {
    return {
      text: t('Real repair names what you did, owns the impact without excuses, states one step you control, and leaves them free to answer on their own timeline.'),
      actions: [
        { label: L(['Start trust repair here', 'Iniciar reparação aqui', 'Iniciar reparo aqui', 'Réparer ici pas à pas', 'Iniciar reparación aquí']), run: 'tx:repair:0', primary: true },
        { label: t('Open Repairing Trust'), run: 'go:/plan/#trust' },
      ],
    };
  }
  if (/\b(?:locker|casebook|case|exercise|practice|quiz|hint|walk me through|next step|exercicio|exercice|ejercicio)\b/i.test(f)) {
    const onPlan = ctx.kind.startsWith('plan-');
    const onLocker = ctx.kind === 'casebook-locker';
    return {
      text: t('Every exercise trains one skill: pausing when a single new fact shifts what’s fair. Start with The Last Locker (30 seconds) or let me walk you through the exercise right here.'),
      actions: [
        { label: L(['Play The Last Locker here', 'Jogar “O Último Cacifo” aqui', 'Jogar “O Último Armário” aqui', 'Jouer « Le dernier casier » ici', 'Jugar “La última taquilla” aquí']), run: 'tx:rehearse:locker:0', primary: true },
        ...(onPlan
          ? [{ label: t('Walk me through this'), run: 'act:coach-plan' }]
          : onLocker
            ? [{ label: t('Focus The Last Locker'), run: 'act:focus-locker' }]
            : ctx.hasExercise
              ? [{ label: t('Jump to the exercise'), run: 'act:jump-exercise' }]
              : []),
        ...(ctx.hasRecall ? [{ label: t('Start closed-book practice'), run: 'act:open-recall' }] : []),
        { label: L(['More 30s rehearsals', 'Mais ensaios de 30s', 'Mais ensaios de 30s', 'Autres mises en situation', 'Más ensayos de 30 s']), run: 'tx:rehearse:0' },
      ],
    };
  }

  // ── 5b. CONSTRAINT-BEARING FREEFORM NOTES & META-QUESTIONS ("How do I tell my mom I can't host Thanksgiving...") ──
  const freeformDraft = tryInlineDraftFromNotes(input);
  if (freeformDraft) {
    return freeformDraft;
  }

  // ── 6. COMPLETE PRESET ESSAY & REAL-LIFE SITUATION ROUTER (All 35+ verified slugs!) ──
  const guideRehearsalMap: Record<string, string> = {
    '/sharing-costs/': 'tx:rehearse:dinner:0',
    '/maras-ledger-and-idris-tape/': 'tx:rehearse:dinner:0',
    '/the-quietest-person-already-decided/': 'tx:rehearse:group:0',
    '/family-on-call/': 'tx:rehearse:family:0',
    '/scorpio-exterior/': 'tx:rehearse:short:0',
    '/invisible-work/': 'tx:bound:chores',
    '/disagree-without-leaving-it-open/': 'tx:bound:decline',
    '/how-to-take-an-l-with-dignity/': 'tx:repair:1:joke',
    '/weighing-two-perspectives/': 'tx:decide:1:two',
    '/the-120-degree-shift/': 'tx:bound:cap:scope',
  };
  for (const guide of PRESET_GUIDES) {
    if (guide.keywords.test(f)) {
      const inBubbleRun = guideRehearsalMap[guide.route];
      return {
        text: t(guide.reply),
        actions: [
          ...(inBubbleRun
            ? [{ label: L(['Practice this right here', 'Praticar isto aqui', 'Praticar isso aqui', 'Pratiquer ici maintenant', 'Practicar esto aquí']), run: inBubbleRun, primary: true }]
            : []),
          { label: t(guide.label), run: `go:${guide.route}`, primary: !inBubbleRun },
          ...(guide.secondary ? [{ label: t(guide.secondary.label), run: guide.secondary.run }] : []),
          { label: t('Write a clearer message'), run: 'tx:draft:0' },
        ],
      };
    }
  }

  // ── 6b. Broad boundary / planner / drafting intents ──
  if (/\b(?:say no|decline|refus|push\s*back|boundary|boundaries|limit|slack|workplace|after hours|boss|overcommit|dizer nao|decir que no|dire non|limite)\b/i.test(f)) {
    return {
      text: t('A clean no works best in one calm sentence without a list of excuses. If they push back, repeat your limit once and move to a next step you control yourself.'),
      actions: [
        { label: t('Say no to a request'), run: 'tx:bound:decline', primary: true },
        { label: t('Set a work boundary'), run: 'tx:bound:capacity' },
        { label: L(['Handle pushback', 'Lidar com insistência', 'Lidar com insistência', 'Gérer l’insistance', 'Manejar insistencia']), run: 'tx:bound:pushback' },
      ],
    };
  }
  if (/\b(?:plan|decide|decision|fallback|option|tradeoff|decis|plano|planifier|event|party|wedding)\b/i.test(f)) {
    const isEvent = /\b(?:event|party|wedding|festa|evento|fete)\b/i.test(f);
    return {
      text: t('In Planner, compare Option A against Option B (or waiting), check what helps vs. what fits your week, and add a self-controlled fallback in case they say no.'),
      actions: [
        { label: isEvent ? t('Plan an event boundary') : L(['Untangle choice right here', 'Destrinçar escolha aqui', 'Desembaraçar escolha aqui', 'Démêler ce choix ici', 'Aclarar decisión aquí']), run: isEvent ? 'tx:bound:event' : 'tx:decide:0', primary: true },
        { label: t('Open Planner'), run: isEvent ? 'go:/plan/#event' : 'go:/plan/' },
      ],
    };
  }
  if (/\b(?:draft|write|text|message|reply|rascunho|mensagem|escrever|ecrire|redactar|escribir)\b/i.test(f)) {
    return {
      text: t('Ready whenever you are—paste your rough third-person notes right below and I’ll turn them into one clean first-person text right here, or pick a starter template.'),
      actions: [
        { label: t('Write a clearer message'), run: 'tx:draft:0', primary: true },
        { label: L(['Decline dinner template', 'Modelo recusar jantar', 'Modelo recusar jantar', 'Modèle décliner dîner', 'Plantilla declinar cena']), run: 'tx:draft:tpl:dinner' },
      ],
    };
  }

  // ── 7. ZERO DEAD ENDS: Full In-Bubble Therapy Studio + Library Search Fallback ──
  if(input.split(/\s+/).length>6) return {
    text:L(['I’m not sure what you want them to hear. What would you like to ask for, or what do you want to explain?', 'O que queres pedir ou explicar à outra pessoa?', 'O que você gostaria de pedir ou explicar à outra pessoa?', 'Que voudrais-tu demander ou expliquer à cette personne ?', '¿Qué te gustaría pedirle o explicarle a esa persona?']),
    actions:[{label:t('Write a clearer message'),run:'act:compose-notes'},{label:t('Open “Do I need to reply?”'),run:'tx:check:0'}]
  };
  const cleanSearch = input.slice(0, 60);
  return {
    text: localText('You can draft a reply here or search the journal for “{query}”.','Podes escrever aqui ou procurar «{query}» no diário.','Você pode escrever aqui ou buscar “{query}” no diário.','Tu peux écrire ici ou chercher « {query} » dans le journal.','Puedes escribir aquí o buscar «{query}» en el diario.').replace('{query}', cleanSearch),
    actions: [
      { label: L(STUDIO_UI.studioMenu), run: 'tx:menu', primary: true },
      { label: t('Write a clearer message'), run: 'tx:draft:0' },
      { label: t('Search Library for this'), run: `act:search:${cleanSearch}` },
    ],
  };
}
