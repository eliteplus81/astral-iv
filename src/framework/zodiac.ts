import { UNIVERSE_SCALE } from '../config/app';

export type ZodiacElement = 'Fire' | 'Earth' | 'Air' | 'Water';
export type ZodiacModality = 'Cardinal' | 'Fixed' | 'Mutable';

export type PlanetPatternMode =
  | 0 // Banded Gas / Tide Storms (Sagittarius, Cancer)
  | 1 // Tectonic Fracture Veins / Botanical Filigree (Aries, Virgo)
  | 2 // Dual-Hemisphere Iridescent Prism (Gemini)
  | 3 // Opalescent Pearl & Dream-Nebula Mist (Libra, Pisces)
  | 4 // Sculptural Continents, Terraces & Alpine Ridges (Taurus, Capricorn)
  | 5 // Solar Photosphere / Abyssal Trench / Geodesic Lattice (Leo, Scorpio, Aquarius);

export type RingStyle =
  | 'none'
  | 'twinGlass'
  | 'crystalWide'
  | 'brassStepped'
  | 'brassHairline'
  | 'dataTwin'
  | 'relayMulti'
  | 'solarCorona'
  | 'tideHalo'
  | 'magmaSparks';

export interface PlanetVisualDNA {
  radius: number;
  biomeId: number; // 0..11 unique planet biome
  patternMode: PlanetPatternMode;
  subMode: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  rimColor: string;
  emissiveStrength: number;
  iridescence: number;
  noiseScale: number;
  flowSpeed: number;
  axialTilt: number;
  rotationSpeed: number;
  ringStyle: RingStyle;
  ringPrimary: string;
  ringSecondary: string;
  moonCount: number;
  moonColorA: string;
  moonColorB: string;
}

export interface ZodiacSignDefinition {
  index: number;
  name: string;
  glyph: string;
  biomeTitle: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  degree: number;
  /** Verbatim established user principle: what this Exterior naturally sells */
  sells: string;
  /** Interpretive fundamental commercial/relational proposition */
  proposition: string;
  /** Plain-English beginner takeaway */
  plainSummary: string;
  /** Interpretive visual material summary */
  worldSignature: string;
  /** 3D position along the undulating celestial zodiac ring */
  position: [number, number, number];
  visual: PlanetVisualDNA;
}

export interface FourSignArchetype {
  exterior: ZodiacSignDefinition;
  core: ZodiacSignDefinition;
  /** Unordered pair of opposite signs forming ±90° squares with the Core */
  internals: [ZodiacSignDefinition, ZodiacSignDefinition];
  modalityInversion: {
    exteriorModality: ZodiacModality;
    coreModality: ZodiacModality;
    summary: string;
  };
}

/**
 * Distinct 4-Element Polychromatic Galaxy Families (Instant Visual Color Recognition!)
 * - Fire: Solar Crimson, Molten Amber & Champagne Gold
 * - Earth: Malachite Emerald, Warm Terracotta & Burnished Bronze
 * - Air: Sky Sapphire, Rose-Opal Pearl & Electric Ice-Silver
 * - Water: Deep Royal Indigo, Amethyst Violet & Moonlit Coral-Cyan
 */
export const ELEMENT_PALETTES: Record<
  ZodiacElement,
  {
    voidTint: string;
    primary: string;
    secondary: string;
    highlight: string;
    galaxyPosition: [number, number, number];
    galaxyRotation: [number, number, number];
  }
> = {
  Fire: {
    voidTint: '#160807',
    primary: '#FF542E',
    secondary: '#FFB830',
    highlight: '#FFF0A8',
    galaxyPosition: [176, 48, -248],
    galaxyRotation: [0.88, -0.22, -0.36],
  },
  Earth: {
    voidTint: '#06150E',
    primary: '#2ED47A',
    secondary: '#E2A44C',
    highlight: '#F6E08E',
    galaxyPosition: [-184, 52, -262],
    galaxyRotation: [0.84, 0.28, 0.32],
  },
  Air: {
    voidTint: '#061120',
    primary: '#56C4FF',
    secondary: '#E8B8FF',
    highlight: '#F4FBFF',
    galaxyPosition: [-176, 44, 224],
    galaxyRotation: [0.86, 0.32, -0.28],
  },
  Water: {
    voidTint: '#0B071C',
    primary: '#8B5CF6',
    secondary: '#FF5C9E',
    highlight: '#67E8F9',
    galaxyPosition: [174, 48, 220],
    galaxyRotation: [0.90, -0.26, 0.34],
  },
};

