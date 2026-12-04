import type { ZodiacElement, ZodiacModality } from './zodiac';

export type CosmosThemeId = 'prismatic' | 'observatory' | 'nebula_bloom' | 'aurelian_dawn';
export type PlanetScaleMode = 'balanced' | 'grand';
export type LabelDisplayMode = 'roles' | 'all' | 'off';

export interface CosmosSettings {
  themeId: CosmosThemeId;
  planetScale: PlanetScaleMode;
  labelMode: LabelDisplayMode;
  showElementalArms: boolean;
  showOrbitGuides: boolean;
}

export interface CosmosThemeDefinition {
  id: CosmosThemeId;
  label: string;
  tagline: string;
  swatchGradient: string;
  voidDeep: string;
  voidZenith: string;
  milkyWay: string;
  fireNebula: string;
  earthNebula: string;
  airNebula: string;
  waterNebula: string;
  nebulaIntensity: number;
  milkyWayIntensity: number;
}

export const COSMOS_THEMES: readonly CosmosThemeDefinition[] = [
  {
    id: 'prismatic',
    label: 'Milky Way Deep Field',
    tagline: 'True dark-space Milky Way Great Rift with subtle 4-element nebulae & spectral stars',
    swatchGradient: 'linear-gradient(135deg, #060912 0%, #C88A52 34%, #4B7EB8 68%, #7358A8 100%)',
    voidDeep: '#010205',
    voidZenith: '#03060E',
    milkyWay: '#D8C7B2',
    fireNebula: '#C45328',
    earthNebula: '#2A7A64',
    airNebula: '#3674B8',
    waterNebula: '#6346A8',
    nebulaIntensity: 0.42,
    milkyWayIntensity: 0.68,
  },
  {
    id: 'observatory',
    label: 'Hubble Deep Obsidian',
    tagline: 'Pitch-black astronomical observatory sky for razor-sharp planet crescents & orbits',
    swatchGradient: 'linear-gradient(135deg, #010205 0%, #101A2E 58%, #D4B882 100%)',
    voidDeep: '#010103',
    voidZenith: '#020409',
    milkyWay: '#9DB4D4',
    fireNebula: '#8A4E2A',
    earthNebula: '#1F5246',
    airNebula: '#264E82',
    waterNebula: '#3D3270',
    nebulaIntensity: 0.14,
    milkyWayIntensity: 0.28,
  },
  {
    id: 'nebula_bloom',
    label: 'JWST Cosmic Cliffs',
    tagline: 'Carina & Orion-inspired burnt-amber dust pillars, H-alpha crimson & O-III sapphire gas',
    swatchGradient: 'linear-gradient(135deg, #B83B5E 0%, #D97E36 42%, #4D5EBF 76%, #2C8FA8 100%)',
    voidDeep: '#030207',
    voidZenith: '#070512',
    milkyWay: '#E8C8B0',
    fireNebula: '#D65529',
    earthNebula: '#CC8A38',
    airNebula: '#2A89B5',
    waterNebula: '#943B8A',
    nebulaIntensity: 0.72,
    milkyWayIntensity: 0.56,
  },
  {
    id: 'aurelian_dawn',
    label: 'Golden Zodiacal Dawn',
    tagline: 'Sunlit champagne-gold interstellar dust veil & warm twilight galactic core',
    swatchGradient: 'linear-gradient(135deg, #D9B372 0%, #B86B4B 48%, #3B6B94 100%)',
    voidDeep: '#060408',
    voidZenith: '#0D0B14',
    milkyWay: '#F0D6A8',
    fireNebula: '#D47A3C',
    earthNebula: '#C49F54',
    airNebula: '#4D8BB8',
    waterNebula: '#8A568C',
    nebulaIntensity: 0.52,
    milkyWayIntensity: 0.64,
  },
];

export function getCosmosTheme(id: CosmosThemeId): CosmosThemeDefinition {
  return COSMOS_THEMES.find((t) => t.id === id) ?? COSMOS_THEMES[0];
}

export const DEFAULT_COSMOS: CosmosSettings = {
  themeId: 'prismatic',
  planetScale: 'balanced',
  labelMode: 'roles',
  showElementalArms: true,
  showOrbitGuides: true,
};

const COSMOS_STORAGE_KEY = 'astral_iv_cosmos_v1';

