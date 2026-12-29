import { t } from '../src/locale';
import { unsafeRecipientDraft } from './message-roles';
import { messageDraft } from './reply';
import { localText } from './intent';
import {
  APP_LANGUAGE_LABELS,
  APP_LOCALES,
  L,
  STUDIO_DECK,
  STUDIO_UI,
  answerAvatarQuery,
  getContextBrief,
  getGroundingSteps,
  getOnboardingSteps,
  getPresetTopicsMenu,
  getTherapyStudioMenu,
  runTherapyCommand,
  summarizeCurrentPage,
  tryInlineDraftFromNotes,
  type AppLocale,
  type AuraId,
  type AvatarAction,
  type AvatarConfig,
  type AvatarReply,
  type HairColorId,
  type HairStyleId,
  type OrbFormId,
  type PageContext,
  type QuickTabId,
  type SkinToneId,
  type StyleId,
} from './avatar-brain';

export {
  APP_LANGUAGE_LABELS,
  APP_LOCALES,
  L,
  STUDIO_DECK,
  STUDIO_UI,
  answerAvatarQuery,
  getContextBrief,
  getGroundingSteps,
  getOnboardingSteps,
  getPresetTopicsMenu,
  getTherapyStudioMenu,
  runTherapyCommand,
  summarizeCurrentPage,
  tryInlineDraftFromNotes,
  type AppLocale,
  type AuraId,
  type AvatarAction,
  type AvatarConfig,
  type AvatarReply,
  type HairColorId,
  type HairStyleId,
  type OrbFormId,
  type PageContext,
  type QuickTabId,
  type SkinToneId,
  type StyleId,
};

const STORAGE_KEY = 'venus.avatar.v2';
const LEGACY_STORAGE_KEY = 'venus.avatar.v1';

export const DEFAULT_CONFIG: AvatarConfig = {
  name: 'Vesper',
  form: 'sculpted',
  skin: 'caramel',
  hair: 'waves',
  hairColor: 'ink',
  aura: 'rose',
  style: 'warm',
  voiceEnabled: false,
  voiceName: '',
  pitch: 1.01,
  rate: 0.96,
  onboarded: false,
};

export const NAME_PRESETS = ['Vesper', 'Cleo', 'Nadia', 'Sora', 'Lina'] as const;

export const SKIN_PALETTES: Record<
  SkinToneId,
  { hi: string; base: string; shade: string; deep: string; blush: string; lipTop: string; lipBot: string; iris: string; label: string }
> = {
  espresso: {
    hi: '#8b5b43', base: '#623c2a', shade: '#412417', deep: '#29140b',
    blush: '#9c4b42', lipTop: '#753334', lipBot: '#944849', iris: '#5d3a24', label: 'Deep Espresso',
  },
  chestnut: {
    hi: '#b57b5b', base: '#8c573c', shade: '#633924', deep: '#422214',
    blush: '#be6254', lipTop: '#8d3f44', lipBot: '#ad585b', iris: '#6b4228', label: 'Rich Chestnut',
  },
  caramel: {
    hi: '#dba074', base: '#ba7d53', shade: '#8a5534', deep: '#5c341d',
    blush: '#dc7c6d', lipTop: '#9e4750', lipBot: '#be626a', iris: '#754b2c', label: 'Warm Caramel',
  },
  olive: {
    hi: '#ecc29c', base: '#d39f76', shade: '#a2714d', deep: '#70492e',
    blush: '#e38a7c', lipTop: '#ab535c', lipBot: '#ca6f77', iris: '#6b4c2d', label: 'Golden Olive',
  },
  warm: {
    hi: '#f7dac0', base: '#e5bc98', shade: '#b98d69', deep: '#875f40',
    blush: '#ec9a90', lipTop: '#b7606a', lipBot: '#d47c85', iris: '#5c6a4a', label: 'Warm Beige',
  },
  porcelain: {
    hi: '#fff1e8', base: '#f2d6c4', shade: '#caa48d', deep: '#96725c',
    blush: '#f1a7a1', lipTop: '#be6c76', lipBot: '#da8a93', iris: '#557188', label: 'Soft Ivory',
  },
};

export const HAIR_COLORS: Record<HairColorId, { hi: string; base: string; deep: string; label: string }> = {
  ink: { hi: '#4b3b66', base: '#1e162b', deep: '#0e0917', label: 'Midnight' },
  espresso: { hi: '#784e3d', base: '#3d241b', deep: '#20110c', label: 'Espresso' },
  auburn: { hi: '#c9684b', base: '#7d3324', deep: '#471910', label: 'Auburn' },
  honey: { hi: '#f1cb88', base: '#b6813e', deep: '#6e491c', label: 'Honey' },
};

export const HAIR_STYLES: Record<HairStyleId, string> = {
  waves: 'Waves',
  locs: 'Locs',
  afro: 'Afro',
  bob: 'Bob',
  crown: 'Braids',
};

export const AURA_PALETTES: Record<
  AuraId,
  { hi: string; top: string; mid: string; deep: string; rim: string; glow: string; collarTop: string; collarDeep: string; label: string }
> = {
  rose: {
    hi: '#f26a9c', top: '#c43165', mid: '#63143b', deep: '#1e0617',
    rim: '#ffe49e', glow: 'rgba(218, 72, 118, 0.46)', collarTop: '#6b1c43', collarDeep: '#2e091c', label: 'Velvet Rose',
  },
  iris: {
    hi: '#b487ff', top: '#814fd4', mid: '#351f6e', deep: '#13092b',
    rim: '#ffe499', glow: 'rgba(138, 86, 219, 0.46)', collarTop: '#4a2b8f', collarDeep: '#1d0f42', label: 'Amethyst',
  },
  garden: {
    hi: '#45cfa8', top: '#179b7e', mid: '#0b4b48', deep: '#051d21',
    rim: '#ffeb9a', glow: 'rgba(23, 155, 126, 0.44)', collarTop: '#14665c', collarDeep: '#072b29', label: 'Garden',
  },
  lagoon: {
    hi: '#64bcf0', top: '#2b86bd', mid: '#123e63', deep: '#07172b',
    rim: '#aceedb', glow: 'rgba(43, 134, 189, 0.46)', collarTop: '#1a5682', collarDeep: '#09233b', label: 'Lagoon',
  },
};

export function loadAvatarConfig(): AvatarConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AvatarConfig>;
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 24) : DEFAULT_CONFIG.name,
      form: parsed.form === 'crystal' || parsed.form === 'sculpted' ? parsed.form : DEFAULT_CONFIG.form,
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

/**
 * True 3D Volumetric Crystal-Glass Sphere Avatar SVG.
 * Supports two sculptural forms:
 * - 'sculpted': Multi-lit studio porcelain portrait (key light + aura rim light + cast shadows + glossy irises + graceful sculpted lips)
 * - 'crystal': Pure 3D iridescent celestial crystal sphere with luminous core, expressive crescent-gem eyes & harmonic voice ribbon
 * Both are sealed inside a refractive convex glass dome with upper specular arc, bottom caustic bounce, and Fresnel depth rim.
 */