function computePlanetPosition(index: number): [number, number, number] {
  const angle = (index / 12) * Math.PI * 2;
  const r = UNIVERSE_SCALE.ringRadius;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  const y =
    Math.sin(angle * 2 + 0.45) * UNIVERSE_SCALE.verticalWavePrimary +
    Math.cos(angle * 3 - 0.3) * UNIVERSE_SCALE.verticalWaveSecondary;
  return [x, y, z];
}

export const ZODIAC_SIGNS: readonly ZodiacSignDefinition[] = [
  {
    index: 0,
    name: 'Aries',
    glyph: '♈',
    biomeTitle: 'Ignition Forge',
    element: 'Fire',
    modality: 'Cardinal',
    degree: 0,
    sells: 'Action',
    proposition: "Let's make it happen.",
    plainSummary: 'Breaks hesitation and turns intention into immediate forward motion.',
    worldSignature: 'Dark obsidian volcanic basalt crust split by concentrated incandescent magma rifts glowing across its night hemisphere',
    position: computePlanetPosition(0),
    visual: {
      radius: 6.8,
      biomeId: 0,
      patternMode: 1,
      subMode: 0,
      primaryColor: '#1C1412',
      secondaryColor: '#D94E22',
      accentColor: '#F5A642',
      rimColor: '#D66B3E',
      emissiveStrength: 1.0,
      iridescence: 0.06,
      noiseScale: 3.0,
      flowSpeed: 0.22,
      axialTilt: 0.24,
      rotationSpeed: 0.14,
      ringStyle: 'none',
      ringPrimary: '#8C624A',
      ringSecondary: '#4A362C',
      moonCount: 1,
      moonColorA: '#8E827A',
      moonColorB: '#6E645E',
    },
  },
  {
    index: 1,
    name: 'Taurus',
    glyph: '♉',
    biomeTitle: 'Emerald Super-Earth',
    element: 'Earth',
    modality: 'Fixed',
    degree: 30,
    sells: 'Tangibility, processes and results',
    proposition: 'Here is something real that works.',
    plainSummary: 'Builds dependable quality, concrete proof, and steady real-world value.',
    worldSignature: 'Abyssal sapphire oceans with solar glint, emerald forested continents, snow-capped granite peaks, shadowed cyclones & silicate-gold ring',
    position: computePlanetPosition(1),
    visual: {
      radius: 7.7,
      biomeId: 1,
      patternMode: 4,
      subMode: 0,
      primaryColor: '#164A32',
      secondaryColor: '#B87A4B',
      accentColor: '#E8D5A8',
      rimColor: '#76B5E8',
      emissiveStrength: 0.5,
      iridescence: 0.08,
      noiseScale: 2.35,
      flowSpeed: 0.08,
      axialTilt: 0.16,
      rotationSpeed: 0.06,
      ringStyle: 'brassStepped',
      ringPrimary: '#D8C7A6',
      ringSecondary: '#8B7B62',
      moonCount: 1,
      moonColorA: '#C2BEB6',
      moonColorB: '#9A968E',
    },
  },
  {
    index: 2,
    name: 'Gemini',
    glyph: '♊',
    biomeTitle: 'Stratospheric Super-Earth',
    element: 'Air',
    modality: 'Mutable',
    degree: 60,
    sells: 'Information and data',
    proposition: 'Here is something worth knowing.',
    plainSummary: 'Connects dots rapidly, clarifies complex ideas, and sparks fresh insight.',
    worldSignature: 'Layered cerulean-slate & warm pale-amber stratospheric jet streams veiled in silky Rayleigh twilight haze with twin cratered moons',
    position: computePlanetPosition(2),
    visual: {
      radius: 6.7,
      biomeId: 2,
      patternMode: 2,
      subMode: 0,
      primaryColor: '#1B3A5C',
      secondaryColor: '#6EB5E0',
      accentColor: '#DFC7A2',
      rimColor: '#9ED2F5',
      emissiveStrength: 0.6,
      iridescence: 0.14,
      noiseScale: 2.9,
      flowSpeed: 0.24,
      axialTilt: 0.30,
      rotationSpeed: 0.15,
      ringStyle: 'none',
      ringPrimary: '#B8CCD8',
      ringSecondary: '#7B8E9C',
      moonCount: 2,
      moonColorA: '#C8CFD6',
      moonColorB: '#9EA8B2',
    },
  },
  {
    index: 3,
    name: 'Cancer',
    glyph: '♋',
    biomeTitle: 'Pelagic Ocean World',
    element: 'Water',
    modality: 'Cardinal',
    degree: 90,
    sells: 'Emotional bonds',
    proposition: 'You belong here.',
    plainSummary: 'Creates genuine belonging, emotional loyalty, and protective trust.',
    worldSignature: 'Deep marine-indigo pelagic ocean gleaming with solar sun-glint, polar sea-ice packs, shadowed hurricane spirals & icy cratered moon',
    position: computePlanetPosition(3),
    visual: {
      radius: 7.2,
      biomeId: 3,
      patternMode: 0,
      subMode: 1,
      primaryColor: '#0E2947',
      secondaryColor: '#3A8CA8',
      accentColor: '#C8D8E6',
      rimColor: '#7DB8E8',
      emissiveStrength: 0.55,
      iridescence: 0.12,
      noiseScale: 2.4,
      flowSpeed: 0.13,
      axialTilt: 0.18,
      rotationSpeed: 0.08,
      ringStyle: 'none',
      ringPrimary: '#A4B8CC',
      ringSecondary: '#64798F',
      moonCount: 1,
      moonColorA: '#D2DAE2',
      moonColorB: '#A6B4C2',
    },
  },
  {
    index: 4,
    name: 'Leo',
    glyph: '♌',
    biomeTitle: 'Solar Photosphere Giant',
    element: 'Fire',
    modality: 'Fixed',
    degree: 120,
    sells: 'Individual personhood',
    proposition: 'Recognize the significance of the individual.',
    plainSummary: 'Radiates unmistakable personal identity, dignity, and creative presence.',
    worldSignature: 'Photorealistic blazing G-type solar photosphere with convective plasma granulation, Eddington limb darkening & warm golden dust disk',
    position: computePlanetPosition(4),
    visual: {
      radius: 8.5,
      biomeId: 4,
      patternMode: 5,
      subMode: 0,
      primaryColor: '#C44A14',
      secondaryColor: '#F09A2E',
      accentColor: '#FFF0B8',
      rimColor: '#FFC96B',
      emissiveStrength: 1.45,
      iridescence: 0.08,
      noiseScale: 2.8,
      flowSpeed: 0.20,
      axialTilt: 0.09,
      rotationSpeed: 0.08,
      ringStyle: 'solarCorona',
      ringPrimary: '#E4BD82',
      ringSecondary: '#9E6E46',
      moonCount: 2,
      moonColorA: '#CCB99E',
      moonColorB: '#9E8872',
    },
  },
  {
    index: 5,
    name: 'Virgo',
    glyph: '♍',
    biomeTitle: 'Alpine Jade Biosphere',
    element: 'Earth',
    modality: 'Mutable',
    degree: 150,
    sells: 'Practical skills and competence',
    proposition: 'I know how to do this properly.',
    plainSummary: 'Spots flaws early, refines systems cleanly, and proves mastery through craft.',
    worldSignature: 'Lush jade-forest archipelagos, sunlit limestone highlands, specular inland seas & drifting coastal stratus clouds',
    position: computePlanetPosition(5),
    visual: {
      radius: 7.0,
      biomeId: 5,
      patternMode: 1,
      subMode: 1,
      primaryColor: '#174030',
      secondaryColor: '#4E825E',
      accentColor: '#D6C49A',
      rimColor: '#8BC2B4',
      emissiveStrength: 0.45,
      iridescence: 0.08,
      noiseScale: 2.8,
      flowSpeed: 0.09,
      axialTilt: 0.20,
      rotationSpeed: 0.08,
      ringStyle: 'none',
      ringPrimary: '#C9BC9C',
      ringSecondary: '#7E8C7A',
      moonCount: 1,
      moonColorA: '#C7C1B5',
      moonColorB: '#9D978B',
    },
  },
  {
    index: 6,
    name: 'Libra',
    glyph: '♎',
    biomeTitle: 'Venusian Pearl World',
    element: 'Air',
    modality: 'Cardinal',
    degree: 180,
    sells: 'Social connection',
    proposition: 'We can create something valuable together.',
    plainSummary: 'Weighs terms fairly, builds alliances, and designs harmonious partnerships.',
    worldSignature: 'Silky champagne-ivory & dusty rose-pearl Venusian chevron cloud decks suspended inside delicate satin-ice twin rings',
    position: computePlanetPosition(6),
    visual: {
      radius: 7.6,
      biomeId: 6,
      patternMode: 3,
      subMode: 0,
      primaryColor: '#4A4357',
      secondaryColor: '#D4A8B2',
      accentColor: '#EDE2D8',
      rimColor: '#EDD4CC',
      emissiveStrength: 0.55,
      iridescence: 0.14,
      noiseScale: 2.2,
      flowSpeed: 0.12,
      axialTilt: 0.16,
      rotationSpeed: 0.07,
      ringStyle: 'twinGlass',
      ringPrimary: '#E2D6CE',
      ringSecondary: '#A89BA4',
      moonCount: 2,
      moonColorA: '#D6CFD0',
      moonColorB: '#ADAAB2',
    },
  },
  {
    index: 7,
    name: 'Scorpio',
    glyph: '♏',
    biomeTitle: 'Cryo-Obsidian Abyss',
    element: 'Water',
    modality: 'Fixed',
    degree: 210,
    sells: 'In-depth intuition',
    proposition: 'There is something deeper worth understanding.',
    plainSummary: 'Reads hidden motives, uncovers root truths, and holds intense focus.',
    worldSignature: 'Midnight-indigo nitrogen-ice plains, dusty plum tholin basins, frosted crater ridges & subtle night-side hydrothermal trenches',
    position: computePlanetPosition(7),
    visual: {
      radius: 7.3,
      biomeId: 7,
      patternMode: 5,
      subMode: 1,
      primaryColor: '#141226',
      secondaryColor: '#7A5EA8',
      accentColor: '#A85C7E',
      rimColor: '#8B74B8',
      emissiveStrength: 0.65,
      iridescence: 0.10,
      noiseScale: 2.9,
      flowSpeed: 0.10,
      axialTilt: 0.26,
      rotationSpeed: 0.07,
      ringStyle: 'none',
      ringPrimary: '#8C7BA6',
      ringSecondary: '#4E4466',
      moonCount: 1,
      moonColorA: '#8A8496',
      moonColorB: '#666073',
    },
  },
  {
    index: 8,
    name: 'Sagittarius',
    glyph: '♐',
    biomeTitle: 'Juno Storm Giant',
    element: 'Fire',
    modality: 'Mutable',
    degree: 240,
    sells: 'Excitement and optimism',
    proposition: 'Look at what is possible.',
    plainSummary: 'Expands horizons, rallies belief in bigger futures, and energizes exploration.',
    worldSignature: 'Colossal Jupiter-class sienna, ochre & ivory storm giant with Kelvin-Helmholtz zonal belts, Great Storm Oval & wide Cassini rings',
    position: computePlanetPosition(8),
    visual: {
      radius: 8.8,
      biomeId: 8,
      patternMode: 0,
      subMode: 0,
      primaryColor: '#5C2418',
      secondaryColor: '#D47B4A',
      accentColor: '#EBD6B7',
      rimColor: '#D9A77C',
      emissiveStrength: 0.55,
      iridescence: 0.08,
      noiseScale: 2.4,
      flowSpeed: 0.18,
      axialTilt: 0.30,
      rotationSpeed: 0.11,
      ringStyle: 'crystalWide',
      ringPrimary: '#E3D0B2',
      ringSecondary: '#9B856A',
      moonCount: 2,
      moonColorA: '#D4C29E',
      moonColorB: '#B8C0C8',
    },
  },
  {
    index: 9,
    name: 'Capricorn',
    glyph: '♑',
    biomeTitle: 'Obsidian Rift World',
    element: 'Earth',
    modality: 'Cardinal',
    degree: 270,
    sells: 'Long-term planning and execution',
    proposition: 'Here is how we reach the objective.',
    plainSummary: 'Architects multi-step roadmaps, enforces discipline, and finishes the climb.',
    worldSignature: 'High-relief granite & iron-oxide mountain ranges carved by deep canyon rifts, polar ice caps & thin dusty amber haze',
    position: computePlanetPosition(9),
    visual: {
      radius: 8.0,
      biomeId: 9,
      patternMode: 4,
      subMode: 1,
      primaryColor: '#22282B',
      secondaryColor: '#7A5440',
      accentColor: '#C4B399',
      rimColor: '#C4A88B',
      emissiveStrength: 0.45,
      iridescence: 0.06,
      noiseScale: 2.8,
      flowSpeed: 0.05,
      axialTilt: 0.14,
      rotationSpeed: 0.05,
      ringStyle: 'none',
      ringPrimary: '#C2B49A',
      ringSecondary: '#736C62',
      moonCount: 1,
      moonColorA: '#A69E94',
      moonColorB: '#7F7870',
    },
  },
  {
    index: 10,
    name: 'Aquarius',
    glyph: '♒',
    biomeTitle: 'Cobalt Methane Giant',
    element: 'Air',
    modality: 'Fixed',
    degree: 300,
    sells: 'Deep intellectual systems thinking',
    proposition: 'Here is how everything connects and can be improved.',
    plainSummary: 'Sees the whole blueprint, spots leverage points, and invents better structures.',
    worldSignature: 'Voyager-grade deep cobalt & sapphire methane ice giant streaked with bright high-altitude white cirrus & gossamer ice rings',
    position: computePlanetPosition(10),
    visual: {
      radius: 7.6,
      biomeId: 10,
      patternMode: 5,
      subMode: 2,
      primaryColor: '#102C60',
      secondaryColor: '#3B82C4',
      accentColor: '#D6ECFF',
      rimColor: '#6EB8F5',
      emissiveStrength: 0.55,
      iridescence: 0.10,
      noiseScale: 2.8,
      flowSpeed: 0.16,
      axialTilt: 0.36,
      rotationSpeed: 0.11,
      ringStyle: 'relayMulti',
      ringPrimary: '#A4C8E0',
      ringSecondary: '#5F7F99',
      moonCount: 2,
      moonColorA: '#C4D2DE',
      moonColorB: '#98A8B8',
    },
  },
  {
    index: 11,
    name: 'Pisces',
    glyph: '♓',
    biomeTitle: 'Cryo-Glacier Ocean',
    element: 'Water',
    modality: 'Mutable',
    degree: 330,
    sells: 'Dreams',
    proposition: 'Imagine what could exist.',
    plainSummary: 'Envisions inspiring worlds, weaves story & atmosphere, and sparks imagination.',
    worldSignature: 'Luminous silver-ivory fractured glacier shell crisscrossed by deep sapphire cryotectonic faults & faint icy plume halo',
    position: computePlanetPosition(11),
    visual: {
      radius: 7.4,
      biomeId: 11,
      patternMode: 3,
      subMode: 1,
      primaryColor: '#2B3E66',
      secondaryColor: '#9BB4D6',
      accentColor: '#DCE6F2',
      rimColor: '#A8C8E8',
      emissiveStrength: 0.50,
      iridescence: 0.14,
      noiseScale: 2.5,
      flowSpeed: 0.08,
      axialTilt: 0.24,
      rotationSpeed: 0.08,
      ringStyle: 'tideHalo',
      ringPrimary: '#BCCCE0',
      ringSecondary: '#6F84A4',
      moonCount: 1,
      moonColorA: '#D0DAE6',
      moonColorB: '#9CAEC2',
    },
  },
] as const;

