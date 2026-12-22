import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { t } from '../locale';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Compass,
  Ellipsis,
  Footprints,
  Globe,
  Info,
  MapPin,
  Maximize,
  MessageSquare,
  Minimize,
  Moon,
  Orbit,
  RotateCw,
  Settings,
  Sparkles,
  Sun,
  User,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { APP_CONFIG, JOURNAL_URL } from '../config/app';
import { analyzeDualConstellation } from '../circle/circleEngine';
import type { AvatarEmoteId } from '../avatar/humanKinematics';
import { BIRTH_MONTHS, COMPARE_NAME_MAX_LENGTH } from '../framework/birthDate';
import { MODALITY_PLAIN } from '../framework/cosmosConfig';
import { getOperatingManualByExterior } from '../framework/operatingManual';
import {
  getCastMirrorLines,
  getCivilizationForPlanet,
  getEpilogueTargetPlanet,
  getExteriorStoryBeat,
  getOriginForElement,
  OPEN_CHORD_CAST,
  OPEN_CHORD_CHAPTER_1,
  OPEN_CHORD_CHAPTER_3,
  OPEN_CHORD_CHAPTER_4_SHARED,
} from '../framework/openChordStory';
import { readPracticeArea, SIGN_LENSES } from '../framework/practiceAreas';
import { SIGN_EXERCISES } from '../framework/signExercises';
import { ZODIAC_SIGNS } from '../framework/zodiac';
import { CinematicOverlay } from '../scene/CinematicDirector';
import {
  getActivePlanetNpcs,
  getHeroNpcDialogueLines,
  getOriginLandmarkCoords,
} from '../scene/planetary/PlanetaryNpc';
import { PLANETARY_REALMS } from '../scene/planetary/planetaryTerrain';
import { useUniverseStore, type CameraPresetId, type StoryStep } from '../store/useUniverseStore';
import { AvatarAtelierSheet } from './AvatarAtelierSheet';
import { ConstellationGeometrySvg } from './ConstellationGeometrySvg';
import { SignExercise } from './SignExercise';
import { PracticeWorkspace } from './PracticeWorkspace';
import { RelayReply } from './RelayReply';
import { TouchFlightControls } from './TouchFlightControls';
import { useModalFocus } from './useModalFocus';
import { ZodiacGlyph } from './ZodiacGlyph';

const CHAPTERS: readonly { step: StoryStep; short: string }[] = [
  { step: 1, short: '1 · Inner drive' },
  { step: 2, short: '2 · Outward style' },
  { step: 3, short: '3 · Balance' },
  { step: 4, short: '4 · Whole map' },
  { step: 5, short: '5 · In practice' },
];

const EMOTE_BUTTONS: readonly { id: AvatarEmoteId; label: string; keyHint: string }[] = [
  { id: 'wave', label: 'Wave', keyHint: '1' },
  { id: 'wonder', label: 'Wonder', keyHint: '2' },
  { id: 'meditate', label: 'Meditate', keyHint: '3' },
  { id: 'soar', label: 'Soar', keyHint: '4' },
  { id: 'inspect', label: 'Inspect', keyHint: '5' },
];

const CAMERA_PRESETS: readonly { id: CameraPresetId; label: string }[] = [
  { id: 'chase', label: 'Behind' },
  { id: 'portrait', label: 'Face' },
  { id: 'cinematic', label: 'Side' },
];

/**
 * Unified Reading, Free-Flight, Human Expression & 12-Consensus-Planet Exploration HUD
 */
function subscribeLanguage(update: () => void) {
  window.addEventListener('astral-language', update);
  return () => window.removeEventListener('astral-language', update);
}

