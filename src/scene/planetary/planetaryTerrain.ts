/**
 * Deterministic Planetary Surface Height Sampler & Realm Metadata
 * Shared by TpsFlightController (ground walking/landing collision) and PlanetaryRealm (3D terrain mesh)
 * so avatar feet plant accurately on every planet's terrain or floating cloud sanctuary.
 */

export type PlanetSurfaceKind = 'rocky' | 'canyon' | 'crater' | 'glacier' | 'cloudDeck' | 'solarSanctuary';

export interface PlanetaryRealmDescriptor {
  signIndex: number;
  realmTitle: string;
  atmosphereLabel: string;
  gravityG: number;
  surfaceKind: PlanetSurfaceKind;
  /** Whether the avatar starts on a floating sanctuary over a gas/star world */
  isFloatingDeck: boolean;
  skyZenith: string;
  skyHorizon: string;
  skyNadir: string;
  fogColor: string;
  fogDensity: number;
  sunColor: string;
  sunAngularSize: number;
  sunElevation: number;
  sunAzimuth: number;
  terrainColorLow: string;
  terrainColorMid: string;
  terrainColorHigh: string;
  terrainRoughness: number;
  ambientTint: string;
  particleColor: string;
  /** Special sky landmark rendered overhead inside the realm */
  skyFeature:
    | 'marsMoons'
    | 'venusVault'
    | 'mercuryGiantSun'
    | 'earthrise'
    | 'solarProminences'
    | 'mercuryCalorisSun'
    | 'venusRoseClouds'
    | 'plutoCharon'
    | 'jupiterStorms'
    | 'saturnSkyRings'
    | 'uranusVerticalRings'
    | 'neptuneTriton';
  landmarkPrompt: string;
}

