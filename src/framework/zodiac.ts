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
  | 'saturnCassini'
  | 'uranusVertical'
  | 'jupiterGossamer'
  | 'neptuneArcs';

export interface PlanetVisualDNA {
  radius: number;
  biomeId: number; // 0..11 unique consensus planetary model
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
  axialRoll?: number;
  rotationSpeed: number;
  ringStyle: RingStyle;
  ringPrimary: string;
  ringSecondary: string;
  hasClouds?: boolean;
  cloudColor?: string;
  cloudOpacity?: number;
  cloudSpeed?: number;
  isStar?: boolean;
  moonCount: number;
  moonColorA: string;
  moonColorB: string;
  moonScaleA?: number;
  moonScaleB?: number;
  moonAtmoA?: string;
}

export interface ZodiacSignDefinition {
  index: number;
  name: string;
  glyph: string;
  /** Consensus astrological ruling planet or luminary */
  rulingPlanet: string;
  /** Distinct astronomical subtitle (e.g. differentiating Earth/Air faces of Venus & Mercury, or co-rulers) */
  planetSubtitle: string;
  /** Traditional co-ruler where modern consensus shifted (Scorpio/Mars, Aquarius/Saturn, Pisces/Jupiter) */
  traditionalCoRuler?: string;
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
    rulingPlanet: 'Mars',
    planetSubtitle: 'The Red Planet',
    biomeTitle: 'Mars · Valles Marineris',
    element: 'Fire',
    modality: 'Cardinal',
    degree: 0,
    sells: 'Action',
    proposition: "Let's make it happen.",
    plainSummary: 'Breaks hesitation and turns intention into immediate forward motion.',
    worldSignature: 'Iron-oxide ochre deserts, dark basaltic Syrtis Major shields, Valles Marineris chasm, polar CO₂ ice caps, dusty butterscotch limb haze & twin moons Phobos and Deimos',
    position: computePlanetPosition(0),
    visual: {
      radius: 70.0, // NASA Mars equatorial radius: 3,390 km (1.20 * sqrt(km))
      biomeId: 0, // Mars
      patternMode: 1,
      subMode: 0,
      primaryColor: '#7C3620',
      secondaryColor: '#E0673B',
      accentColor: '#F4B886',
      rimColor: '#E38A5C',
      emissiveStrength: 0.15,
      iridescence: 0.02,
      noiseScale: 2.8,
      flowSpeed: 0.06,
      axialTilt: 0.44, // 25.2° Mars obliquity
      rotationSpeed: 0.085,
      ringStyle: 'none',
      ringPrimary: '#8C624A',
      ringSecondary: '#4A362C',
      hasClouds: true,
      cloudColor: '#E6B998',
      cloudOpacity: 0.22,
      cloudSpeed: 0.03,
      moonCount: 2, // Phobos & Deimos
      moonColorA: '#8B796E',
      moonColorB: '#74665E',
      moonScaleA: 0.045,
      moonScaleB: 0.032,
    },
  },
  {
    index: 1,
    name: 'Taurus',
    glyph: '♉',
    rulingPlanet: 'Venus',
    planetSubtitle: 'Aphrodite Terra · Earth-Venus',
    biomeTitle: 'Venus · Aphrodite Highlands',
    element: 'Earth',
    modality: 'Fixed',
    degree: 30,
    sells: 'Tangibility, processes and results',
    proposition: 'Here is something real that works.',
    plainSummary: 'Builds dependable quality, concrete proof, and steady real-world value.',
    worldSignature: 'Venusian golden-amber super-rotating cloud veil parting over Aphrodite Terra basalt highlands, radiant amber twilight scattering & volcanic mineral sheen',
    position: computePlanetPosition(1),
    visual: {
      radius: 93.4, // NASA Venus equatorial radius: 6,052 km
      biomeId: 1, // Venus (Taurus — dense golden-amber surface & volcanic veil)
      patternMode: 4,
      subMode: 0,
      primaryColor: '#8A5B2C',
      secondaryColor: '#D9A95B',
      accentColor: '#F3DFB4',
      rimColor: '#F0C882',
      emissiveStrength: 0.22,
      iridescence: 0.05,
      noiseScale: 2.4,
      flowSpeed: 0.11,
      axialTilt: 0.05, // Venus near-vertical retrograde axis
      rotationSpeed: -0.04,
      ringStyle: 'none',
      ringPrimary: '#D8C7A6',
      ringSecondary: '#8B7B62',
      hasClouds: true,
      cloudColor: '#F2DCAD',
      cloudOpacity: 0.56,
      cloudSpeed: -0.065,
      moonCount: 0, // Venus has no natural moons
      moonColorA: '#C2BEB6',
      moonColorB: '#9A968E',
    },
  },
  {
    index: 2,
    name: 'Gemini',
    glyph: '♊',
    rulingPlanet: 'Mercury',
    planetSubtitle: 'Swift Terminator · Air-Mercury',
    biomeTitle: 'Mercury · Kuiper Ray Craterlands',
    element: 'Air',
    modality: 'Mutable',
    degree: 60,
    sells: 'Information and data',
    proposition: 'Here is something worth knowing.',
    plainSummary: 'Connects dots rapidly, clarifies complex ideas, and sparks fresh insight.',
    worldSignature: 'MESSENGER-grade heavily cratered silver-slate silicate crust, dazzling bright Kuiper ejecta ray systems & stark sunlit/night terminator relief',
    position: computePlanetPosition(2),
    visual: {
      radius: 59.3, // NASA Mercury equatorial radius: 2,440 km
      biomeId: 2, // Mercury (Gemini — sunlit ray craters & swift silver terminator)
      patternMode: 2,
      subMode: 0,
      primaryColor: '#565961',
      secondaryColor: '#90C4E8',
      accentColor: '#DFECF6',
      rimColor: '#B5CBE0',
      emissiveStrength: 0.05,
      iridescence: 0.04,
      noiseScale: 3.1,
      flowSpeed: 0.02,
      axialTilt: 0.03, // Mercury near-zero obliquity
      rotationSpeed: 0.055,
      ringStyle: 'none',
      ringPrimary: '#B8CCD8',
      ringSecondary: '#7B8E9C',
      hasClouds: false,
      moonCount: 0, // Mercury has no moons
      moonColorA: '#C8CFD6',
      moonColorB: '#9EA8B2',
    },
  },
  {
    index: 3,
    name: 'Cancer',
    glyph: '♋',
    rulingPlanet: 'The Moon',
    planetSubtitle: 'Luna · Sea of Tranquility',
    biomeTitle: 'Luna · Lunar Maria & Highlands',
    element: 'Water',
    modality: 'Cardinal',
    degree: 90,
    sells: 'Emotional bonds',
    proposition: 'You belong here.',
    plainSummary: 'Creates genuine belonging, emotional loyalty, and protective trust.',
    worldSignature: 'Photorealistic LRO lunar regolith with dark volcanic basalt Maria seas, luminous silver-ivory anorthosite highlands & bright Tycho impact rays',
    position: computePlanetPosition(3),
    visual: {
      radius: 50.0, // NASA Moon equatorial radius: 1,737 km
      biomeId: 3, // The Moon (Luna)
      patternMode: 0,
      subMode: 1,
      primaryColor: '#4E545E',
      secondaryColor: '#9BC4E6',
      accentColor: '#E5EEF6',
      rimColor: '#C9DCEF',
      emissiveStrength: 0.06,
      iridescence: 0.03,
      noiseScale: 2.7,
      flowSpeed: 0.01,
      axialTilt: 0.11,
      rotationSpeed: 0.042,
      ringStyle: 'none',
      ringPrimary: '#A4B8CC',
      ringSecondary: '#64798F',
      hasClouds: false,
      moonCount: 0,
      moonColorA: '#D2DAE2',
      moonColorB: '#A6B4C2',
    },
  },
  {
    index: 4,
    name: 'Leo',
    glyph: '♌',
    rulingPlanet: 'The Sun',
    planetSubtitle: 'Sol · Solar Photosphere',
    biomeTitle: 'Sol · Blazing Solar Photosphere',
    element: 'Fire',
    modality: 'Fixed',
    degree: 120,
    sells: 'Individual personhood',
    proposition: 'Recognize the significance of the individual.',
    plainSummary: 'Radiates unmistakable personal identity, dignity, and creative presence.',
    worldSignature: 'NASA SDO G-type blazing solar photosphere with convective plasma granulation, magnetic sunspot groups, Eddington limb darkening & arching coronal prominences',
    position: computePlanetPosition(4),
    visual: {
      radius: 410.0, // NASA Sun (696,340 km — largest body on the ring, clearing adjacent stations)
      biomeId: 4, // The Sun (Sol)
      patternMode: 5,
      subMode: 0,
      primaryColor: '#C44A14',
      secondaryColor: '#F5A538',
      accentColor: '#FFF0B8',
      rimColor: '#FFC96B',
      emissiveStrength: 1.5,
      iridescence: 0.04,
      noiseScale: 3.0,
      flowSpeed: 0.18,
      axialTilt: 0.12,
      rotationSpeed: 0.055,
      ringStyle: 'none', // Stars do not wear icy planetary rings
      ringPrimary: '#E4BD82',
      ringSecondary: '#9E6E46',
      hasClouds: false,
      isStar: true,
      moonCount: 0,
      moonColorA: '#CCB99E',
      moonColorB: '#9E8872',
    },
  },
  {
    index: 5,
    name: 'Virgo',
    glyph: '♍',
    rulingPlanet: 'Mercury',
    planetSubtitle: 'Caloris Basin · Earth-Mercury',
    biomeTitle: 'Mercury · Caloris Ringed Basin',
    element: 'Earth',
    modality: 'Mutable',
    degree: 150,
    sells: 'Practical skills and competence',
    proposition: 'I know how to do this properly.',
    plainSummary: 'Spots flaws early, refines systems cleanly, and proves mastery through craft.',
    worldSignature: 'Warm iron-silicate Mercury hemisphere sculpted by the vast ringed Caloris Basin, terraced impact scarps & permanently shadowed polar water-ice craters',
    position: computePlanetPosition(5),
    visual: {
      radius: 59.3, // NASA Mercury equatorial radius: 2,440 km
      biomeId: 5, // Mercury (Virgo — warm mineral Caloris Basin & precision scarps)
      patternMode: 1,
      subMode: 1,
      primaryColor: '#5B564E',
      secondaryColor: '#72C29E',
      accentColor: '#E2D5BC',
      rimColor: '#C2B79E',
      emissiveStrength: 0.05,
      iridescence: 0.03,
      noiseScale: 3.2,
      flowSpeed: 0.02,
      axialTilt: 0.04,
      rotationSpeed: 0.05,
      ringStyle: 'none',
      ringPrimary: '#C9BC9C',
      ringSecondary: '#7E8C7A',
      hasClouds: false,
      moonCount: 0,
      moonColorA: '#C7C1B5',
      moonColorB: '#9D978B',
    },
  },
  {
    index: 6,
    name: 'Libra',
    glyph: '♎',
    rulingPlanet: 'Venus',
    planetSubtitle: 'Morning Star · Air-Venus',
    biomeTitle: 'Venus · Pearl-Gold Cloud Deck',
    element: 'Air',
    modality: 'Cardinal',
    degree: 180,
    sells: 'Social connection',
    proposition: 'We can create something valuable together.',
    plainSummary: 'Weighs terms fairly, builds alliances, and designs harmonious partnerships.',
    worldSignature: 'Akatsuki-grade silky champagne-ivory & pale rose-pearl Venusian Y-chevron sulfuric cloud decks glowing with serene golden-hour atmospheric scattering',
    position: computePlanetPosition(6),
    visual: {
      radius: 93.4, // NASA Venus equatorial radius: 6,052 km
      biomeId: 6, // Venus (Libra — luminous Akatsuki upper pearl-gold cloud deck)
      patternMode: 3,
      subMode: 0,
      primaryColor: '#8B796B',
      secondaryColor: '#E4B3BC',
      accentColor: '#F5E8DC',
      rimColor: '#F2D8C4',
      emissiveStrength: 0.14,
      iridescence: 0.06,
      noiseScale: 2.2,
      flowSpeed: 0.12,
      axialTilt: 0.05,
      rotationSpeed: -0.045,
      ringStyle: 'none', // Authentic Venus has no rings
      ringPrimary: '#E2D6CE',
      ringSecondary: '#A89BA4',
      hasClouds: true,
      cloudColor: '#F8EBE0',
      cloudOpacity: 0.62,
      cloudSpeed: -0.075,
      moonCount: 0,
      moonColorA: '#D6CFD0',
      moonColorB: '#ADAAB2',
    },
  },
  {
    index: 7,
    name: 'Scorpio',
    glyph: '♏',
    rulingPlanet: 'Pluto',
    planetSubtitle: 'Sputnik Planitia · Co-ruler Mars',
    traditionalCoRuler: 'Mars',
    biomeTitle: 'Pluto · Tombaugh Regio & Cthulhu Macula',
    element: 'Water',
    modality: 'Fixed',
    degree: 210,
    sells: 'In-depth intuition',
    proposition: 'There is something deeper worth understanding.',
    plainSummary: 'Reads hidden motives, uncovers root truths, and holds intense focus.',
    worldSignature: 'New Horizons nitrogen-ice heart of Sputnik Planitia, dark crimson-umber Cthulhu Macula tholin mountains, wispy blue methane haze & oversized binary moon Charon',
    position: computePlanetPosition(7),
    visual: {
      radius: 41.4, // NASA Pluto equatorial radius: 1,188 km
      biomeId: 7, // Pluto
      patternMode: 5,
      subMode: 1,
      primaryColor: '#4A2B26',
      secondaryColor: '#B085E8',
      accentColor: '#E8D8C8',
      rimColor: '#7EB4E8',
      emissiveStrength: 0.08,
      iridescence: 0.04,
      noiseScale: 2.6,
      flowSpeed: 0.03,
      axialTilt: 0.42,
      rotationSpeed: 0.045,
      ringStyle: 'none',
      ringPrimary: '#8C7BA6',
      ringSecondary: '#4E4466',
      hasClouds: false,
      moonCount: 1, // Oversized binary companion Charon
      moonColorA: '#9D9691',
      moonColorB: '#736D69',
      moonScaleA: 0.42, // Charon is half Pluto's diameter!
    },
  },
  {
    index: 8,
    name: 'Sagittarius',
    glyph: '♐',
    rulingPlanet: 'Jupiter',
    planetSubtitle: 'King of Worlds · Great Red Spot',
    biomeTitle: 'Jupiter · Great Red Storm Giant',
    element: 'Fire',
    modality: 'Mutable',
    degree: 240,
    sells: 'Excitement and optimism',
    proposition: 'Look at what is possible.',
    plainSummary: 'Expands horizons, rallies belief in bigger futures, and energizes exploration.',
    worldSignature: 'Juno-grade colossal ochre, sienna & cream ammonia cloud bands, turbulent Kelvin-Helmholtz festoons, Great Red Spot anticyclone, faint gossamer ring & Galilean moons Io and Europa',
    position: computePlanetPosition(8),
    visual: {
      radius: 317.3, // NASA Jupiter equatorial radius: 69,911 km
      biomeId: 8, // Jupiter
      patternMode: 0,
      subMode: 0,
      primaryColor: '#6D3520',
      secondaryColor: '#E69158',
      accentColor: '#F3E3CA',
      rimColor: '#D9AE84',
      emissiveStrength: 0.08,
      iridescence: 0.03,
      noiseScale: 2.3,
      flowSpeed: 0.16,
      axialTilt: 0.055, // Jupiter 3.1° obliquity
      rotationSpeed: 0.12,
      ringStyle: 'jupiterGossamer',
      ringPrimary: '#C8B094',
      ringSecondary: '#7B6754',
      hasClouds: true,
      cloudColor: '#F5E7D2',
      cloudOpacity: 0.34,
      cloudSpeed: 0.05,
      moonCount: 2, // Io (sulfurous gold) & Europa (cracked ice)
      moonColorA: '#DEC678',
      moonColorB: '#CFD8E0',
      moonScaleA: 0.11,
      moonScaleB: 0.10,
    },
  },
  {
    index: 9,
    name: 'Capricorn',
    glyph: '♑',
    rulingPlanet: 'Saturn',
    planetSubtitle: 'The Ringed Sovereign',
    biomeTitle: 'Saturn · Cassini Ring System',
    element: 'Earth',
    modality: 'Cardinal',
    degree: 270,
    sells: 'Long-term planning and execution',
    proposition: 'Here is how we reach the objective.',
    plainSummary: 'Architects multi-step roadmaps, enforces discipline, and finishes the climb.',
    worldSignature: 'Cassini-grade pale butterscotch & champagne banded gas giant, North Polar Hexagon, colossal crystalline Cassini-Encke ring system casting razor shadows & hazy golden moon Titan',
    position: computePlanetPosition(9),
    visual: {
      radius: 289.6, // NASA Saturn equatorial radius: 58,232 km
      biomeId: 9, // Saturn!
      patternMode: 4,
      subMode: 1,
      primaryColor: '#9B845E',
      secondaryColor: '#DEC08A',
      accentColor: '#F5E7C6',
      rimColor: '#E6D0A0',
      emissiveStrength: 0.08,
      iridescence: 0.04,
      noiseScale: 2.2,
      flowSpeed: 0.09,
      axialTilt: 0.466, // 26.7° authentic Saturn obliquity!
      rotationSpeed: 0.10,
      ringStyle: 'saturnCassini', // THE iconic grand Cassini ring system!
      ringPrimary: '#EADAC0',
      ringSecondary: '#A89476',
      hasClouds: true,
      cloudColor: '#F4E8CC',
      cloudOpacity: 0.28,
      cloudSpeed: 0.035,
      moonCount: 2, // Titan (golden hazy) & Enceladus (icy white)
      moonColorA: '#D9A75A',
      moonColorB: '#E2E9F2',
      moonScaleA: 0.135,
      moonScaleB: 0.075,
      moonAtmoA: '#F2B862',
    },
  },
  {
    index: 10,
    name: 'Aquarius',
    glyph: '♒',
    rulingPlanet: 'Uranus',
    planetSubtitle: 'Sideways Ice Giant · Co-ruler Saturn',
    traditionalCoRuler: 'Saturn',
    biomeTitle: 'Uranus · Sideways Cyan Ice Giant',
    element: 'Air',
    modality: 'Fixed',
    degree: 300,
    sells: 'Deep intellectual systems thinking',
    proposition: 'Here is how everything connects and can be improved.',
    plainSummary: 'Sees the whole blueprint, spots leverage points, and invents better structures.',
    worldSignature: 'Voyager/JWST serene cyan-aquamarine methane ice giant rotating on its 98° sideways axis with delicate vertical gossamer epsilon rings & frosted polar hood',
    position: computePlanetPosition(10),
    visual: {
      radius: 191.1, // NASA Uranus equatorial radius: 25,362 km
      biomeId: 10, // Uranus!
      patternMode: 5,
      subMode: 2,
      primaryColor: '#5BA9BD',
      secondaryColor: '#8AE2F0',
      accentColor: '#DCF8FC',
      rimColor: '#9CECF8',
      emissiveStrength: 0.10,
      iridescence: 0.06,
      noiseScale: 2.1,
      flowSpeed: 0.08,
      axialTilt: 0.22,
      axialRoll: 1.52, // ~98° sideways Uranus obliquity -> vertical ring plane!
      rotationSpeed: 0.08,
      ringStyle: 'uranusVertical',
      ringPrimary: '#C6E4EC',
      ringSecondary: '#739CA8',
      hasClouds: true,
      cloudColor: '#D6F5FA',
      cloudOpacity: 0.22,
      cloudSpeed: 0.03,
      moonCount: 2, // Titania & Miranda
      moonColorA: '#BCC7CF',
      moonColorB: '#9EAAB5',
      moonScaleA: 0.09,
      moonScaleB: 0.065,
    },
  },
  {
    index: 11,
    name: 'Pisces',
    glyph: '♓',
    rulingPlanet: 'Neptune',
    planetSubtitle: 'Deep Azure Giant · Co-ruler Jupiter',
    traditionalCoRuler: 'Jupiter',
    biomeTitle: 'Neptune · Supersonic Azure Ice Giant',
    element: 'Water',
    modality: 'Mutable',
    degree: 330,
    sells: 'Dreams',
    proposition: 'Imagine what could exist.',
    plainSummary: 'Envisions inspiring worlds, weaves story & atmosphere, and sparks imagination.',
    worldSignature: 'Voyager-grade deep royal-cobalt methane atmosphere streaked with supersonic bright white cirrus clouds, Great Dark Spot vortex, faint Adams ring arcs & icy retrograde moon Triton',
    position: computePlanetPosition(11),
    visual: {
      radius: 188.3, // NASA Neptune equatorial radius: 24,622 km
      biomeId: 11, // Neptune!
      patternMode: 3,
      subMode: 1,
      primaryColor: '#1B3E8C',
      secondaryColor: '#5CA6F8',
      accentColor: '#D8EEFF',
      rimColor: '#6EB8FF',
      emissiveStrength: 0.10,
      iridescence: 0.06,
      noiseScale: 2.6,
      flowSpeed: 0.15,
      axialTilt: 0.49, // 28.3° Neptune obliquity
      rotationSpeed: 0.10,
      ringStyle: 'neptuneArcs',
      ringPrimary: '#94B8E0',
      ringSecondary: '#4E6B94',
      hasClouds: true,
      cloudColor: '#E8F4FF',
      cloudOpacity: 0.36,
      cloudSpeed: 0.075,
      moonCount: 1, // Triton (frosted nitrogen cantaloupe terrain)
      moonColorA: '#D5C8C4',
      moonColorB: '#9CAEC2',
      moonScaleA: 0.115,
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
