import { isMixamoRuntimeAvailable } from './mixamoManifest';

export type AvatarStyleId = 'mixamo' | 'realist' | 'anime';
export type BodyFormId = 'masculine' | 'feminine';
export type HeritageId =
  | 'african'
  | 'east_african'
  | 'south_asian'
  | 'east_asian'
  | 'latine'
  | 'mena'
  | 'european'
  | 'global';
export type EyeToneId = 'deep_brown' | 'amber' | 'emerald' | 'sapphire' | 'aura';
export type HairStyleId = 'flowing' | 'coils' | 'braids' | 'swept' | 'bob';
export type GarmentStyleId = 'tunic' | 'mantle' | 'cloak';
export type CrownStyleId = 'halo' | 'crescent' | 'prism' | 'none';
export type TrimFinishId = 'champagne' | 'silver' | 'bismuth' | 'copper';

export interface AvatarProfile {
  avatarStyle: AvatarStyleId;
  bodyForm: BodyFormId;
  heritage: HeritageId;
  eyeTone: EyeToneId;
  skinTone: string;
  skinCelestialSheen: number;
  hairStyle: HairStyleId;
  hairColor: string;
  garmentStyle: GarmentStyleId;
  garmentPrimary: string;
  garmentSecondary: string;
  iridescence: number;
  trimFinish: TrimFinishId;
  crownStyle: CrownStyleId;
  /** Optional celestial accessories (off by default in Realist mode for authentic human appearance) */
  showRibbons?: boolean;
  showOrbitMoons?: boolean;
}

export const AVATAR_STYLE_OPTIONS: readonly { id: AvatarStyleId; label: string }[] = [
  { id: 'mixamo', label: '✦ Mixamo Traveler' },
];

export function getAvailableAvatarStyleOptions(): readonly { id: AvatarStyleId; label: string }[] {
  return isMixamoRuntimeAvailable() ? AVATAR_STYLE_OPTIONS : [];
}

export const BODY_FORM_OPTIONS: readonly { id: BodyFormId; label: string }[] = [
  { id: 'masculine', label: '✦ Masculine' },
  { id: 'feminine', label: '✧ Feminine' },
];

export interface MixamoCharacterPreset {
  heritage: Exclude<HeritageId, 'global'>;
  label: string;
  short: string;
  masculineName: string;
  feminineName: string;
  skinTone: string;
  hairColor: string;
  garmentPrimary: string;
  garmentSecondary: string;
  trimFinish: TrimFinishId;
  eyeTone: EyeToneId;
  hairStyle: HairStyleId;
}

