import { create } from 'zustand';
import {
  DEFAULT_AVATAR,
  ELEMENT_GARMENT_PALETTE,
  loadSavedAvatar,
  persistAvatar,
  type AvatarProfile,
} from '../avatar/avatarConfig';
import type { AvatarEmoteId } from '../avatar/humanKinematics';
import {
  buildAvatarForCore,
  type BeamFilter,
  type CircleMember,
  type DecodedShareToken,
} from '../circle/circleEngine';
import { loadSavedCosmos, persistCosmos, type CosmosSettings } from '../framework/cosmosConfig';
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
export type CameraPresetId = 'chase' | 'portrait' | 'cinematic';
export type DrawerTab = 'guide' | 'manual' | 'situations' | 'learn';
export type CircleTab = 'dual' | 'team' | 'share';
export type IgnitionStage = 0 | 1 | 2 | 3;
export type StoryStep = 0 | 1 | 2 | 3 | 4 | 5;

export type ActiveRealm =
  | { kind: 'space' }
  | { kind: 'planet'; signIndex: number };

export interface RealmTransition {
  phase: 'entering' | 'exiting';
  signIndex: number;
}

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

function attuneAvatarToExterior(exteriorIndex: number, existing?: AvatarProfile, previousExterior?: number): AvatarProfile {
  const ext = getArchetypeByExterior(exteriorIndex).exterior;
  const pal = ELEMENT_GARMENT_PALETTE[ext.element];
  const previousPalette = previousExterior === undefined ? null
    : ELEMENT_GARMENT_PALETTE[getArchetypeByExterior(previousExterior).exterior.element];
  const base = existing ?? DEFAULT_AVATAR;
  return {
    ...base,
    garmentPrimary: previousPalette && base.garmentPrimary !== previousPalette.garmentPrimary ? base.garmentPrimary : pal.garmentPrimary,
    garmentSecondary: previousPalette && base.garmentSecondary !== previousPalette.garmentSecondary ? base.garmentSecondary : pal.garmentSecondary,
    trimFinish: previousPalette && base.trimFinish !== previousPalette.trimFinish ? base.trimFinish : pal.trimFinish,
  };
}

const initialProfile = typeof window !== 'undefined' ? loadSavedProfile() : null;
const initialExterior = initialProfile
  ? getArchetypeByCore(initialProfile.coreIndex).exterior.index
  : 6;
const savedAvatar = typeof window !== 'undefined' ? loadSavedAvatar() : null;

interface UniverseState {
  userCoreIndex: number | null;
  birthMonth: number;
  birthDay: number;

  /** Single continuous 5-chapter guided story spine (0 = Welcome) */
  storyStep: StoryStep;
  compareOpen: boolean;
  comparePerson: ComparePerson | null;

  /** Customizable Photorealistic / Stylized Celestial Traveler */
  avatar: AvatarProfile;
  atelierOpen: boolean;
  atlasOpen: boolean;
  activeEmote: AvatarEmoteId;
  barrelRollNonce: number;

  /** Active cosmic location: deep space OR inside any of the 12 consensus planets! */
  activeRealm: ActiveRealm;
  realmTransition: RealmTransition | null;
  nearbyPlanetIndex: number | null;
  planetFlightMode: boolean;
  manualFlight: boolean;
  cameraPreset: CameraPresetId;

  /** Authorially curated photorealistic Milky Way Deep Field */
  cosmos: CosmosSettings;
  updateCosmos: (patch: Partial<CosmosSettings>) => void;

  /** 1-on-1 Comparison bridge backing state for CircleConstellation3D */
  circleMembers: CircleMember[];
  circleOpen: boolean;
  circleTab: CircleTab;
  selectedCompanionId: string | null;
  beamFilter: BeamFilter;
  incomingToken: DecodedShareToken | null;
  snapshotOpen: boolean;
  snapshotDataUrl: string | null;

  /** Flight & Autopilot Traveler state */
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