export function loadSavedCosmos(): CosmosSettings {
  try {
    const raw = localStorage.getItem(COSMOS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_COSMOS };
    return { ...DEFAULT_COSMOS, ...(JSON.parse(raw) as Partial<CosmosSettings>) };
  } catch {
    return { ...DEFAULT_COSMOS };
  }
}

export function persistCosmos(settings: CosmosSettings) {
  try {
    localStorage.setItem(COSMOS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Zero-Foreknowledge Plain-English Dictionary
 * Translates every astrological & structural term into instant everyday language
 * while strictly preserving all established rules of the Four-Sign Zodiac Archetype Framework.
 */
export const ELEMENT_PLAIN: Record<
  ZodiacElement,
  {
    emoji: string;
    shortTag: string;
    plainTitle: string;
    plainMeaning: string;
    color: string;
    cycleNote: string;
  }
> = {
  Fire: {
    emoji: '🔥',
    shortTag: 'Spark & Momentum',
    plainTitle: 'Fire · Energy & Bold Visibility',
    plainMeaning: 'Drives action, personal presence, courage, and inspiring people toward what is possible.',
    color: '#FF6B35',
    cycleNote: 'Aries → Leo → Sagittarius → Aries',
  },
  Earth: {
    emoji: '🌿',
    shortTag: 'Craft & Reality',
    plainTitle: 'Earth · Building & Real Results',
    plainMeaning: 'Turns ideas into tangible quality, dependable processes, skill, and long-term execution.',
    color: '#34D399',
    cycleNote: 'Taurus → Virgo → Capricorn → Taurus',
  },
  Air: {
    emoji: '🌬️',
    shortTag: 'Ideas & People',
    plainTitle: 'Air · Thinking & Connection',
    plainMeaning: 'Connects information, builds social relationships, and designs smarter interconnected systems.',
    color: '#56C4FF',
    cycleNote: 'Gemini → Libra → Aquarius → Gemini',
  },
  Water: {
    emoji: '🌊',
    shortTag: 'Depth & Intuition',
    plainTitle: 'Water · Emotion & Insight',
    plainMeaning: 'Reads what lies beneath the surface—emotional trust, psychological depth, and creative vision.',
    color: '#A78BFA',
    cycleNote: 'Cancer → Scorpio → Pisces → Cancer',
  },
};

export const MODALITY_PLAIN: Record<
  ZodiacModality,
  {
    plainName: string;
    shortVerb: string;
    plainMeaning: string;
    flipExplanation: string;
  }
> = {
  Cardinal: {
    plainName: 'Starter Tempo',
    shortVerb: 'Initiates & launches',
    plainMeaning: 'Opens doors, sets direction, and gets things moving first.',
    flipExplanation:
      'Outwardly you initiate and set the pace (Starter), while privately your engine stays flexible, curious, and analytical (Adapter).',
  },
  Fixed: {
    plainName: 'Anchor Tempo',
    shortVerb: 'Holds steady & builds',
    plainMeaning: 'Stays consistent, deepens conviction, and excels at durable business execution.',
    flipExplanation:
      'Outwardly you project steadiness and reliability (Anchor), powered underneath by a proactive initiating drive (Starter)—which is why Fixed Exteriors are naturally business-minded.',
  },
  Mutable: {
    plainName: 'Adapter Tempo',
    shortVerb: 'Flexes & connects',
    plainMeaning: 'Adjusts smoothly, translates across perspectives, and refines work in motion.',
    flipExplanation:
      'Outwardly you appear flexible and quick to adapt (Adapter), yet privately you are anchored by deep persistence and firm resolve (Anchor).',
  },
};

export const ROLE_PLAIN = {
  exterior: {
    plainTitle: 'Your Outward Style (Exterior)',
    stepBadge: '+4 Steps Forward (+120°)',
    meaning:
      'How people genuinely experience you in daily life, work, and relationships—and the natural value you bring into any room. Never a fake mask.',
  },
  core: {
    plainTitle: 'Your Inner Engine (Core)',
    stepBadge: 'Your Birth Station (0°)',
    meaning:
      'Your birth-date sign is your private motor: your underlying motivation, curiosity, and mental wiring when nobody is watching.',
  },
  internals: {
    plainTitle: 'Your Inner Balance Scale (Two Internals)',
    stepBadge: '±3 Steps Left & Right (±90°)',
    meaning:
      'Two equal opposite perspectives that quietly cross-check your judgment from the inside. Neither outranks the other—they keep you balanced.',
  },
} as const;