/** 7 curated global heritage Mixamo profiles (14 diverse masculine & feminine Mixamo Travelers) */
export const MIXAMO_DIVERSE_PRESETS: readonly MixamoCharacterPreset[] = [
  {
    heritage: 'african',
    label: 'West & Central African',
    short: 'W. African',
    masculineName: 'Kwame',
    feminineName: 'Amara',
    skinTone: '#382016',
    hairColor: '#141518',
    garmentPrimary: '#242B36',
    garmentSecondary: '#D89E5E',
    trimFinish: 'champagne',
    eyeTone: 'deep_brown',
    hairStyle: 'coils',
  },
  {
    heritage: 'east_african',
    label: 'East African / Horn',
    short: 'E. African',
    masculineName: 'Dawit',
    feminineName: 'Zuri',
    skinTone: '#522E1E',
    hairColor: '#141518',
    garmentPrimary: '#1D3338',
    garmentSecondary: '#C8B082',
    trimFinish: 'champagne',
    eyeTone: 'deep_brown',
    hairStyle: 'coils',
  },
  {
    heritage: 'south_asian',
    label: 'South Asian',
    short: 'S. Asian',
    masculineName: 'Rohan',
    feminineName: 'Priya',
    skinTone: '#875136',
    hairColor: '#141518',
    garmentPrimary: '#253145',
    garmentSecondary: '#D8B986',
    trimFinish: 'champagne',
    eyeTone: 'deep_brown',
    hairStyle: 'flowing',
  },
  {
    heritage: 'east_asian',
    label: 'East & SE Asian',
    short: 'E. Asian',
    masculineName: 'Kenji',
    feminineName: 'Mei',
    skinTone: '#DCAC86',
    hairColor: '#141518',
    garmentPrimary: '#1E2532',
    garmentSecondary: '#C2CEDE',
    trimFinish: 'silver',
    eyeTone: 'deep_brown',
    hairStyle: 'swept',
  },
  {
    heritage: 'latine',
    label: 'Latine & Indigenous',
    short: 'Latine',
    masculineName: 'Mateo',
    feminineName: 'Sofia',
    skinTone: '#A86D4A',
    hairColor: '#281B14',
    garmentPrimary: '#3D2B26',
    garmentSecondary: '#D6B185',
    trimFinish: 'copper',
    eyeTone: 'amber',
    hairStyle: 'flowing',
  },
  {
    heritage: 'mena',
    label: 'Middle Eastern / N. African',
    short: 'MENA',
    masculineName: 'Tariq',
    feminineName: 'Layla',
    skinTone: '#C28C66',
    hairColor: '#281B14',
    garmentPrimary: '#223042',
    garmentSecondary: '#D9C096',
    trimFinish: 'champagne',
    eyeTone: 'deep_brown',
    hairStyle: 'swept',
  },
  {
    heritage: 'european',
    label: 'European',
    short: 'European',
    masculineName: 'Leonard',
    feminineName: 'Kate',
    skinTone: '#ECCCB8',
    hairColor: '#4A3122',
    garmentPrimary: '#293444',
    garmentSecondary: '#C6D4E2',
    trimFinish: 'silver',
    eyeTone: 'emerald',
    hairStyle: 'flowing',
  },
];

export const HERITAGE_OPTIONS: readonly { id: Exclude<HeritageId, 'global'>; label: string; short: string }[] =
  MIXAMO_DIVERSE_PRESETS.map((p) => ({ id: p.heritage, label: p.label, short: p.short }));

/** GPU 3D Facial Morph Weights [HeritageAfro, HeritageAsian, HeritageEuro] for fallback safety */
export const HERITAGE_WEIGHTS: Record<HeritageId, readonly [number, number, number]> = {
  african: [1.0, 0.0, 0.0],
  east_african: [0.85, 0.05, 0.15],
  south_asian: [0.45, 0.10, 0.45],
  east_asian: [0.0, 1.0, 0.0],
  latine: [0.45, 0.45, 0.15],
  mena: [0.22, 0.18, 0.60],
  european: [0.0, 0.0, 1.0],
  global: [0.35, 0.35, 0.30],
};

export const EYE_TONE_OPTIONS: readonly { id: EyeToneId; label: string; hex: string }[] = [
  { id: 'deep_brown', label: 'Deep Brown', hex: '#2B1810' },
  { id: 'amber', label: 'Amber Hazel', hex: '#9A6024' },
  { id: 'emerald', label: 'Emerald', hex: '#258A68' },
  { id: 'sapphire', label: 'Sapphire', hex: '#2864B8' },
  { id: 'aura', label: 'Exterior Aura', hex: '#38FFD6' },
];

export const SKIN_PRESETS: readonly { label: string; hex: string; sheen: number }[] = [
  { label: 'Deep Ebony', hex: '#382016', sheen: 0.22 },
  { label: 'Rich Espresso', hex: '#522E1E', sheen: 0.20 },
  { label: 'Warm Mahogany', hex: '#6E3F29', sheen: 0.19 },
  { label: 'Golden Chestnut', hex: '#875136', sheen: 0.18 },
  { label: 'Sunlit Bronze', hex: '#A86D4A', sheen: 0.16 },
  { label: 'Warm Olive', hex: '#C28C66', sheen: 0.15 },
  { label: 'Honey Ochre', hex: '#DCAC86', sheen: 0.14 },
  { label: 'Warm Sand', hex: '#E4BC9E', sheen: 0.14 },
  { label: 'Warm Porcelain', hex: '#ECCCB8', sheen: 0.13 },
];

