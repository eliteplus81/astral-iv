import { isMixamoRuntimeAvailable } from './mixamoManifest';

export type AvatarStyleId = 'mixamo' | 'realist' | 'anime';
export type BodyFormId = 'masculine' | 'feminine';
export type HeritageId = 'global' | 'african' | 'east_asian' | 'south_asian' | 'latine' | 'european';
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
  { id: 'mixamo', label: '✦ Cinema Mocap' },
  { id: 'realist', label: '◇ Custom Realist' },
  { id: 'anime', label: '✧ Stylized' },
];

export function getAvailableAvatarStyleOptions(): readonly { id: AvatarStyleId; label: string }[] {
  return isMixamoRuntimeAvailable()
    ? AVATAR_STYLE_OPTIONS
    : AVATAR_STYLE_OPTIONS.filter((opt) => opt.id !== 'mixamo');
}

export const BODY_FORM_OPTIONS: readonly { id: BodyFormId; label: string }[] = [
  { id: 'masculine', label: '✦ Masculine' },
  { id: 'feminine', label: '✧ Feminine' },
];

export const HERITAGE_OPTIONS: readonly { id: HeritageId; label: string; short: string }[] = [
  { id: 'global', label: 'Global Blend', short: 'Global' },
  { id: 'african', label: 'Afro-Diasporic', short: 'Afro' },
  { id: 'east_asian', label: 'East & SE Asian', short: 'E. Asian' },
  { id: 'south_asian', label: 'South Asian / MENA', short: 'S. Asian' },
  { id: 'latine', label: 'Latine / Indigenous', short: 'Latine' },
  { id: 'european', label: 'European', short: 'Euro' },
];

/** GPU 3D Facial Morph Weights [HeritageAfro, HeritageAsian, HeritageEuro] relative to balanced Global Base */
export const HERITAGE_WEIGHTS: Record<HeritageId, readonly [number, number, number]> = {
  global: [0.0, 0.0, 0.0],
  african: [1.0, 0.0, 0.0],
  east_asian: [0.0, 1.0, 0.0],
  south_asian: [0.45, 0.10, 0.45],
  latine: [0.48, 0.48, 0.12],
  european: [0.0, 0.0, 1.0],
};

export const EYE_TONE_OPTIONS: readonly { id: EyeToneId; label: string; hex: string }[] = [
  { id: 'deep_brown', label: 'Deep Brown', hex: '#2B1810' },
  { id: 'amber', label: 'Amber Hazel', hex: '#9A6024' },
  { id: 'emerald', label: 'Emerald', hex: '#258A68' },
  { id: 'sapphire', label: 'Sapphire', hex: '#2864B8' },
  { id: 'aura', label: 'Exterior Aura', hex: '#38FFD6' },
];

export const SKIN_PRESETS: readonly { label: string; hex: string; sheen: number }[] = [
  { label: 'Deep Ebony', hex: '#3E2318', sheen: 0.20 },
  { label: 'Rich Espresso', hex: '#5C3422', sheen: 0.19 },
  { label: 'Warm Mahogany', hex: '#7D4B32', sheen: 0.18 },
  { label: 'Golden Bronze', hex: '#A96E4B', sheen: 0.16 },
  { label: 'Warm Olive', hex: '#C7926A', sheen: 0.15 },
  { label: 'Honey Ochre', hex: '#DFB48E', sheen: 0.14 },
  { label: 'Warm Porcelain', hex: '#F4DBCC', sheen: 0.14 },
  { label: 'Celestial Opal', hex: '#E4F6F3', sheen: 0.56 },
  { label: 'Obsidian Star', hex: '#23323B', sheen: 0.62 },
];

export const HAIR_PRESETS: readonly { label: string; hex: string }[] = [
  { label: 'Ink Jet', hex: '#1B2129' },
  { label: 'Warm Chestnut', hex: '#4D2F24' },
  { label: 'Sunlit Blonde', hex: '#DFBE86' },
  { label: 'Silver Mist', hex: '#C6D9E2' },
  { label: 'Glacier Mint', hex: '#63F2D6' },
  { label: 'Coral Flame', hex: '#F26B63' },
];