export function renderAvatarSvg(cfg: AvatarConfig, idSuffix = 'orb'): string {
  const skin = SKIN_PALETTES[cfg.skin];
  const hair = HAIR_COLORS[cfg.hairColor];
  const aura = AURA_PALETTES[cfg.aura];
  const p = `va-${idSuffix}`;

  const domeOverlay = `
    <!-- 3D Spherical Fresnel depth edge -->
    <circle cx="60" cy="60" r="56.5" fill="url(#${p}-fresnel)"/>
    <!-- Bottom caustic rim bounce inside crystal dome -->
    <path d="M24 92 C38 112, 82 112, 96 92 C82 104, 38 104, 24 92 Z" fill="url(#${p}-caustic)" opacity="0.62"/>
    <!-- Curved upper-left convex crystal specular reflection -->
    <path d="M20 44 C24 19, 51 9, 77 15 C61 17, 36 27, 25 48 C22 50, 19 48, 20 44 Z" fill="url(#${p}-glass)" opacity="0.72"/>
    <ellipse cx="38" cy="21" rx="9" ry="3.6" transform="rotate(-24 38 21)" fill="#ffffff" opacity="0.34"/>
  `;

  if (cfg.form === 'crystal') {
    return `<svg class="va-face-svg va-form-crystal" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${p}-bg" cx="34%" cy="24%" r="76%">
          <stop offset="0%" stop-color="${aura.hi}"/>
          <stop offset="42%" stop-color="${aura.top}"/>
          <stop offset="76%" stop-color="${aura.mid}"/>
          <stop offset="100%" stop-color="${aura.deep}"/>
        </radialGradient>
        <radialGradient id="${p}-core" cx="38%" cy="32%" r="62%">
          <stop offset="0%" stop-color="#fffdf8"/>
          <stop offset="32%" stop-color="${aura.rim}"/>
          <stop offset="72%" stop-color="${aura.hi}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${aura.mid}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${p}-fresnel" cx="50%" cy="50%" r="52%">
          <stop offset="68%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="92%" stop-color="${aura.deep}" stop-opacity="0.46"/>
          <stop offset="100%" stop-color="#05010d" stop-opacity="0.76"/>
        </radialGradient>
        <linearGradient id="${p}-glass" x1="15%" y1="0%" x2="72%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/>
          <stop offset="55%" stop-color="#ffffff" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${p}-caustic" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${aura.rim}" stop-opacity="0"/>
          <stop offset="50%" stop-color="${aura.rim}" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="${aura.rim}" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="${p}-clip"><circle cx="60" cy="60" r="56.5"/></clipPath>
      </defs>
      <circle cx="60" cy="60" r="57.5" fill="url(#${p}-bg)"/>
      <g clip-path="url(#${p}-clip)">
        <!-- Volumetric internal celestial bands -->
        <ellipse cx="66" cy="70" rx="42" ry="26" transform="rotate(-18 66 70)" fill="${aura.hi}" opacity="0.22"/>
        <circle cx="54" cy="54" r="35" fill="url(#${p}-core)" opacity="0.52"/>
        <!-- Sculpted tilted golden orbital latitude rings -->
        <ellipse cx="60" cy="62" rx="45" ry="15" transform="rotate(-16 60 62)" fill="none" stroke="${aura.rim}" stroke-width="1.35" opacity="0.55"/>
        <ellipse cx="60" cy="60" rx="34" ry="34" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.22"/>
        <!-- Sculpted 3D inner pearl core -->
        <circle cx="60" cy="59" r="24" fill="url(#${p}-bg)" stroke="${aura.rim}" stroke-width="1.25" opacity="0.94"/>
        <circle cx="53" cy="51" r="15" fill="url(#${p}-core)" opacity="0.46"/>
        <!-- Serene sculpted oval eyes -->
        <g class="va-eyes">
          <ellipse cx="50.5" cy="55.5" rx="2.9" ry="3.8" fill="#fffdf7"/>
          <ellipse cx="69.5" cy="55.5" rx="2.9" ry="3.8" fill="#fffdf7"/>
        </g>
        <!-- Serene luminous golden voice-arc at rest -->
        <path class="va-mouth-rest" d="M51.5 68.5 Q60 73.2 68.5 68.5" fill="none" stroke="${aura.rim}" stroke-width="2.1" stroke-linecap="round"/>
        <!-- Fluid golden acoustic ribbon when speaking -->
        <g class="va-mouth-talk">
          <path d="M44 69.5 Q52 63, 60 69.5 T76 69.5" fill="none" stroke="${aura.rim}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M47 73.2 Q54 77.5, 60 73.2 T73 73.2" fill="none" stroke="#fff9ea" stroke-width="1.55" stroke-linecap="round" opacity="0.88"/>
        </g>
        ${domeOverlay}
      </g>
      <circle cx="60" cy="60" r="56.5" fill="none" stroke="${aura.rim}" stroke-width="1.6" opacity="0.72"/>
    </svg>`;
  }

  // Mode A: 3D Volumetric Sculpted Porcelain Portrait inside Crystal Sphere
  const backHair: Record<HairStyleId, string> = {
    waves: `<path d="M18 70 C15 41, 29 14, 60 14 C91 14, 105 41, 102 70 C99 91, 91 103, 87 114 L33 114 C29 103, 21 91, 18 70 Z" fill="url(#${p}-hair-deep)"/>
      <path d="M23 68 C21 43, 33 19, 60 19 C87 19, 99 43, 97 68 C95 86, 89 98, 85 110 L35 110 C31 98, 25 86, 23 68 Z" fill="url(#${p}-hair)"/>`,
    locs: `<g fill="url(#${p}-hair-deep)">
      <ellipse cx="60" cy="39" rx="38" ry="27"/>
      <rect x="21" y="42" width="12" height="64" rx="6"/>
      <rect x="31" y="46" width="12" height="64" rx="6"/>
      <rect x="77" y="46" width="12" height="64" rx="6"/>
      <rect x="87" y="42" width="12" height="64" rx="6"/>
    </g>
    <g fill="url(#${p}-hair)">
      <ellipse cx="60" cy="37" rx="35" ry="24"/>
      <rect x="23" y="43" width="9" height="60" rx="4.5"/>
      <rect x="33" y="47" width="9" height="60" rx="4.5"/>
      <rect x="78" y="47" width="9" height="60" rx="4.5"/>
      <rect x="88" y="43" width="9" height="60" rx="4.5"/>
    </g>`,
    afro: `<g fill="url(#${p}-hair-deep)">
      <circle cx="60" cy="45" r="42"/>
      <circle cx="31" cy="34" r="17"/>
      <circle cx="89" cy="34" r="17"/>
      <circle cx="60" cy="19" r="19"/>
    </g>
    <g fill="url(#${p}-hair)">
      <circle cx="58" cy="43" r="38"/>
      <circle cx="33" cy="32" r="14"/>
      <circle cx="86" cy="33" r="14"/>
      <circle cx="58" cy="19" r="16"/>
    </g>`,
    bob: `<path d="M21 61 C20 33, 34 15, 60 15 C86 15, 100 33, 99 61 C99 78, 90 88, 79 90 L41 90 C30 88, 21 78, 21 61 Z" fill="url(#${p}-hair-deep)"/>
      <path d="M24 60 C23 35, 36 18, 60 18 C84 18, 97 35, 96 60 C96 75, 88 84, 78 86 L42 86 C32 84, 24 75, 24 60 Z" fill="url(#${p}-hair)"/>`,
    crown: `<g fill="url(#${p}-hair-deep)">
      <circle cx="60" cy="23" r="18"/>
      <ellipse cx="60" cy="48" rx="35" ry="29"/>
    </g>
    <g fill="url(#${p}-hair)">
      <circle cx="59" cy="22" r="15.5"/>
      <ellipse cx="59" cy="47" rx="32" ry="26"/>
      <path d="M30 37 C42 25, 78 25, 90 37" stroke="${aura.rim}" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.88"/>
    </g>`,
  };

  const frontHair: Record<HairStyleId, string> = {
    waves: `<path d="M33 48 C35 28, 52 22, 67 24 C81 26, 88 36, 88 49 C81 39, 70 35, 57 36 C45 37, 38 42, 33 48 Z" fill="url(#${p}-hair)"/>
      <path d="M38 35 C47 26, 65 25, 76 31" fill="none" stroke="${hair.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.52"/>`,
    locs: `<path d="M34 46 C38 28, 51 23, 60 23 C69 23, 82 28, 86 46 C78 36, 69 33, 60 33 C51 33, 42 36, 34 46 Z" fill="url(#${p}-hair)"/>
      <path d="M40 31 C49 25, 71 25, 80 31" fill="none" stroke="${hair.hi}" stroke-width="2.3" stroke-linecap="round" opacity="0.48"/>`,
    afro: `<path d="M34 46 C40 31, 51 27, 60 27 C69 27, 80 31, 86 46 C78 37, 69 35, 60 35 C51 35, 42 37, 34 46 Z" fill="url(#${p}-hair)"/>
      <path d="M38 25 C49 18, 69 18, 79 25" fill="none" stroke="${hair.hi}" stroke-width="3" stroke-linecap="round" opacity="0.42"/>`,
    bob: `<path d="M32 50 C34 28, 49 22, 63 23 C78 24, 87 33, 88 50 C81 40, 72 35, 61 35 C49 36, 39 41, 32 50 Z" fill="url(#${p}-hair)"/>
      <path d="M37 35 C48 25, 66 25, 78 32" fill="none" stroke="${hair.hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.54"/>`,
    crown: `<path d="M34 47 C39 30, 51 26, 60 26 C69 26, 81 30, 86 47 C77 37, 68 34, 60 34 C52 34, 43 37, 34 47 Z" fill="url(#${p}-hair)"/>
      <path d="M45 18 C54 13, 66 13, 73 18" fill="none" stroke="${hair.hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.52"/>`,
  };

  return `<svg class="va-face-svg va-form-sculpted" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${p}-bg" cx="32%" cy="22%" r="78%">
        <stop offset="0%" stop-color="${aura.hi}"/>
        <stop offset="38%" stop-color="${aura.top}"/>
        <stop offset="72%" stop-color="${aura.mid}"/>
        <stop offset="100%" stop-color="${aura.deep}"/>
      </radialGradient>
      <radialGradient id="${p}-skin" cx="36%" cy="32%" r="66%">
        <stop offset="0%" stop-color="${skin.hi}"/>
        <stop offset="52%" stop-color="${skin.base}"/>
        <stop offset="86%" stop-color="${skin.shade}"/>
        <stop offset="100%" stop-color="${skin.deep}"/>
      </radialGradient>
      <linearGradient id="${p}-neck" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="${skin.deep}"/>
        <stop offset="38%" stop-color="${skin.shade}"/>
        <stop offset="100%" stop-color="${skin.base}"/>
      </linearGradient>
      <linearGradient id="${p}-rim" x1="0%" y1="20%" x2="100%" y2="80%">
        <stop offset="0%" stop-color="${aura.rim}" stop-opacity="0"/>
        <stop offset="72%" stop-color="${aura.rim}" stop-opacity="0"/>
        <stop offset="100%" stop-color="${aura.rim}" stop-opacity="0.48"/>
      </linearGradient>
      <radialGradient id="${p}-hair" cx="35%" cy="22%" r="72%">
        <stop offset="0%" stop-color="${hair.hi}"/>
        <stop offset="48%" stop-color="${hair.base}"/>
        <stop offset="100%" stop-color="${hair.deep}"/>
      </radialGradient>
      <linearGradient id="${p}-hair-deep" x1="25%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="${hair.base}"/>
        <stop offset="100%" stop-color="${hair.deep}"/>
      </linearGradient>
      <linearGradient id="${p}-collar" x1="25%" y1="0%" x2="75%" y2="100%">
        <stop offset="0%" stop-color="${aura.collarTop}"/>
        <stop offset="100%" stop-color="${aura.collarDeep}"/>
      </linearGradient>
      <radialGradient id="${p}-iris" cx="42%" cy="62%" r="58%">
        <stop offset="0%" stop-color="${skin.iris}"/>
        <stop offset="68%" stop-color="#22131c"/>
        <stop offset="100%" stop-color="#0f0714"/>
      </radialGradient>
      <linearGradient id="${p}-sclera" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#d8cbd6"/>
        <stop offset="34%" stop-color="#fcf8f5"/>
        <stop offset="100%" stop-color="#f3ebe8"/>
      </linearGradient>
      <radialGradient id="${p}-fresnel" cx="50%" cy="50%" r="52%">
        <stop offset="70%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="93%" stop-color="${aura.deep}" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#05010d" stop-opacity="0.72"/>
      </radialGradient>
      <linearGradient id="${p}-glass" x1="15%" y1="0%" x2="72%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.76"/>
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${p}-caustic" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${aura.rim}" stop-opacity="0"/>
        <stop offset="50%" stop-color="${aura.rim}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="${aura.rim}" stop-opacity="0"/>
      </linearGradient>
      <filter id="${p}-soft" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="2.2"/>
      </filter>
      <clipPath id="${p}-clip"><circle cx="60" cy="60" r="56.5"/></clipPath>
    </defs>

    <circle cx="60" cy="60" r="57.5" fill="url(#${p}-bg)"/>
    <g clip-path="url(#${p}-clip)">
      <!-- Atmospheric depth bokeh & celestial meridian -->
      <circle cx="88" cy="28" r="14" fill="${aura.hi}" opacity="0.22" filter="url(#${p}-soft)"/>
      <ellipse cx="60" cy="64" rx="52" ry="18" transform="rotate(-14 60 64)" fill="none" stroke="${aura.rim}" stroke-width="0.8" opacity="0.22"/>
      <circle cx="91" cy="24" r="1.6" fill="${aura.rim}" opacity="0.82"/>
      <circle cx="24" cy="31" r="1.2" fill="#fffaf0" opacity="0.65"/>

      ${backHair[cfg.hair]}

      <!-- Sculpted 3D draped shoulders & champagne pearl clasp -->
      <path d="M18 122 C21 96, 38 87, 60 87 C82 87, 99 96, 102 122 Z" fill="url(#${p}-collar)"/>
      <path d="M44 89 Q60 101 76 89" fill="none" stroke="${aura.rim}" stroke-width="1.6" opacity="0.78"/>
      <circle cx="60" cy="96.5" r="2.2" fill="${aura.rim}"/>

      <!-- Sculpted neck with realistic cast chin shadow -->
      <rect x="51.5" y="75" width="17" height="20" rx="7.5" fill="url(#${p}-neck)"/>
      <ellipse cx="60" cy="83.5" rx="9" ry="4" fill="${skin.deep}" opacity="0.46" filter="url(#${p}-soft)"/>

      <!-- Ears + metallic 3D pearl studs -->
      <ellipse cx="36" cy="59.5" rx="4.4" ry="6" fill="${skin.shade}"/>
      <ellipse cx="84" cy="59.5" rx="4.4" ry="6" fill="${skin.shade}"/>
      <circle cx="35.3" cy="64.8" r="2.2" fill="${aura.rim}"/>
      <circle cx="84.7" cy="64.8" r="2.2" fill="${aura.rim}"/>

      <!-- 3D Studio-Lit Sculpted Face + Warm Aura Rim Reflection -->
      <path d="M36 53 C36 36, 46 28, 60 28 C74 28, 84 36, 84 53 C84 71, 72.5 84, 60 84 C47.5 84, 36 71, 36 53 Z" fill="url(#${p}-skin)"/>
      <path d="M36 53 C36 36, 46 28, 60 28 C74 28, 84 36, 84 53 C84 71, 72.5 84, 60 84 C47.5 84, 36 71, 36 53 Z" fill="url(#${p}-rim)"/>

      <!-- Soft blurred forehead hairline shadow & cheek sculptural warmth -->
      <path d="M37 44 C45 34, 75 34, 83 44" fill="none" stroke="${skin.deep}" stroke-width="4" opacity="0.22" filter="url(#${p}-soft)"/>
      <ellipse cx="45" cy="64.5" rx="6.8" ry="3.8" fill="${skin.blush}" opacity="0.34" filter="url(#${p}-soft)"/>
      <ellipse cx="75" cy="64.5" rx="6.8" ry="3.8" fill="${skin.blush}" opacity="0.34" filter="url(#${p}-soft)"/>
      <!-- Subtle cheekbone & nose-bridge pearl key highlights -->
      <ellipse cx="45" cy="61.5" rx="3.8" ry="1.6" fill="#fff8f2" opacity="0.22" filter="url(#${p}-soft)"/>
      <ellipse cx="74" cy="61.5" rx="3.4" ry="1.4" fill="${aura.rim}" opacity="0.20" filter="url(#${p}-soft)"/>
      <path d="M59.2 54.5 L59.4 62.5" stroke="#fff8f2" stroke-width="1.6" stroke-linecap="round" opacity="0.26"/>
      <path d="M57.6 64.2 Q60 65.8 62.4 64.2" fill="none" stroke="${skin.deep}" stroke-width="1.2" stroke-linecap="round" opacity="0.36"/>

      ${frontHair[cfg.hair]}

      <!-- Sculpted soft brows & upper eyelid creases -->
      <path d="M42.2 48.6 Q48.5 45.6 54.4 48.2" fill="none" stroke="${hair.deep}" stroke-width="2.1" stroke-linecap="round" opacity="0.88"/>
      <path d="M65.6 48.2 Q71.5 45.6 77.8 48.6" fill="none" stroke="${hair.deep}" stroke-width="2.1" stroke-linecap="round" opacity="0.88"/>
      <path d="M43.8 52.3 Q48.6 50.2 53.6 52.4" fill="none" stroke="${skin.deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.38"/>
      <path d="M66.4 52.4 Q71.4 50.2 76.2 52.3" fill="none" stroke="${skin.deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.38"/>

      <!-- Soulful 3D Glossy Eyes (sclera shading + radial iris + dual catchlights) -->
      <g class="va-eyes">
        <ellipse cx="48.5" cy="56.2" rx="5.1" ry="3.9" fill="url(#${p}-sclera)"/>
        <ellipse cx="71.5" cy="56.2" rx="5.1" ry="3.9" fill="url(#${p}-sclera)"/>
        <circle cx="48.8" cy="56.2" r="3.2" fill="url(#${p}-iris)"/>
        <circle cx="71.2" cy="56.2" r="3.2" fill="url(#${p}-iris)"/>
        <circle cx="48.8" cy="56.2" r="1.45" fill="#0d0714"/>
        <circle cx="71.2" cy="56.2" r="1.45" fill="#0d0714"/>
        <circle cx="47.5" cy="54.8" r="1.15" fill="#ffffff"/>
        <circle cx="69.9" cy="54.8" r="1.15" fill="#ffffff"/>
        <circle cx="50.1" cy="57.4" r="0.55" fill="${aura.rim}" opacity="0.9"/>
        <circle cx="72.5" cy="57.4" r="0.55" fill="${aura.rim}" opacity="0.9"/>
        <path d="M42.8 55.6 Q48.5 51.3 54.0 55.5" fill="none" stroke="#180d22" stroke-width="1.65" stroke-linecap="round"/>
        <path d="M66.0 55.5 Q71.5 51.3 77.2 55.6" fill="none" stroke="#180d22" stroke-width="1.65" stroke-linecap="round"/>
      </g>

      <!-- Graceful Two-Tone Sculpted Lips (Rest: warm poised smile, NO startled O) -->
      <g class="va-mouth-rest">
        <path d="M53.2 71.0 C55.6 69.2, 58.2 69.5, 60 70.4 C61.8 69.5, 64.4 69.2, 66.8 71.0 C64.2 71.7, 55.8 71.7, 53.2 71.0 Z" fill="${skin.lipTop}"/>
        <path d="M53.5 71.1 C56.2 74.9, 63.8 74.9, 66.5 71.1 C63.6 72.1, 56.4 72.1, 53.5 71.1 Z" fill="${skin.lipBot}"/>
        <ellipse cx="59.4" cy="72.8" rx="2.1" ry="0.7" fill="#ffffff" opacity="0.38"/>
        <path d="M56.5 76.2 Q60 77.3 63.5 76.2" fill="none" stroke="${skin.deep}" stroke-width="0.9" stroke-linecap="round" opacity="0.28"/>
      </g>

      <!-- Graceful Sculpted Speaking Lips + Luminous Acoustic Ribbons (NO startled O) -->
      <g class="va-mouth-talk">
        <path d="M53.0 70.6 C55.6 68.7, 58.2 69.1, 60 69.9 C61.8 69.1, 64.4 68.7, 67.0 70.6 C64.2 71.2, 55.8 71.2, 53.0 70.6 Z" fill="${skin.lipTop}"/>
        <path d="M54.6 70.8 Q60 73.6 65.4 70.8 Q60 72.2 54.6 70.8 Z" fill="#461327"/>
        <path d="M53.6 71.6 C56.2 75.8, 63.8 75.8, 66.4 71.6 C63.4 73.2, 56.6 73.2, 53.6 71.6 Z" fill="${skin.lipBot}"/>
        <path d="M46 76 Q53 79.5, 60 77 T74 76" fill="none" stroke="${aura.rim}" stroke-width="1.35" stroke-linecap="round" opacity="0.75"/>
      </g>

      ${domeOverlay}
    </g>
    <circle cx="60" cy="60" r="56.5" fill="none" stroke="${aura.rim}" stroke-width="1.6" opacity="0.72"/>
  </svg>`;
}