export const HAIR_PRESETS: readonly { label: string; hex: string }[] = [
  { label: 'Ink Black', hex: '#141518' },
  { label: 'Deep Espresso', hex: '#281B14' },
  { label: 'Warm Chestnut', hex: '#4A3122' },
  { label: 'Auburn Copper', hex: '#6E3422' },
  { label: 'Ash Brown', hex: '#6B5A4C' },
  { label: 'Sunlit Blonde', hex: '#C9A874' },
  { label: 'Silver Gray', hex: '#B4BEC8' },
];

export const GARMENT_PALETTES: readonly { label: string; primary: string; secondary: string }[] = [
  { label: 'Obsidian & Champagne', primary: '#222834', secondary: '#D9BF8F' },
  { label: 'Deep Indigo & Silver', primary: '#1F314A', secondary: '#BACCE0' },
  { label: 'Terracotta & Charcoal', primary: '#563229', secondary: '#C8A482' },
  { label: 'Sage Olive & Sand', primary: '#2D3C34', secondary: '#D0C2A4' },
  { label: 'Slate & Ivory', primary: '#3A4350', secondary: '#E4DFD4' },
  { label: 'Midnight & Cobalt', primary: '#1A2438', secondary: '#6EA4D8' },
];

export const TRIM_COLORS: Record<TrimFinishId, { label: string; hex: string }> = {
  champagne: { label: 'Champagne Gold', hex: '#E8C872' },
  silver: { label: 'Liquid Silver', hex: '#DAEAF2' },
  bismuth: { label: 'Bismuth Mint', hex: '#69FFD9' },
  copper: { label: 'Rose Copper', hex: '#E88B72' },
};

export const HERITAGE_PRESET_DEFAULTS: Record<
  HeritageId,
  {
    skinTone: string;
    skinCelestialSheen: number;
    hairColor: string;
    hairStyle: HairStyleId;
    eyeTone: EyeToneId;
    garmentPrimary: string;
    garmentSecondary: string;
    trimFinish: TrimFinishId;
  }
> = {
  african: {
    skinTone: '#382016',
    skinCelestialSheen: 0.22,
    hairColor: '#141518',
    hairStyle: 'coils',
    eyeTone: 'deep_brown',
    garmentPrimary: '#242B36',
    garmentSecondary: '#D89E5E',
    trimFinish: 'champagne',
  },
  east_african: {
    skinTone: '#522E1E',
    skinCelestialSheen: 0.20,
    hairColor: '#141518',
    hairStyle: 'coils',
    eyeTone: 'deep_brown',
    garmentPrimary: '#1D3338',
    garmentSecondary: '#C8B082',
    trimFinish: 'champagne',
  },
  south_asian: {
    skinTone: '#875136',
    skinCelestialSheen: 0.18,
    hairColor: '#141518',
    hairStyle: 'flowing',
    eyeTone: 'deep_brown',
    garmentPrimary: '#253145',
    garmentSecondary: '#D8B986',
    trimFinish: 'champagne',
  },
  east_asian: {
    skinTone: '#DCAC86',
    skinCelestialSheen: 0.14,
    hairColor: '#141518',
    hairStyle: 'swept',
    eyeTone: 'deep_brown',
    garmentPrimary: '#1E2532',
    garmentSecondary: '#C2CEDE',
    trimFinish: 'silver',
  },
  latine: {
    skinTone: '#A86D4A',
    skinCelestialSheen: 0.16,
    hairColor: '#281B14',
    hairStyle: 'flowing',
    eyeTone: 'amber',
    garmentPrimary: '#3D2B26',
    garmentSecondary: '#D6B185',
    trimFinish: 'copper',
  },
  mena: {
    skinTone: '#C28C66',
    skinCelestialSheen: 0.15,
    hairColor: '#281B14',
    hairStyle: 'swept',
    eyeTone: 'deep_brown',
    garmentPrimary: '#223042',
    garmentSecondary: '#D9C096',
    trimFinish: 'champagne',
  },
  european: {
    skinTone: '#ECCCB8',
    skinCelestialSheen: 0.13,
    hairColor: '#4A3122',
    hairStyle: 'flowing',
    eyeTone: 'emerald',
    garmentPrimary: '#293444',
    garmentSecondary: '#C6D4E2',
    trimFinish: 'silver',
  },
  global: {
    skinTone: '#A86D4A',
    skinCelestialSheen: 0.16,
    hairColor: '#281B14',
    hairStyle: 'flowing',
    eyeTone: 'deep_brown',
    garmentPrimary: '#242B36',
    garmentSecondary: '#C2CEDE',
    trimFinish: 'silver',
  },
};