export function StoryHud({ onOpenSettings, readingMode = false, sceneStatus }: {
  onOpenSettings: () => void;
  readingMode?: boolean;
  sceneStatus?: React.ReactNode;
}) {
  const practiceOnly = useUniverseStore((s) => s.practiceOnly);
  const storyStep = useUniverseStore((s) => s.storyStep);
  const openChord = useUniverseStore((s) => s.openChord);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const atelierOpen = useUniverseStore((s) => s.atelierOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const comparePerson = useUniverseStore((s) => s.comparePerson);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);
  const isSampleReading = useUniverseStore((s) => s.isSampleReading);
  const audioEnabled = useUniverseStore((s) => s.audioEnabled);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const destination = useUniverseStore((s) => s.autopilotDestination);
  const activeRealm = useUniverseStore((s) => s.activeRealm);
  const realmTransition = useUniverseStore((s) => s.realmTransition);
  const nearbyPlanetIndex = useUniverseStore((s) => s.nearbyPlanetIndex);
  const activeEmote = useUniverseStore((s) => s.activeEmote);
  const cameraPreset = useUniverseStore((s) => s.cameraPreset);
  const planetFlightMode = useUniverseStore((s) => s.planetFlightMode);
  const manualFlight = useUniverseStore((s) => s.manualFlight);
  const worldsOpen = useUniverseStore((s) => s.atlasOpen);
  const setWorldsOpen = useUniverseStore((s) => s.setAtlasOpen);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const webglContextLost = useUniverseStore((s) => s.webglContextLost);
  const hudHidden = useUniverseStore((s) => s.hudHidden);
  const setHudHidden = useUniverseStore((s) => s.setHudHidden);
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const planetaryApproach = useUniverseStore((s) => s.planetaryApproach);
  const nearbyNpcId = useUniverseStore((s) => s.nearbyNpcId);
  const activeNpcDialogue = useUniverseStore((s) => s.activeNpcDialogue);
  const isEpilogueWalk = useUniverseStore((s) => s.isEpilogueWalk);

  const setStoryStep = useUniverseStore((s) => s.setStoryStep);
  const nextStoryStep = useUniverseStore((s) => s.nextStoryStep);
  const prevStoryStep = useUniverseStore((s) => s.prevStoryStep);
  const chooseFirstCall = useUniverseStore((s) => s.chooseFirstCall);
  const chooseChapter2Probe = useUniverseStore((s) => s.chooseChapter2Probe);
  const inspectChordEvidence = useUniverseStore((s) => s.inspectChordEvidence);
  const chooseHeavierWeight = useUniverseStore((s) => s.chooseHeavierWeight);
  const chooseChapter4Call = useUniverseStore((s) => s.chooseChapter4Call);
  const recoverOriginArtifact = useUniverseStore((s) => s.recoverOriginArtifact);
  const deployOriginLeverage = useUniverseStore((s) => s.deployOriginLeverage);
  const openNpcDialogue = useUniverseStore((s) => s.openNpcDialogue);
  const closeNpcDialogue = useUniverseStore((s) => s.closeNpcDialogue);
  const requestPlanetaryApproach = useUniverseStore((s) => s.requestPlanetaryApproach);
  const launchEpilogueWalk = useUniverseStore((s) => s.launchEpilogueWalk);
  const finishEpilogueWalkToRecord = useUniverseStore((s) => s.finishEpilogueWalkToRecord);
  const resetOpenChord = useUniverseStore((s) => s.resetOpenChord);
  const openArrival = useUniverseStore((s) => s.openArrival);
  const openCompare = useUniverseStore((s) => s.openCompare);
  const closeCompare = useUniverseStore((s) => s.closeCompare);
  const openAtelier = useUniverseStore((s) => s.openAtelier);
  const closeAtelier = useUniverseStore((s) => s.closeAtelier);
  const setComparePerson = useUniverseStore((s) => s.setComparePerson);
  const clearComparePerson = useUniverseStore((s) => s.clearComparePerson);
  const toggleAudio = useUniverseStore((s) => s.toggleAudio);
  const enterPlanet = useUniverseStore((s) => s.enterPlanet);
  const exitPlanetToOrbit = useUniverseStore((s) => s.exitPlanetToOrbit);
  const setManualFlight = useUniverseStore((s) => s.setManualFlight);
  const setActiveEmote = useUniverseStore((s) => s.setActiveEmote);
  const triggerBarrelRoll = useUniverseStore((s) => s.triggerBarrelRoll);
  const setCameraPreset = useUniverseStore((s) => s.setCameraPreset);
  const setPlanetFlightMode = useUniverseStore((s) => s.setPlanetFlightMode);

  const [cmpName, setCmpName] = useState('');
  const [cmpMonth, setCmpMonth] = useState(1);
  const [cmpDay, setCmpDay] = useState(5);
  const [expandedChapter, setExpandedChapter] = useState<StoryStep | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [practiceArea, setPracticeArea] = useState(() => readPracticeArea(window.location.search)?.id ?? 'relationships');
  const [atlasExerciseIndex, setAtlasExerciseIndex] = useState<number | null>(null);
  const [atlasPreviewIndex, setAtlasPreviewIndex] = useState<number>(activeExteriorIndex);
  const [hoveredChapter, setHoveredChapter] = useState<StoryStep | null>(null);
  const [storyDragX, setStoryDragX] = useState(0);
  const [atlasDragX, setAtlasDragX] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );
  useEffect(() => {
    const sync = () => {
      setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    };
    window.addEventListener('astral-theme', sync);
    return () => window.removeEventListener('astral-theme', sync);
  }, []);
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('astral.theme', next); } catch { /* ignore */ }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#ebe7f5' : '#060914';
    setTheme(next);
    window.dispatchEvent(new Event('astral-theme'));
  };
  const storyGestureRef = useRef<{ id: number; x: number; y: number; t: number; locked: 'x' | 'y' | null } | null>(null);
  const atlasGestureRef = useRef<{ id: number; x: number; y: number; t: number; locked: 'x' | 'y' | null } | null>(null);
  const sheetDismissRef = useRef<{ id: number; y: number } | null>(null);
  const hudToggleRef = useRef<HTMLButtonElement>(null);
  const atlasBackRef = useRef<HTMLButtonElement>(null);
  const closeWorlds = useCallback(() => {
    setWorldsOpen(false);
    setAtlasExerciseIndex(null);
  }, [setWorldsOpen]);
  const compareDialogRef = useModalFocus<HTMLElement>(compareOpen, closeCompare, '#btn-more-actions, #btn-compare-someone');
  const worldsDialogRef = useModalFocus<HTMLElement>(worldsOpen, closeWorlds, '#btn-worlds-atlas');

  useEffect(() => {
    if (compareOpen) compareDialogRef.current?.focus({ preventScroll: true });
  }, [compareDialogRef, compareOpen, comparePerson]);

  useEffect(() => {
    if (atlasExerciseIndex !== null) atlasBackRef.current?.focus();
  }, [atlasExerciseIndex]);

  const manual = useMemo(
    () => getOperatingManualByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );
  const arch = manual.archetype;
  const exteriorBeat = useMemo(
    () => getExteriorStoryBeat(arch.exterior.index),
    [arch.exterior.index],
  );
  const castMirror = useMemo(
    () => getCastMirrorLines(arch.exterior.index),
    [arch.exterior.index],
  );
  const originSpec = useMemo(
    () => getOriginForElement(arch.core.element),
    [arch.core.element],
  );
  const personalExercise = SIGN_EXERCISES[arch.exterior.index];
  const atlasExercise = atlasExerciseIndex === null ? null : SIGN_EXERCISES[atlasExerciseIndex];
  const selfCoreIndex = userCoreIndex ?? arch.core.index;
  const extMod = MODALITY_PLAIN[arch.exterior.modality];
  const coreMod = MODALITY_PLAIN[arch.core.modality];

  const language = useSyncExternalStore(subscribeLanguage, () => document.documentElement.lang);
  const dualAnalysis = useMemo(() => {
    if (!comparePerson) return null;
    return analyzeDualConstellation(selfCoreIndex, comparePerson.coreIndex, comparePerson.name, language === 'en' ? undefined : t);
  }, [selfCoreIndex, comparePerson, language]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-primary', arch.exterior.visual.secondaryColor);
    document.documentElement.style.setProperty('--accent-secondary', arch.exterior.visual.accentColor);
  }, [arch]);

  const showStoryChrome = !arrivalOpen && storyStep > 0;
  const cmpMaxDays = BIRTH_MONTHS[cmpMonth - 1].days;
  const isInsidePlanet = activeRealm.kind === 'planet';
  const currentPlanetSign = isInsidePlanet ? ZODIAC_SIGNS[activeRealm.signIndex] : null;
  const currentRealmMeta = isInsidePlanet ? PLANETARY_REALMS[activeRealm.signIndex] : null;
  const currentCivilization = isInsidePlanet ? getCivilizationForPlanet(activeRealm.signIndex) : null;
  const activePlanetNpcs = useMemo(
    () =>
      isInsidePlanet
        ? getActivePlanetNpcs({
            signIndex: activeRealm.signIndex,
            coreIndex: arch.core.index,
            exteriorIndex: arch.exterior.index,
            firstCall: openChord.firstCall,
            midnightVote: openChord.midnightVote,
            isEpilogueWalk,
            detailedGraphics: qualityTier === 'ultra',
          })
        : [],
    [
      activeRealm,
      arch.core.index,
      arch.exterior.index,
      isEpilogueWalk,
      isInsidePlanet,
      openChord.firstCall,
      openChord.midnightVote,
      qualityTier,
    ],
  );
  const npcDialogueContent = useMemo(
    () =>
      activeNpcDialogue
        ? getHeroNpcDialogueLines(activeNpcDialogue, {
            exteriorName: arch.exterior.name,
            firstCall: openChord.firstCall,
            midnightVote: openChord.midnightVote,
            originArtifactRecovered: openChord.originArtifactRecovered,
            artifactName: originSpec.artifactName,
            isEpilogueWalk,
          })
        : null,
    [
      activeNpcDialogue,
      arch.exterior.name,
      isEpilogueWalk,
      openChord.firstCall,
      openChord.midnightVote,
      openChord.originArtifactRecovered,
      originSpec.artifactName,
    ],
  );
  const showCoreLandmarkBtn =
    isInsidePlanet &&
    !isEpilogueWalk &&
    activeRealm.signIndex === arch.core.index &&
    !openChord.originArtifactRecovered;
  const epilogueMeta = openChord.midnightVote
    ? getEpilogueTargetPlanet(openChord.midnightVote, arch.exterior.index)
    : null;
  const canRun3DCinematics = !readingMode && sceneReady && !webglContextLost;
  const isFullscreenCinematic = canRun3DCinematics && Boolean(activeCinematic && activeCinematic.id !== 'two_shot');
  const nearbySign = !isInsidePlanet && nearbyPlanetIndex !== null ? ZODIAC_SIGNS[nearbyPlanetIndex] : null;
  const canClearView =
    showStoryChrome &&
    sceneReady &&
    !webglContextLost &&
    !compareOpen &&
    !atelierOpen &&
    !worldsOpen;
  const hideHud = canClearView && hudHidden;
  const canExplore = canClearView && (cameraMode === 'flight' || isInsidePlanet);
  const showMobilityDock = canExplore && manualFlight;
  const showOrbitExplore = canExplore && !isInsidePlanet && (!hideHud || manualFlight);
  const canToggleHud = canClearView && !realmTransition;
  const chapterExpanded = expandedChapter === storyStep;
  const nextChapter = CHAPTERS.find((chapter) => chapter.step === storyStep + 1);
  const prevChapter = CHAPTERS.find((chapter) => chapter.step === storyStep - 1);

  const chapterPreviewMeta = useMemo(() => ({
    1: {
      signIndex: arch.core.index,
      subtitle: `${arch.core.name} · ${arch.core.rulingPlanet}`,
      teaser: originSpec.title,
    },
    2: {
      signIndex: arch.exterior.index,
      subtitle: `${arch.exterior.name} · ${arch.exterior.rulingPlanet}`,
      teaser: exteriorBeat.signatureOfferTitle,
    },
    3: {
      signIndex: arch.internals[0].index,
      subtitle: `${arch.internals[0].name} & ${arch.internals[1].name}`,
      teaser: 'Two hidden records before midnight',
    },
    4: {
      signIndex: arch.exterior.index,
      subtitle: `${arch.core.name} → ${arch.exterior.name}`,
      teaser: manual.governingDirective,
    },
    5: {
      signIndex: arch.core.index,
      subtitle: `${arch.core.name} · ${arch.exterior.name}`,
      teaser: 'Seven practical guides & message replay',
    },
  }), [arch, exteriorBeat.signatureOfferTitle, manual.governingDirective, originSpec.title]);

  const onStoryPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, textarea, select, summary, [contenteditable]')) return;
    storyGestureRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), locked: null };
  };
  const onStoryPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const g = storyGestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.locked) {
      if (Math.hypot(dx, dy) < 10) return;
      g.locked = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'x' : 'y';
      if (g.locked === 'x') e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (g.locked === 'x') {
      const blocked = (dx > 0 && storyStep <= 1) || (dx < 0 && storyStep >= 5);
      setStoryDragX(blocked ? dx * 0.22 : Math.max(-130, Math.min(130, dx * 0.72)));
    }
  };
  const onStoryPointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    const g = storyGestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dt = Math.max(1, performance.now() - g.t);
    const vel = Math.abs(dx) / dt;
    storyGestureRef.current = null;
    setStoryDragX(0);
    if (g.locked === 'x' && (Math.abs(dx) > 54 || (Math.abs(dx) > 26 && vel > 0.35))) {
      if (dx < 0 && storyStep < 5) nextStoryStep();
      else if (dx > 0 && storyStep > 1) prevStoryStep();
    }
  };

  const onAtlasPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    atlasGestureRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), locked: null };
  };
  const onAtlasPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const g = atlasGestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.locked) {
      if (Math.hypot(dx, dy) < 8) return;
      g.locked = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      if (g.locked === 'x') e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (g.locked === 'x') setAtlasDragX(Math.max(-110, Math.min(110, dx * 0.72)));
  };
  const onAtlasPointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    const g = atlasGestureRef.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dt = Math.max(1, performance.now() - g.t);
    atlasGestureRef.current = null;
    setAtlasDragX(0);
    if (g.locked === 'x' && (Math.abs(dx) > 42 || (Math.abs(dx) > 22 && Math.abs(dx) / dt > 0.32))) {
      setAtlasPreviewIndex((idx) => (idx + (dx < 0 ? 1 : 11)) % 12);
    }
  };

  const onSheetHandleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    sheetDismissRef.current = { id: e.pointerId, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onSheetHandleUp = (closeFn: () => void) => (e: React.PointerEvent<HTMLDivElement>) => {
    const g = sheetDismissRef.current;
    if (!g || g.id !== e.pointerId) return;
    sheetDismissRef.current = null;
    if (e.clientY - g.y > 42) closeFn();
  };

  function toggleExploration() {
    setManualFlight(!manualFlight);
    if (window.matchMedia('(max-width: 768px), (any-pointer: coarse)').matches) {
      setHudHidden(!manualFlight);
    }
  }

  useEffect(() => {
    if (!canToggleHud && !mobileMenuOpen) return;
    function handleViewShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape' && mobileMenuOpen) {
        event.preventDefault();
        setMobileMenuOpen(false);
        document.getElementById('btn-more-actions')?.focus();
        return;
      }
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      if (canToggleHud && (event.key.toLowerCase() === 'h' || (event.key === 'Escape' && hideHud))) {
        event.preventDefault();
        setHudHidden(!hideHud);
        hudToggleRef.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', handleViewShortcut);
    return () => window.removeEventListener('keydown', handleViewShortcut);
  }, [canToggleHud, hideHud, mobileMenuOpen, setHudHidden]);

  // Target sign for Chapter 1-3 quick "Enter Planet" action
  const activeChapterSign =
    storyStep === 1
      ? arch.core
      : storyStep === 2
        ? arch.exterior
        : storyStep === 3
          ? arch.internals[0]
          : null;

  const chapterName = storyStep === 1 ? 'Inner drive'
    : storyStep === 2 ? 'Outward style'
    : storyStep === 3 ? 'Balance'
    : 'Your whole map';

  const chapterClock =
    storyStep === 1
      ? `${originSpec.startClock} · ${originSpec.title}`
      : storyStep === 2
        ? '11:45 PM · +120° signal shift'
        : storyStep === 3
          ? '11:49 PM · Two hidden records'
          : openChord.chapter4Call === 'temptation'
            ? '11:58 PM · Two minutes left'
            : '11:54 PM · Six minutes left';

  const replayOpenChord = useCallback(() => {
    if (isInsidePlanet) {
      exitPlanetToOrbit();
    }
    resetOpenChord();
    setStoryStep(1);
  }, [exitPlanetToOrbit, isInsidePlanet, resetOpenChord, setStoryStep]);

  const showPractice = showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen &&
    !worldsOpen && !isFullscreenCinematic && storyStep === 5;
  return (
    <>
    {!showPractice && sceneStatus}
    <div className={`hud-layer ${canClearView ? 'has-view-toggle' : ''} ${hideHud ? 'is-clear-view' : ''} ${readingMode ? 'is-reading-mode' : ''} ${isFullscreenCinematic ? 'is-cinematic-active' : ''}`}>
      {canRun3DCinematics && <CinematicOverlay />}
      {canClearView && !isFullscreenCinematic && !activeNpcDialogue && (
        <button
          ref={hudToggleRef}
          type="button"
          className="hud-chip view-toggle hud-interactive"
          aria-label={hideHud ? 'Show HUD' : 'Hide HUD'}
          aria-keyshortcuts={hideHud ? 'H Escape' : 'H'}
          title={hideHud ? 'Show HUD (H or Esc)' : 'Hide HUD (H)'}
          disabled={!canToggleHud}
          onClick={() => setHudHidden(!hideHud)}
        >
          {hideHud ? <Minimize size={14} aria-hidden="true" /> : <Maximize size={14} aria-hidden="true" />}
          <span>{hideHud ? 'Show HUD' : 'Hide HUD'}</span>
        </button>
      )}
      {/* Atmospheric Planetary Entry / Exit Transition Overlay */}
      {realmTransition && (() => {
        const tSign = ZODIAC_SIGNS[realmTransition.signIndex];
        const tRealm = PLANETARY_REALMS[realmTransition.signIndex];
        return (
          <div
            className={`realm-transition-veil is-${realmTransition.phase}`}
            style={{
              background:
                realmTransition.phase === 'entering'
                  ? `radial-gradient(ellipse 90% 62% at 50% 62%, ${tRealm.skyHorizon}5c 0%, ${tRealm.skyZenith}cc 52%, rgba(3, 5, 12, 0.96) 100%)`
                  : `radial-gradient(ellipse 85% 58% at 50% 35%, ${tRealm.skyHorizon}44 0%, rgba(4, 7, 16, 0.94) 68%)`,
            }}
          >
            <div className="realm-transition-inner">
              <span className="realm-transition-eyebrow">
                {realmTransition.phase === 'entering' ? 'Landing on' : 'Leaving'}
              </span>
              <h2 className="realm-transition-title">
                {realmTransition.phase === 'entering'
                  ? `${tSign.rulingPlanet} · ${tSign.name}`
                  : tSign.rulingPlanet}
              </h2>
              {realmTransition.phase === 'entering' && (
                <p className="realm-transition-sub">{tRealm.realmTitle}</p>
              )}
            </div>
          </div>
        );
      })()}

      {/* Persistent Editorial Header */}
      <header className="hud-top" hidden={hideHud || isFullscreenCinematic || Boolean(activeNpcDialogue)} inert={arrivalOpen || compareOpen || atelierOpen || worldsOpen || Boolean(realmTransition) || isFullscreenCinematic || Boolean(activeNpcDialogue)}>
        <button
          type="button"
          className="brand-block hud-interactive"
          onClick={() => {
            if (isInsidePlanet) exitPlanetToOrbit();
            else if (compareOpen) closeCompare();
            else if (atelierOpen) closeAtelier();
            else if (storyStep > 0) setStoryStep(4);
          }}
          aria-label="Astral IV, open the whole map"
        >
          <img className="brand-orb-mark" src="/favicon.svg" alt="" width={28} height={28} />
          <h1 className="brand-title">{APP_CONFIG.wordmark[0]} <span className="brand-edition">{APP_CONFIG.wordmark[1]}</span></h1>
        </button>

        {showStoryChrome && (
          <nav className={`utility-cluster hud-interactive ${mobileMenuOpen ? 'is-menu-open' : ''}`} aria-label="Reading actions">
            <button
              type="button"
              id="btn-theme-toggle"
              className="hud-chip theme-chip"
              onClick={toggleTheme}
              aria-pressed={theme === 'light'}
              aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
              <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <button type="button" className="hud-chip settings-chip" onClick={onOpenSettings} aria-label="Settings">
              <Settings size={14} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              id="btn-worlds-atlas"
              aria-label="World atlas"
              className={`hud-chip ${worldsOpen ? 'is-active' : ''}`}
              onClick={() => {
                setAtlasExerciseIndex(null);
                setWorldsOpen(!worldsOpen);
                if (atelierOpen) closeAtelier();
              }}
            >
              <Globe size={14} />
              <span>World atlas</span>
            </button>

            <button
              type="button"
              id="btn-more-actions"
              className="hud-chip mobile-menu-toggle"
              aria-label="More actions"
              aria-controls="reading-extra-actions"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Ellipsis size={18} aria-hidden="true" />
            </button>
            <div id="reading-extra-actions" className="reading-extra-actions">
            {!isInsidePlanet && (
              <label className="mobile-chapter-picker field-group">
                <span className="field-label">Chapter</span>
                <select className="field-select" value={storyStep} onChange={(event) => {
                  setStoryStep(Number(event.currentTarget.value) as StoryStep);
                  setMobileMenuOpen(false);
                  document.getElementById('btn-more-actions')?.focus();
                }}>
                  {CHAPTERS.map((chapter) => <option key={chapter.step} value={chapter.step}>{chapter.short}</option>)}
                </select>
              </label>
            )}
            {!readingMode && (
            <button
              type="button"
              id="btn-avatar-studio"
              aria-label="Avatar"
              className={`hud-chip ${atelierOpen ? 'is-active' : ''}`}
              onClick={() => {
                setWorldsOpen(false);
                if (atelierOpen) closeAtelier();
                else openAtelier();
              }}
            >
              <User size={14} />
              <span>Avatar</span>
            </button>
            )}
            <a
              className="hud-chip"
              id="btn-journal-link"
              href={JOURNAL_URL}
              aria-label="Venus in Drafts"
              title="Venus in Drafts"
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Journal</span>
            </a>

            <button
              type="button"
              id="btn-compare-someone"
              aria-label="Compare"
              className={`hud-chip ${compareOpen ? 'is-active' : ''}`}
              onClick={() => {
                setMobileMenuOpen(false);
                setWorldsOpen(false);
                if (compareOpen) closeCompare();
                else openCompare();
              }}
            >
              <Users size={14} />
              <span>Compare</span>
            </button>

            <button
              type="button"
              id="btn-change-birthday"
              className="hud-chip"
              onClick={() => {
                setWorldsOpen(false);
                openArrival();
              }}
              title="Change birthday"
              aria-label="Change birthday"
            >
              <Calendar size={14} />
              <span className="birthday-signs">
                <ZodiacGlyph signIndex={arch.core.index} size={13} /> → <ZodiacGlyph signIndex={arch.exterior.index} size={13} />
              </span>
              <span className="mobile-action-label">Change birthday</span>
            </button>

            <button
              type="button"
              id="btn-toggle-audio"
              className={`hud-chip is-icon-only ${audioEnabled ? 'is-active' : ''}`}
              onClick={toggleAudio}
              title={audioEnabled ? 'Mute ambient sound' : 'Play calm ambient sound'}
              aria-label={audioEnabled ? 'Mute ambient sound' : 'Play calm ambient sound'}
            >
              {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span className="mobile-action-label">{audioEnabled ? 'Mute sound' : 'Play sound'}</span>
            </button>
            </div>
          </nav>
        )}
      </header>

      {/* INSIDE PLANET REALM COMPACT LOCATION BANNER */}
      {showStoryChrome && isInsidePlanet && currentPlanetSign && currentRealmMeta && currentCivilization && !compareOpen && !atelierOpen && !worldsOpen && !isFullscreenCinematic && !activeNpcDialogue && (
        <aside className={`planet-realm-banner hud-interactive ${hideHud ? 'is-compact' : ''}`}
          aria-label={currentRealmMeta.realmTitle} inert={Boolean(realmTransition)}>
          {!hideHud && (
          <>
          <div className="planet-civ-kicker">
            <span>{isEpilogueWalk ? 'EPILOGUE WALK' : currentCivilization.name}</span>
            <span>{currentPlanetSign.rulingPlanet} · {currentPlanetSign.name}</span>
          </div>
          <h2 className="planet-realm-title">{currentRealmMeta.realmTitle}</h2>
          {isEpilogueWalk && epilogueMeta && (
            <p className="planet-epilogue-lead">{epilogueMeta.description}</p>
          )}
          {!isEpilogueWalk && activeRealm.signIndex === arch.core.index && openChord.originArtifactRecovered && (
            <p className="planet-artifact-recovered" aria-live="polite">
              <Check size={14} aria-hidden="true" className="inline-status-icon" /> Recovered {originSpec.artifactName} — return to orbit for the ring fracture.
            </p>
          )}
          <details className="planet-realm-details">
            <summary>About this world &amp; society</summary>
            <p className="planet-realm-copy">{currentRealmMeta.landmarkPrompt}</p>
            <div className="planet-realm-meta">
              <Compass size={12} />
              <span>{currentCivilization.name} · {currentRealmMeta.atmosphereLabel}</span>
              {currentPlanetSign.traditionalCoRuler && <span>Traditional ruler: {currentPlanetSign.traditionalCoRuler}</span>}
            </div>
          </details>
          </>
          )}
          <div className="planet-realm-actions">
            {showCoreLandmarkBtn && (
              <button
                type="button"
                id="btn-goto-landmark"
                className="lens-btn is-primary"
                onClick={() => {
                  const [lx, , lz] = getOriginLandmarkCoords(activeRealm.signIndex);
                  requestPlanetaryApproach({
                    kind: 'landmark',
                    label: originSpec.artifactName,
                    x: lx,
                    z: lz,
                  });
                }}
              >
                <MapPin size={14} aria-hidden="true" />
                <span>
                  {planetaryApproach?.kind === 'landmark'
                    ? `Walking to ${originSpec.artifactName}…`
                    : `Recover ${originSpec.artifactName}`}
                </span>
              </button>
            )}
            {activePlanetNpcs.map((npc) => {
              const isNear = nearbyNpcId === npc.id;
              const isApproaching = planetaryApproach?.kind === 'npc' && planetaryApproach.npcId === npc.id;
              return (
                <button
                  key={npc.id}
                  type="button"
                  id={isNear ? `btn-speak-npc-${npc.id}` : `btn-approach-npc-${npc.id}`}
                  className="lens-btn is-primary"
                  onClick={() => {
                    if (isNear) {
                      openNpcDialogue(npc.id, npc.position);
                    } else {
                      requestPlanetaryApproach({
                        kind: 'npc',
                        label: npc.name,
                        x: npc.position[0],
                        z: npc.position[2],
                        npcId: npc.id,
                      });
                    }
                  }}
                >
                  <MessageSquare size={14} aria-hidden="true" />
                  <span>
                    {isNear
                      ? `Speak with ${npc.name}`
                      : isApproaching
                        ? `Approaching ${npc.name}…`
                        : `Approach ${npc.name}`}
                  </span>
                </button>
              );
            })}
            {isEpilogueWalk && (
              <>
                <button
                  type="button"
                  id="btn-finish-epilogue"
                  className="lens-btn is-primary"
                  onClick={finishEpilogueWalkToRecord}
                >
                  <Orbit size={14} aria-hidden="true" />
                  <span>View Midnight Record</span>
                </button>
                {openChord.midnightVote === 'twelve_full' && activeRealm.signIndex === 9 && (
                  <button
                    type="button"
                    id="btn-epilogue-visit-pluto"
                    className="lens-btn"
                    onClick={() => launchEpilogueWalk(7)}
                  >
                    <span>Visit Pluto’s dark gap</span>
                  </button>
                )}
                {openChord.midnightVote === 'four_open' && activeRealm.signIndex === 7 && (
                  <button
                    type="button"
                    id="btn-epilogue-visit-saturn"
                    className="lens-btn"
                    onClick={() => launchEpilogueWalk(9)}
                  >
                    <span>Visit Saturn’s dusk drydocks</span>
                  </button>
                )}
                {openChord.midnightVote === 'undecided_silence' && (
                  <button
                    type="button"
                    id="btn-epilogue-rewind"
                    className="lens-btn"
                    onClick={replayOpenChord}
                  >
                    <RotateCw size={14} aria-hidden="true" />
                    <span>Rewind to 11:32 PM</span>
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              id="btn-exit-planet"
              className={showCoreLandmarkBtn || activePlanetNpcs.length > 0 || isEpilogueWalk ? 'lens-btn' : 'lens-btn is-primary'}
              onClick={exitPlanetToOrbit}
            >
              <Orbit size={14} />
              <span>Return to orbit{showMobilityDock && !hideHud ? ' (R)' : ''}</span>
            </button>
            {canExplore && (!hideHud || manualFlight) && (
              <button type="button" className="lens-btn" onClick={toggleExploration}>
                {manualFlight ? 'Stop exploring' : 'Explore freely'}
              </button>
            )}
            {showMobilityDock && (
              <button
                type="button"
                id="btn-toggle-planet-flight"
                className="lens-btn"
                onClick={() => setPlanetFlightMode(!planetFlightMode)}
              >
                {planetFlightMode ? <Footprints size={14} /> : <Wind size={14} />}
                <span>{planetFlightMode ? 'Walk' : 'Fly'}{hideHud ? '' : ' (F)'}</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* NON-BLOCKING OVERHEARD CIVILIZATION AMBIENT MURMUR (ARIA-LIVE POLITE) */}
      {showStoryChrome && isInsidePlanet && openChord.overheardMurmur && !activeNpcDialogue && !isFullscreenCinematic && !compareOpen && !atelierOpen && !worldsOpen && (
        <div className="overheard-murmur-pill" role="status" aria-live="polite">
          <span className="murmur-society">{openChord.overheardMurmur.civilization}</span>
          <p className="murmur-line">{openChord.overheardMurmur.line}</p>
        </div>
      )}

      {/* HERO NPC TWO-SHOT DIALOGUE OVERLAY */}
      {showStoryChrome && isInsidePlanet && activeNpcDialogue && npcDialogueContent && (
        <section
          className="npc-dialogue-card hud-interactive"
          role="dialog"
          aria-label={npcDialogueContent.heading}
          aria-live="polite"
        >
          <div className="npc-dialogue-head">
            <span className="npc-dialogue-speaker">{npcDialogueContent.heading}</span>
            <button
              type="button"
              id="btn-close-npc-dialogue"
              className="dock-chip"
              onClick={closeNpcDialogue}
            >
              Continue walking
            </button>
          </div>
          <p className="npc-dialogue-quote">{npcDialogueContent.quote}</p>
          <p className="npc-dialogue-follow">{npcDialogueContent.followUp}</p>
        </section>
      )}

      <div
        className={`flight-story-layout ${showOrbitExplore || showMobilityDock ? '' : 'is-inactive'} ${showMobilityDock ? 'has-manual-controls' : ''}`}
        inert={Boolean(realmTransition)}
      >
      {/* CHAPTERS 1-4: Narrative Card (Space Mode Only, hidden when inside planet or Atelier) */}
      {!hideHud && !isFullscreenCinematic && showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen && !worldsOpen && storyStep >= 1 && storyStep <= 4 && (
        <article
          className={`story-card hud-interactive ${chapterExpanded ? 'is-text-open' : ''} ${storyDragX !== 0 ? 'is-swiping' : ''}`}
          aria-live="polite"
          style={storyDragX !== 0 ? { transform: `perspective(1200px) translate3d(${storyDragX}px, 0, 14px) rotateY(${(storyDragX * 0.045).toFixed(2)}deg)` } : undefined}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={onStoryPointerDown}
          onPointerMove={onStoryPointerMove}
          onPointerUp={onStoryPointerEnd}
          onPointerCancel={onStoryPointerEnd}
        >
          {storyDragX < -18 && nextChapter && (
            <div className="story-swipe-peek is-next" aria-hidden="true">
              <span>{nextChapter.short}</span>
              <ArrowRight size={14} />
            </div>
          )}
          {storyDragX > 18 && prevChapter && (
            <div className="story-swipe-peek is-prev" aria-hidden="true">
              <ArrowLeft size={14} />
              <span>{prevChapter.short}</span>
            </div>
          )}
          <div className="mobile-reading-head">
            <div>
              <h2>{chapterName}</h2>
              <p>
                {chapterClock} ·{' '}
                {storyStep === 3
                  ? `${arch.internals[0].name} & ${arch.internals[1].name}`
                  : activeChapterSign
                    ? `${activeChapterSign.name} · ${activeChapterSign.rulingPlanet}`
                    : `${arch.core.name} → ${arch.exterior.name}`}
              </p>
            </div>
            <button type="button" className="lens-btn" aria-expanded={chapterExpanded} aria-controls="chapter-text"
              onClick={() => setExpandedChapter(chapterExpanded ? null : storyStep)}>
              {chapterExpanded ? 'Less' : 'Read scene'}
            </button>
          </div>
          <div id="chapter-text" className="chapter-text">
            {readingMode && <div className={`chapter-illustration scene-${storyStep}`} aria-hidden="true" />}
          {sceneReady && destination?.kind === 'planet' && (
            <p className="story-travel-status">Approaching {ZODIAC_SIGNS[destination.index].rulingPlanet} · {ZODIAC_SIGNS[destination.index].name}</p>
          )}
          {storyStep === 1 && (
            <>
              <div className="chord-voice-header">
                <span>{originSpec.startClock} · {originSpec.title.toUpperCase()}</span>{' '}
                <span>{OPEN_CHORD_CHAPTER_1.statusLine}</span>
              </div>
              <h2 className="story-title">Inner drive</h2>
              <p className="story-signature">
                <ZodiacGlyph signIndex={arch.core.index} size={15} /> {arch.core.name} · {arch.core.rulingPlanet}
              </p>
              <div className="origin-badge-strip">
                <p className="story-copy">Your next words</p>
                <p className="story-copy">{originSpec.openingBeat}</p>
                {openChord.originArtifactRecovered ? (
                  <p className="origin-artifact-status is-recovered">
                    <Check size={14} aria-hidden="true" className="inline-status-icon" /> Recovered · <strong>{originSpec.artifactName}</strong> — {originSpec.recoveryLine}
                  </p>
                ) : (
                  <div className="origin-artifact-row">
                    <span className="origin-artifact-status">
                      Origin artifact on {arch.core.rulingPlanet}: <strong>{originSpec.artifactName}</strong>
                    </span>
                    {(readingMode || !sceneReady || webglContextLost) && (
                      <button
                        type="button"
                        id="btn-recover-origin-reading"
                        className="dock-chip is-active"
                        onClick={recoverOriginArtifact}
                      >
                        Recover {originSpec.artifactName}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <p className="story-copy chord-dialogue">
                <strong>Idris:</strong> {OPEN_CHORD_CHAPTER_1.idrisLine}
              </p>
              <p className="story-copy chord-dialogue">
                <strong>Mara:</strong> {OPEN_CHORD_CHAPTER_1.maraLine}
              </p>
              <div className="chord-choice-row" role="group" aria-label="Choose who you answer first">
                <button
                  type="button"
                  id="btn-call-mara"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.firstCall === 'mara'}
                  onClick={() => chooseFirstCall('mara')}
                >
                  Answer Mara first <span>Crew &amp; clock</span>
                </button>
                <button
                  type="button"
                  id="btn-call-idris"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.firstCall === 'idris'}
                  onClick={() => chooseFirstCall('idris')}
                >
                  Answer Idris first <span>Page nine &amp; the lock</span>
                </button>
              </div>
              {openChord.firstCall ? (
                <div className="chord-outcome-block" aria-live="polite">
                  <p className="story-copy">{OPEN_CHORD_CHAPTER_1.firstCallReplies[openChord.firstCall].immediate}</p>
                  <p className="story-copy chord-secondary-ping">
                    {OPEN_CHORD_CHAPTER_1.firstCallReplies[openChord.firstCall].secondary}
                  </p>
                  <p className="story-copy chord-lens-note">
                    Only after you reached for a voice did your <strong>Core ({arch.core.name})</strong> show its pull:{' '}
                    {SIGN_LENSES[arch.core.name][0]}
                  </p>
                </div>
              ) : (
                <p className="story-copy chord-context-note">{OPEN_CHORD_CHAPTER_1.contextLine}</p>
              )}
            </>
          )}

          {storyStep === 2 && (
            <>
              <div className="chord-voice-header">
                <span>11:45 PM · +120° SIGNAL SHIFT</span>{' '}
                <span>{arch.exterior.name.toUpperCase()} OFFER</span>
              </div>
              <h2 className="story-title">Outward style</h2>
              <div data-replay={arch.core.index} />
              <p className="story-signature">
                <ZodiacGlyph signIndex={arch.exterior.index} size={15} /> {arch.exterior.name} · {arch.exterior.rulingPlanet}
              </p>
              <p className="story-copy chord-offer-tag">
                <strong>Your move:</strong> {exteriorBeat.signatureOfferTitle}
              </p>
              <p className="story-copy">{exteriorBeat.signatureOfferScene}</p>
              {castMirror && <p className="story-copy chord-mirror-line">{castMirror.chapter2}</p>}
              <div className="chord-choice-row" role="group" aria-label="Respond to Mara and Idris">
                <button
                  type="button"
                  id="btn-ch2-promise"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.chapter2Probe === 'promise'}
                  onClick={() => chooseChapter2Probe('promise')}
                >
                  Ask what they think you promised
                </button>
                <button
                  type="button"
                  id="btn-ch2-fact"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.chapter2Probe === 'fact'}
                  onClick={() => chooseChapter2Probe('fact')}
                >
                  Ask what specific fact locked their key
                </button>
              </div>
              {openChord.chapter2Probe && (
                <p className="story-copy chord-outcome-block" aria-live="polite">
                  {openChord.chapter2Probe === 'promise' ? exteriorBeat.promiseReply : exteriorBeat.factReply}
                </p>
              )}
              {openChord.spokeWithNpcIds.length > 0 && (
                <p className="origin-artifact-status is-recovered">
                  Face-to-face encounter logged:{' '}
                  <strong>{openChord.spokeWithNpcIds.map((id) => OPEN_CHORD_CAST[id].name).join(', ')}</strong>
                </p>
              )}
              <p className="story-copy chord-lens-note">
                <strong>What you bring:</strong> {arch.exterior.sells}. {SIGN_LENSES[arch.exterior.name][2]}
              </p>
            </>
          )}

          {storyStep === 3 && (
            <>
              <div className="chord-voice-header">
                <span>{OPEN_CHORD_CHAPTER_3.timestamp}</span>{' '}
                <span>±90° EVIDENCE</span>
              </div>
              <h2 className="story-title">Balance</h2>
              <p className="story-copy">{OPEN_CHORD_CHAPTER_3.intro}</p>

              <div className="chord-evidence-stack">
                <details
                  className="chord-evidence-card"
                  open={openChord.inspectedLedger}
                  onToggle={(e) => {
                    if (e.currentTarget.open) inspectChordEvidence('ledger');
                  }}
                >
                  <summary id="sum-mara-ledger">
                    <span>{OPEN_CHORD_CHAPTER_3.maraLedger.title}</span>
                    <small><ZodiacGlyph signIndex={arch.internals[0].index} size={13} /> {arch.internals[0].name} check</small>
                  </summary>
                  <p className="chord-evidence-eyebrow">{OPEN_CHORD_CHAPTER_3.maraLedger.eyebrow}</p>
                  <p className="story-copy">{OPEN_CHORD_CHAPTER_3.maraLedger.summary}</p>
                  <div className="chord-evidence-foot">
                    <span>{personalExercise.balanceFocus[0]}</span>
                    {sceneReady && !webglContextLost && (
                      <button
                        type="button"
                        className="dock-chip"
                        onClick={() => enterPlanet(arch.internals[0].index)}
                      >
                        Land on {arch.internals[0].rulingPlanet}
                      </button>
                    )}
                  </div>
                </details>

                <details
                  className="chord-evidence-card"
                  open={openChord.inspectedSketch}
                  onToggle={(e) => {
                    if (e.currentTarget.open) inspectChordEvidence('sketch');
                  }}
                >
                  <summary id="sum-idris-sketch">
                    <span>{OPEN_CHORD_CHAPTER_3.idrisSketch.title}</span>
                    <small><ZodiacGlyph signIndex={arch.internals[1].index} size={13} /> {arch.internals[1].name} check</small>
                  </summary>
                  <p className="chord-evidence-eyebrow">{OPEN_CHORD_CHAPTER_3.idrisSketch.eyebrow}</p>
                  <p className="story-copy">{OPEN_CHORD_CHAPTER_3.idrisSketch.summary}</p>
                  <div className="chord-evidence-foot">
                    <span>{personalExercise.balanceFocus[1]}</span>
                    {sceneReady && !webglContextLost && (
                      <button
                        type="button"
                        className="dock-chip"
                        onClick={() => enterPlanet(arch.internals[1].index)}
                      >
                        Land on {arch.internals[1].rulingPlanet}
                      </button>
                    )}
                  </div>
                </details>
              </div>

              <p className="story-copy chord-dialogue">
                <strong>Solene:</strong> {OPEN_CHORD_CHAPTER_3.soleneConfirmation}
              </p>

              <div className="chord-choice-row" role="group" aria-label="Which weight feels heavier right now">
                <button
                  type="button"
                  id="btn-weight-crew"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.heavierWeight === 'crew'}
                  onClick={() => chooseHeavierWeight('crew')}
                >
                  14 crew &amp; 30-year bridge
                </button>
                <button
                  type="button"
                  id="btn-weight-commons"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.heavierWeight === 'commons'}
                  onClick={() => chooseHeavierWeight('commons')}
                >
                  Ungated rim &amp; kept word
                </button>
              </div>
              {openChord.heavierWeight && (
                <p className="story-copy chord-outcome-block" aria-live="polite">
                  {OPEN_CHORD_CHAPTER_3.weightReplies[openChord.heavierWeight]}
                </p>
              )}
            </>
          )}

          {storyStep === 4 && (
            <>
              <div className="chord-voice-header">
                <span>
                  {openChord.chapter4Call === 'temptation'
                    ? '11:58 PM · TWO MINUTES LEFT'
                    : OPEN_CHORD_CHAPTER_4_SHARED.timestamp}
                </span>{' '}
                <span>◆ Mara · ◎ Idris</span>
              </div>
              <h2 className="story-title">Your whole map</h2>

              {(readingMode || !sceneReady || webglContextLost) && (
                <ConstellationGeometrySvg archetype={arch} midnightVote={openChord.midnightVote} />
              )}

              <p className="story-copy chord-dialogue">
                <strong>Solene:</strong> {OPEN_CHORD_CHAPTER_4_SHARED.solene}
              </p>
              <p className="story-copy chord-dialogue">
                <strong>Idris:</strong> {OPEN_CHORD_CHAPTER_4_SHARED.idris}
              </p>
              <p className="story-copy chord-dialogue">
                <strong>Mara:</strong> {OPEN_CHORD_CHAPTER_4_SHARED.mara}
              </p>
              {castMirror && <p className="story-copy chord-mirror-line">{castMirror.chapter4}</p>}

              {openChord.originArtifactRecovered && (
                <div className="origin-leverage-box">
                  <button
                    type="button"
                    id="btn-deploy-origin-leverage"
                    className="lens-btn chord-choice-btn"
                    aria-pressed={openChord.originLeveragePlayed}
                    onClick={deployOriginLeverage}
                  >
                    Origin leverage · {originSpec.leverageLabel}
                  </button>
                  {openChord.originLeveragePlayed && (
                    <p className="story-copy chord-outcome-block" aria-live="polite">
                      {originSpec.leverageResponse}
                    </p>
                  )}
                </div>
              )}

              <div className="chord-choice-row is-stacked" role="group" aria-label="Your midnight move">
                <button
                  type="button"
                  id="btn-ch4-temptation"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.chapter4Call === 'temptation'}
                  onClick={() => chooseChapter4Call('temptation')}
                >
                  {exteriorBeat.trapLabel}
                </button>
                <button
                  type="button"
                  id="btn-ch4-name-cost"
                  className="lens-btn chord-choice-btn"
                  aria-pressed={openChord.chapter4Call === 'name_cost'}
                  onClick={() => chooseChapter4Call('name_cost')}
                >
                  {exteriorBeat.developedLabel}
                </button>
              </div>

              {openChord.chapter4Call && (
                <p className="story-copy chord-outcome-block" aria-live="polite">
                  {openChord.chapter4Call === 'temptation'
                    ? exteriorBeat.trapOutcome
                    : exteriorBeat.developedOutcome}
                </p>
              )}

              <blockquote className="story-directive">“{manual.governingDirective}”</blockquote>
              <p className="story-copy chord-lens-note">
                <span>Your outward pace is</span> <strong>{extMod.plainName}</strong>; <span>your private pace is</span>{' '}
                <strong>{coreMod.plainName}</strong>. <span>Mara’s Starter front hides an Adapter’s 4 AM ledger; Idris’s Anchor stillness hides a Starter’s fallback plan.</span>
              </p>
              <div className="story-blueprint-row">
                <div>
                  <span>Inner drive</span>
                  <strong>
                    <ZodiacGlyph signIndex={arch.core.index} size={14} /> {arch.core.name} · {arch.core.rulingPlanet}
                  </strong>
                </div>
                <div>
                  <span>Outward style</span>
                  <strong>
                    <ZodiacGlyph signIndex={arch.exterior.index} size={14} /> {arch.exterior.name} · {arch.exterior.rulingPlanet}
                  </strong>
                </div>
                <div>
                  <span>Balance</span>
                  <strong>
                    {arch.internals[0].name} · {arch.internals[1].name}
                  </strong>
                </div>
              </div>
            </>
          )}

          </div>

          <div className="story-nav-row">
            {storyStep > 1 && (
              <button
                type="button"
                id="btn-story-prev"
                className="lens-btn story-back-btn"
                onClick={prevStoryStep}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            )}
            {activeChapterSign && !readingMode && sceneReady && !webglContextLost && (
              <button
                type="button"
                id="btn-enter-chapter-planet"
                className="lens-btn story-enter-btn"
                onClick={() => enterPlanet(activeChapterSign.index)}
              >
                <Globe size={14} />
                <span>
                  {storyStep === 1 && !openChord.originArtifactRecovered
                    ? `Land on ${activeChapterSign.rulingPlanet} · Recover artifact`
                    : storyStep === 2
                      ? `Land on ${activeChapterSign.rulingPlanet} · Meet ${openChord.firstCall === 'mara' ? 'Mara' : 'Idris'}`
                      : `Land on ${activeChapterSign.rulingPlanet}`}
                </span>
              </button>
            )}
            <button
              type="button"
              id="btn-story-next"
              className="lens-btn is-primary"
              onClick={nextStoryStep}
              aria-label={nextChapter ? `Next chapter, ${nextChapter.short.slice(4)}` : 'Next chapter'}
            >
              <span className="next-chapter-label">
                {storyStep === 1
                  ? 'Next: Outward style'
                  : storyStep === 2
                    ? 'Next: Balance'
                    : storyStep === 3
                      ? 'Next: Whole map'
                      : 'Next: In practice'}
              </span>
              <span className="next-chapter-short">Next</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="story-swipe-cue" aria-hidden="true">Swipe or drag</div>
          {showOrbitExplore && !manualFlight && (
            <button type="button" className="mobile-explore" onClick={toggleExploration}>Explore freely</button>
          )}
        </article>
      )}

      {(showOrbitExplore || showMobilityDock) && (
        <div className="flight-actions">
          {showOrbitExplore && (
            <button
              type="button"
              className={`lens-btn hud-interactive flight-mode-action ${manualFlight ? 'is-manual' : ''}`}
              onClick={toggleExploration}
            >
              {manualFlight ? 'Resume reading' : 'Explore freely'}
            </button>
          )}
          {showMobilityDock && (
        <section className="mobility-dock hud-interactive" aria-label="Avatar expression and flight controls">
          {/* Proximity Enter Planet Prompt when flying near any of the 12 planets */}
          {nearbySign && !isInsidePlanet && (
            <button
              type="button"
              id="btn-enter-nearby-planet"
              className="enter-planet-pill"
              onClick={() => enterPlanet(nearbySign.index)}
            >
              <Globe size={14} />
              <span>
                Land on {nearbySign.rulingPlanet}
              </span>
            </button>
          )}

          {!hideHud && (
          <details className="flight-extras">
            <summary>Camera &amp; gestures</summary>
          <div className="mobility-dock-row">
            {/* Expressive Human Gestures */}
            <div className="dock-group" role="group" aria-label="Human expressions">
              <span className="dock-label">
                <Sparkles size={11} /> Express
              </span>
              {EMOTE_BUTTONS.map((em) => (
                <button
                  key={em.id}
                  type="button"
                  id={`btn-emote-${em.id}`}
                  className={`dock-chip ${activeEmote === em.id ? 'is-active' : ''}`}
                  onClick={() => setActiveEmote(em.id)}
                  title={`${em.label} (${em.keyHint})`}
                >
                  {em.label}
                </button>
              ))}
              {!isInsidePlanet && (
                <button
                  type="button"
                  id="btn-barrel-roll"
                  className="dock-chip"
                  onClick={triggerBarrelRoll}
                  title="Aerial Barrel Roll (Q)"
                >
                  <RotateCw size={11} />
                  <span>Roll</span>
                </button>
              )}
            </div>

            {/* 360° Camera Angle Presets (including Front Face Portrait!) */}
            <div className="dock-group" role="group" aria-label="Camera angle">
              <span className="dock-label">
                <Camera size={11} /> View
              </span>
              {CAMERA_PRESETS.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  id={`btn-cam-${cp.id}`}
                  className={`dock-chip ${cameraPreset === cp.id ? 'is-active' : ''}`}
                  onClick={() => setCameraPreset(cp.id)}
                  title={`Camera: ${cp.label} (V)`}
                >
                  {cp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="dock-hint">
            {isInsidePlanet
              ? 'WASD Move · Space Jump · Shift Run/Boost · F Fly/Walk · R Return'
              : 'WASD Fly · Space Up · C Down · Shift Boost · E Land'}
          </div>
          </details>
          )}
          <TouchFlightControls walking={isInsidePlanet && !planetFlightMode} />
        </section>
          )}
        </div>
      )}
      </div>

      {/* 12 CONSENSUS PLANETS EXPLORER DRAWER */}
      {showStoryChrome && worldsOpen && (
        <aside
          ref={worldsDialogRef}
          tabIndex={-1}
          className="story-reading-sheet worlds-sheet hud-interactive"
          role="dialog"
          aria-modal="true"
          aria-labelledby="world-atlas-title"
        >
          <div
            className="sheet-grab-handle"
            aria-hidden="true"
            onPointerDown={onSheetHandleDown}
            onPointerUp={onSheetHandleUp(closeWorlds)}
          ><span /></div>
          <div className="drawer-head">
            <div>
              {atlasExercise && (
                <button type="button" ref={atlasBackRef} className="atlas-back" onClick={() => {
                  const previous = atlasExerciseIndex;
                  setAtlasExerciseIndex(null);
                  requestAnimationFrame(() => document.getElementById(`btn-sign-guide-${previous}`)?.focus());
                }}>
                  <ArrowLeft size={14} aria-hidden="true" /> All signs
                </button>
              )}
              <h2 className="drawer-title" id="world-atlas-title">{atlasExercise ? `${atlasExercise.sign} guide` : 'World atlas'}</h2>
              {!atlasExercise && <p className="drawer-subline">Open a sign guide or visit its world.</p>}
            </div>
            <button
              type="button"
              id="btn-worlds-close"
              className="drawer-close-btn"
              onClick={closeWorlds}
              aria-label="Close planets list"
            >
              <X size={16} />
            </button>
          </div>

          <div key={atlasExercise?.sign ?? 'atlas'} className="drawer-scroll">
            {atlasExercise ? <SignExercise exercise={atlasExercise} /> : <>
              {(() => {
                const previewSign = ZODIAC_SIGNS[atlasPreviewIndex];
                const previewRealm = PLANETARY_REALMS[previewSign.index];
                const previewCiv = getCivilizationForPlanet(previewSign.index);
                const nextSign = ZODIAC_SIGNS[(atlasPreviewIndex + 1) % 12];
                const isHerePreview = isInsidePlanet && activeRealm.signIndex === previewSign.index;
                return (
                  <section
                    className={`atlas-preview-stage ${atlasDragX !== 0 ? 'is-swiping' : ''}`}
                    aria-label="Planet quick preview"
                    style={{
                      background: `radial-gradient(ellipse 85% 90% at 88% 18%, ${previewRealm.skyHorizon}52 0%, ${previewRealm.skyZenith}cc 55%, rgba(8, 12, 26, 0.96) 100%)`,
                      transform: atlasDragX !== 0 ? `perspective(1100px) translate3d(${atlasDragX}px, 0, 14px) rotateY(${(atlasDragX * 0.055).toFixed(2)}deg)` : undefined,
                    }}
                    onDragStart={(e) => e.preventDefault()}
                    onPointerDown={onAtlasPointerDown}
                    onPointerMove={onAtlasPointerMove}
                    onPointerUp={onAtlasPointerEnd}
                    onPointerCancel={onAtlasPointerEnd}
                  >
                    <div className="atlas-preview-top">
                      <span className="atlas-preview-badge">
                        <ZodiacGlyph signIndex={previewSign.index} size={14} /> {previewSign.name} · {previewSign.rulingPlanet}
                      </span>
                      <div className="atlas-preview-nav">
                        <span className="atlas-preview-hint">Swipe or drag</span>
                        <button type="button" className="dock-chip" aria-label="Previous planet preview" onClick={() => setAtlasPreviewIndex((atlasPreviewIndex + 11) % 12)}>
                          <ArrowLeft size={13} />
                        </button>
                        <button type="button" className="dock-chip" aria-label="Next planet preview" onClick={() => setAtlasPreviewIndex((atlasPreviewIndex + 1) % 12)}>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="atlas-preview-body">
                      <div>
                        <h3 className="atlas-preview-title">{previewRealm.realmTitle}</h3>
                        <p className="atlas-preview-sub">{previewCiv.name} · {previewRealm.atmosphereLabel}</p>
                        <p className="atlas-preview-copy">{previewRealm.landmarkPrompt}</p>
                      </div>
                      <button
                        type="button"
                        className="atlas-preview-peek"
                        onClick={() => setAtlasPreviewIndex(nextSign.index)}
                        aria-label={`Preview ${nextSign.name}`}
                      >
                        <small>Next</small>
                        <strong><ZodiacGlyph signIndex={nextSign.index} size={13} /> {nextSign.name}</strong>
                        <span>{nextSign.rulingPlanet}</span>
                      </button>
                    </div>
                    <div className="atlas-preview-actions">
                      <button type="button" className="dock-chip" onClick={() => setAtlasExerciseIndex(previewSign.index)}>
                        Open guide
                      </button>
                      {sceneReady && !webglContextLost && (
                        <button
                          type="button"
                          className="dock-chip is-active"
                          onClick={() => {
                            setWorldsOpen(false);
                            if (!isHerePreview) enterPlanet(previewSign.index);
                          }}
                        >
                          {isHerePreview ? 'Back to this world' : `Enter ${previewSign.rulingPlanet} →`}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })()}
              <div className="worlds-grid">
              {ZODIAC_SIGNS.map((s) => {
                const realm = PLANETARY_REALMS[s.index];
                const isHere = isInsidePlanet && activeRealm.signIndex === s.index;
                const roleTag =
                  s.index === arch.core.index
                    ? 'Inner drive'
                    : s.index === arch.exterior.index
                      ? 'Outward style'
                      : s.index === arch.internals[0].index || s.index === arch.internals[1].index
                        ? 'Balance'
                        : null;
                return (
                  <div
                    key={s.name}
                    className={`world-atlas-card ${isHere ? 'is-current' : ''} ${atlasPreviewIndex === s.index ? 'is-previewing' : ''}`}
                    onMouseEnter={() => setAtlasPreviewIndex(s.index)}
                    onFocus={() => setAtlasPreviewIndex(s.index)}
                  >
                    <div className="world-atlas-head">
                      <span className="atlas-globe" aria-hidden="true" style={{ backgroundPosition: `${(s.index % 4) * 100 / 3}% ${Math.floor(s.index / 4) * 50}%` }} />
                      <span className="world-atlas-symbol" aria-hidden="true" style={{ color: s.visual.secondaryColor }}>
                        <ZodiacGlyph signIndex={s.index} size={18} />
                      </span>
                      <div>
                        <strong>{s.name}</strong>
                        <small>{s.rulingPlanet}</small>
                      </div>
                      {roleTag && <span className="world-atlas-role">{roleTag}</span>}
                    </div>
                    <p className="world-atlas-desc">
                      {realm.realmTitle} · <span className="world-atlas-civ">{getCivilizationForPlanet(s.index).name}</span>
                    </p>
                    <div className="world-atlas-actions">
                      <button type="button" className="dock-chip" id={`btn-sign-guide-${s.index}`}
                        aria-label={`Open ${s.name} guide`} onClick={() => setAtlasExerciseIndex(s.index)}>
                        Open guide
                      </button>
                      {sceneReady && !webglContextLost && <button
                        type="button"
                        id={`btn-enter-planet-${s.index}`}
                        className="dock-chip is-active"
                        onClick={() => {
                          setWorldsOpen(false);
                          if (!isHere) enterPlanet(s.index);
                        }}
                      >
                        {isHere ? 'Back to this world' : `Enter ${s.rulingPlanet} →`}
                      </button>}
                    </div>
                  </div>
                );
              })}
            </div></>}
          </div>
        </aside>
      )}

      {/* AVATAR STUDIO SHEET */}
      <AvatarAtelierSheet readingMode={readingMode} />

      {/* CHAPTER 5: Scrollable Personal Reading Sheet */}
      {showPractice && (
        <aside
          className={`story-reading-sheet practice-sheet hud-interactive ${practiceOnly ? 'guide-entry' : ''}`}
          hidden={hideHud}
          role="region"
          aria-labelledby="practice-title"
        >
          <div className="drawer-head">
            <div>
              <h2 className="drawer-title" id="practice-title">In practice</h2>
              <p className="drawer-subline">
                {isSampleReading ? (
                  <>
                    <span>Using sample reading</span> ({arch.core.name} → {arch.exterior.name}).{' '}
                    <button type="button" className="inline-sign-switch" onClick={openArrival}>
                      Use your birthday
                    </button>
                  </>
                ) : (
                  'Work through a real situation using your four signs.'
                )}
              </p>
            </div>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={() => setStoryStep(4)}
              aria-label={practiceOnly ? 'Open 4-sign story' : 'Back to whole map'}
              title={practiceOnly ? 'Open The Open Chord story' : 'Back to Chapter 4'}
            >
              <ArrowLeft size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="drawer-section-stack">
              {sceneStatus}
              {!practiceOnly && <RelayReply
                onPracticeChange={setPracticeArea}
                onOpenCompare={openCompare}
                onReplayStory={replayOpenChord}
                readingMode={readingMode}
              />}
              <PracticeWorkspace manual={manual} exercise={personalExercise} areaId={practiceArea}
                onAreaChange={(id) => {
                  setPracticeArea(id);
                  document.querySelector('.practice-workspace')?.scrollIntoView({ block: 'start' });
                  if (practiceOnly) {
                    const url = new URL(window.location.href);
                    url.searchParams.set('practice', id);
                    window.history.replaceState(window.history.state, '', url);
                  }
                }} isSample={isSampleReading} />

              <details className="reading-disclosure">
                <summary>How your four signs work together</summary>
                <ol className="sequence-list">
                  {manual.operatingSequence.map((step, index) => (
                    <li key={step.signName}>
                      <span className="seq-role">{index + 1}</span>
                      <div>
                        <strong>{step.verb}</strong> <span className="reading-sign">{step.signName}</span>
                        <p className="seq-copy">{step.instruction}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </details>

              <details className="reading-disclosure">
                <summary>What to watch for</summary>
                <h3 className="reading-subtitle">{manual.centralRisk.name}</h3>
                <p className="block-copy">{manual.centralRisk.mechanism}</p>
                <ul className="counterweight-list">
                  {manual.centralRisk.counterweights.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </details>

              <details className="reading-disclosure">
                <summary>Habits to practice</summary>
                <dl className="reading-steps reading-habits">
                  {manual.masteryMatrix.map((row) => (
                    <div key={row.underdeveloped}>
                      <dt>{row.underdeveloped}</dt>
                      <dd>{row.developed}</dd>
                    </div>
                  ))}
                </dl>
                <p className="block-copy"><strong>At work.</strong> {manual.commercialSpecialization}</p>
              </details>

              <details className="reading-disclosure">
                <summary>How your map is made</summary>
                <p className="block-copy">
                  Your birth sign is the starting point. Count four signs forward for your outward style.
                  The signs three steps before and after your birth sign make up the balance pair.
                </p>
                <p className="block-copy">Use the reading as a prompt. Base important decisions on what you observe and can verify.</p>
              </details>


              <button type="button" className="lens-btn" onClick={replayOpenChord}>
                <RotateCw size={14} aria-hidden="true" />
                {practiceOnly ? 'Start The Open Chord' : 'Replay reading'}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* 1-ON-1 COMPARE SOMEONE SHEET */}
      {showStoryChrome && compareOpen && (
        <aside
          ref={compareDialogRef}
          tabIndex={-1}
          className="story-reading-sheet hud-interactive"
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-title"
        >
          <div
            className="sheet-grab-handle"
            aria-hidden="true"
            onPointerDown={onSheetHandleDown}
            onPointerUp={onSheetHandleUp(closeCompare)}
          ><span /></div>
          <div className="drawer-head">
            <div>
              <h2 className="drawer-title" id="compare-title">Compare readings</h2>
            </div>
            <button
              type="button"
              id="btn-compare-close"
              className="drawer-close-btn"
              onClick={closeCompare}
              aria-label="Close comparison"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="drawer-section-stack">
              {!comparePerson || !dualAnalysis ? (
                <section className="manual-block">
                  <p className="block-copy" style={{ marginBottom: 12 }}>
                    Enter another birthday to see what your readings share and where your approaches differ.
                  </p>

                  <label className="field-group" style={{ marginBottom: 10 }}>
                    <span className="field-label">First name (optional)</span>
                    <input
                      id="inp-compare-name"
                      type="text"
                      maxLength={COMPARE_NAME_MAX_LENGTH}
                      className="field-select"
                      placeholder="e.g. Maya"
                      value={cmpName}
                      onChange={(e) => setCmpName(e.target.value)}
                    />
                  </label>

                  <div className="date-select-row" style={{ marginBottom: 14 }}>
                    <label className="field-group">
                      <span className="field-label">Birth month</span>
                      <select
                        id="sel-compare-month"
                        className="field-select"
                        value={cmpMonth}
                        onChange={(e) => {
                          const nextM = Number(e.target.value);
                          setCmpMonth(nextM);
                          setCmpDay((d) => Math.min(d, BIRTH_MONTHS[nextM - 1].days));
                        }}
                      >
                        {BIRTH_MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field-group">
                      <span className="field-label">Day</span>
                      <select
                        id="sel-compare-day"
                        className="field-select"
                        value={Math.min(cmpDay, cmpMaxDays)}
                        onChange={(e) => setCmpDay(Number(e.target.value))}
                      >
                        {Array.from({ length: cmpMaxDays }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    id="btn-run-compare"
                    className="lens-btn is-primary"
                    onClick={() => setComparePerson(cmpName, cmpMonth, Math.min(cmpDay, cmpMaxDays))}
                  >
                    <span>Show comparison</span>
                    <ArrowRight size={14} />
                  </button>
                </section>
              ) : (
                <>
                  <section className="manual-block">
                    <div className="compare-pair-banner">
                      <div>
                        <span className="story-hl-label">You</span>
                        <strong>
                          <ZodiacGlyph signIndex={dualAnalysis.self.exterior.index} size={16} />{' '}
                          {dualAnalysis.self.exterior.name}
                        </strong>
                        <small>{dualAnalysis.self.exterior.sells}</small>
                      </div>
                      <span className="compare-pair-amp" aria-hidden="true"><ArrowLeftRight size={16} /></span>
                      <div>
                        <span className="story-hl-label" data-personal>{comparePerson.name}</span>
                        <strong>
                          <ZodiacGlyph signIndex={dualAnalysis.other.exterior.index} size={16} />{' '}
                          {dualAnalysis.other.exterior.name}
                        </strong>
                        <small>{dualAnalysis.other.exterior.sells}</small>
                      </div>
                    </div>
                  </section>

                  <section className="manual-block">
                    <h3 className="block-label">How you approach things</h3>
                    <p className="block-copy" translate="no">
                      {dualAnalysis.modalityNote}
                    </p>
                  </section>

                  <section className="manual-block compare-wires-note">
                    <h3 className="block-label">Where your texts can cross wires</h3>
                    <p className="block-copy">
                      {dualAnalysis.textCrossWires.summary}
                    </p>
                    <p className="block-copy compare-wires-tip">
                      {dualAnalysis.textCrossWires.bridgePrompt}
                    </p>
                  </section>

                  {dualAnalysis.exactCrossEchoes.length > 0 && (
                    <section className="manual-block">
                      <h3 className="block-label">Where your signs overlap</h3>
                      <ul className="counterweight-list">
                        {dualAnalysis.exactCrossEchoes.map((echo) => (
                          <li key={echo} translate="no">{echo}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <section className="manual-block">
                    <h3 className="block-label">Try this together</h3>
                    <div className="protocol-step" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Use each other’s strengths</span>
                      <p translate="no">{dualAnalysis.protocol.leverage}</p>
                    </div>
                    <div className="protocol-step is-boundary" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Notice where you get stuck</span>
                      <p translate="no">{dualAnalysis.protocol.watchpoint}</p>
                    </div>
                    <div className="protocol-step is-close">
                      <span className="protocol-tag">Agree who does what</span>
                      <p>{dualAnalysis.protocol.ownership}</p>
                    </div>
                  </section>

                  <div className="provenance-foot">
                    <Info size={13} />
                    <span>{dualAnalysis.protocol.grounding}</span>
                  </div>

                  <button
                    type="button"
                    id="btn-compare-another"
                    className="lens-btn"
                    onClick={clearComparePerson}
                  >
                    Compare another person
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* BOTTOM 5-CHAPTER PROGRESS BAR WITH LIVE HOVER/FOCUS PREVIEW (Space Mode) */}
      {!hideHud && !isFullscreenCinematic && showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen && !worldsOpen && (
        <div
          className="story-progress-dock hud-interactive"
          onMouseLeave={() => setHoveredChapter(null)}
          inert={Boolean(realmTransition)}
        >
          {hoveredChapter && (
            <div className="chapter-preview-popover" role="status" aria-live="polite">
              <span className="chapter-preview-icon">
                <ZodiacGlyph signIndex={chapterPreviewMeta[hoveredChapter].signIndex} size={15} />
              </span>
              <div>
                <strong>{CHAPTERS[hoveredChapter - 1].short}</strong>
                <small>{chapterPreviewMeta[hoveredChapter].subtitle}</small>
                <p>{chapterPreviewMeta[hoveredChapter].teaser}</p>
              </div>
            </div>
          )}
          <nav className="story-progress-bar" aria-label="Reading chapters">
            {CHAPTERS.map((ch) => {
              const isCurrent = storyStep === ch.step;
              const isDone = storyStep > ch.step;
              return (
                <button
                  key={ch.step}
                  type="button"
                  id={`chapter-step-${ch.step}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`story-step-pill ${isCurrent ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                  onMouseEnter={() => setHoveredChapter(ch.step)}
                  onFocus={() => setHoveredChapter(ch.step)}
                  onBlur={() => setHoveredChapter((prev) => (prev === ch.step ? null : prev))}
                  onClick={() => { setHoveredChapter(null); if (!isCurrent) setStoryStep(ch.step); }}
                >
                  {ch.short}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
    </>
  );
}