export function detectPageContext(pathname: string, hash: string, doc: Document): PageContext {
  const cleanHash = hash.split('?')[0];
  const spaceLocked = doc.documentElement.classList.contains('keeping-space');
  const openDrafter = doc.querySelector<HTMLDetailsElement>('.replay-panel[open]');
  const openCheck = doc.querySelector<HTMLDetailsElement>('.reply-check[open]');
  const title = doc.querySelector<HTMLElement>('main h1, article h1, h1')?.textContent?.trim() || '';

  if (openDrafter) {
    const draftBox = openDrafter.querySelector<HTMLTextAreaElement>('.reply-area textarea');
    return {
      kind: 'home-drafter',
      title,
      drafterHasDraft: Boolean(draftBox && draftBox.value.trim() && !openDrafter.querySelector('.reply-area')?.hasAttribute('hidden')),
      spaceLocked,
    };
  }
  if (openCheck) {
    return { kind: 'home-check', title, spaceLocked };
  }
  if (pathname === '/plan/' || pathname.startsWith('/plan')) {
    const picker = doc.querySelector<HTMLSelectElement>('#situation');
    const val = picker?.value || cleanHash.slice(1) || 'own';
    if (val === 'decline') return { kind: 'plan-decline', title, spaceLocked };
    if (val === 'chores') return { kind: 'plan-chores', title, spaceLocked };
    if (val === 'capacity') return { kind: 'plan-capacity', title, spaceLocked };
    if (val === 'trust') return { kind: 'plan-trust', title, spaceLocked };
    if (val === 'event') return { kind: 'plan-event', title, spaceLocked };
    return { kind: 'plan-own', title, spaceLocked };
  }
  if (pathname === '/casebook/' || pathname.startsWith('/casebook/')) {
    const sample = doc.getElementById('sample');
    const reviewVisible = !doc.getElementById('locker-review')?.hasAttribute('hidden');
    const factVisible = !doc.getElementById('locker-fact')?.hasAttribute('hidden');
    const lockerStage = reviewVisible ? 'review' : factVisible ? 'draft' : 'choose';
    const inLocker = cleanHash === '#sample' || Boolean(sample && factVisible);
    return { kind: inLocker ? 'casebook-locker' : 'casebook', title, lockerStage, spaceLocked };
  }
  if (pathname === '/signs/') return { kind: 'signs-index', title, spaceLocked };
  if (pathname.startsWith('/signs/')) {
    const sign = doc.querySelector<HTMLElement>('[data-portrait-sign]')?.dataset.portraitSign || pathname.split('/')[2] || '';
    return {
      kind: 'sign-portrait',
      title,
      sign: sign ? sign.charAt(0).toUpperCase() + sign.slice(1) : '',
      hasDrafter: Boolean(doc.querySelector('.replay-panel, .own-reading')),
      spaceLocked,
    };
  }
  if (pathname === '/research/') return { kind: 'research', title, spaceLocked };
  if (pathname === '/artwork/') return { kind: 'artwork', title, spaceLocked };
  if (pathname === '/') {
    if (cleanHash === '#map' || cleanHash === '#reading') {
      const coreSel = doc.querySelector<HTMLSelectElement>('#core');
      return { kind: 'map', title, sign: coreSel?.value || 'Libra', spaceLocked };
    }
    if (cleanHash === '#archive') return { kind: 'archive', title, spaceLocked };
    return { kind: 'home', title, spaceLocked };
  }
  return {
    kind: 'article-exercise',
    title,
    hasExercise: Boolean(doc.getElementById('decision') || doc.querySelector('.own-reading')),
    hasDrafter: Boolean(doc.querySelector('.replay-panel')),
    hasRecall: Boolean(doc.querySelector('.practice-memory')),
    spaceLocked,
  };
}

function bcp47ForLocale(lang: string): string {
  if (lang === 'pt-BR') return 'pt-BR';
  if (lang === 'pt-PT') return 'pt-PT';
  if (lang.startsWith('fr')) return 'fr-FR';
  if (lang.startsWith('es')) return 'es-ES';
  return 'en-US';
}

/** Map a browser TTS voice's BCP-47 tag strictly into one of the 5 hand-selected app locales, or null if outside them. */
export function matchAppLocaleForVoiceLang(voiceLang: string): AppLocale | null {
  const tag = voiceLang.toLowerCase().replace('_', '-');
  if (tag === 'pt-pt' || tag.startsWith('pt-pt-')) return 'pt-PT';
  if (tag === 'pt-br' || tag.startsWith('pt-br-') || tag === 'pt') return 'pt-BR';
  if (tag === 'en' || tag.startsWith('en-')) return 'en';
  if (tag === 'fr' || tag.startsWith('fr-')) return 'fr';
  if (tag === 'es' || tag.startsWith('es-')) return 'es';
  return null;
}