export const ELEMENT_GARMENT_PALETTE: Record<
  'Fire' | 'Earth' | 'Air' | 'Water',
  { garmentPrimary: string; garmentSecondary: string; trimFinish: TrimFinishId }
> = {
  Fire: { garmentPrimary: '#382624', garmentSecondary: '#D88D54', trimFinish: 'copper' },
  Earth: { garmentPrimary: '#2A3631', garmentSecondary: '#CEB482', trimFinish: 'champagne' },
  Air: { garmentPrimary: '#233144', garmentSecondary: '#B2CBE0', trimFinish: 'silver' },
  Water: { garmentPrimary: '#242B42', garmentSecondary: '#A8B8E0', trimFinish: 'silver' },
};

export const DEFAULT_AVATAR: AvatarProfile = {
  avatarStyle: isMixamoRuntimeAvailable() ? 'mixamo' : 'realist',
  bodyForm: 'masculine',
  heritage: 'latine',
  eyeTone: 'deep_brown',
  skinTone: '#A86D4A',
  skinCelestialSheen: 0.16,
  hairStyle: 'flowing',
  hairColor: '#241812',
  garmentStyle: 'tunic',
  garmentPrimary: '#233144',
  garmentSecondary: '#B2CBE0',
  iridescence: 0.14,
  trimFinish: 'silver',
  crownStyle: 'none',
  showRibbons: false,
  showOrbitMoons: false,
};

const AVATAR_STORAGE_KEY = 'astral_iv_avatar_v1';

export function loadSavedAvatar(): AvatarProfile | null {
  try {
    const raw = localStorage.getItem(AVATAR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AvatarProfile> | null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const merged: AvatarProfile = { ...DEFAULT_AVATAR, ...parsed };
    // Enforce Mixamo-only presentation when runtime packs are present; safe fallback otherwise
    if (isMixamoRuntimeAvailable()) {
      return { ...merged, avatarStyle: 'mixamo' };
    }
    if (merged.avatarStyle === 'mixamo') {
      return { ...merged, avatarStyle: 'realist' };
    }
    return merged;
  } catch {
    return null;
  }
}

export function persistAvatar(profile: AvatarProfile) {
  try {
    localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage restriction
  }
}

/**
 * Drop-in Blender -> GLB / VRM + Mixamo Rig Adapter Contract (Blueprint Safeguard #6)
 * Any custom sculpted character matching these conventions automatically inherits
 * ASTRAL IV's TPS flight physics, Atelier shader customization, and 4-sign cosmic layers.
 */
export interface AvatarRigAdapterSpec {
  targetHeightUnits: number;
  skeletonStandard: 'Mixamo' | 'VRM';
  materialSlots: {
    skin: string;
    hair: string;
    garmentPrimary: string;
    garmentAccent: string;
    trim: string;
  };
  animationClips: readonly ('FloatingIdle' | 'ForwardGlide' | 'FastBoost' | 'BankLeft' | 'BankRight' | 'Inspect')[];
}

export const BLENDER_MIXAMO_CONTRACT: AvatarRigAdapterSpec = {
  targetHeightUnits: 1.75,
  skeletonStandard: 'Mixamo',
  materialSlots: {
    skin: 'mat_skin',
    hair: 'mat_hair',
    garmentPrimary: 'mat_garment_primary',
    garmentAccent: 'mat_garment_accent',
    trim: 'mat_trim',
  },
  animationClips: [
    'FloatingIdle',
    'ForwardGlide',
    'FastBoost',
    'BankLeft',
    'BankRight',
    'Inspect',
  ],
};
