export type QualityTier = 'ultra' | 'balanced';

export const JOURNAL_URL = 'https://astral-iv-journal.pages.dev';

export const APP_CONFIG = {
  name: 'ASTRAL IV',
  wordmark: ['ASTRAL', 'IV'],
  milestone: 'Four-Sign Archetype Reading',
  defaultQuality: 'ultra' as QualityTier,
} as const;

export const UNIVERSE_SCALE = {
  ringRadius: 88,
  verticalWavePrimary: 5.2,
  verticalWaveSecondary: 2.4,
  nexusPosition: [0, 0, 0] as [number, number, number],
  skyboxRadius: 960,
  overviewCameraPos: [-48, 118, 272] as [number, number, number],
  overviewTarget: [-48, -4, 0] as [number, number, number],
  panelOverviewCameraPos: [56, 120, 276] as [number, number, number],
  panelOverviewTarget: [56, -4, 6] as [number, number, number],
} as const;
