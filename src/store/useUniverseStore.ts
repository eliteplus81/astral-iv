import { create } from 'zustand';
import {
  DEFAULT_AVATAR,
  ELEMENT_GARMENT_PALETTE,
  type AvatarProfile,
} from '../avatar/avatarConfig';
import {
  buildAvatarForCore,
  type BeamFilter,
  type CircleMember,
  type DecodedShareToken,
} from '../circle/circleEngine';
import { DEFAULT_COSMOS, type CosmosSettings } from '../framework/cosmosConfig';
import type { QualityTier } from '../config/app';
import type { SituationId } from '../framework/operatingManual';
import { COMPARE_NAME_MAX_LENGTH, SAMPLE_BIRTH_DATE, validateBirthDate } from '../framework/birthDate';
import {
  getArchetypeByCore,
  getArchetypeByExterior,
  resolveBirthDateToCore,
} from '../framework/zodiac';
import { etherealAudio } from '../audio/etherealAudio';
import { decodeSavedProfile, type SavedProfile } from './readingProfile';

export type CameraViewMode = 'flight' | 'atelier' | 'overview' | 'planet' | 'nexus';
export type DrawerTab = 'guide' | 'manual' | 'situations' | 'learn';
export type CircleTab = 'dual' | 'team' | 'share';
export type IgnitionStage = 0 | 1 | 2 | 3;
export type StoryStep = 0 | 1 | 2 | 3 | 4 | 5;

export interface ComparePerson {
  name: string;
  coreIndex: number;
  month: number;
  day: number;
}

export type LockedTarget =
  | { kind: 'planet'; index: number; distance: number }
  | { kind: 'nexus'; distance: number }
  | null;

const STORAGE_KEY = 'astral_iv_profile_v1';