export const PLANETARY_REALMS: readonly PlanetaryRealmDescriptor[] = [
  {
    signIndex: 0, // Aries · Mars
    realmTitle: 'Valles Marineris Rim',
    atmosphereLabel: 'Thin CO₂ Dust Atmosphere · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'canyon',
    isFloatingDeck: false,
    skyZenith: '#422218',
    skyHorizon: '#C97B54',
    skyNadir: '#2A130D',
    fogColor: '#B86A46',
    fogDensity: 0.0055,
    sunColor: '#FFE4CC',
    sunAngularSize: 0.022,
    sunElevation: 0.36,
    sunAzimuth: 0.65,
    terrainColorLow: '#4B2114',
    terrainColorMid: '#8B3E24',
    terrainColorHigh: '#B6633E',
    terrainRoughness: 0.94,
    ambientTint: '#8C4D34',
    particleColor: '#E29E74',
    skyFeature: 'marsMoons',
    landmarkPrompt: 'Rust-red iron-oxide cliffs overlooking Valles Marineris under Phobos & Deimos.',
  },
  {
    signIndex: 1, // Taurus · Venus (Aphrodite Highlands)
    realmTitle: 'Aphrodite Basalt Highlands',
    atmosphereLabel: 'Golden Sulfuric Cloud Vault · 0.90g',
    gravityG: 0.9,
    surfaceKind: 'rocky',
    isFloatingDeck: false,
    skyZenith: '#664318',
    skyHorizon: '#E2A64B',
    skyNadir: '#36210C',
    fogColor: '#C88D3B',
    fogDensity: 0.0075,
    sunColor: '#FFE4A8',
    sunAngularSize: 0.055,
    sunElevation: 0.44,
    sunAzimuth: 0.45,
    terrainColorLow: '#2E2014',
    terrainColorMid: '#5E4124',
    terrainColorHigh: '#9A7240',
    terrainRoughness: 0.86,
    ambientTint: '#B4823E',
    particleColor: '#F5CE86',
    skyFeature: 'venusVault',
    landmarkPrompt: 'Terraced volcanic basalt plateaus bathed in dense golden-amber Venusian cloud light.',
  },
  {
    signIndex: 2, // Gemini · Mercury (Terminator Ridge)
    realmTitle: 'Kuiper Terminator Ridge',
    atmosphereLabel: 'Airless Exosphere · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#02040A',
    skyHorizon: '#0B1220',
    skyNadir: '#030408',
    fogColor: '#0A0F1A',
    fogDensity: 0.0018,
    sunColor: '#FFF7EA',
    sunAngularSize: 0.095, // Enormous Mercury sun!
    sunElevation: 0.22,
    sunAzimuth: 0.55,
    terrainColorLow: '#26282E',
    terrainColorMid: '#4F535C',
    terrainColorHigh: '#828792',
    terrainRoughness: 0.96,
    ambientTint: '#364154',
    particleColor: '#C8D8EC',
    skyFeature: 'mercuryGiantSun',
    landmarkPrompt: 'Razor-sharp silver crater rim where Mercury’s colossal Sun rises over pitch-black space.',
  },
  {
    signIndex: 3, // Cancer · The Moon (Luna)
    realmTitle: 'Sea of Tranquility',
    atmosphereLabel: 'Airless Lunar Regolith · 0.16g',
    gravityG: 0.16,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#010308',
    skyHorizon: '#070C16',
    skyNadir: '#020306',
    fogColor: '#060A14',
    fogDensity: 0.0014,
    sunColor: '#F5F7FF',
    sunAngularSize: 0.032,
    sunElevation: 0.34,
    sunAzimuth: -0.75,
    terrainColorLow: '#2D3038',
    terrainColorMid: '#585C64',
    terrainColorHigh: '#8B8F98',
    terrainRoughness: 0.97,
    ambientTint: '#3E4E68',
    particleColor: '#D6E4F5',
    skyFeature: 'earthrise',
    landmarkPrompt: 'Silent silver lunar maria and sunlit crater walls with blue Earth hanging in the starfield.',
  },
  {
    signIndex: 4, // Leo · The Sun (Sol)
    realmTitle: 'Helios Corona Sanctuary',
    atmosphereLabel: 'Magnetic Plasma Chromosphere',
    gravityG: 0.5,
    surfaceKind: 'solarSanctuary',
    isFloatingDeck: true,
    skyZenith: '#2E0A04',
    skyHorizon: '#E06818',
    skyNadir: '#FF9828',
    fogColor: '#B84A12',
    fogDensity: 0.0042,
    sunColor: '#FFF5D0',
    sunAngularSize: 0.11,
    sunElevation: 0.55,
    sunAzimuth: 0.2,
    terrainColorLow: '#882406',
    terrainColorMid: '#E66812',
    terrainColorHigh: '#FFD678',
    terrainRoughness: 0.5,
    ambientTint: '#DC7228',
    particleColor: '#FFE496',
    skyFeature: 'solarProminences',
    landmarkPrompt: 'Suspended obsidian-gold sanctuary above convective solar plasma and magnetic flare arches.',
  },
  {
    signIndex: 5, // Virgo · Mercury (Caloris Basin)
    realmTitle: 'Caloris Basin Observatory',
    atmosphereLabel: 'Airless Silicate Exosphere · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#03040A',
    skyHorizon: '#141218',
    skyNadir: '#050508',
    fogColor: '#121016',
    fogDensity: 0.002,
    sunColor: '#FFF2DC',
    sunAngularSize: 0.082,
    sunElevation: 0.28,
    sunAzimuth: 0.8,
    terrainColorLow: '#36322C',
    terrainColorMid: '#645C50',
    terrainColorHigh: '#9C907E',
    terrainRoughness: 0.95,
    ambientTint: '#5E5648',
    particleColor: '#E4D8C0',
    skyFeature: 'mercuryCalorisSun',
    landmarkPrompt: 'Concentric bronze-silicate impact scarps and terraced Caloris rings beneath blinding starlight.',
  },
  {
    signIndex: 6, // Libra · Venus (Morning Star Cloud Deck)
    realmTitle: '55km Rose-Gold Cloud Deck',
    atmosphereLabel: 'Habitable Upper Cloud Layer · 0.90g',
    gravityG: 0.9,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#42364A',
    skyHorizon: '#E8B8A8',
    skyNadir: '#7A5B56',
    fogColor: '#D6A49A',
    fogDensity: 0.0052,
    sunColor: '#FFF0DC',
    sunAngularSize: 0.05,
    sunElevation: 0.32,
    sunAzimuth: 0.5,
    terrainColorLow: '#8C6E6B',
    terrainColorMid: '#CAA59A',
    terrainColorHigh: '#F2DFD2',
    terrainRoughness: 0.82,
    ambientTint: '#C49A94',
    particleColor: '#F8E4D8',
    skyFeature: 'venusRoseClouds',
    landmarkPrompt: 'Serene floating brass-and-marble cloud promenade sailing high above Venus’s rose-ivory clouds.',
  },
  {
    signIndex: 7, // Scorpio · Pluto
    realmTitle: 'Sputnik Planitia Glacier',
    atmosphereLabel: 'Blue Nitrogen-Methane Haze · 0.06g',
    gravityG: 0.06,
    surfaceKind: 'glacier',
    isFloatingDeck: false,
    skyZenith: '#020512',
    skyHorizon: '#2D6098',
    skyNadir: '#050812',
    fogColor: '#1B385C',
    fogDensity: 0.0038,
    sunColor: '#E6F0FF',
    sunAngularSize: 0.011, // Tiny distant jewel-like Sun from Pluto!
    sunElevation: 0.25,
    sunAzimuth: -0.5,
    terrainColorLow: '#2E1816',
    terrainColorMid: '#6E5E58',
    terrainColorHigh: '#CFC6BC',
    terrainRoughness: 0.62,
    ambientTint: '#365884',
    particleColor: '#A8D2F8',
    skyFeature: 'plutoCharon',
    landmarkPrompt: 'Polygonal nitrogen-ice plains and dark crimson tholin peaks under colossal Charon.',
  },
  {
    signIndex: 8, // Sagittarius · Jupiter
    realmTitle: 'Great Red Storm Canyons',
    atmosphereLabel: 'Ammonia Thunderhead Deck · 2.5g',
    gravityG: 1.0,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#281512',
    skyHorizon: '#CC7844',
    skyNadir: '#522414',
    fogColor: '#AA5C34',
    fogDensity: 0.0058,
    sunColor: '#FFE8CE',
    sunAngularSize: 0.015,
    sunElevation: 0.38,
    sunAzimuth: 0.72,
    terrainColorLow: '#5A2516',
    terrainColorMid: '#AD5A32',
    terrainColorHigh: '#E4C49E',
    terrainRoughness: 0.85,
    ambientTint: '#A6623E',
    particleColor: '#F2CCA6',
    skyFeature: 'jupiterStorms',
    landmarkPrompt: 'Soaring sky-bridge framed by colossal ochre and ivory Jovian ammonia cloud canyons.',
  },
  {
    signIndex: 9, // Capricorn · Saturn
    realmTitle: 'Cassini Ring-Shadow Horizon',
    atmosphereLabel: 'Golden Stratospheric Haze · 1.06g',
    gravityG: 1.06,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#0B1120',
    skyHorizon: '#C9A46B',
    skyNadir: '#524028',
    fogColor: '#8A7048',
    fogDensity: 0.0036,
    sunColor: '#FFF2D6',
    sunAngularSize: 0.014,
    sunElevation: 0.30,
    sunAzimuth: 0.42,
    terrainColorLow: '#68543A',
    terrainColorMid: '#A68D64',
    terrainColorHigh: '#E4D2AE',
    terrainRoughness: 0.82,
    ambientTint: '#9C8A68',
    particleColor: '#F4E4C2',
    skyFeature: 'saturnSkyRings',
    landmarkPrompt: 'Floating obsidian-gold sanctuary beneath Saturn’s colossal shimmering ice rings arching across the sky.',
  },
  {
    signIndex: 10, // Aquarius · Uranus
    realmTitle: 'Sideways Cyan Cloud Expanse',
    atmosphereLabel: 'Methane Ice Crystal Haze · 0.89g',
    gravityG: 0.89,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#092434',
    skyHorizon: '#68C2D4',
    skyNadir: '#1B5264',
    fogColor: '#4898AC',
    fogDensity: 0.0048,
    sunColor: '#E8FAFF',
    sunAngularSize: 0.012,
    sunElevation: 0.40,
    sunAzimuth: -0.4,
    terrainColorLow: '#1E5466',
    terrainColorMid: '#4A96AA',
    terrainColorHigh: '#A6E2EE',
    terrainRoughness: 0.78,
    ambientTint: '#52A4B8',
    particleColor: '#C8F4FC',
    skyFeature: 'uranusVerticalRings',
    landmarkPrompt: 'Luminous aquamarine cloud sea bisected by Uranus’s delicate vertical gossamer ring arc.',
  },
  {
    signIndex: 11, // Pisces · Neptune
    realmTitle: 'Supersonic Azure Abyss',
    atmosphereLabel: 'Deep Cobalt Methane Storms · 1.14g',
    gravityG: 1.14,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#050D28',
    skyHorizon: '#2864BC',
    skyNadir: '#0A1E52',
    fogColor: '#1B4488',
    fogDensity: 0.0052,
    sunColor: '#DDEEFF',
    sunAngularSize: 0.011,
    sunElevation: 0.28,
    sunAzimuth: 0.6,
    terrainColorLow: '#0A1C4C',
    terrainColorMid: '#1C4898',
    terrainColorHigh: '#7EB6EE',
    terrainRoughness: 0.72,
    ambientTint: '#2E62B0',
    particleColor: '#B8DCFF',
    skyFeature: 'neptuneTriton',
    landmarkPrompt: 'Deep royal-blue methane storm expanse streaked with racing cirrus and diamond-ice mist under Triton.',
  },
] as const;

