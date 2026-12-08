export type QualityTier = 'ultra' | 'balanced';

export const JOURNAL_URL = 'https://astral-iv-journal.pages.dev';

export const APP_CONFIG = {
  name: 'ASTRAL IV',
  wordmark: ['ASTRAL', 'IV'],
  milestone: 'Four-Sign Archetype Reading',
  defaultQuality: 'ultra' as QualityTier,
} as const;

/**
 * Grounded Astronomical Solar System Scale (1 unit = 1 meter for the 1.75 m Traveler).
 * Planets use monotonic square-root scaling of real NASA equatorial radii (R = 1.2 * sqrt(km)),
 * so every world dwarfs the human Traveler (47× to 526× human height) while keeping all 12
 * orbital stations readable on the Whole Map without ring or moon overlap.
 */
export const SYSTEM_SCALE = 3400 / 88;

export const UNIVERSE_SCALE = {
  ringRadius: 3400,
  verticalWavePrimary: 185,
  verticalWaveSecondary: 85,
  nexusPosition: [0, 0, 0] as [number, number, number],
  centralStarRadius: 460,
  skyboxRadius: 24000,
  overviewCameraPos: [-1700, 4200, 10200] as [number, number, number],
  overviewTarget: [-1700, -140, 0] as [number, number, number],
  panelOverviewCameraPos: [2050, 4300, 10400] as [number, number, number],
  panelOverviewTarget: [2050, -140, 220] as [number, number, number],
} as const;