  /** Avatar Studio & Natural Human Expression controls */
  openAtelier: () => void;
  closeAtelier: () => void;
  setAtlasOpen: (open: boolean) => void;
  updateAvatar: (patch: Partial<AvatarProfile>) => void;
  setActiveEmote: (emote: AvatarEmoteId) => void;
  triggerBarrelRoll: () => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setPlanetFlightMode: (flying: boolean) => void;
  setManualFlight: (enabled: boolean) => void;

  /** Planetary Entry, Orbit Exit & Free Exploration across all 12 consensus planets */
  enterPlanet: (signIndex: number) => void;
  exitPlanetToOrbit: () => void;
  flyToPlanet: (signIndex: number) => void;
  setNearbyPlanet: (index: number | null) => void;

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

let transitionTimer: ReturnType<typeof setTimeout> | null = null;
let atelierView: Pick<UniverseState, 'cameraMode' | 'cameraPreset'> | null = null;
const guidedTravel = {
  manualFlight: false,
  planetFlightMode: false,
  cameraPreset: 'chase',
  activeEmote: 'none',
} as const;

function cancelRealmTransition() {
  if (transitionTimer !== null) clearTimeout(transitionTimer);
  transitionTimer = null;
}

export const useUniverseStore = create<UniverseState>((set, get) => ({
  userCoreIndex: initialProfile?.coreIndex ?? null,
  birthMonth: initialProfile?.month ?? SAMPLE_BIRTH_DATE.month,
  birthDay: initialProfile?.day ?? SAMPLE_BIRTH_DATE.day,

  storyStep: initialProfile ? 4 : 0,
  compareOpen: false,
  comparePerson: null,

  avatar: savedAvatar ?? attuneAvatarToExterior(initialExterior),
  atelierOpen: false,
  atlasOpen: false,
  barrelRollNonce: 0,

  activeRealm: { kind: 'space' },
  realmTransition: null,
  nearbyPlanetIndex: null,
  ...guidedTravel,

  cosmos: loadSavedCosmos(),
  updateCosmos: (patch) => set((state) => {
    const cosmos = { ...state.cosmos, ...patch };
    persistCosmos(cosmos);
    return { cosmos };
  }),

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
    cancelRealmTransition();
    const resolution = resolveBirthDateToCore(month, day);
    const n = coreIndex === resolution.cuspAlternateCoreIndex ? coreIndex : resolution.coreIndex;
    const arch = getArchetypeByCore(n);
    persistProfile({ coreIndex: n, month, day });
    etherealAudio.setElement(arch.exterior.element);
    etherealAudio.playLockChime(arch.core.index);
    set((state) => ({
      userCoreIndex: n,
      birthMonth: month,
      birthDay: day,
      activeExteriorIndex: arch.exterior.index,
      journeyStationIndex: arch.core.index,
      avatar: attuneAvatarToExterior(arch.exterior.index, state.avatar, state.activeExteriorIndex),
      ...guidedTravel,
      activeRealm: { kind: 'space' },
      realmTransition: null,
      arrivalOpen: false,
      atelierOpen: false,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      storyStep: 1,
      ignitionStage: 1,
      showFourSignGeometry: true,
      cameraMode: 'flight',
      focusedPlanetIndex: null,
      autopilotDestination: { kind: 'planet', index: arch.core.index },
    }));
  },

  previewSampleStory: () => {
    cancelRealmTransition();
    const { month: sampleMonth, day: sampleDay } = SAMPLE_BIRTH_DATE;
    const res = resolveBirthDateToCore(sampleMonth, sampleDay);
    const arch = getArchetypeByCore(res.coreIndex);
    etherealAudio.setElement(arch.exterior.element);
    etherealAudio.playLockChime(arch.core.index);
    set((state) => ({
      birthMonth: sampleMonth,
      birthDay: sampleDay,
      userCoreIndex: res.coreIndex,
      activeExteriorIndex: arch.exterior.index,
      journeyStationIndex: arch.core.index,
      avatar: attuneAvatarToExterior(arch.exterior.index, state.avatar, state.activeExteriorIndex),
      ...guidedTravel,
      activeRealm: { kind: 'space' },
      realmTransition: null,
      arrivalOpen: false,
      atelierOpen: false,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      storyStep: 1,
      ignitionStage: 1,
      showFourSignGeometry: true,
      cameraMode: 'flight',
      focusedPlanetIndex: null,
      autopilotDestination: { kind: 'planet', index: arch.core.index },
    }));
  },

  setStoryStep: (step) => {
    cancelRealmTransition();
    const state = get();
    if (step === 0) {
      set({
        storyStep: 0,
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: true,
        atelierOpen: false,
        atlasOpen: false,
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
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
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
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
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
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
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
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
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
        ...guidedTravel,
        activeRealm: { kind: 'space' },
        realmTransition: null,
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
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

  openArrival: () => {
    cancelRealmTransition();
    set({
      arrivalOpen: true,
      ...guidedTravel,
      atelierOpen: false,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      activeRealm: { kind: 'space' },
      realmTransition: null,
      cameraMode: 'overview',
      autopilotDestination: null,
    });
  },

  closeArrival: () => {
    const st = get();
    const targetStep: StoryStep = st.storyStep === 0 ? 4 : st.storyStep;
    st.setStoryStep(targetStep);
  },

  openCompare: () => {
    cancelRealmTransition();
    if (get().atelierOpen) get().closeAtelier();
    set({
      compareOpen: true,
      circleOpen: true,
      atelierOpen: false,
      atlasOpen: false,
      circleTab: 'dual',
      beamFilter: 'all',
      arrivalOpen: false,
      realmTransition: null,
    });
  },

  closeCompare: () => set({ compareOpen: false, circleOpen: false }),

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

  openAtelier: () => {
    if (get().atelierOpen) return;
    cancelRealmTransition();
    const { cameraMode, cameraPreset } = get();
    atelierView = { cameraMode, cameraPreset };
    set({
      atelierOpen: true,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      arrivalOpen: false,
      realmTransition: null,
      cameraMode: 'atelier',
      cameraPreset: 'portrait',
    });
  },

  closeAtelier: () => {
    if (!get().atelierOpen) return;
    set({ ...atelierView, atelierOpen: false });
    atelierView = null;
  },

  setAtlasOpen: (atlasOpen) => {
    if (!atlasOpen) {
      set({ atlasOpen });
      return;
    }
    cancelRealmTransition();
    if (get().atelierOpen) get().closeAtelier();
    set({ atlasOpen, realmTransition: null, compareOpen: false, circleOpen: false });
  },

  updateAvatar: (patch) =>
    set((state) => {
      const next = { ...state.avatar, ...patch };
      persistAvatar(next);
      return { avatar: next };
    }),

  setActiveEmote: (emote) =>
    set((state) => ({
      activeEmote: state.activeEmote === emote ? 'none' : emote,
    })),

  triggerBarrelRoll: () =>
    set((state) => ({
      barrelRollNonce: state.barrelRollNonce + 1,
    })),

  setCameraPreset: (preset) => set({ cameraPreset: preset }),

  setPlanetFlightMode: (flying) => set({ planetFlightMode: flying }),

  setManualFlight: (enabled) => {
    const state = get();
    if (state.cameraMode !== 'flight' || state.realmTransition || state.manualFlight === enabled) return;
    if (enabled) {
      set({ manualFlight: true, autopilotDestination: null });
    } else {
      set({
        ...guidedTravel,
        autopilotDestination: state.activeRealm.kind === 'space'
          ? { kind: 'planet', index: state.journeyStationIndex }
          : null,
      });
    }
  },

  enterPlanet: (signIndex) => {
    if (!Number.isInteger(signIndex)) return;
    const idx = ((signIndex % 12) + 12) % 12;
    const st = get();
    if (st.realmTransition) return;
    cancelRealmTransition();
    etherealAudio.playLockChime(idx);

    if (st.reducedMotion) {
      set({
        activeRealm: { kind: 'planet', signIndex: idx },
        realmTransition: null,
        cameraMode: 'flight',
        arrivalOpen: false,
        atelierOpen: false,
        atlasOpen: false,
        compareOpen: false,
        circleOpen: false,
        autopilotDestination: null,
        journeyStationIndex: idx,
        nearbyPlanetIndex: idx,
        ...guidedTravel,
      });
      return;
    }

    const transition = { phase: 'entering', signIndex: idx } as const;
    set({
      realmTransition: transition,
      ...guidedTravel,
      arrivalOpen: false,
      atelierOpen: false,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      autopilotDestination: null,
    });

    if (get().realmTransition !== transition) return;
    transitionTimer = setTimeout(() => {
      transitionTimer = setTimeout(() => {
        transitionTimer = null;
        set({ realmTransition: null });
      }, 420);
      set({
        activeRealm: { kind: 'planet', signIndex: idx },
        cameraMode: 'flight',
        journeyStationIndex: idx,
        nearbyPlanetIndex: idx,
      });
    }, 520);
  },

  exitPlanetToOrbit: () => {
    const st = get();
    if (st.activeRealm.kind !== 'planet' || st.realmTransition) return;
    const exitIdx = st.activeRealm.signIndex;
    cancelRealmTransition();
    etherealAudio.playLockChime(exitIdx);

    if (st.reducedMotion) {
      set({
        activeRealm: { kind: 'space' },
        realmTransition: null,
        cameraMode: 'flight',
        journeyStationIndex: exitIdx,
        nearbyPlanetIndex: exitIdx,
        autopilotDestination: { kind: 'planet', index: exitIdx },
        ...guidedTravel,
      });
      return;
    }

    const transition = { phase: 'exiting', signIndex: exitIdx } as const;
    set({
      realmTransition: transition,
      ...guidedTravel,
      atelierOpen: false,
    });

    if (get().realmTransition !== transition) return;
    transitionTimer = setTimeout(() => {
      transitionTimer = setTimeout(() => {
        transitionTimer = null;
        set({ realmTransition: null });
      }, 420);
      set({
        activeRealm: { kind: 'space' },
        cameraMode: 'flight',
        journeyStationIndex: exitIdx,
        nearbyPlanetIndex: exitIdx,
        autopilotDestination: { kind: 'planet', index: exitIdx },
      });
    }, 460);
  },

  flyToPlanet: (signIndex) => {
    if (!Number.isInteger(signIndex)) return;
    cancelRealmTransition();
    const idx = ((signIndex % 12) + 12) % 12;
    etherealAudio.playLockChime(idx);
    set({
      activeRealm: { kind: 'space' },
      ...guidedTravel,
      realmTransition: null,
      arrivalOpen: false,
      atelierOpen: false,
      atlasOpen: false,
      compareOpen: false,
      circleOpen: false,
      cameraMode: 'flight',
      journeyStationIndex: idx,
      nearbyPlanetIndex: idx,
      focusedPlanetIndex: null,
      autopilotDestination: { kind: 'planet', index: idx },
    });
  },

  setNearbyPlanet: (index) =>
    set((state) => (state.nearbyPlanetIndex === index ? state : { nearbyPlanetIndex: index })),

  setActiveSituation: (id) => set({ activeSituation: id }),

  clearAutopilot: () => set({ autopilotDestination: null }),

  toggleAudio: () =>
    set((state) => {
      const next = !state.audioEnabled;
      etherealAudio.setEnabled(next);
      return { audioEnabled: next };
    }),

  // Clicking ANY of the 12 consensus planets in 3D lets you fly right to it (or enter it if already orbiting nearby!)
  focusPlanet: (index) => {
    const st = get();
    if (st.activeRealm.kind !== 'space' || st.arrivalOpen || st.compareOpen || st.atlasOpen || st.atelierOpen || st.realmTransition) return;
    const n = ((index % 12) + 12) % 12;
    if (st.cameraMode === 'flight' && st.nearbyPlanetIndex === n) {
      st.enterPlanet(n);
      return;
    }
    const arch = getArchetypeByExterior(st.activeExteriorIndex);
    if (n === arch.core.index) {
      st.setStoryStep(1);
    } else if (n === arch.exterior.index) {
      st.setStoryStep(2);
    } else if (n === arch.internals[0].index || n === arch.internals[1].index) {
      st.setStoryStep(3);
    } else {
      st.flyToPlanet(n);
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