function loadSavedProfile(): SavedProfile | null {
  try {
    return decodeSavedProfile(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function persistProfile(profile: SavedProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

function detectAutoQuality(): QualityTier {
  if (typeof window === 'undefined') return 'ultra';
  return window.innerWidth < 768 ? 'balanced' : 'ultra';
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function attuneAvatarToExterior(exteriorIndex: number): AvatarProfile {
  const ext = getArchetypeByExterior(exteriorIndex).exterior;
  const pal = ELEMENT_GARMENT_PALETTE[ext.element];
  return {
    ...DEFAULT_AVATAR,
    avatarStyle: 'realist',
    heritage: 'global',
    garmentPrimary: pal.garmentPrimary,
    garmentSecondary: pal.garmentSecondary,
    trimFinish: pal.trimFinish,
  };
}

const initialProfile = typeof window !== 'undefined' ? loadSavedProfile() : null;
const initialExterior = initialProfile
  ? getArchetypeByCore(initialProfile.coreIndex).exterior.index
  : 6;

interface UniverseState {
  userCoreIndex: number | null;
  birthMonth: number;
  birthDay: number;

  /** Single continuous 5-chapter guided story spine (0 = Welcome) */
  storyStep: StoryStep;
  compareOpen: boolean;
  comparePerson: ComparePerson | null;

  /** Auto-attuned inclusive Global-Blend Celestial Traveler (zero wardrobe configuration) */
  avatar: AvatarProfile;
  atelierOpen: boolean;

  /** Authorially curated photorealistic Milky Way Deep Field */
  cosmos: CosmosSettings;
  cosmosOpen: boolean;

  /** 1-on-1 Comparison bridge backing state for CircleConstellation3D */
  circleMembers: CircleMember[];
  circleOpen: boolean;
  circleTab: CircleTab;
  selectedCompanionId: string | null;
  beamFilter: BeamFilter;
  incomingToken: DecodedShareToken | null;
  snapshotOpen: boolean;
  snapshotDataUrl: string | null;

  /** Cinematic Autopilot Traveler state */
  lockedTarget: LockedTarget;
  autopilotDestination: { kind: 'planet'; index: number } | { kind: 'nexus' } | null;
  journeyStationIndex: number;
  pointerLocked: boolean;
  audioEnabled: boolean;

  arrivalOpen: boolean;
  ignitionStage: IgnitionStage;

  drawerOpen: boolean;
  drawerTab: DrawerTab;
  activeSituation: SituationId;

  activeExteriorIndex: number;
  focusedPlanetIndex: number | null;
  hoveredPlanetIndex: number | null;
  cameraMode: CameraViewMode;
  showFourSignGeometry: boolean;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  sceneReady: boolean;
  webglContextLost: boolean;

  beginStory: (coreIndex: number, month: number, day: number) => void;
  previewSampleStory: () => void;
  setStoryStep: (step: StoryStep) => void;
  nextStoryStep: () => void;
  prevStoryStep: () => void;
  openArrival: () => void;
  closeArrival: () => void;

  openCompare: () => void;
  closeCompare: () => void;
  setComparePerson: (name: string, month: number, day: number) => void;
  clearComparePerson: () => void;

  setActiveSituation: (id: SituationId) => void;
  clearAutopilot: () => void;
  toggleAudio: () => void;
  focusPlanet: (index: number) => void;
  focusOverview: () => void;
  focusNexus: () => void;
  setHoveredPlanet: (index: number | null) => void;
  openDrawer: (tab?: DrawerTab) => void;
  setSceneReady: (ready: boolean) => void;
  setWebglContextLost: (lost: boolean) => void;
}

export const useUniverseStore = create<UniverseState>((set, get) => ({
  userCoreIndex: initialProfile?.coreIndex ?? null,
  birthMonth: initialProfile?.month ?? SAMPLE_BIRTH_DATE.month,
  birthDay: initialProfile?.day ?? SAMPLE_BIRTH_DATE.day,

  storyStep: initialProfile ? 4 : 0,
  compareOpen: false,
  comparePerson: null,

  avatar: attuneAvatarToExterior(initialExterior),
  atelierOpen: false,

  cosmos: { ...DEFAULT_COSMOS },
  cosmosOpen: false,

  circleMembers: [],
  circleOpen: false,
  circleTab: 'dual',
  selectedCompanionId: null,
  beamFilter: 'all',
  incomingToken: null,
  snapshotOpen: false,
  snapshotDataUrl: null,

  lockedTarget: null,
  autopilotDestination: null,
  journeyStationIndex: initialExterior,
  pointerLocked: false,
  audioEnabled: false,

  arrivalOpen: initialProfile === null,
  ignitionStage: 0,

  drawerOpen: false,
  drawerTab: 'guide',
  activeSituation: 'negotiation',

  activeExteriorIndex: initialExterior,
  focusedPlanetIndex: null,
  hoveredPlanetIndex: null,
  cameraMode: 'overview',
  showFourSignGeometry: true,
  qualityTier: detectAutoQuality(),
  reducedMotion: detectReducedMotion(),
  sceneReady: false,
  webglContextLost: false,

  beginStory: (coreIndex, month, day) => {
    if (!validateBirthDate(month, day)) return;
    const resolution = resolveBirthDateToCore(month, day);
    const n = coreIndex === resolution.cuspAlternateCoreIndex ? coreIndex : resolution.coreIndex;
    const arch = getArchetypeByCore(n);
    persistProfile({ coreIndex: n, month, day });
    etherealAudio.setElement(arch.exterior.element);
    etherealAudio.playLockChime(arch.core.index);
    set({
      userCoreIndex: n,
      birthMonth: month,
      birthDay: day,
      activeExteriorIndex: arch.exterior.index,
      journeyStationIndex: arch.core.index,
      avatar: attuneAvatarToExterior(arch.exterior.index),
      arrivalOpen: false,
      compareOpen: false,
      circleOpen: false,
      storyStep: 1,
      ignitionStage: 1,
      showFourSignGeometry: true,
      cameraMode: 'flight',
      focusedPlanetIndex: null,
      autopilotDestination: { kind: 'planet', index: arch.core.index },
    });
  },

  previewSampleStory: () => {
    const { month: sampleMonth, day: sampleDay } = SAMPLE_BIRTH_DATE;
    const res = resolveBirthDateToCore(sampleMonth, sampleDay);
    const arch = getArchetypeByCore(res.coreIndex);
    etherealAudio.setElement(arch.exterior.element);
    etherealAudio.playLockChime(arch.core.index);
    set({
      birthMonth: sampleMonth,
      birthDay: sampleDay,
      userCoreIndex: res.coreIndex,
      activeExteriorIndex: arch.exterior.index,
      journeyStationIndex: arch.core.index,
      avatar: attuneAvatarToExterior(arch.exterior.index),
      arrivalOpen: false,
      compareOpen: false,
      circleOpen: false,
      storyStep: 1,
      ignitionStage: 1,
      showFourSignGeometry: true,
      cameraMode: 'flight',
      focusedPlanetIndex: null,
      autopilotDestination: { kind: 'planet', index: arch.core.index },
    });
  },

  setStoryStep: (step) => {
    const state = get();
    if (step === 0) {
      set({
        storyStep: 0,
        arrivalOpen: true,
        compareOpen: false,
        circleOpen: false,
        cameraMode: 'overview',
        autopilotDestination: null,
        ignitionStage: 0,
      });
      return;
    }

    const arch = getArchetypeByExterior(state.activeExteriorIndex);
    if (step === 1) {
      etherealAudio.playLockChime(arch.core.index);
      set({
        storyStep: 1,
        arrivalOpen: false,
        compareOpen: false,
        circleOpen: false,
        ignitionStage: 1,
        cameraMode: 'flight',
        focusedPlanetIndex: null,
        journeyStationIndex: arch.core.index,
        autopilotDestination: { kind: 'planet', index: arch.core.index },
      });
    } else if (step === 2) {
      etherealAudio.playLockChime(arch.exterior.index);
      set({
        storyStep: 2,
        arrivalOpen: false,
        compareOpen: false,
        circleOpen: false,
        ignitionStage: 2,
        cameraMode: 'flight',
        focusedPlanetIndex: null,
        journeyStationIndex: arch.exterior.index,
        autopilotDestination: { kind: 'planet', index: arch.exterior.index },
      });
    } else if (step === 3) {
      etherealAudio.playLockChime(arch.internals[0].index);
      set({
        storyStep: 3,
        arrivalOpen: false,
        compareOpen: false,
        circleOpen: false,
        ignitionStage: 3,
        cameraMode: 'flight',
        focusedPlanetIndex: null,
        journeyStationIndex: arch.internals[0].index,
        autopilotDestination: { kind: 'planet', index: arch.internals[0].index },
      });
    } else if (step === 4) {
      set({
        storyStep: 4,
        arrivalOpen: false,
        compareOpen: false,
        circleOpen: false,
        ignitionStage: 0,
        cameraMode: 'overview',
        focusedPlanetIndex: null,
        autopilotDestination: null,
      });
    } else {
      set({
        storyStep: 5,
        arrivalOpen: false,
        compareOpen: false,
        circleOpen: false,
        ignitionStage: 0,
        cameraMode: 'overview',
        focusedPlanetIndex: null,
        autopilotDestination: null,
      });
    }
  },

  nextStoryStep: () => {
    const cur = get().storyStep;
    if (cur < 5) {
      get().setStoryStep((cur + 1) as StoryStep);
    } else {
      get().openCompare();
    }
  },

  prevStoryStep: () => {
    const cur = get().storyStep;
    if (cur > 1) {
      get().setStoryStep((cur - 1) as StoryStep);
    }
  },

  openArrival: () =>
    set({
      arrivalOpen: true,
      compareOpen: false,
      circleOpen: false,
      cameraMode: 'overview',
      autopilotDestination: null,
    }),

  closeArrival: () => {
    const st = get();
    const targetStep: StoryStep = st.storyStep === 0 ? 4 : st.storyStep;
    st.setStoryStep(targetStep);
  },

  openCompare: () =>
    set({
      compareOpen: true,
      circleOpen: true,
      circleTab: 'dual',
      beamFilter: 'all',
      arrivalOpen: false,
      cameraMode: 'overview',
      focusedPlanetIndex: null,
      autopilotDestination: null,
      ignitionStage: 0,
    }),

  closeCompare: () => get().setStoryStep(get().storyStep),

  setComparePerson: (name, month, day) => {
    if (!validateBirthDate(month, day)) return;
    const res = resolveBirthDateToCore(month, day);
    const n = res.coreIndex;
    const arch = getArchetypeByCore(n);
    const cleanName = Array.from(name.trim()).slice(0, COMPARE_NAME_MAX_LENGTH).join('') ||
      `${arch.exterior.name} Match`;
    const member: CircleMember = {
      id: `cmp_${n}_${Date.now()}`,
      name: cleanName,
      roleTag: `${arch.exterior.name} Outward Style`,
      coreIndex: n,
      avatar: buildAvatarForCore(n),
      createdAt: Date.now(),
    };
    etherealAudio.playLockChime(n);
    set({
      compareOpen: true,
      circleOpen: true,
      circleTab: 'dual',
      beamFilter: 'all',
      cameraMode: 'overview',
      comparePerson: { name: cleanName, coreIndex: n, month, day },
      circleMembers: [member],
      selectedCompanionId: member.id,
    });
  },

  clearComparePerson: () =>
    set({
      comparePerson: null,
      circleMembers: [],
      selectedCompanionId: null,
    }),

  setActiveSituation: (id) => set({ activeSituation: id }),

  clearAutopilot: () => set({ autopilotDestination: null }),

  toggleAudio: () =>
    set((state) => {
      const next = !state.audioEnabled;
      etherealAudio.setEnabled(next);
      return { audioEnabled: next };
    }),

  // Clicking one of YOUR 4 planets in 3D smoothly steps to its chapter — never hijacks your archetype
  focusPlanet: (index) => {
    const st = get();
    if (st.arrivalOpen || st.compareOpen) return;
    const n = ((index % 12) + 12) % 12;
    const arch = getArchetypeByExterior(st.activeExteriorIndex);
    if (n === arch.core.index) {
      st.setStoryStep(1);
    } else if (n === arch.exterior.index) {
      st.setStoryStep(2);
    } else if (n === arch.internals[0].index || n === arch.internals[1].index) {
      st.setStoryStep(3);
    }
  },

  focusOverview: () => {
    const st = get();
    if (!st.arrivalOpen && st.storyStep > 0) st.setStoryStep(4);
  },

  focusNexus: () => {
    const st = get();
    if (!st.arrivalOpen && st.storyStep > 0) st.setStoryStep(4);
  },

  setHoveredPlanet: (index) => set({ hoveredPlanetIndex: index }),

  openDrawer: () => {
    get().setStoryStep(5);
  },

  setSceneReady: (ready) => set({ sceneReady: ready }),

  setWebglContextLost: (lost) => set({ webglContextLost: lost }),
}));