/** Score on-device natural/human TTS voices above flat legacy voices so speech stays strictly private. */
export function scoreVoiceNaturalness(voice: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>): number {
  const n = voice.name.toLowerCase();
  let score = 0;
  if (voice.localService) score += 20;
  if (/\b(?:natural|neural|enhanced|premium|siri)\b/.test(n) && !/\bonline\b/.test(n)) score += 60;
  if (/\b(?:ava|zoe|samantha|nicky|aria|jenny|emma|serena|martha|karen|moira|tessa|francisca|raquel|thalita|denise|amelie|amélie|audrey|vivienne|elvira|lucia|lucía|helena|joana|monica|mónica|paulina)\b/.test(n)) score += 36;
  if (/\b(?:espeak|compact|desktop|david|zira|mark|hortense|paul|pablo|heloisa|sabina|eloquence|albert|bad news|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/.test(n)) score -= 55;
  return score;
}

/**
 * Filter voices STRICTLY to local on-device voices (`localService === true`) in the 5 hand-selected
 * app languages (EN, PT-BR, PT-PT, FR, ES) so user text never leaves the device via cloud TTS.
 */
export function filterAndRankAppVoices<T extends Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>>(
  all: readonly T[],
  activeLang: string,
): T[] {
  const activeLocale: AppLocale = (APP_LOCALES.includes(activeLang as AppLocale) ? activeLang : 'en') as AppLocale;
  const scoped = all.filter((v) => v.localService === true && matchAppLocaleForVoiceLang(v.lang) !== null);
  return [...scoped].sort((a, b) => {
    const la = matchAppLocaleForVoiceLang(a.lang)!;
    const lb = matchAppLocaleForVoiceLang(b.lang)!;
    const rankA = la === activeLocale ? 0 : la.slice(0, 2) === activeLocale.slice(0, 2) ? 1 : 2 + APP_LOCALES.indexOf(la);
    const rankB = lb === activeLocale ? 0 : lb.slice(0, 2) === activeLocale.slice(0, 2) ? 1 : 2 + APP_LOCALES.indexOf(lb);
    if (rankA !== rankB) return rankA - rankB;
    const scoreDiff = scoreVoiceNaturalness(b) - scoreVoiceNaturalness(a);
    if (scoreDiff !== 0) return scoreDiff;
    return a.name.localeCompare(b.name);
  });
}

export type PageEnteredText = {
  draft: string;
  meant: string;
  said: string;
  source: string;
};

/** Carry already-entered text from the active page into Vesper's editor so users never retype. */
export function extractPageDraftText(doc: Document): PageEnteredText | null {
  const val = (el: HTMLTextAreaElement | HTMLInputElement | null | undefined) => (el?.value || '').trim();
  const panel = doc.querySelector<HTMLElement>('.replay-panel[open]') || doc.querySelector<HTMLElement>('.replay-panel');
  if (panel) {
    const draft = val(panel.querySelector<HTMLTextAreaElement>('.reply-area textarea, textarea[id$="-clarify"]'));
    const meant = val(panel.querySelector<HTMLTextAreaElement>('textarea[id$="-meant"]'));
    const said = val(panel.querySelector<HTMLTextAreaElement>('textarea[id$="-said"]'));
    if (draft || meant || said) {
      return { draft, meant, said, source: meant || draft || said };
    }
  }
  const ownReading = doc.querySelector<HTMLElement>('.own-reading');
  if (ownReading) {
    const after = val(ownReading.querySelector<HTMLTextAreaElement>('[data-part="after"]'));
    const before = val(ownReading.querySelector<HTMLTextAreaElement>('[data-part="before"]'));
    if (after || before) {
      return { draft: after, meant: after, said: before, source: after || before };
    }
  }
  const reply = val(doc.querySelector<HTMLTextAreaElement>('#reply'));
  const nextAction = val(doc.querySelector<HTMLTextAreaElement>('#next-action'));
  const goal = val(doc.querySelector<HTMLTextAreaElement>('#goal'));
  if (reply || nextAction || goal) {
    return { draft: reply || nextAction, meant: goal, said: '', source: goal || reply || nextAction };
  }
  return null;
}

/** Clean UI symbols and formatting so spoken speech sounds conversational and human. */
export function prepareSpokenText(raw: string): string {
  return raw
    .replace(/[→←↓↗•·|]/g, ' ')
    .replace(/\s*—\s*/g, ', ')
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitNaturalSentences(clean: string): string[] {
  const parts = clean.match(/[^.!?]+[.!?…]*(?:\s+|$)/g);
  if (!parts) return [clean];
  return parts.map((s) => s.trim()).filter(Boolean);
}

class AvatarVoice {
  private speaking = false;
  private pulseTimer = 0;
  private chunkTimer = 0;
  private speakToken = 0;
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
    return filterAndRankAppVoices(all, lang).slice(0, 24);
  }

  stop(): void {
    this.speakToken++;
    window.clearTimeout(this.pulseTimer);
    window.clearTimeout(this.chunkTimer);
    this.pulseTimer = 0;
    this.chunkTimer = 0;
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
    const clean = prepareSpokenText(text);
    if (!clean) return;
    const useVoice = (cfg.voiceEnabled || forceVoice) && this.isSupported();
    if (!useVoice) {
      this.speaking = true;
      this.onSpeakState(true);
      const ms = Math.min(2600, Math.max(950, clean.length * 15));
      this.pulseTimer = window.setTimeout(() => {
        this.speaking = false;
        this.onSpeakState(false);
      }, ms);
      return;
    }
    try {
      const token = ++this.speakToken;
      const lang = document.documentElement.lang || 'en';
      const voices = this.getVoices(lang);
      const picked = cfg.voiceName ? voices.find((v) => v.name === cfg.voiceName) : voices[0];
      // Strictly local-only privacy: never fall back to an unset or cloud TTS voice that streams text off-device.
      if (!picked || picked.localService !== true) {
        this.speaking = true;
        this.onSpeakState(true);
        const ms = Math.min(2400, Math.max(900, clean.length * 14));
        this.pulseTimer = window.setTimeout(() => {
          this.speaking = false;
          this.onSpeakState(false);
        }, ms);
        return;
      }
      const sentences = splitNaturalSentences(clean);
      const targetLang = picked.lang || bcp47ForLocale(lang);

      const speakChunk = (idx: number) => {
        if (token !== this.speakToken) return;
        if (idx >= sentences.length) {
          this.speaking = false;
          this.onSpeakState(false);
          return;
        }
        const utt = new SpeechSynthesisUtterance(sentences[idx]);
        utt.lang = targetLang;
        utt.pitch = cfg.pitch;
        utt.rate = cfg.rate;
        if (picked) utt.voice = picked;
        utt.onstart = () => {
          if (token !== this.speakToken) return;
          this.speaking = true;
          this.onSpeakState(true);
        };
        utt.onend = () => {
          if (token !== this.speakToken) return;
          if (idx + 1 < sentences.length) {
            this.chunkTimer = window.setTimeout(() => speakChunk(idx + 1), 140);
          } else {
            this.speaking = false;
            this.onSpeakState(false);
          }
        };
        utt.onerror = () => {
          if (token !== this.speakToken) return;
          this.speaking = false;
          this.onSpeakState(false);
        };
        this.speaking = true;
        this.onSpeakState(true);
        window.speechSynthesis.speak(utt);
      };
      speakChunk(0);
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
  let activeTherapyCmd = '';
  let activeDraftOriginal = '';
  let activeDraftSource = '';
  let activeToneMode: 'base' | 'soft' | 'firm' | 'ask' = 'base';
  let copyFlashTimer = 0;
  let currentReply: AvatarReply = getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg);
  let activeSpotlight: HTMLElement | null = null;
  let breathTimer = 0;

  const root = document.createElement('aside');
  root.id = 'venus-avatar-root';
  root.className = 'va-root';
  root.dataset.aura = cfg.aura;
  root.setAttribute('aria-label', t('Personal guide'));

  const tailSvg = `<svg class="va-tail-svg" viewBox="0 0 36 16" width="36" height="16" aria-hidden="true" focusable="false"><path class="va-tail-fill" d="M1 0 L35 0 L34 1.4 C27 3.8, 24 8.2, 25.2 14.5 C17.4 8.2, 10 3.4, 2 1.4 Z"/><path class="va-tail-stroke" d="M2 1.5 C10 3.4, 17.4 8.2, 25.2 14.5 C24 8.2, 27 3.8, 34 1.5" fill="none"/></svg>`;

  root.innerHTML = `
    <div class="va-bubble" id="va-bubble" role="dialog" aria-modal="false" aria-labelledby="va-bubble-title" hidden>
      <header class="va-bubble-head">
        <div class="va-bubble-id">
          <button type="button" class="va-back-btn" id="va-back-btn" hidden aria-label="All sessions" title="All sessions">
            <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 4.2L6.5 9L11.5 13.8"/></svg>
          </button>
          <div class="va-title-stack">
            <div class="va-title-row">
              <strong id="va-bubble-title" translate="no"></strong>
              <span class="va-step-pill" id="va-step-pill" hidden></span>
            </div>
            <span class="va-stage-sub" id="va-stage-sub" hidden></span>
          </div>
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
        <span class="va-head-progress" id="va-progress-track" hidden aria-hidden="true"><span class="va-progress-fill" id="va-progress-fill"></span></span>
      </header>

      <div class="va-view-chat" id="va-view-chat">
        <div class="va-speech-scroll" id="va-speech-scroll">
          <p class="va-user-echo" id="va-user-echo" translate="no" data-personal hidden></p>
          <div class="va-breath-widget" id="va-breath-widget" hidden>
            <div class="va-breath-ring" aria-hidden="true"><span id="va-breath-sec" translate="no">30s</span></div>
            <span class="va-breath-phase" id="va-breath-phase"></span>
          </div>
          <div class="va-speech-body">
            <div class="va-speech-text" id="va-speech-text" aria-live="polite">
              <p class="va-speech-lead" id="va-speech-lead"></p>
              <p class="va-speech-sub" id="va-speech-sub" hidden></p>
            </div>
            <div class="va-deck-wrap" id="va-deck-wrap" hidden>
              <div class="va-deck" id="va-deck" role="region" aria-label="Guided exercises"></div>
              <div class="va-deck-meta">
                <div class="va-deck-dots" id="va-deck-dots" role="tablist"></div>
                <span class="va-deck-hint" id="va-deck-hint"></span>
              </div>
            </div>
            <div class="va-why-note" id="va-why-card" hidden>
              <p class="va-note-text"><strong class="va-note-lead" id="va-why-label"></strong> <span id="va-why-text"></span></p>
            </div>
            <div class="va-draft-card" id="va-draft-card" hidden>
              <div class="va-draft-head">
                <span class="va-draft-badge" id="va-draft-badge"></span>
                <div class="va-draft-tools" id="va-draft-tools">
                  <button type="button" class="va-draft-mini" id="va-draft-listen"></button>
                  <button type="button" class="va-draft-mini is-copy" id="va-draft-copy"></button>
                </div>
              </div>
              <textarea class="va-inline-draft" id="va-inline-draft" rows="2" translate="no" data-personal></textarea>
              <aside class="va-copy-guard" id="va-copy-guard" role="alert" translate="no" hidden></aside>
              <div class="va-tone-seg" id="va-tone-seg" role="group" aria-label="Tone"></div>
              <p class="va-tone-explain" id="va-tone-explain" hidden></p>
            </div>
            <div class="va-fallback-note" id="va-fallback-card" hidden>
              <p class="va-note-text"><strong class="va-note-lead" id="va-fallback-label"></strong> <span id="va-fallback-text"></span></p>
            </div>
          </div>
          <div class="va-choice-list" id="va-chips"></div>
        </div>
        <form class="va-ask-form" id="va-ask-form" autocomplete="off">
          <label class="va-sr" for="va-ask-input">Ask a question or paste rough notes</label>
          <input id="va-ask-input" type="text" maxlength="260" placeholder="Paste notes, a birthday, or ask…">
          <button type="submit" class="va-send-btn" aria-label="Send">
            <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9H14.5M10 4.5L14.5 9L10 13.5"/></svg>
          </button>
        </form>
      </div>

      <div class="va-view-custom" id="va-view-custom" hidden>
        <div class="va-custom-scroll">
          <div class="va-custom-preview">
            <div class="va-mini-orb" id="va-mini-orb"></div>
            <div class="va-custom-intro">
              <label for="va-name-input">Name</label>
              <input id="va-name-input" type="text" maxlength="24" autocomplete="off" translate="no">
              <div class="va-preset-row" id="va-name-presets"></div>
            </div>
          </div>

          <fieldset class="va-fieldset">
            <legend>3D orb form</legend>
            <div class="va-pill-row" id="va-form-pills"></div>
          </fieldset>

          <fieldset class="va-fieldset" id="va-skin-group">
            <legend>Skin tone</legend>
            <div class="va-swatch-row" id="va-skin-swatches"></div>
          </fieldset>

          <fieldset class="va-fieldset" id="va-hair-group">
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
            <legend>Voice (5 app languages)</legend>
            <label class="va-toggle-row">
              <input type="checkbox" id="va-voice-toggle">
              <span>Speak responses aloud</span>
            </label>
            <label class="va-select-label" for="va-voice-select">
              <span>Voice</span>
              <select id="va-voice-select"></select>
            </label>
            <div class="va-sliders">
              <label><span>Pitch</span><input type="range" id="va-pitch" min="0.82" max="1.26" step="0.02"></label>
              <label><span>Pace</span><input type="range" id="va-rate" min="0.82" max="1.22" step="0.02"></label>
            </div>
          </fieldset>
        </div>
        <div class="va-custom-footer">
          <button type="button" class="va-chip" id="va-test-voice">Test voice</button>
          <button type="button" class="va-chip is-primary" id="va-done-custom">Done</button>
        </div>
      </div>
      ${tailSvg}
    </div>

    <button type="button" class="va-whisper" id="va-whisper" hidden>
      <span id="va-whisper-text"></span>
      ${tailSvg}
    </button>

    <button type="button" class="va-orb" id="va-orb" aria-expanded="false" aria-controls="va-bubble" aria-label="Open personal guide">
      <span class="va-orb-bezel" aria-hidden="true">
        <span class="va-orb-art" id="va-orb-art"></span>
      </span>
    </button>
  `;

  document.body.append(root);

  const bubble = root.querySelector<HTMLElement>('#va-bubble')!;
  const backBtn = root.querySelector<HTMLButtonElement>('#va-back-btn')!;
  const titleEl = root.querySelector<HTMLElement>('#va-bubble-title')!;
  const stageSub = root.querySelector<HTMLElement>('#va-stage-sub')!;
  const stepPill = root.querySelector<HTMLElement>('#va-step-pill')!;
  const speakBtn = root.querySelector<HTMLButtonElement>('#va-speak-btn')!;
  const customBtn = root.querySelector<HTMLButtonElement>('#va-custom-btn')!;
  const closeBtn = root.querySelector<HTMLButtonElement>('#va-close-btn')!;
  const viewChat = root.querySelector<HTMLElement>('#va-view-chat')!;
  const viewCustom = root.querySelector<HTMLElement>('#va-view-custom')!;
  const progressTrack = root.querySelector<HTMLElement>('#va-progress-track')!;
  const progressFill = root.querySelector<HTMLElement>('#va-progress-fill')!;
  const speechScroll = root.querySelector<HTMLElement>('#va-speech-scroll')!;
  const userEcho = root.querySelector<HTMLElement>('#va-user-echo')!;
  const breathWidget = root.querySelector<HTMLElement>('#va-breath-widget')!;
  const breathSec = root.querySelector<HTMLElement>('#va-breath-sec')!;
  const breathPhase = root.querySelector<HTMLElement>('#va-breath-phase')!;
  const speechLead = root.querySelector<HTMLElement>('#va-speech-lead')!;
  const speechSub = root.querySelector<HTMLElement>('#va-speech-sub')!;
  const whyCard = root.querySelector<HTMLElement>('#va-why-card')!;
  const whyLabel = root.querySelector<HTMLElement>('#va-why-label')!;
  const whyText = root.querySelector<HTMLElement>('#va-why-text')!;
  const deckWrap = root.querySelector<HTMLElement>('#va-deck-wrap')!;
  const deckEl = root.querySelector<HTMLElement>('#va-deck')!;
  const deckDots = root.querySelector<HTMLElement>('#va-deck-dots')!;
  const deckHint = root.querySelector<HTMLElement>('#va-deck-hint')!;
  const draftCard = root.querySelector<HTMLElement>('#va-draft-card')!;
  const draftBadge = root.querySelector<HTMLElement>('#va-draft-badge')!;
  const draftTools = root.querySelector<HTMLElement>('#va-draft-tools')!;
  const draftListenBtn = root.querySelector<HTMLButtonElement>('#va-draft-listen')!;
  const draftCopyBtn = root.querySelector<HTMLButtonElement>('#va-draft-copy')!;
  const toneSeg = root.querySelector<HTMLElement>('#va-tone-seg')!;
  const toneExplain = root.querySelector<HTMLElement>('#va-tone-explain')!;
  const fallbackCard = root.querySelector<HTMLElement>('#va-fallback-card')!;
  const fallbackLabel = root.querySelector<HTMLElement>('#va-fallback-label')!;
  const fallbackText = root.querySelector<HTMLElement>('#va-fallback-text')!;
  const inlineDraft = root.querySelector<HTMLTextAreaElement>('#va-inline-draft')!;
  const vaCopyGuard = root.querySelector<HTMLElement>('#va-copy-guard')!;
  const chipsEl = root.querySelector<HTMLElement>('#va-chips')!;
  const askForm = root.querySelector<HTMLFormElement>('#va-ask-form')!;
  const askInput = root.querySelector<HTMLInputElement>('#va-ask-input')!;
  const orbBtn = root.querySelector<HTMLButtonElement>('#va-orb')!;
  const orbArt = root.querySelector<HTMLElement>('#va-orb-art')!;
  const whisperBtn = root.querySelector<HTMLButtonElement>('#va-whisper')!;

  const miniOrb = root.querySelector<HTMLElement>('#va-mini-orb')!;
  const nameInput = root.querySelector<HTMLInputElement>('#va-name-input')!;
  const namePresets = root.querySelector<HTMLElement>('#va-name-presets')!;
  const formPills = root.querySelector<HTMLElement>('#va-form-pills')!;
  const skinGroup = root.querySelector<HTMLElement>('#va-skin-group')!;
  const hairGroup = root.querySelector<HTMLElement>('#va-hair-group')!;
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
    speakBtn.classList.toggle('is-active', cfg.voiceEnabled);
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

  const resizeDraftBox = () => {
    inlineDraft.style.height = 'auto';
    inlineDraft.style.height = `${Math.min(180, Math.max(54, inlineDraft.scrollHeight + 2))}px`;
  };

  const syncInlineCopyGuard = () => {
    const val = inlineDraft.value.trim();
    const unsafeReason = currentReply.privateDraft ? '' : unsafeRecipientDraft(val);
    if (!unsafeReason) {
      vaCopyGuard.hidden = true;
      vaCopyGuard.replaceChildren();
      if (!currentReply.privateDraft) {
        draftCopyBtn.disabled = !val;
        draftCard.classList.remove('is-private');
        draftBadge.textContent = L(STUDIO_UI.draftBadge);
        toneSeg.hidden = false;
        toneExplain.hidden = false;
      }
      return;
    }
    draftCopyBtn.disabled = true;
    draftCard.classList.add('is-private');
    draftBadge.textContent = L(STUDIO_UI.privateBadge);
    toneSeg.hidden = true;
    toneExplain.hidden = true;
    vaCopyGuard.hidden = false;
    const head = document.createElement('strong');
    head.textContent = localText(
      'Private note — copying paused',
      'Nota privada — cópia em pausa',
      'Nota privada — cópia pausada',
      'Note privée — copie bloquée',
      'Nota privada — copia bloqueada',
    );
    const p = document.createElement('p');
    p.textContent = unsafeReason === 'private-fear'
      ? localText(
          'Still holds private fears. Edit into one direct line to them—or review with opt-in AI.',
          'Ainda contém receios privados. Edita para uma frase directa—ou revê com IA opcional.',
          'Ainda contém medos privados. Edite para uma frase direta—ou revise com IA opcional.',
          'Contient encore des craintes privées. Reformule en une phrase directe—ou passe par l’IA optionnelle.',
          'Aún contiene miedos privados. Edítalo en una frase directa—o revisa con IA opcional.',
        )
      : unsafeReason === 'mixed-pronouns'
      ? localText(
          'Mixes “you” with third-person pronouns (“him/her”). Edit into one direct voice—or review with opt-in AI.',
          'Mistura segunda e terceira pessoa. Edita para uma só voz directa—ou revê com IA opcional.',
          'Mistura “você” e terceira pessoa. Edite em uma só voz direta—ou revise com IA opcional.',
          'Mélange « tu » et « il/elle ». Adresse-toi directement à la personne—ou passe par l’IA optionnelle.',
          'Mezcla «tú» y «él/ella». Dirígete directamente a la persona—o revisa con IA opcional.',
        )
      : localText(
          'Still reads like third-person notes. Address them directly—or review with opt-in AI.',
          'Ainda soa a notas na terceira pessoa. Dirige-te directamente—ou revê com IA opcional.',
          'Ainda parece nota em terceira pessoa. Fale direto com a pessoa—ou revise com IA opcional.',
          'Ressemble encore à des notes à la troisième personne. Adresse-toi directement—ou passe par l’IA optionnelle.',
          'Aún suena a notas en tercera persona. Escríbele directamente—o revisa con IA opcional.',
        );
    const aiBtn = document.createElement('button');
    aiBtn.type = 'button';
    aiBtn.className = 'va-guard-ai';
    aiBtn.textContent = localText(
      'Review as private note with AI',
      'Rever nota privada com IA',
      'Revisar nota privada com IA',
      'Relire cette note avec l’IA',
      'Revisar nota privada con IA',
    );
    aiBtn.onclick = () => {
      activeDraftSource = activeDraftSource || val;
      void executeAction('act:compose-notes');
    };
    vaCopyGuard.replaceChildren(head, p, aiBtn);
  };

  inlineDraft.addEventListener('input', () => {
    currentReply = { ...currentReply, draft: inlineDraft.value };
    syncInlineCopyGuard();
    resizeDraftBox();
  });

  // Tactile mouse-drag horizontal scrolling on the 3D session card deck (touch swipes natively)
  let deckDragging = false;
  let deckMoved = false;
  let deckStartX = 0;
  let deckScrollLeft = 0;
  deckEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    deckDragging = true;
    deckMoved = false;
    deckStartX = e.clientX;
    deckScrollLeft = deckEl.scrollLeft;
    deckEl.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!deckDragging) return;
    const dx = e.clientX - deckStartX;
    if (Math.abs(dx) > 6) deckMoved = true;
    if (deckMoved) deckEl.scrollLeft = deckScrollLeft - dx;
  });
  const endDeckDrag = () => {
    if (!deckDragging) return;
    deckDragging = false;
    deckEl.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', endDeckDrag);
  window.addEventListener('pointercancel', endDeckDrag);

  const syncDeckDots = () => {
    const cards = deckEl.querySelectorAll<HTMLElement>('.va-deck-card');
    if (!cards.length) return;
    const center = deckEl.scrollLeft + deckEl.clientWidth * 0.42;
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft + card.offsetWidth * 0.5 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    deckDots.querySelectorAll<HTMLButtonElement>('.va-deck-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === best);
      d.setAttribute('aria-selected', String(i === best));
    });
  };
  deckEl.addEventListener('scroll', syncDeckDots, { passive: true });

  const renderSessionDeck = () => {
    deckEl.replaceChildren();
    deckDots.replaceChildren();
    deckHint.textContent = L(STUDIO_UI.swipeHint);
    STUDIO_DECK.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'va-deck-card';
      btn.dataset.aura = card.aura;
      btn.dataset.session = card.id;
      btn.innerHTML = `<span class="va-deck-ico" aria-hidden="true">${card.icon}</span><span class="va-deck-copy"><strong></strong><small></small></span><span class="va-deck-go" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8L6 12.5"/></svg></span>`;
      btn.querySelector('strong')!.textContent = L(card.title);
      btn.querySelector('small')!.textContent = L(card.sub);
      btn.onclick = () => {
        if (deckMoved) {
          deckMoved = false;
          return;
        }
        void executeAction(card.run);
      };
      deckEl.append(btn);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `va-deck-dot${idx === 0 ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', String(idx === 0));
      dot.setAttribute('aria-label', L(card.title));
      dot.onclick = () => {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      };
      deckDots.append(dot);
    });
    deckEl.scrollLeft = 0;
  };

  const renderToneSegment = () => {
    toneSeg.replaceChildren();
    const stops: ['base' | 'soft' | 'firm' | 'ask', string, string][] = [
      ['base', L(STUDIO_UI.segBase), 'tx:draft:reset'],
      ['soft', L(STUDIO_UI.segSoft), 'tx:draft:soft'],
      ['firm', L(STUDIO_UI.segFirm), 'tx:draft:firm'],
      ['ask', L(STUDIO_UI.segAsk), 'tx:draft:ask'],
    ];
    for (const [id, label, run] of stops) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `va-seg-btn${activeToneMode === id ? ' is-active' : ''}`;
      b.textContent = label;
      b.setAttribute('aria-pressed', String(activeToneMode === id));
      b.onclick = () => {
        activeToneMode = id;
        void executeAction(run);
      };
      toneSeg.append(b);
    }
    toneExplain.textContent = L(STUDIO_UI.toneExplain[activeToneMode]);
    toneExplain.hidden = false;
  };

  draftListenBtn.addEventListener('click', () => void executeAction('act:read-inline-draft'));
  draftCopyBtn.addEventListener('click', () => void executeAction('act:copy-inline-draft'));
  backBtn.addEventListener('click', () => void executeAction('tx:menu'));

  const stopBreathing = () => {
    window.clearInterval(breathTimer);
    breathTimer = 0;
    breathWidget.hidden = true;
    breathWidget.classList.remove('is-breathing');
  };

  const startBreathing = () => {
    stopBreathing();
    breathWidget.hidden = false;
    breathWidget.classList.add('is-breathing');
    let sec = 30;
    const syncPhase = () => {
      breathSec.textContent = sec > 0 ? `${sec}s` : '✓';
      if (sec <= 0) {
        breathPhase.textContent = t('Shoulders down. Ready when you are.');
        return;
      }
      // Three gentle 10-second cycles (4s inhale · 2s hold · 4s exhale)
      const cycleTick = ((sec - 1) % 10) + 1;
      if (cycleTick >= 7) breathPhase.textContent = t('Breathe in slowly…');
      else if (cycleTick >= 5) breathPhase.textContent = t('Hold gently…');
      else breathPhase.textContent = t('Long, slow exhale…');
    };
    syncPhase();
    breathTimer = window.setInterval(() => {
      sec -= 1;
      syncPhase();
      if (sec <= 0) {
        window.clearInterval(breathTimer);
        breathTimer = 0;
        breathWidget.classList.remove('is-breathing');
      }
    }, 1000);
  };

  const renderVisuals = () => {
    root.dataset.aura = cfg.aura;
    const aura = AURA_PALETTES[cfg.aura];
    root.style.setProperty('--va-rim', aura.rim);
    root.style.setProperty('--va-top', aura.top);
    root.style.setProperty('--va-deep', aura.deep);
    orbArt.innerHTML = renderAvatarSvg(cfg, 'orb');
    miniOrb.innerHTML = renderAvatarSvg(cfg, 'mini');
    if (mode !== 'bubble' || currentReply.showDeck || !currentReply.stage) {
      titleEl.textContent = cfg.name;
    }
    orbBtn.setAttribute('aria-label', t('Ask {name}').replace('{name}', cfg.name));
    speakBtn.classList.toggle('is-active', cfg.voiceEnabled);
    speakBtn.setAttribute('aria-pressed', String(cfg.voiceEnabled));
    askInput.placeholder = L(STUDIO_UI.placeholder);
    deckEl.setAttribute('aria-label', localText('Guided exercises', 'Exercícios guiados', 'Exercícios guiados', 'Exercices guidés', 'Ejercicios guiados'));
    inlineDraft.setAttribute('aria-label', L(STUDIO_UI.editHint));
    backBtn.setAttribute('aria-label', L(STUDIO_UI.backToDeck));
    backBtn.title = L(STUDIO_UI.backToDeck);
    draftListenBtn.textContent = L(STUDIO_UI.listenShort);
    draftCopyBtn.textContent = L(STUDIO_UI.copyShort);
    if (!deckWrap.hidden) renderSessionDeck();
  };

  const populateVoices = () => {
    const lang = document.documentElement.lang || 'en';
    const list = voice.getVoices(lang);
    voiceSelect.replaceChildren();
    if (!list.length) {
      voiceSelect.add(new Option(localText(
        'On-device voices unavailable (visual mode)',
        'Vozes locais indisponíveis (modo visual)',
        'Vozes no dispositivo indisponíveis (modo visual)',
        'Voix locales indisponibles (mode visuel)',
        'Voces locales no disponibles (modo visual)',
      ), ''));
    } else {
      voiceSelect.add(new Option(localText(
        'Best on-device voice (auto)',
        'Melhor voz no dispositivo (auto)',
        'Melhor voz no dispositivo (auto)',
        'Meilleure voix locale (auto)',
        'Mejor voz en el dispositivo (auto)',
      ), ''));
      for (const v of list) {
        const appLoc = matchAppLocaleForVoiceLang(v.lang);
        const shortLang = appLoc ? APP_LANGUAGE_LABELS[appLoc].split(' (')[0] + (appLoc === 'pt-PT' ? ' PT' : appLoc === 'pt-BR' ? ' BR' : '') : v.lang;
        const cleanName = v.name.replace(/Microsoft |Google |Apple /g, '').trim();
        voiceSelect.add(new Option(`${cleanName} (${shortLang})`, v.name));
      }
    }
    voiceSelect.value = cfg.voiceName && list.some((v) => v.name === cfg.voiceName) ? cfg.voiceName : '';
    const supported = voice.isSupported() && list.length > 0;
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

    formPills.replaceChildren();
    const forms: [OrbFormId, string][] = [
      ['crystal', t('3D Crystal')],
      ['sculpted', t('3D Portrait')],
    ];
    for (const [id, label] of forms) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-chip va-chip-sm';
      b.textContent = label;
      b.setAttribute('aria-pressed', String(cfg.form === id));
      b.onclick = () => {
        cfg = { ...cfg, form: id };
        saveAvatarConfig(cfg);
        renderVisuals();
        renderCustomizer();
      };
      formPills.append(b);
    }
    const isPortrait = cfg.form === 'sculpted';
    skinGroup.hidden = !isPortrait;
    hairGroup.hidden = !isPortrait;

    skinRow.replaceChildren();
    for (const [id, info] of Object.entries(SKIN_PALETTES) as [SkinToneId, (typeof SKIN_PALETTES)[SkinToneId]][]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'va-swatch';
      b.style.background = `radial-gradient(circle at 35% 30%, ${info.hi}, ${info.base} 58%, ${info.shade})`;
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
      b.style.background = `radial-gradient(circle at 35% 30%, ${info.hi}, ${info.base} 60%, ${info.deep})`;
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
      b.style.background = `radial-gradient(circle at 32% 26%, ${info.hi}, ${info.top} 48%, ${info.deep})`;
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

  const DRAFT_BUILT_IN_RUNS = new Set([
    'act:copy-inline-draft',
    'act:read-inline-draft',
    'tx:draft:soft',
    'tx:draft:firm',
    'tx:draft:ask',
    'tx:draft:reset',
  ]);

  const splitLeadAndSub = (raw: string): [string, string] => {
    const clean = raw.trim().replace(/\s*:\s*$/, '');
    const m = clean.match(/^(.+?[.!?])(?:\s+)(.+)$/u);
    if (m && m[1].length >= 10 && m[1].length <= 125 && m[2].length >= 12) {
      return [m[1], m[2]];
    }
    return [clean, ''];
  };

  const renderReply = (reply: AvatarReply, shouldSpeak = true, echoQuery?: string, preserveOriginal = false) => {
    currentReply = reply;
    const isDeck = Boolean(reply.showDeck);
    backBtn.hidden = isDeck;
    if (echoQuery) {
      userEcho.textContent = `“${echoQuery}”`;
      userEcho.hidden = false;
    } else {
      userEcho.textContent = '';
      userEcho.hidden = true;
    }

    const [lead, sub] = splitLeadAndSub(reply.text);
    speechLead.textContent = lead;
    if (sub) {
      speechSub.textContent = sub;
      speechSub.hidden = false;
    } else {
      speechSub.textContent = '';
      speechSub.hidden = true;
    }

    // Integrate session orientation right into the single clean bubble header (zero second header bar!)
    if (isDeck) {
      titleEl.textContent = cfg.name;
      stageSub.textContent = L(STUDIO_UI.studioSub);
      stageSub.hidden = false;
      progressTrack.hidden = true;
    } else if (reply.stage) {
      const parts = reply.stage.split(/\s*·\s*/).filter((p) => !/^(?:step|passo|étape|paso)\s+\d+/i.test(p));
      titleEl.textContent = parts[0] || cfg.name;
      const detail = parts.slice(1).join(' · ');
      if (detail) {
        stageSub.textContent = detail;
        stageSub.hidden = false;
      } else {
        stageSub.textContent = '';
        stageSub.hidden = true;
      }
      if (reply.tourStep && reply.tourTotal && reply.tourTotal > 1) {
        const pct = Math.min(100, Math.max(8, Math.round((reply.tourStep / reply.tourTotal) * 100)));
        progressFill.style.width = `${pct}%`;
        progressTrack.hidden = false;
      } else {
        progressTrack.hidden = true;
      }
    } else {
      titleEl.textContent = cfg.name;
      stageSub.textContent = '';
      stageSub.hidden = true;
      progressTrack.hidden = true;
    }

    if (reply.why) {
      whyLabel.textContent = isDeck ? L(STUDIO_UI.howLabel) : L(STUDIO_UI.whyLabel);
      whyText.textContent = reply.why;
      whyCard.hidden = false;
    } else {
      whyCard.hidden = true;
    }

    if (isDeck) {
      deckWrap.hidden = false;
      renderSessionDeck();
    } else {
      deckWrap.hidden = true;
    }

    if (reply.draft) {
      if (!preserveOriginal) {
        activeDraftOriginal = reply.draft;
        activeToneMode = 'base';
      }
      const isPriv = Boolean(reply.privateDraft);
      inlineDraft.value = reply.draft;
      inlineDraft.readOnly = isPriv;
      draftBadge.textContent = isPriv ? L(STUDIO_UI.privateBadge) : L(STUDIO_UI.draftBadge);
      draftCard.classList.toggle('is-private', isPriv);
      draftTools.hidden = isPriv;
      toneSeg.hidden = isPriv;
      toneExplain.hidden = isPriv;
      draftListenBtn.textContent = L(STUDIO_UI.listenShort);
      draftCopyBtn.textContent = L(STUDIO_UI.copyShort);
      draftCopyBtn.classList.remove('is-copied');
      if (!isPriv) renderToneSegment();
      syncInlineCopyGuard();
      draftCard.hidden = false;
      window.requestAnimationFrame(resizeDraftBox);
    } else {
      inlineDraft.value = '';
      vaCopyGuard.hidden = true;
      vaCopyGuard.replaceChildren();
      toneExplain.hidden = true;
      draftCard.hidden = true;
    }

    if (reply.fallback) {
      fallbackLabel.textContent = L(STUDIO_UI.fallbackLabel);
      fallbackText.textContent = reply.fallback;
      fallbackCard.hidden = false;
    } else {
      fallbackCard.hidden = true;
    }
    if (reply.tourStep && reply.tourTotal) {
      stepPill.textContent = `${reply.tourStep} / ${reply.tourTotal}`;
      stepPill.hidden = false;
    } else {
      stepPill.hidden = true;
    }
    chipsEl.replaceChildren();
    if (isDeck) {
      chipsEl.hidden = true;
    } else {
      const visibleActions = (reply.actions || []).filter((act) => {
        if (act.run === 'tx:menu') return false;
        if (reply.draft && !reply.privateDraft && DRAFT_BUILT_IN_RUNS.has(act.run)) return false;
        return true;
      });
      chipsEl.hidden = visibleActions.length === 0;
      // Neutral multi-option decision menus render with equal calm weight inside one grouped card;
      // reserve strong primary fill strictly for genuine single-step progression CTAs (breathing / draft next step / 1-2 step flow).
      const isEqualChoiceMenu = !reply.draft && !reply.breathing && visibleActions.length >= 3;
      chipsEl.classList.toggle('is-grouped', visibleActions.length >= 2);
      for (const act of visibleActions) {
        const btn = document.createElement('button');
        btn.type = 'button';
        const showPrimary = Boolean(act.primary) && !isEqualChoiceMenu;
        btn.className = `va-choice-row${showPrimary ? ' is-primary' : ''}`;
        const labelSpan = document.createElement('span');
        labelSpan.textContent = act.label;
        const chev = document.createElement('span');
        chev.className = 'va-choice-chev';
        chev.setAttribute('aria-hidden', 'true');
        chev.innerHTML = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8L6 12.5"/></svg>';
        btn.append(labelSpan, chev);
        btn.onclick = () => void executeAction(act.run);
        chipsEl.append(btn);
      }
    }
    setSpotlight(reply.spotlight);
    if (reply.breathing) startBreathing();
    else stopBreathing();
    speechScroll.scrollTop = 0;
    if (shouldSpeak) voice.speak(reply.draft ? `${reply.text} ${reply.draft}` : reply.text, cfg);
  };

  const setMode = (next: 'closed' | 'bubble' | 'customize', reply?: AvatarReply, speakNow = true, preserveOriginal = false) => {
    mode = next;
    whisperBtn.hidden = true;
    if (next === 'closed') {
      stopBreathing();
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
      backBtn.hidden = true;
      stageSub.hidden = true;
      progressTrack.hidden = true;
      titleEl.textContent = cfg.name;
      clearSpotlight();
      renderCustomizer();
    } else {
      const r = reply || getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg);
      renderReply(r, speakNow, undefined, preserveOriginal);
    }
    renderVisuals();
  };

  const switchAppLanguage = (langId: string) => {
    const sel = document.querySelector<HTMLSelectElement>('.language-control select');
    if (sel && sel.value !== langId) {
      sel.value = langId;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  const setTheme = (target: 'dark' | 'light' | 'toggle') => {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    if (target === 'toggle' || current !== target) {
      document.getElementById('theme-toggle')?.click();
    }
  };

  const applyLibrarySearch = (term: string) => {
    const runFill = () => {
      const box = document.querySelector<HTMLInputElement>('#journal-search');
      if (box) {
        box.value = term;
        box.dispatchEvent(new Event('input', { bubbles: true }));
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    if (location.pathname === '/') {
      if (location.hash !== '#archive') location.hash = '#archive';
      window.setTimeout(runFill, 140);
    } else {
      try { sessionStorage.setItem('venus.avatar.search', term); } catch { /* ignore */ }
      location.assign('/#archive');
    }
  };

  const spinMapToSign = (englishSign: string) => {
    const runSpin = () => {
      const sel = document.querySelector<HTMLSelectElement>('#core');
      if (sel) {
        sel.value = englishSign;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
    if (location.pathname === '/') {
      if (location.hash !== '#map') location.hash = '#map';
      window.setTimeout(runSpin, 140);
    } else {
      try { sessionStorage.setItem('venus.avatar.sign', englishSign); } catch { /* ignore */ }
      location.assign('/#map');
    }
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
      if (compareBtn && compareBtn.offsetParent !== null) compareBtn.click();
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
    if (document.documentElement.classList.contains('keeping-space') && /^(?:act:(?:copy-inline-draft|open-drafter|read-inline-draft)|tx:(?:draft|bound|repair))/.test(cmd)) {
      renderReply(getContextBrief(detectPageContext(location.pathname,location.hash,document),cfg));
      return;
    }
    if (cmd.startsWith('tx:')) {
      if (cmd === 'tx:draft:0') {
        const carried = extractPageDraftText(document);
        const priorChat = !carried && activeDraftSource.trim().length >= 8 &&
          !/^(?:draft|write a clearer message|open (?:message )?drafter|help me (?:write|draft)(?: a (?:message|text|reply))?|dark mode|light mode|switch to.*|mute.*|speak.*|search .*|show .*|what is.*)$/i.test(activeDraftSource.trim())
          ? activeDraftSource.trim()
          : '';
        if (carried || priorChat) {
          const sourceText = carried ? carried.source : priorChat;
          activeDraftSource = sourceText;
          activeTherapyCmd = 'tx:draft:0';
          activeToneMode = 'base';
          if (priorChat) {
            const directFromChat = tryInlineDraftFromNotes(priorChat);
            if (directFromChat) {
              setMode('bubble', directFromChat, true, false);
              return;
            }
          }
          if (carried && carried.draft && !unsafeRecipientDraft(carried.draft)) {
            setMode('bubble', {
              stage: localText(
                'Message Drafter · From Your Page',
                'Redigir Mensagem · Da Tua Página',
                'Escrever Mensagem · Da Sua Página',
                'Rédaction · Depuis ta Page',
                'Redactar · Desde tu Página',
              ),
              text: localText(
                'I carried over what you already wrote on the page—adjust the tone or tweak any wording directly below:',
                'Trouxe o que já escreveste na página—ajusta o tom ou edita qualquer palavra directamente abaixo:',
                'Trouxe o que você já escreveu na página—ajuste o tom ou edite qualquer palavra direto abaixo:',
                'J’ai repris ce que tu as déjà écrit sur la page—ajuste le ton ou modifie directement ci-dessous :',
                'Traje lo que ya escribiste en la página—ajusta el tono o edita cualquier palabra abajo:',
              ),
              draft: carried.draft,
              actions: [
                { label: L(STUDIO_UI.copyDraft), run: 'act:copy-inline-draft', primary: true },
                { label: L(STUDIO_UI.addQuestion), run: 'tx:draft:ask' },
              ],
            }, true, false);
            return;
          }
          const shaped = messageDraft(carried ? (carried.meant || carried.draft) : priorChat, t, carried ? carried.said : '');
          if (shaped.kind === 'draft' && shaped.line && !unsafeRecipientDraft(shaped.line)) {
            setMode('bubble', {
              stage: localText(
                'Message Drafter · Shaped From Your Notes',
                'Redigir Mensagem · A Partir das Tuas Notas',
                'Escrever Mensagem · Das Suas Notas',
                'Rédaction · À Partir de tes Notes',
                'Redactar · Desde tus Notas',
              ),
              text: localText(
                'I carried over your notes and shaped them into a calm first draft—edit any word below:',
                'Trouxe as tuas notas e transformei-as num rascunho calmo—edita o que quiseres abaixo:',
                'Trouxe suas notas e transformei em um rascunho calmo—edite o que quiser abaixo:',
                'J’ai repris tes notes pour en faire un premier brouillon calme—modifie-le ci-dessous :',
                'Traje tus notas y las convertí en un borrador tranquilo—edítalo abajo:',
              ),
              draft: shaped.line,
              actions: [
                { label: L(STUDIO_UI.copyDraft), run: 'act:copy-inline-draft', primary: true },
                { label: L(STUDIO_UI.addQuestion), run: 'tx:draft:ask' },
              ],
            }, true, false);
            return;
          }
          const isUnsafe = Boolean(unsafeRecipientDraft(sourceText));
          if (!isUnsafe && priorChat && shaped.kind === 'clear' && shaped.line) {
            setMode('bubble', {
              stage: localText(
                'Message Drafter · Carried Over',
                'Redigir Mensagem · Retomado',
                'Escrever Mensagem · Retomado',
                'Rédaction · Repris',
                'Redactar · Retomado',
              ),
              text: localText(
                'I kept what you wrote—adjust the tone or tweak any wording directly below:',
                'Mantive o que escreveste—ajusta o tom ou edita directamente abaixo:',
                'Mantive o que você escreveu—ajuste o tom ou edite direto abaixo:',
                'J’ai gardé ton texte—ajuste le ton ou modifie directement ci-dessous :',
                'Conservé lo que escribiste—ajusta el tono o edita abajo:',
              ),
              draft: shaped.line,
              actions: [
                { label: L(STUDIO_UI.copyDraft), run: 'act:copy-inline-draft', primary: true },
                { label: L(STUDIO_UI.addQuestion), run: 'tx:draft:ask' },
              ],
            }, true, false);
            return;
          }
          setMode('bubble', {
            stage: localText(
              'Private Note · Carried Over',
              'Nota Privada · Retomada',
              'Nota Privada · Retomada',
              'Note Privée · Reprise',
              'Nota Privada · Retomada',
            ),
            text: shaped.hint || localText(
              'I carried over your notes, kept as a private note so they cannot be copied as a reply yet. Write one direct line to them—or review with opt-in AI.',
              'Trouxe as tuas notas como nota privada para não serem copiadas por engano. Escreve uma frase directa—ou revê com IA opcional.',
              'Trouxe suas notas como nota privada para não serem copiadas por engano. Escreva uma frase direta—ou revise com IA opcional.',
              'J’ai repris tes notes comme note privée afin qu’elles ne soient pas copiées par erreur. Écris une phrase directe—ou passe par l’IA optionnelle.',
              'Traje tus notas como nota privada para que no se copien por error. Escribe una frase directa—o revísala con IA opcional.',
            ),
            draft: sourceText,
            privateDraft: true,
            actions: [
              {
                label: localText(
                  'Rewrite with opt-in AI',
                  'Reescrever com IA opcional',
                  'Reescrever com IA opcional',
                  'Reformuler avec l’IA optionnelle',
                  'Reescribir con IA opcional',
                ),
                run: 'act:compose-notes',
                primary: true,
              },
              { label: L(['Decline dinner template', 'Modelo recusar jantar', 'Modelo recusar jantar', 'Modèle décliner dîner', 'Plantilla declinar cena']), run: 'tx:draft:tpl:dinner' },
            ],
          }, true, false);
          return;
        }
      }
      const isTransform =
        cmd === 'tx:draft:soft' ||
        cmd === 'tx:draft:firm' ||
        cmd === 'tx:draft:ask' ||
        cmd === 'tx:draft:repair' ||
        cmd === 'tx:draft:reset';
      const result = runTherapyCommand(cmd, {
        name: cfg.name,
        currentDraft: inlineDraft.value || currentReply.draft || '',
        originalDraft: activeDraftOriginal || currentReply.draft || '',
        sourceNote: activeDraftSource,
      });
      if (result) {
        const nextReply: AvatarReply = isTransform
          ? {
              ...result.reply,
              stage: result.reply.stage || currentReply.stage,
              fallback: result.reply.fallback || currentReply.fallback,
              tourStep: result.reply.tourStep ?? currentReply.tourStep,
              tourTotal: result.reply.tourTotal ?? currentReply.tourTotal,
            }
          : result.reply;
        if (!isTransform) activeTherapyCmd = cmd;
        if (cmd === 'tx:draft:soft') activeToneMode = 'soft';
        else if (cmd === 'tx:draft:firm') activeToneMode = 'firm';
        else if (cmd === 'tx:draft:ask') activeToneMode = 'ask';
        else if (cmd === 'tx:draft:reset') activeToneMode = 'base';
        setMode('bubble', nextReply, true, isTransform);
        if (cmd === 'tx:draft:0' || cmd === 'tx:draft:private') {
          window.setTimeout(() => askInput.focus(), 60);
        }
      }
      return;
    }
    if (cmd === 'open:customize') {
      setMode('customize');
      return;
    }
    if (cmd === 'preset:this-page') {
      activeTherapyCmd = '';
      setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
      return;
    }
    if (cmd === 'preset:topics') {
      activeTherapyCmd = 'tx:menu';
      setMode('bubble', getTherapyStudioMenu(cfg.name), true);
      return;
    }
    if (cmd === 'preset:sign-help') {
      setMode('bubble', {
        text: t('Type any birthday (like “Oct 14”) or any sign name below, and I’ll map your Core motive, Balance checks, Exterior tone, and Polite Ambiguity mirror right here.'),
        actions: [
          { label: t('Explore interactive sign map'), run: 'go:/#map', primary: true },
          { label: t('Read all 12 portraits'), run: 'go:/signs/' },
        ],
      }, true);
      askInput.focus();
      return;
    }
    if (cmd === 'preset:languages') {
      setMode('bubble', {
        text: t('Venus in Drafts is carefully hand-crafted in five languages—and my voice picker focuses exclusively on them. Switch right here:'),
        actions: [
          { label: 'English', run: 'act:set-lang:en', primary: true },
          { label: 'Português (BR)', run: 'act:set-lang:pt-BR' },
          { label: 'Português (PT)', run: 'act:set-lang:pt-PT' },
          { label: 'Français', run: 'act:set-lang:fr' },
          { label: 'Español', run: 'act:set-lang:es' },
        ],
      }, true);
      return;
    }
    if (cmd.startsWith('act:set-theme:')) {
      const target = cmd.slice(14) as 'dark' | 'light';
      setTheme(target);
      return;
    }
    if (cmd === 'act:toggle-theme') {
      setTheme('toggle');
      return;
    }
    if (cmd.startsWith('act:set-lang:')) {
      switchAppLanguage(cmd.slice(13));
      return;
    }
    if (cmd.startsWith('act:rename:')) {
      const clean = cmd.slice(11).trim().slice(0, 24);
      if (clean) {
        cfg = { ...cfg, name: clean };
        saveAvatarConfig(cfg);
        renderVisuals();
      }
      return;
    }
    if (cmd.startsWith('act:form:')) {
      const nextForm = cmd.slice(9) as OrbFormId;
      if (nextForm === 'crystal' || nextForm === 'sculpted') {
        cfg = { ...cfg, form: nextForm };
        saveAvatarConfig(cfg);
        renderVisuals();
      }
      return;
    }
    if (cmd.startsWith('act:voice:')) {
      const sub = cmd.slice(10);
      if (sub === 'off') {
        cfg = { ...cfg, voiceEnabled: false };
        saveAvatarConfig(cfg);
        voice.stop();
      } else if (sub === 'on') {
        cfg = { ...cfg, voiceEnabled: true };
        saveAvatarConfig(cfg);
        voice.speak(currentReply.text, cfg, true);
      } else if (sub === 'slower') {
        cfg = { ...cfg, rate: Math.max(0.82, Number((cfg.rate - 0.08).toFixed(2))) };
        saveAvatarConfig(cfg);
      } else if (sub === 'faster') {
        cfg = { ...cfg, rate: Math.min(1.22, Number((cfg.rate + 0.08).toFixed(2))) };
        saveAvatarConfig(cfg);
      } else if (sub === 'deeper') {
        cfg = { ...cfg, pitch: Math.max(0.82, Number((cfg.pitch - 0.08).toFixed(2))) };
        saveAvatarConfig(cfg);
      } else if (sub === 'higher') {
        cfg = { ...cfg, pitch: Math.min(1.26, Number((cfg.pitch + 0.08).toFixed(2))) };
        saveAvatarConfig(cfg);
      }
      voiceToggle.checked = cfg.voiceEnabled;
      renderVisuals();
      return;
    }
    if (cmd === 'act:summarize-page') {
      const ctx = detectPageContext(location.pathname, location.hash, document);
      renderReply(summarizeCurrentPage(document, ctx), true);
      return;
    }
    if (cmd === 'act:read-page') {
      const activeDraft =
        document.querySelector<HTMLTextAreaElement>('.replay-panel[open] .reply-area textarea')?.value.trim() ||
        document.querySelector<HTMLTextAreaElement>('#next-action')?.value.trim() ||
        currentReply.draft ||
        summarizeCurrentPage(document, detectPageContext(location.pathname, location.hash, document)).text;
      voice.speak(activeDraft, cfg, true);
      return;
    }
    if (cmd === 'act:copy-page-draft') {
      const activeDraft =
        document.querySelector<HTMLTextAreaElement>('.replay-panel[open] .reply-area textarea')?.value.trim() ||
        document.querySelector<HTMLTextAreaElement>('#next-action')?.value.trim() ||
        currentReply.draft || '';
      if (!activeDraft) {
        renderReply({ text: t('There’s no draft written yet—open the Message Drafter or paste rough notes here first.') });
        return;
      }
      if (unsafeRecipientDraft(activeDraft)) {
        activeDraftSource = activeDraft;
        renderReply({
          text: localText(
            'Copying paused—this still contains third-person notes, mixed pronouns, or private fears. Edit it into one direct line or review it with opt-in AI.',
            'Cópia em pausa—isto ainda contém notas na terceira pessoa, pronomes misturados ou receios privados. Edita ou revê com IA opcional.',
            'Cópia pausada—isso ainda contém notas em terceira pessoa, pronomes misturados ou medos privados. Edite ou revise com IA opcional.',
            'Copie bloquée—ce texte contient encore des notes privées ou à la troisième personne. Modifie-le ou passe par l’IA optionnelle.',
            'Copia bloqueada—esto aún contiene notas privadas o en tercera persona. Edítalo o revísalo con IA opcional.',
          ),
          draft: activeDraft,
          privateDraft: true,
          actions: [{
            label: localText('Review as private note with AI', 'Rever nota privada com IA', 'Revisar nota privada com IA', 'Relire cette note avec l’IA', 'Revisar nota privada con IA'),
            run: 'act:compose-notes',
            primary: true,
          }],
        });
        return;
      }
      try {
        await navigator.clipboard.writeText(activeDraft);
        renderReply({ text: t('Copied! Paste it into your text app and give it one calm look before sending.'), draft: activeDraft });
      } catch {
        renderReply({ text: t('Select the text above and use Copy on your device.'), draft: activeDraft });
      }
      return;
    }
    if (cmd === 'act:clear-draft') {
      document.querySelectorAll<HTMLTextAreaElement>('.replay-panel textarea, #goal, #draft').forEach((el) => {
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return;
    }
    if (cmd.startsWith('act:search:')) {
      applyLibrarySearch(cmd.slice(11));
      return;
    }
    if (cmd.startsWith('act:spin-sign:')) {
      spinMapToSign(cmd.slice(14));
      return;
    }
    if (cmd.startsWith('ground:')) {
      const idx = Number(cmd.slice(7)) || 0;
      const steps = getGroundingSteps();
      setMode('bubble', steps[Math.min(steps.length - 1, Math.max(0, idx))], true);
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
    if (cmd === 'act:read-inline-draft') {
      const textToRead = inlineDraft.value.trim() || currentReply.draft || currentReply.text;
      if (textToRead) voice.speak(textToRead, cfg, true);
      return;
    }
    if (cmd === 'act:compose-notes') {
      const ctx=detectPageContext(location.pathname,location.hash,document);
      if(ctx.spaceLocked) {renderReply(getContextBrief(ctx,cfg));return;}
      const panel=document.querySelector<HTMLDetailsElement>('.replay-panel');
      const goal=panel?.querySelector<HTMLTextAreaElement>('textarea[id$="-meant"]');
      if(!panel || !goal) {void executeAction('tx:draft:0');return;}
      setMode('closed');
      panel.open=true;
      requestAnimationFrame(()=>{
        if(!goal.value && !panel.querySelector<HTMLTextAreaElement>('textarea[id$="-clarify"]')?.value && !document.documentElement.classList.contains('keeping-space')){
          goal.value=activeDraftSource;
          goal.dispatchEvent(new Event('input',{bubbles:true}));
        }
        const aiBox = panel.querySelector<HTMLDetailsElement>('details.vd-inline');
        if (aiBox && !document.documentElement.classList.contains('keeping-space')) {
          aiBox.hidden = false;
          aiBox.open = true;
          aiBox.scrollIntoView({ block: 'start' });
          aiBox.querySelector('summary')?.focus({ preventScroll: true });
          return;
        }
        if(goal.offsetParent) goal.focus(); else panel.scrollIntoView({block:'start'});
      });
      return;
    }
    if (cmd === 'act:open-drafter') {
      void executeAction('tx:draft:0');
      return;
    }
    if (cmd === 'act:page-drafter') {
      activeTherapyCmd = '';
      const panel = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (!panel) {
        location.assign('/#replay');
        return;
      }
      panel.open = true;
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const goal = panel.querySelector<HTMLTextAreaElement>('textarea[id$="-meant"]');
      goal?.focus();
      setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), true);
      return;
    }
    if (cmd === 'act:open-check') {
      void executeAction('tx:check:0');
      return;
    }
    if (cmd === 'act:sample-note') {
      void executeAction('tx:draft:tpl:dinner');
      return;
    }
    if (cmd === 'act:copy-inline-draft' && (inlineDraft.value.trim() || currentReply.draft)) {
      const liveDraft = inlineDraft.value.trim() || currentReply.draft || '';
      if (currentReply.privateDraft || unsafeRecipientDraft(liveDraft)) {
        syncInlineCopyGuard();
        return;
      }
      try {
        await navigator.clipboard.writeText(liveDraft);
        draftCopyBtn.textContent = `${L(STUDIO_UI.copiedShort)} ✓`;
        draftCopyBtn.classList.add('is-copied');
        window.clearTimeout(copyFlashTimer);
        copyFlashTimer = window.setTimeout(() => {
          draftCopyBtn.textContent = L(STUDIO_UI.copyShort);
          draftCopyBtn.classList.remove('is-copied');
        }, 2200);
        voice.speak(L(STUDIO_UI.copied), cfg);
      } catch {
        inlineDraft.select();
      }
      return;
    }
    if (cmd === 'act:send-to-drafter' && currentReply.draft) {
      const panel = document.querySelector<HTMLDetailsElement>('.replay-panel');
      if (panel) {
        panel.open = true;
        const goal = panel.querySelector<HTMLTextAreaElement>('textarea[id$="-meant"]');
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
    if (cmd === 'act:close') {
      setMode('closed');
    }
  };

  // Subtle tactile 3D tilt parallax on pointer hover (desktop, reduced-motion safe)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    orbBtn.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = orbBtn.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      orbBtn.style.setProperty('--va-rx', `${(-ny * 9).toFixed(1)}deg`);
      orbBtn.style.setProperty('--va-ry', `${(nx * 9).toFixed(1)}deg`);
    });
    orbBtn.addEventListener('pointerleave', () => {
      orbBtn.style.setProperty('--va-rx', '0deg');
      orbBtn.style.setProperty('--va-ry', '0deg');
    });
  }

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
  customBtn.addEventListener('click', () => setMode(mode === 'customize' ? 'bubble' : 'customize'));
  doneCustomBtn.addEventListener('click', () => {
    setMode('bubble', getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), false);
  });

  speakBtn.addEventListener('click', () => {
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
    activeTherapyCmd = '';
    if (!/^(?:switch to |dark mode|light mode|mute|unmute|speak |call yourself|search |crystal orb)/i.test(q)) {
      activeDraftSource = q;
    }
    const ctx = detectPageContext(location.pathname, location.hash, document);
    const reply = answerAvatarQuery(q, ctx, cfg, document);
    renderReply(reply, true, q);
    if (reply.execute) {
      void executeAction(reply.execute);
    }
  });

  nameInput.addEventListener('input', () => {
    const clean = nameInput.value.trim().slice(0, 24);
    cfg = { ...cfg, name: clean || DEFAULT_CONFIG.name };
    saveAvatarConfig(cfg);
    for (const b of namePresets.querySelectorAll<HTMLButtonElement>('button')) {
      b.setAttribute('aria-pressed', String(b.textContent === cfg.name));
    }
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
    const line = t('Hey — I’m {name}. Whenever a message feels tangled, I’m right here to help you sort it out calmly.').replace('{name}', cfg.name);
    voice.speak(line, cfg, true);
  });

  if (voice.isSupported()) {
    window.speechSynthesis.addEventListener?.('voiceschanged', populateVoices);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mode !== 'closed') {
      setMode('closed');
      orbBtn.focus();
      if (document.activeElement !== orbBtn) {
        const candidates = document.querySelectorAll<HTMLElement>(
          '.replay-panel[open] .reply-area:not([hidden]) textarea, .replay-panel[open] > summary, main button:not([disabled]), main a[href]',
        );
        for (const el of candidates) {
          el.focus();
          if (document.activeElement === el) break;
        }
      }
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
      if (activeTherapyCmd) {
        const refreshed = runTherapyCommand(activeTherapyCmd, { name: cfg.name });
        if (refreshed) {
          renderReply(refreshed.reply, false);
          return;
        }
      }
      renderReply(getContextBrief(detectPageContext(location.pathname, location.hash, document), cfg), false);
    } else if (mode === 'customize') {
      renderCustomizer();
    }
  });

  // Allow homepage Check-In pills & external triggers to launch any therapy session directly inside Vesper
  window.addEventListener('venus-open-grounding', () => {
    cfg = { ...cfg, onboarded: true };
    saveAvatarConfig(cfg);
    void executeAction('tx:ground:0');
  });
  window.addEventListener('venus-open-session', (e) => {
    const session = (e as CustomEvent<{ session?: string }>).detail?.session || 'tx:menu';
    cfg = { ...cfg, onboarded: true };
    saveAvatarConfig(cfg);
    void executeAction(session);
  });

  renderVisuals();

  // Apply deferred cross-page search or sign spin if triggered by user command
  try {
    const pendingSearch = sessionStorage.getItem('venus.avatar.search');
    if (pendingSearch && location.pathname === '/' && location.hash === '#archive') {
      sessionStorage.removeItem('venus.avatar.search');
      window.setTimeout(() => applyLibrarySearch(pendingSearch), 180);
    }
    const pendingSign = sessionStorage.getItem('venus.avatar.sign');
    if (pendingSign && location.pathname === '/' && location.hash === '#map') {
      sessionStorage.removeItem('venus.avatar.sign');
      window.setTimeout(() => spinMapToSign(pendingSign), 180);
    }
  } catch { /* ignore */ }
}