const MODALITY_INVERSION_SUMMARY: Record<ZodiacModality, { core: ZodiacModality; summary: string }> = {
  Cardinal: {
    core: 'Mutable',
    summary: 'Outward Starter (initiation) paired with an adaptable, analytical Adapter inner engine.',
  },
  Fixed: {
    core: 'Cardinal',
    summary: 'Outward Anchor (steadiness & conviction) powered by a proactive Starter inner drive.',
  },
  Mutable: {
    core: 'Fixed',
    summary: 'Outward Adapter (flexibility) anchored underneath by persistent, determined Anchor resolve.',
  },
};

/** Compute full 4-sign archetype from birth-date Core index n (0..11) */
export function getArchetypeByCore(coreIndex: number): FourSignArchetype {
  const n = ((coreIndex % 12) + 12) % 12;
  const exterior = ZODIAC_SIGNS[(n + 4) % 12];
  const core = ZODIAC_SIGNS[n];
  const internalA = ZODIAC_SIGNS[(n + 3) % 12];
  const internalB = ZODIAC_SIGNS[(n + 9) % 12];
  const inv = MODALITY_INVERSION_SUMMARY[exterior.modality];
  return {
    exterior,
    core,
    internals: [internalA, internalB],
    modalityInversion: {
      exteriorModality: exterior.modality,
      coreModality: inv.core,
      summary: inv.summary,
    },
  };
}