function hash2(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x: number, z: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * (noise2(x * freq, z * freq) * 2 - 1);
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

/**
 * Exact deterministic ground height inside each planetary realm.
 * Always keeps a smooth, walkable landing/sanctuary clearing near (0, 0) while rising into
 * dramatic canyons, crater rims, nitrogen glaciers, or cloud valleys outward!
 */
export function samplePlanetTerrainHeight(signIndex: number, x: number, z: number): number {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const r = Math.hypot(x, z);

  // Floating sky-sanctuary worlds (Sun, Libra Venus cloud deck, Jupiter, Saturn, Uranus, Neptune):
  // Smooth walkable central observatory terrace (r < 14.5) surrounded by vast flyable cloud/plasma sea below!
  if (realm.isFloatingDeck) {
    if (r < 14.5) {
      return 0.0;
    }
    const cloudWave =
      fbm2(x * 0.025 + signIndex * 3.1, z * 0.025 - signIndex * 2.4) * 14.0 +
      Math.sin(x * 0.04 + signIndex) * Math.cos(z * 0.04) * 4.5;
    return -24.0 + cloudWave;
  }

  // Smooth flat clearing around arrival pavilion (r < 14), blending naturally into planetary geology
  const clearingBlend = Math.min(1, Math.max(0, (r - 12) / 18));
  const s = signIndex * 7.31;

  if (realm.surfaceKind === 'canyon') {
    // Mars Valles Marineris: terraced rust mesas & dramatic deep rift canyon
    const canyonAxis = Math.abs(x * 0.65 - z * 0.76 + Math.sin(z * 0.025) * 18);
    const rift = -Math.max(0, 1 - canyonAxis / 28) * 14.0;
    const mesas = Math.max(0, fbm2(x * 0.018 + s, z * 0.018 - s)) * 22.0;
    const micro = fbm2(x * 0.08 + s, z * 0.08) * 1.4;
    return (rift + mesas + micro) * clearingBlend;
  }

  if (realm.surfaceKind === 'crater') {
    // Mercury & Luna: sculpted impact basins, terraced crater walls & regolith undulations
    const ringDist = Math.abs(r - 48);
    const craterRim = Math.exp(-Math.pow(ringDist / 11, 2)) * 15.5;
    const outerRim = Math.exp(-Math.pow(Math.abs(r - 92) / 14, 2)) * 22.0;
    const h = fbm2(x * 0.024 + s, z * 0.024 + s * 0.5) * 7.5 + fbm2(x * 0.09, z * 0.09) * 1.2;
    return (craterRim + outerRim + h) * clearingBlend;
  }

  if (realm.surfaceKind === 'glacier') {
    // Pluto Sputnik Planitia: smooth polygonal nitrogen-ice floor ringed by jagged Cthulhu water-ice peaks
    const flatIce = fbm2(x * 0.06 + s, z * 0.06) * 0.45;
    const mtnRing = Math.max(0, (r - 42) / 55);
    const ridged = 1 - Math.abs(fbm2(x * 0.022 + s, z * 0.022 - s));
    const peaks = mtnRing * mtnRing * ridged * ridged * 46.0;
    return (flatIce + peaks) * clearingBlend;
  }

  // Taurus Venus rocky Aphrodite Highlands: terraced volcanic ridges
  const base = fbm2(x * 0.02 + s, z * 0.02 - s);
  const terraced = Math.round(base * 4) / 4;
  const ridges = (1 - Math.abs(fbm2(x * 0.035, z * 0.035 + s))) * 14.0;
  return (terraced * 12.0 + ridges * 0.8 + fbm2(x * 0.09, z * 0.09) * 1.3) * clearingBlend;
}
