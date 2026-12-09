/**
 * Deterministic Planetary Surface Height Sampler, Bespoke Route Geometry & Realm Metadata
 * Shared by TpsFlightController (ground walking/landing collision), EtherealAvatar (contact shadow & lighting),
 * PlanetaryRealm (3D terrain mesh & path shading), and realmLandmarks (architectural structures)
 * so avatar feet plant accurately on every planet's terrain, canyon overlook, stepped ramp, or sky bridge.
 */

export type PlanetSurfaceKind = 'rocky' | 'canyon' | 'crater' | 'glacier' | 'cloudDeck' | 'solarSanctuary';

export interface PlanetaryRealmDescriptor {
  signIndex: number;
  realmTitle: string;
  atmosphereLabel: string;
  gravityG: number;
  surfaceKind: PlanetSurfaceKind;
  /** Whether the avatar starts on a floating architectural deck/bridge over a gas/star world */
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
  /** Distinct weathered stone/regolith tint used along the world's carved walkable trail */
  routeColor: string;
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
    realmTitle: 'Valles Marineris Rim Colony',
    atmosphereLabel: '6 mbar CO₂ dust sky · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'canyon',
    isFloatingDeck: false,
    skyZenith: '#4E2A1E',
    skyHorizon: '#D48A62',
    skyNadir: '#361A10',
    fogColor: '#BD744E',
    fogDensity: 0.0044,
    sunColor: '#F6E8DC',
    sunAngularSize: 0.024,
    sunElevation: 0.34,
    sunAzimuth: 0.92,
    terrainColorLow: '#5A2918',
    terrainColorMid: '#9B4D2E',
    terrainColorHigh: '#CA7D52',
    routeColor: '#AE6846',
    terrainRoughness: 0.92,
    ambientTint: '#B26C4D',
    particleColor: '#EAB08A',
    skyFeature: 'marsMoons',
    landmarkPrompt: 'Sintered-regolith pressure domes, Sabatier propellant tanks, and cantilevered observation decks cling to the rim of Valles Marineris beneath Phobos and Deimos.',
  },
  {
    signIndex: 1, // Taurus · Venus (Aphrodite Highlands)
    realmTitle: 'Aphrodite 92-Bar Foundry Bastion',
    atmosphereLabel: '92 bar CO₂ · 465 °C · 0.90g',
    gravityG: 0.9,
    surfaceKind: 'rocky',
    isFloatingDeck: false,
    skyZenith: '#68451A',
    skyHorizon: '#DFA952',
    skyNadir: '#3B230E',
    fogColor: '#C48D3E',
    fogDensity: 0.0058,
    sunColor: '#FFE8A8',
    sunAngularSize: 0.052,
    sunElevation: 0.42,
    sunAzimuth: 0.78,
    terrainColorLow: '#382718',
    terrainColorMid: '#6E4E2E',
    terrainColorHigh: '#AE844E',
    routeColor: '#8E6A42',
    terrainRoughness: 0.86,
    ambientTint: '#C28F4A',
    particleColor: '#F4D08B',
    skyFeature: 'venusVault',
    landmarkPrompt: 'Armored titanium pressure bunkers, heat-pipe radiator banks, and terraced basalt foundry decks endure Venus’s crushing 92-bar supercritical atmosphere.',
  },
  {
    signIndex: 2, // Gemini · Mercury (Terminator Ridge)
    realmTitle: 'Kuiper Terminator Rail-Concourse',
    atmosphereLabel: 'Vacuum · +430 °C / −180 °C · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#03060E',
    skyHorizon: '#121B2D',
    skyNadir: '#04060B',
    fogColor: '#0D1422',
    fogDensity: 0.0014,
    sunColor: '#FFF9F0',
    sunAngularSize: 0.088,
    sunElevation: 0.24,
    sunAzimuth: 0.88,
    terrainColorLow: '#353942',
    terrainColorMid: '#6A707C',
    terrainColorHigh: '#A4ABB8',
    routeColor: '#929EB2',
    terrainRoughness: 0.94,
    ambientTint: '#5E708C',
    particleColor: '#D4E4F8',
    skyFeature: 'mercuryGiantSun',
    landmarkPrompt: 'Rail-mounted mobile habitats and gold-Kapton solar sunshields creep along Mercury’s razor dusk terminator to stay between blistering day and frozen night.',
  },
  {
    signIndex: 3, // Cancer · The Moon (Luna)
    realmTitle: 'Tranquillitatis Regolith Commons',
    atmosphereLabel: 'Hard vacuum · 0.16g · Earthrise',
    gravityG: 0.16,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#010308',
    skyHorizon: '#0A111F',
    skyNadir: '#020408',
    fogColor: '#070C17',
    fogDensity: 0.0011,
    sunColor: '#F8FAFF',
    sunAngularSize: 0.032,
    sunElevation: 0.30,
    sunAzimuth: -1.16, // Far left clear of top-left wordmark, raking craters toward Earthrise
    terrainColorLow: '#3E434E',
    terrainColorMid: '#747A86',
    terrainColorHigh: '#B2B8C2',
    routeColor: '#98A0AE',
    terrainRoughness: 0.95,
    ambientTint: '#667DA2',
    particleColor: '#DCE8F8',
    skyFeature: 'earthrise',
    landmarkPrompt: 'Sintered-regolith domes and Kapton-wrapped lunar habitat modules surround an open low-gravity courtyard facing rising blue Earth.',
  },
  {
    signIndex: 4, // Leo · The Sun (Sol)
    realmTitle: 'Helios Corona Umbra Station',
    atmosphereLabel: 'Magnetized plasma corona · Carbon shield',
    gravityG: 0.5,
    surfaceKind: 'solarSanctuary',
    isFloatingDeck: true,
    skyZenith: '#380D04',
    skyHorizon: '#E8701C',
    skyNadir: '#FF9A28',
    fogColor: '#C25214',
    fogDensity: 0.0036,
    sunColor: '#FFF6DA',
    sunAngularSize: 0.10,
    sunElevation: 0.50,
    sunAzimuth: 0.65,
    terrainColorLow: '#9E2C08',
    terrainColorMid: '#EE7418',
    terrainColorHigh: '#FFE084',
    routeColor: '#D6A454',
    terrainRoughness: 0.5,
    ambientTint: '#E48032',
    particleColor: '#FFE8A4',
    skyFeature: 'solarProminences',
    landmarkPrompt: 'Sheltered in the cool umbra of a hexagonal carbon-carbon thermal shield, engineering decks and flux coils study rising solar prominences.',
  },
  {
    signIndex: 5, // Virgo · Mercury (Caloris Basin)
    realmTitle: 'Caloris Basin Observatory Town',
    atmosphereLabel: 'Vacuum · Concentric impact rings · 0.38g',
    gravityG: 0.38,
    surfaceKind: 'crater',
    isFloatingDeck: false,
    skyZenith: '#04050C',
    skyHorizon: '#1A161E',
    skyNadir: '#06050A',
    fogColor: '#151219',
    fogDensity: 0.0016,
    sunColor: '#FFF4E2',
    sunAngularSize: 0.076,
    sunElevation: 0.28,
    sunAzimuth: 1.02,
    terrainColorLow: '#494239',
    terrainColorMid: '#7F7363',
    terrainColorHigh: '#BCB09A',
    routeColor: '#A4947A',
    terrainRoughness: 0.93,
    ambientTint: '#807460',
    particleColor: '#ECE0C8',
    skyFeature: 'mercuryCalorisSun',
    landmarkPrompt: 'Pressurized metrology labs, radio interferometry dishes, and terraced thermal-sink trenches fill Caloris Basin’s ringed floor.',
  },
  {
    signIndex: 6, // Libra · Venus (Morning Star Cloud Deck)
    realmTitle: '55 km HAVOC Aerostat City',
    atmosphereLabel: '1 bar · ~30 °C cloud deck · 0.90g',
    gravityG: 0.9,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#4A3E54',
    skyHorizon: '#EBC2AE',
    skyNadir: '#86665E',
    fogColor: '#D8ACA0',
    fogDensity: 0.0042,
    sunColor: '#FFF3E2',
    sunAngularSize: 0.048,
    sunElevation: 0.34,
    sunAzimuth: 0.84,
    terrainColorLow: '#987772',
    terrainColorMid: '#D0ADA0',
    terrainColorHigh: '#F5E6DA',
    routeColor: '#E2CEC0',
    terrainRoughness: 0.8,
    ambientTint: '#CEA69E',
    particleColor: '#FCEAE0',
    skyFeature: 'venusRoseClouds',
    landmarkPrompt: 'At 55 km altitude where pressure and warmth match Earth, buoyant PTFE aerostats suspend habitable civic decks above Venus’s golden sulfuric clouds.',
  },
  {
    signIndex: 7, // Scorpio · Pluto
    realmTitle: 'Sputnik Planitia Cryo-Station',
    atmosphereLabel: 'Thin N₂/CH₄ haze · 44 K · 0.06g',
    gravityG: 0.06,
    surfaceKind: 'glacier',
    isFloatingDeck: false,
    skyZenith: '#03091B',
    skyHorizon: '#427EB8',
    skyNadir: '#070F20',
    fogColor: '#285280',
    fogDensity: 0.0030,
    sunColor: '#EEF5FF',
    sunAngularSize: 0.014,
    sunElevation: 0.28,
    sunAzimuth: -1.04,
    terrainColorLow: '#522824', // Dark crimson Cthulhu tholin mountain bedrock
    terrainColorMid: '#9EB4C8', // Pale blue-ivory nitrogen-ice glacier plain
    terrainColorHigh: '#E4EFF8', // Bright sunlit nitrogen frost
    routeColor: '#B8D4EA',
    terrainRoughness: 0.56,
    ambientTint: '#648EC0',
    particleColor: '#BCE0FF',
    skyFeature: 'plutoCharon',
    landmarkPrompt: 'Thermally insulated stilt-walk decks and cryo-vault domes rest above Sputnik Planitia’s convective nitrogen ice beneath motionless Charon.',
  },
  {
    signIndex: 8, // Sagittarius · Jupiter
    realmTitle: 'Jovian Storm-Deck Aerostat Rig',
    atmosphereLabel: 'Ammonia-cloud shear · 2.4g upper rig',
    gravityG: 1.0,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#321A14',
    skyHorizon: '#D4824C',
    skyNadir: '#5E2A16',
    fogColor: '#B46438',
    fogDensity: 0.0046,
    sunColor: '#FFECD4',
    sunAngularSize: 0.017,
    sunElevation: 0.36,
    sunAzimuth: 0.96,
    terrainColorLow: '#6E2E1B',
    terrainColorMid: '#C0683C',
    terrainColorHigh: '#EED0AA',
    routeColor: '#D6A46E',
    terrainRoughness: 0.84,
    ambientTint: '#BC744C',
    particleColor: '#F8D6B2',
    skyFeature: 'jupiterStorms',
    landmarkPrompt: 'Armored heated-hydrogen aerostat rigs, storm-baffle decks, and probe gantries ride above Jupiter’s turbulent ammonia cloud canyons.',
  },
  {
    signIndex: 9, // Capricorn · Saturn
    realmTitle: 'Cassini Ring-Shadow Drydock',
    atmosphereLabel: 'Ammonia-H₂ upper haze · 1.06g',
    gravityG: 1.06,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#0E172B',
    skyHorizon: '#D0AA72',
    skyNadir: '#5C482E',
    fogColor: '#967B52',
    fogDensity: 0.0030,
    sunColor: '#FFF4DC',
    sunAngularSize: 0.016,
    sunElevation: 0.30,
    sunAzimuth: 0.98,
    terrainColorLow: '#7A6344',
    terrainColorMid: '#BA9E72',
    terrainColorHigh: '#EFE0BE',
    routeColor: '#D8C298',
    terrainRoughness: 0.80,
    ambientTint: '#B49E7A',
    particleColor: '#F8EAC8',
    skyFeature: 'saturnSkyRings',
    landmarkPrompt: 'Pressurized crew quarters, cryo-tank bays, and steel drydock gantries anchor Saturn’s assembly district beneath the Cassini rings and golden Titan.',
  },
  {
    signIndex: 10, // Aquarius · Uranus
    realmTitle: '98° Tilt Cryo-Methane Habitat',
    atmosphereLabel: 'CH₄ ice haze · 97.8° tilt · 0.89g',
    gravityG: 0.89,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#0B2A3C',
    skyHorizon: '#70CADC',
    skyNadir: '#205E72',
    fogColor: '#50A2B6',
    fogDensity: 0.0040,
    sunColor: '#ECFBFF',
    sunAngularSize: 0.014,
    sunElevation: 0.38,
    sunAzimuth: -0.96,
    terrainColorLow: '#246276',
    terrainColorMid: '#56A6BA',
    terrainColorHigh: '#B6EAF4',
    routeColor: '#A8E4EE',
    terrainRoughness: 0.74,
    ambientTint: '#66B8CC',
    particleColor: '#D2F8FF',
    skyFeature: 'uranusVerticalRings',
    landmarkPrompt: 'Pressurized cryo-methane research modules and tethered buoyant decks align with Uranus’s vertical epsilon rings.',
  },
  {
    signIndex: 11, // Pisces · Neptune
    realmTitle: 'Supersonic Wind-Shield Habitat',
    atmosphereLabel: '2,100 km/h CH₄ winds · 1.14g',
    gravityG: 1.14,
    surfaceKind: 'cloudDeck',
    isFloatingDeck: true,
    skyZenith: '#061132',
    skyHorizon: '#2E6EC8',
    skyNadir: '#0D2660',
    fogColor: '#204E96',
    fogDensity: 0.0042,
    sunColor: '#E4F2FF',
    sunAngularSize: 0.013,
    sunElevation: 0.28,
    sunAzimuth: 0.94,
    terrainColorLow: '#102866',
    terrainColorMid: '#265BB2',
    terrainColorHigh: '#92C6F8',
    routeColor: '#7CB6F0',
    terrainRoughness: 0.70,
    ambientTint: '#447AC8',
    particleColor: '#C6E4FF',
    skyFeature: 'neptuneTriton',
    landmarkPrompt: 'Aerodynamic titanium wind-deflector baffles and vaulted acoustic canopies shelter a cobalt-blue habitat deck beneath rising Triton.',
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

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Shared horizontal centerline curve X(z) for sculpted winding routes & bridges */
export function getRouteCenterX(signIndex: number, z: number): number {
  if (signIndex === 2) {
    // Gemini Mercury Terminator Ridge: curves gently rightward along terminator
    return Math.sin(clamp01((12 - z) / 36) * Math.PI * 0.65) * 3.4;
  }
  if (signIndex === 3) {
    // Cancer Moon: quiet sweeping arc opening toward Earthrise
    return -Math.sin(clamp01((12 - z) / 28) * Math.PI) * 2.2;
  }
  if (signIndex === 10) {
    // Aquarius Uranus: angled 98°-echoing skyway drifting subtly rightward
    const u = clamp01((5.2 - z) / 27.2);
    return u * 3.8;
  }
  if (signIndex === 11) {
    // Pisces Neptune: graceful S-curve sapphire bridge
    const u = clamp01((5.5 - z) / 26.5);
    return Math.sin(u * Math.PI) * 3.6;
  }
  return 0;
}

/** Shared deck/bridge elevation helper for floating sky structures (returns null when off structure) */
export function sampleFloatingStructureHeight(signIndex: number, x: number, z: number): number | null {
  switch (signIndex) {
    case 4: {
      // Leo · The Sun: Arrival solar terrace -> arched gilded bridge -> elevated coronal dais
      if (Math.hypot(x, z - 10) <= 6.3) return 0.0;
      if (Math.hypot(x, z + 20) <= 8.3) return 1.4;
      if (Math.abs(x) <= 2.75 && z <= 5.0 && z >= -13.0) {
        const u = clamp01((5.0 - z) / 18.0);
        return u * 1.4 + Math.sin(u * Math.PI) * 0.42;
      }
      return null;
    }
    case 6: {
      // Libra · Venus: Arrival balcony -> central rose-gold promenade -> horizon belvedere + twin balanced scale wings!
      if (Math.hypot(x, z - 10.5) <= 5.7) return 0.0;
      if (Math.hypot(x, z + 24) <= 6.5) return 0.0;
      if (Math.abs(x) <= 2.85 && z <= 6.2 && z >= -24.0) return 0.0;
      // Twin cantilevered scale arms at z = -6
      if (Math.abs(z + 6) <= 2.3 && Math.abs(x) <= 16.0) return 0.0;
      if (Math.hypot(x + 16, z + 6) <= 4.5 || Math.hypot(x - 16, z + 6) <= 4.5) return 0.0;
      return null;
    }
    case 8: {
      // Sagittarius · Jupiter: Launch deck -> soaring arched suspension sky bridge -> Great Red Spot observatory deck
      if (Math.hypot(x, z - 11) <= 6.3) return 0.0;
      if (Math.hypot(x, z + 26) <= 7.9) return 0.0;
      if (Math.abs(x) <= 2.9 && z <= 5.8 && z >= -20.5) {
        const u = clamp01((5.8 - z) / 26.3);
        return Math.sin(u * Math.PI) * 2.55;
      }
      return null;
    }
    case 9: {
      // Capricorn · Saturn: Lower arrival terrace -> grand ascending citadel ramp -> upper ring-watcher plaza
      if (Math.hypot(x, z - 10.5) <= 6.5) return 0.0;
      if (Math.hypot(x, z + 20.5) <= 8.7) return 2.8;
      if (Math.abs(x) <= 3.55 && z <= 4.8 && z >= -13.5) {
        const u = clamp01((4.8 - z) / 18.3);
        return smoothstep(0, 1, u) * 2.8;
      }
      return null;
    }
    case 10: {
      // Aquarius · Uranus: Arrival ring deck -> angled cantilevered cyan glass skyway -> tilted ring observatory
      if (Math.hypot(x, z - 10.5) <= 5.9) return 0.0;
      if (Math.hypot(x - 3.8, z + 24) <= 6.7) return 1.2;
      if (z <= 5.4 && z >= -22.2) {
        const cx = getRouteCenterX(10, z);
        if (Math.abs(x - cx) <= 2.95) {
          const u = clamp01((5.4 - z) / 27.6);
          return smoothstep(0, 1, u) * 1.2;
        }
      }
      return null;
    }
    case 11: {
      // Pisces · Neptune: Arrival wave deck -> graceful S-curve sapphire bridge -> dream-beacon pavilion
      if (Math.hypot(x, z - 11) <= 5.9) return 0.0;
      if (Math.hypot(x, z + 25.5) <= 7.5) return 0.0;
      if (z <= 5.8 && z >= -20.8) {
        const cx = getRouteCenterX(11, z);
        if (Math.abs(x - cx) <= 2.85) {
          const u = clamp01((5.8 - z) / 26.6);
          return Math.sin(u * Math.PI) * 0.95;
        }
      }
      return null;
    }
    default:
      return null;
  }
}

export function isOnFloatingStructure(signIndex: number, x: number, z: number): boolean {
  return sampleFloatingStructureHeight(signIndex, x, z) !== null;
}

/**
 * Pure geological / cloud-sea terrain height WITHOUT floating architectural bridges.
 * Used to displace the planetary terrain/cloud-sea mesh cleanly under bridges and overlooks.
 */
export function sampleTerrainBaseHeight(signIndex: number, x: number, z: number): number {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const s = signIndex * 7.31;

  if (realm.isFloatingDeck) {
    // Rich rolling cloud / plasma sea far beneath the floating structures
    const swell =
      fbm2(x * 0.022 + signIndex * 3.1, z * 0.022 - signIndex * 2.4) * 13.5 +
      Math.sin(x * 0.036 + signIndex) * Math.cos(z * 0.034) * 5.2;
    if (signIndex === 8) {
      // Jupiter: dramatic storm canyon walls rising on the left & right flanks far outside the sky bridge!
      const sideBank = smoothstep(24, 62, Math.abs(x)) * 22.0;
      return -23.0 + swell + sideBank;
    }
    return -22.5 + swell;
  }

  const r = Math.hypot(x, z);

  if (signIndex === 0) {
    // Aries · Mars — True Valles Marineris Chasm plunging right ahead of the arrival rim!
    // Arrival plateau around z > -4 stays smooth & walkable; deep red canyon cuts across z = -12..-64
    const chasmCenterZ = -38 + Math.sin(x * 0.04) * 10.0 + x * 0.12;
    const chasmDist = Math.abs(z - chasmCenterZ);
    const chasmCut = -smoothstep(28, 9, chasmDist) * 23.0;
    // Dramatic stepped Valles Marineris mesas on the distant far wall with an open canyon valley vista!
    const valleyNotch = 1.0 - Math.exp(-Math.pow((x - 6) / 36, 2)) * 0.56;
    const rawMesa = Math.max(0, fbm2(x * 0.024 + 2.1, z * 0.024) * 0.65 + 0.42);
    const steppedMesa = Math.round(rawMesa * 5.0) / 5.0;
    const farWall = smoothstep(-62, -106, z) * (16.0 + steppedMesa * 28.0) * valleyNotch;
    const sideMesas =
      smoothstep(18, 48, Math.abs(x)) *
      (Math.round(Math.max(0, fbm2(x * 0.022 + s, z * 0.022 - s)) * 4.5) / 4.5) *
      24.0;
    const micro = fbm2(x * 0.08 + s, z * 0.08) * 1.1;
    // Keep arrival rim clearing (z in [-2, 18], |x| < 12) smooth & level at y=0
    const spawnDist = Math.hypot(x * 0.85, (z - 7.5) * 0.9);
    const arrivalMask = smoothstep(8.5, 16.5, spawnDist);
    return (chasmCut + farWall + sideMesas + micro) * arrivalMask;
  }

  if (signIndex === 1) {
    // Taurus · Venus — Stepped Aphrodite columnar basalt highlands ascending toward the sanctuary arch!
    const distPlaza = Math.hypot(x, z + 21);
    const onCauseway = Math.abs(x) <= 5.4 && z <= 4 && z >= -18;
    const rawBase = fbm2(x * 0.02 + s, z * 0.02 - s);
    const terraced = Math.round(rawBase * 4.5) / 4.5;
    const ridges = (1 - Math.abs(fbm2(x * 0.032, z * 0.032 + s))) * 15.0;
    // Shallow glowing mineral depressions flanking the causeway at (±14, -7)
    const poolL = Math.exp(-Math.pow(Math.hypot(x + 14.5, z + 7) / 6.2, 2)) * -2.6;
    const poolR = Math.exp(-Math.pow(Math.hypot(x - 14.5, z + 7) / 6.2, 2)) * -2.6;
    const naturalH = terraced * 13.0 + ridges * 0.72 + poolL + poolR + fbm2(x * 0.09, z * 0.09) * 1.0;

    // Sculpted ceremonial ascent: y = 0 at spawn (z >= 3), gently stepping to y = 2.2 at sanctuary (z = -21)
    const ascentU = clamp01((3.5 - z) / 19.5);
    const causewayY = smoothstep(0, 1, ascentU) * 2.2;
    const trailDist = Math.min(
      Math.hypot(x, z - 10),
      distPlaza,
      onCauseway ? Math.abs(x) : Math.hypot(Math.max(0, Math.abs(x) - 4.8), Math.max(0, Math.max(z - 4, -18 - z))),
    );
    const corridorBlend = smoothstep(4.8, 12.5, trailDist);
    const targetCorridorY = distPlaza < 11 ? 2.2 : z > 3.5 ? 0.0 : causewayY;
    return targetCorridorY * (1 - corridorBlend) + naturalH * corridorBlend;
  }

  if (signIndex === 2) {
    // Gemini · Mercury — Razor Kuiper Terminator Ridge threading between bright crater walls & deep shadow basins
    const cx = getRouteCenterX(2, z);
    const ridgeDist = Math.abs(x - cx);
    const onRidgeBand = z <= 15 && z >= -28;
    const spineY = smoothstep(10, -24, z) * 2.6;
    // Dramatic flanking crater bowls on left/right + tall distant rim arc
    const craterL = -Math.exp(-Math.pow(Math.hypot(x + 26, z + 8) / 16, 2)) * 8.5;
    const craterR = -Math.exp(-Math.pow(Math.hypot(x - 28, z + 14) / 18, 2)) * 9.5;
    const ringRim = Math.exp(-Math.pow((Math.hypot(x, z + 10) - 54) / 12, 2)) * 18.0;
    const outerRim = Math.exp(-Math.pow((r - 96) / 16, 2)) * 24.0;
    const naturalH = craterL + craterR + ringRim + outerRim + fbm2(x * 0.028 + s, z * 0.028) * 6.0;
    const corridorDist = onRidgeBand
      ? ridgeDist
      : Math.min(Math.hypot(x, z - 12), Math.hypot(x - getRouteCenterX(2, -24), z + 24));
    const blend = smoothstep(4.4, 12.0, corridorDist);
    return spineY * (1 - blend) + naturalH * blend;
  }

  if (signIndex === 3) {
    // Cancer · The Moon — Sculpted Mare Tranquillitatis basin with authentic concentric crater rims & crescent overlook
    const cx = getRouteCenterX(3, z);
    const distSpawn = Math.hypot(x, z - 10);
    const distPlaza = Math.hypot(x, z + 19);
    const distPath = z <= 12 && z >= -16 ? Math.abs(x - cx) : Math.min(distSpawn, distPlaza);
    const corridorBlend = smoothstep(5.2, 13.5, Math.min(distPath, distSpawn - 2, distPlaza - 5));

    // Classic crater wall enclosing the mare at r ~ 48 and secondary rim at r ~ 90, keeping front-right lower for Earthrise!
    const earthGap = 1 - Math.exp(-Math.pow((x - 16) / 36, 2)) * smoothstep(-10, -45, z) * 0.55;
    const mainRim = Math.exp(-Math.pow((Math.hypot(x, z + 6) - 52) / 11, 2)) * 16.5 * earthGap;
    const outerRim = Math.exp(-Math.pow((r - 94) / 14, 2)) * 22.0;
    // Mid-ground sculpted impact craters off to left & right sides
    const c1 = Math.exp(-Math.pow((Math.hypot(x + 28, z + 6) - 10) / 3.2, 2)) * 3.8
             - Math.exp(-Math.pow(Math.hypot(x + 28, z + 6) / 7.5, 2)) * 3.4;
    const c2 = Math.exp(-Math.pow((Math.hypot(x - 32, z + 16) - 12) / 3.6, 2)) * 4.2
             - Math.exp(-Math.pow(Math.hypot(x - 32, z + 16) / 8.8, 2)) * 3.8;
    const regolith = fbm2(x * 0.025 + s, z * 0.025 + s * 0.4) * 5.2 + fbm2(x * 0.09, z * 0.09) * 0.9;
    return (mainRim + outerRim + c1 + c2 + regolith) * corridorBlend;
  }

  if (signIndex === 5) {
    // Virgo · Mercury — Concentric Caloris Basin rings & terraced observatory plaza
    const distPlaza = Math.hypot(x, z + 21);
    const distPath = z <= 14 && z >= -15 ? Math.abs(x) : Math.min(Math.hypot(x, z - 10), distPlaza);
    const plazaY = smoothstep(-10.5, -14.5, z) * 0.85;

    const ring1 = Math.exp(-Math.pow((Math.hypot(x, z + 21) - 36) / 7.5, 2)) * 11.5;
    const ring2 = Math.exp(-Math.pow((Math.hypot(x, z + 21) - 68) / 11.5, 2)) * 21.0;
    const scarp = fbm2(x * 0.024 + s, z * 0.024 - s) * 5.8 + fbm2(x * 0.085, z * 0.085) * 0.9;
    const naturalH = ring1 + ring2 + scarp;

    const corridorBlend = smoothstep(4.5, 11.5, Math.min(distPath, distPlaza - 5.5));
    return plazaY * (1 - corridorBlend) + naturalH * corridorBlend;
  }

  // signIndex === 7: Scorpio · Pluto — Smooth pale nitrogen-ice Sputnik Planitia ringed by jagged crimson Cthulhu peaks
  const flatIce = fbm2(x * 0.055 + s, z * 0.055) * 0.32;
  // Glacial rift trench opening directly past the twin spire gate (z < -26)
  const riftCut =
    -smoothstep(-23, -34, z) *
    smoothstep(-62, -48, z) *
    Math.exp(-Math.pow(x / 16.5, 2)) *
    7.8;
  // Jagged water-ice / Cthulhu tholin mountain ring starting at r > 38 (clamped to realistic peak heights with an open horizon window for Charon!)
  const charonWindow = 1 - Math.exp(-Math.pow((x - 16) / 44, 2)) * smoothstep(-18, -56, z) * 0.72;
  const mtnRing = Math.min(1.0, Math.max(0, (r - 38) / 52));
  const ridged = 1 - Math.abs(fbm2(x * 0.026 + s, z * 0.026 - s));
  const peaks = mtnRing * mtnRing * ridged * ridged * 28.0 * charonWindow;
  const distPath = z <= 14 && z >= -23 ? Math.abs(x) : Math.min(Math.hypot(x, z - 10), Math.hypot(x, z + 21));
  const pathBlend = smoothstep(3.8, 10.0, distPath);
  return (flatIce + riftCut + peaks) * pathBlend;
}

/**
 * Walkable trail / plaza mask in [0, 1] used by the terrain shader to render crisp, readable
 * pathways, stone margins, and sunlit ridges on all solid worlds.
 */
export function sampleRouteMask(signIndex: number, x: number, z: number): number {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  if (realm.isFloatingDeck) return 0;

  if (signIndex === 0) {
    // Mars rim approach trail from spawn (z=14) onto overlook bridge (z=4) + rim side-spur
    const mainTrail =
      z <= 15 && z >= 2 ? 1 - smoothstep(1.9, 3.6, Math.abs(x)) : 0;
    const spawnPad = 1 - smoothstep(3.4, 5.2, Math.hypot(x, z - 11.5));
    const rimSpur =
      x >= 1 && x <= 18 ? (1 - smoothstep(1.5, 3.0, Math.abs(z - (3.5 - x * 0.35)))) * 0.85 : 0;
    return Math.max(mainTrail, spawnPad, rimSpur);
  }
  if (signIndex === 1) {
    const causeway = z <= 14 && z >= -16 ? 1 - smoothstep(3.2, 4.9, Math.abs(x)) : 0;
    const plaza = 1 - smoothstep(7.2, 9.2, Math.hypot(x, z + 21));
    return Math.max(causeway, plaza);
  }
  if (signIndex === 2) {
    const cx = getRouteCenterX(2, z);
    const spine = z <= 14 && z >= -26 ? 1 - smoothstep(2.2, 4.0, Math.abs(x - cx)) : 0;
    const mirPlaza = 1 - smoothstep(4.6, 6.6, Math.hypot(x - getRouteCenterX(2, -24), z + 24));
    return Math.max(spine, mirPlaza);
  }
  if (signIndex === 3) {
    const cx = getRouteCenterX(3, z);
    const causeway = z <= 14 && z >= -15 ? 1 - smoothstep(2.1, 3.8, Math.abs(x - cx)) : 0;
    const amphitheater = 1 - smoothstep(7.8, 10.2, Math.hypot(x, z + 19));
    return Math.max(causeway, amphitheater);
  }
  if (signIndex === 5) {
    const meridian = z <= 14 && z >= -16 ? 1 - smoothstep(2.2, 3.6, Math.abs(x)) : 0;
    const obsPlaza = 1 - smoothstep(7.8, 9.8, Math.hypot(x, z + 21));
    return Math.max(meridian, obsPlaza);
  }
  if (signIndex === 7) {
    const glacierTrail = z <= 14 && z >= -22 ? 1 - smoothstep(2.3, 4.0, Math.abs(x)) : 0;
    const gatePlaza = 1 - smoothstep(5.4, 7.6, Math.hypot(x, z + 21));
    return Math.max(glacierTrail, gatePlaza);
  }
  return 0;
}

/**
 * Exact deterministic ground/deck collision height inside each planetary realm.
 * Always synchronized 1:1 with both displaced terrain AND architectural walkways/bridges/ramps.
 * Passing currentFeetY allows flying freely underneath Mars's cantilevered Valles Marineris bridge.
 */
export function samplePlanetTerrainHeight(
  signIndex: number,
  x: number,
  z: number,
  currentFeetY?: number,
): number {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];

  if (realm.isFloatingDeck) {
    const deckY = sampleFloatingStructureHeight(signIndex, x, z);
    if (deckY !== null) return deckY;
    return sampleTerrainBaseHeight(signIndex, x, z);
  }

  // Aries · Mars: Cantilevered iron-and-sandstone Valles Marineris overlook bridge & circular vista deck!
  if (signIndex === 0) {
    const onOverlookDeck = Math.hypot(x, z + 22) <= 5.3;
    const onBridge = Math.abs(x) <= 2.9 && z <= 4.4 && z >= -22;
    if ((onOverlookDeck || onBridge) && (currentFeetY === undefined || currentFeetY >= -1.2)) {
      return 0.22;
    }
  }

  return sampleTerrainBaseHeight(signIndex, x, z);
}