export const GARMENT_PALETTES: readonly { label: string; primary: string; secondary: string }[] = [
  { label: 'Opal Celadon', primary: '#EDF8F5', secondary: '#38FFD6' },
  { label: 'Abyssal Jade', primary: '#0D3D3F', secondary: '#C8FF2E' },
  { label: 'Solar Silk', primary: '#FFF1D2', secondary: '#FFB800' },
  { label: 'Cerulean Glass', primary: '#133F63', secondary: '#00A8FF' },
  { label: 'Coral Dawn', primary: '#4D1A2B', secondary: '#FF5C8A' },
  { label: 'Velvet Obsidian', primary: '#131C22', secondary: '#FFE46B' },
];

export const TRIM_COLORS: Record<TrimFinishId, { label: string; hex: string }> = {
  champagne: { label: 'Champagne Gold', hex: '#E8C872' },
  silver: { label: 'Liquid Silver', hex: '#DAEAF2' },
  bismuth: { label: 'Bismuth Mint', hex: '#69FFD9' },
  copper: { label: 'Rose Copper', hex: '#E88B72' },
};

export const HERITAGE_PRESET_DEFAULTS: Record<
  HeritageId,
  { skinTone: string; skinCelestialSheen: number; hairColor: string; hairStyle: HairStyleId; eyeTone: EyeToneId }
> = {
  global: { skinTone: '#C7926A', skinCelestialSheen: 0.15, hairColor: '#1B2129', hairStyle: 'flowing', eyeTone: 'deep_brown' },
  african: { skinTone: '#5C3422', skinCelestialSheen: 0.19, hairColor: '#1B2129', hairStyle: 'coils', eyeTone: 'deep_brown' },
  east_asian: { skinTone: '#DFB48E', skinCelestialSheen: 0.14, hairColor: '#1B2129', hairStyle: 'swept', eyeTone: 'deep_brown' },
  south_asian: { skinTone: '#8C583A', skinCelestialSheen: 0.17, hairColor: '#1B2129', hairStyle: 'flowing', eyeTone: 'deep_brown' },
  latine: { skinTone: '#B87E58', skinCelestialSheen: 0.16, hairColor: '#2B1D17', hairStyle: 'flowing', eyeTone: 'amber' },
  european: { skinTone: '#E8C5B0', skinCelestialSheen: 0.14, hairColor: '#4D2F24', hairStyle: 'flowing', eyeTone: 'emerald' },
};

export const ELEMENT_GARMENT_PALETTE: Record<
  'Fire' | 'Earth' | 'Air' | 'Water',
  { garmentPrimary: string; garmentSecondary: string; trimFinish: TrimFinishId }
> = {
  Fire: { garmentPrimary: '#302A2E', garmentSecondary: '#D88D54', trimFinish: 'copper' },
  Earth: { garmentPrimary: '#2E3B35', garmentSecondary: '#CEB482', trimFinish: 'champagne' },
  Air: { garmentPrimary: '#2A384A', garmentSecondary: '#B2CBE0', trimFinish: 'silver' },
  Water: { garmentPrimary: '#2C334E', garmentSecondary: '#A8B8E0', trimFinish: 'silver' },
};

export const DEFAULT_AVATAR: AvatarProfile = {
  avatarStyle: isMixamoRuntimeAvailable() ? 'mixamo' : 'realist',
  bodyForm: 'masculine',
  heritage: 'global',
  eyeTone: 'deep_brown',
  skinTone: '#C7926A',
  skinCelestialSheen: 0.04,
  hairStyle: 'flowing',
  hairColor: '#1B1A18',
  garmentStyle: 'tunic',
  garmentPrimary: '#2A384A',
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
    if (merged.avatarStyle === 'mixamo' && !isMixamoRuntimeAvailable()) {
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