/** Reverse lookup: compute full 4-sign archetype from Exterior index e (0..11) */
export function getArchetypeByExterior(exteriorIndex: number): FourSignArchetype {
  const e = ((exteriorIndex % 12) + 12) % 12;
  const coreIndex = (e + 8) % 12;
  return getArchetypeByCore(coreIndex);
}

/** Standard tropical zodiac month/day ranges with ±1 day cusp detection (Month+Day only; zero birth-year friction) */
const SIGN_DATE_STARTS: ReadonlyArray<{ signIndex: number; month: number; day: number }> = [
  { signIndex: 9, month: 1, day: 1 },   // Capricorn (Dec 22 - Jan 19)
  { signIndex: 10, month: 1, day: 20 }, // Aquarius
  { signIndex: 11, month: 2, day: 19 }, // Pisces
  { signIndex: 0, month: 3, day: 21 },  // Aries
  { signIndex: 1, month: 4, day: 20 },  // Taurus
  { signIndex: 2, month: 5, day: 21 },  // Gemini
  { signIndex: 3, month: 6, day: 21 },  // Cancer
  { signIndex: 4, month: 7, day: 23 },  // Leo
  { signIndex: 5, month: 8, day: 23 },  // Virgo
  { signIndex: 6, month: 9, day: 23 },  // Libra
  { signIndex: 7, month: 10, day: 23 }, // Scorpio
  { signIndex: 8, month: 11, day: 22 }, // Sagittarius
  { signIndex: 9, month: 12, day: 22 }, // Capricorn
];

export interface BirthDateResolution {
  coreIndex: number;
  isCusp: boolean;
  cuspAlternateCoreIndex: number | null;
}

export function resolveBirthDateToCore(month: number, day: number): BirthDateResolution {
  const mmdd = month * 100 + day;
  let coreIndex = 9;
  let cuspAlternateCoreIndex: number | null = null;

  for (let i = 1; i < SIGN_DATE_STARTS.length; i++) {
    const start = SIGN_DATE_STARTS[i];
    const startVal = start.month * 100 + start.day;
    if (mmdd >= startVal) {
      coreIndex = start.signIndex;
    }
    const diff = mmdd - startVal;
    if (diff === 0 || diff === 1) {
      cuspAlternateCoreIndex = SIGN_DATE_STARTS[i - 1].signIndex;
    } else if (diff === -1) {
      cuspAlternateCoreIndex = start.signIndex;
    }
  }

  return {
    coreIndex,
    isCusp: cuspAlternateCoreIndex !== null,
    cuspAlternateCoreIndex,
  };
}
