import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  ChevronDown,
  Compass,
  Footprints,
  Globe,
  Info,
  Maximize,
  Minimize,
  Orbit,
  RotateCw,
  Settings,
  ShieldAlert,
  Sparkles,
  User,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../config/app';
import { analyzeDualConstellation } from '../circle/circleEngine';
import type { AvatarEmoteId } from '../avatar/humanKinematics';
import { BIRTH_MONTHS, COMPARE_NAME_MAX_LENGTH } from '../framework/birthDate';
import { ELEMENT_PLAIN, MODALITY_PLAIN } from '../framework/cosmosConfig';
import {
  getOperatingManualByExterior,
  SITUATIONS,
  type SituationId,
} from '../framework/operatingManual';
import { getArchetypeByCore, ZODIAC_SIGNS } from '../framework/zodiac';
import { PLANETARY_REALMS } from '../scene/planetary/planetaryTerrain';
import { useUniverseStore, type CameraPresetId, type StoryStep } from '../store/useUniverseStore';
import { AvatarAtelierSheet } from './AvatarAtelierSheet';
import { TouchFlightControls } from './TouchFlightControls';
import { useModalFocus } from './useModalFocus';

const CHAPTERS: readonly { step: StoryStep; short: string }[] = [
  { step: 1, short: '1 · Inner Engine' },
  { step: 2, short: '2 · Outward Style' },
  { step: 3, short: '3 · Balance' },
  { step: 4, short: '4 · Whole Map' },
  { step: 5, short: '5 · Living It' },
];

const EMOTE_BUTTONS: readonly { id: AvatarEmoteId; label: string; keyHint: string }[] = [
  { id: 'wave', label: 'Wave', keyHint: '1' },
  { id: 'wonder', label: 'Wonder', keyHint: '2' },
  { id: 'meditate', label: 'Meditate', keyHint: '3' },
  { id: 'soar', label: 'Soar', keyHint: '4' },
  { id: 'inspect', label: 'Inspect', keyHint: '5' },
];

const CAMERA_PRESETS: readonly { id: CameraPresetId; label: string }[] = [
  { id: 'chase', label: 'Chase' },
  { id: 'portrait', label: 'Face' },
  { id: 'cinematic', label: 'Side' },
];

/**
 * Unified Reading, Free-Flight, Human Expression & 12-Consensus-Planet Exploration HUD
 */
export function StoryHud({ onOpenSettings }: { onOpenSettings: () => void }) {
  const storyStep = useUniverseStore((s) => s.storyStep);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const atelierOpen = useUniverseStore((s) => s.atelierOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const comparePerson = useUniverseStore((s) => s.comparePerson);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);
  const activeSituation = useUniverseStore((s) => s.activeSituation);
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

  const setStoryStep = useUniverseStore((s) => s.setStoryStep);
  const nextStoryStep = useUniverseStore((s) => s.nextStoryStep);
  const prevStoryStep = useUniverseStore((s) => s.prevStoryStep);
  const openArrival = useUniverseStore((s) => s.openArrival);
  const openCompare = useUniverseStore((s) => s.openCompare);
  const closeCompare = useUniverseStore((s) => s.closeCompare);
  const openAtelier = useUniverseStore((s) => s.openAtelier);
  const closeAtelier = useUniverseStore((s) => s.closeAtelier);
  const setComparePerson = useUniverseStore((s) => s.setComparePerson);
  const clearComparePerson = useUniverseStore((s) => s.clearComparePerson);
  const setActiveSituation = useUniverseStore((s) => s.setActiveSituation);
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
  const [refExpanded, setRefExpanded] = useState(false);
  const hudToggleRef = useRef<HTMLButtonElement>(null);
  const closeWorlds = useCallback(() => setWorldsOpen(false), [setWorldsOpen]);
  const compareDialogRef = useModalFocus<HTMLElement>(compareOpen, closeCompare, '#btn-compare-someone');
  const worldsDialogRef = useModalFocus<HTMLElement>(worldsOpen, closeWorlds, '#btn-worlds-atlas');

  useEffect(() => {
    if (compareOpen) compareDialogRef.current?.focus({ preventScroll: true });
  }, [compareDialogRef, compareOpen, comparePerson]);

  const manual = useMemo(
    () => getOperatingManualByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );
  const arch = manual.archetype;
  const selfCoreIndex = userCoreIndex ?? arch.core.index;
  const extEl = ELEMENT_PLAIN[arch.exterior.element];
  const extMod = MODALITY_PLAIN[arch.exterior.modality];
  const coreMod = MODALITY_PLAIN[arch.core.modality];
  const protocol = manual.situations[activeSituation];

  const dualAnalysis = useMemo(() => {
    if (!comparePerson) return null;
    return analyzeDualConstellation(selfCoreIndex, comparePerson.coreIndex, comparePerson.name);
  }, [selfCoreIndex, comparePerson]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-primary', arch.exterior.visual.secondaryColor);
    document.documentElement.style.setProperty('--accent-secondary', arch.exterior.visual.accentColor);
  }, [arch]);

  const showStoryChrome = !arrivalOpen && storyStep > 0;
  const cmpMaxDays = BIRTH_MONTHS[cmpMonth - 1].days;
  const isInsidePlanet = activeRealm.kind === 'planet';
  const currentPlanetSign = isInsidePlanet ? ZODIAC_SIGNS[activeRealm.signIndex] : null;
  const currentRealmMeta = isInsidePlanet ? PLANETARY_REALMS[activeRealm.signIndex] : null;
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
  const showOrbitExplore = canExplore && !isInsidePlanet && !hideHud;
  const canToggleHud = canClearView && !realmTransition;

  useEffect(() => {
    if (!canToggleHud) return;
    function handleViewShortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      if (event.key.toLowerCase() === 'h' || (event.key === 'Escape' && hideHud)) {
        event.preventDefault();
        setHudHidden(!hideHud);
        hudToggleRef.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', handleViewShortcut);
    return () => window.removeEventListener('keydown', handleViewShortcut);
  }, [canToggleHud, hideHud, setHudHidden]);

  // Target sign for Chapter 1-3 quick "Enter Planet" action
  const activeChapterSign =
    storyStep === 1
      ? arch.core
      : storyStep === 2
        ? arch.exterior
        : storyStep === 3
          ? arch.internals[0]
          : null;

  return (
    <div className={`hud-layer ${canClearView ? 'has-view-toggle' : ''} ${hideHud ? 'is-clear-view' : ''}`}>
      {canClearView && (
        <button
          ref={hudToggleRef}
          type="button"
          className="hud-chip view-toggle hud-interactive"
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
      {realmTransition && (
        <div
          className={`realm-transition-veil is-${realmTransition.phase}`}
          style={{
            background: `radial-gradient(circle at 50% 50%, ${ZODIAC_SIGNS[realmTransition.signIndex].visual.rimColor}33 0%, rgba(3, 5, 12, 0.94) 72%)`,
          }}
        >
          <div className="realm-transition-inner">
            <span className="realm-transition-eyebrow">
              {realmTransition.phase === 'entering' ? 'Atmospheric Descent' : 'Orbital Launch'}
            </span>
            <h2 className="realm-transition-title">
              {realmTransition.phase === 'entering'
                ? `${ZODIAC_SIGNS[realmTransition.signIndex].rulingPlanet} · ${ZODIAC_SIGNS[realmTransition.signIndex].name}`
                : 'Returning to Solar Orbit'}
            </h2>
            <p className="realm-transition-sub">
              {PLANETARY_REALMS[realmTransition.signIndex].realmTitle}
            </p>
          </div>
        </div>
      )}

      {/* Persistent Editorial Header */}
      <header className="hud-top" hidden={hideHud} inert={arrivalOpen || compareOpen || atelierOpen || worldsOpen || Boolean(realmTransition)}>
        <button
          type="button"
          className="brand-block hud-interactive"
          onClick={() => {
            if (isInsidePlanet) exitPlanetToOrbit();
            else if (compareOpen) closeCompare();
            else if (atelierOpen) closeAtelier();
            else if (storyStep > 0) setStoryStep(4);
          }}
          aria-label="ASTRAL IV Four-Sign Archetype Reading"
        >
          <h1 className="brand-title">{APP_CONFIG.name}</h1>
          <span className="brand-subtitle">{APP_CONFIG.subtitle}</span>
        </button>

        {showStoryChrome && (
          <nav className="utility-cluster hud-interactive" aria-label="Reading actions">
            <button type="button" className="hud-chip settings-chip" onClick={onOpenSettings} aria-label="Settings">
              <Settings size={14} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              id="btn-worlds-atlas"
              className={`hud-chip ${worldsOpen ? 'is-active' : ''}`}
              onClick={() => {
                setWorldsOpen(!worldsOpen);
                if (atelierOpen) closeAtelier();
              }}
            >
              <Globe size={14} />
              <span>12 Planets</span>
            </button>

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

            <button
              type="button"
              id="btn-compare-someone"
              aria-label="Compare"
              className={`hud-chip ${compareOpen ? 'is-active' : ''}`}
              onClick={() => {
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
              <span>
                {arch.core.glyph}{'\uFE0E'} → {arch.exterior.glyph}{'\uFE0E'}
              </span>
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
            </button>
          </nav>
        )}
      </header>

      {/* INSIDE PLANET REALM COMPACT LOCATION BANNER */}
      {showStoryChrome && isInsidePlanet && currentPlanetSign && currentRealmMeta && !compareOpen && !atelierOpen && !worldsOpen && (
        <aside className={`planet-realm-banner hud-interactive ${hideHud ? 'is-compact' : ''}`}
          aria-label={currentRealmMeta.realmTitle} inert={Boolean(realmTransition)}>
          {!hideHud && (
          <>
          <div className="planet-realm-eyebrow">
            <Compass size={12} />
            <span>
              {currentPlanetSign.name} · Ruled by {currentPlanetSign.rulingPlanet}
              {currentPlanetSign.traditionalCoRuler ? ` (Co-ruler ${currentPlanetSign.traditionalCoRuler})` : ''}
            </span>
          </div>
          <h2 className="planet-realm-title">{currentRealmMeta.realmTitle}</h2>
          <details className="planet-realm-details">
            <summary>About this world</summary>
            <p className="planet-realm-copy">{currentRealmMeta.landmarkPrompt}</p>
            <div className="planet-realm-meta">
              <span>{currentRealmMeta.atmosphereLabel}</span>
              <span>·</span>
              <span>{currentPlanetSign.element} · {currentPlanetSign.sells}</span>
            </div>
          </details>
          </>
          )}
          <div className="planet-realm-actions">
            <button
              type="button"
              id="btn-exit-planet"
              className="lens-btn is-primary"
              onClick={exitPlanetToOrbit}
            >
              <Orbit size={14} />
              <span>Return to orbit{showMobilityDock && !hideHud ? ' (R)' : ''}</span>
            </button>
            {canExplore && !hideHud && (
              <button type="button" className="lens-btn" onClick={() => setManualFlight(!manualFlight)}>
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

      <div
        className={`flight-story-layout ${showOrbitExplore || showMobilityDock ? '' : 'is-inactive'} ${showMobilityDock ? 'has-manual-controls' : ''}`}
        inert={Boolean(realmTransition)}
      >
      {/* CHAPTERS 1-4: Narrative Card (Space Mode Only, hidden when inside planet or Atelier) */}
      {!hideHud && showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen && !worldsOpen && storyStep >= 1 && storyStep <= 4 && (
        <article className="story-card hud-interactive" aria-live="polite">
          {sceneReady && destination?.kind === 'planet' && (
            <p className="story-travel-status">Approaching {ZODIAC_SIGNS[destination.index].rulingPlanet} · {ZODIAC_SIGNS[destination.index].name}</p>
          )}
          {storyStep === 1 && (
            <>
              <div className="story-eyebrow is-core">
                Chapter 1 of 5 · Inner Engine · {arch.core.rulingPlanet}
              </div>
              <h2 className="story-title">
                <span style={{ color: '#FFE46B' }}>{arch.core.glyph}{'\uFE0E'}</span>{' '}
                {arch.core.name} ({arch.core.rulingPlanet})
              </h2>
              <p className="story-copy">
                Your birthday begins on <strong>{arch.core.rulingPlanet}</strong>.{' '}
                <strong>{arch.core.name}</strong> is your private engine—shaped by{' '}
                <strong style={{ color: extEl.color }}>
                  {arch.core.element} ({extEl.shortTag})
                </strong>{' '}
                and {/^[AEIOU]/i.test(coreMod.plainName) ? 'an' : 'a'}{' '}
                <strong>{coreMod.plainName}</strong> rhythm.
              </p>
              <div className="story-highlight">
                <span className="story-hl-label">Inner Rhythm</span>
                <p>{coreMod.plainMeaning}</p>
              </div>
            </>
          )}

          {storyStep === 2 && (
            <>
              <div className="story-eyebrow is-ext">
                Chapter 2 of 5 · Outward Style (+4) · {arch.exterior.rulingPlanet}
              </div>
              <h2 className="story-title">
                <span style={{ color: arch.exterior.visual.secondaryColor }}>
                  {arch.exterior.glyph}{'\uFE0E'}
                </span>{' '}
                {arch.exterior.name} ({arch.exterior.rulingPlanet})
              </h2>
              <p className="story-copy">
                Follow the golden arc four worlds forward to{' '}
                <strong>{arch.exterior.rulingPlanet}</strong>.{' '}
                <strong>{arch.exterior.name}</strong> is not a mask—it is the genuine energy people
                feel from you in work, friendship, and life.
              </p>
              <div className="story-highlight is-gift">
                <span className="story-hl-label">What You Naturally Bring</span>
                <div className="story-gift-title">{arch.exterior.sells}</div>
                <div className="story-gift-quote">“{arch.exterior.proposition}”</div>
              </div>
            </>
          )}

          {storyStep === 3 && (
            <>
              <div className="story-eyebrow is-int">
                Chapter 3 of 5 · Balance Scale (±3) · {arch.internals[0].rulingPlanet} &amp; {arch.internals[1].rulingPlanet}
              </div>
              <h2 className="story-title">
                <span style={{ color: '#C4B5FD' }}>
                  {arch.internals[0].glyph}{'\uFE0E'} {arch.internals[1].glyph}{'\uFE0E'}
                </span>{' '}
                {arch.internals[0].name} &amp; {arch.internals[1].name}
              </h2>
              <p className="story-copy">
                Two equal opposite worlds lock into place along the violet axis, keeping your
                judgment grounded so your outward momentum never tips out of balance.
              </p>
              <div className="story-balance-pair">
                <button
                  type="button"
                  className="story-balance-pill story-balance-btn"
                  onClick={() => enterPlanet(arch.internals[0].index)}
                  title={`Enter ${arch.internals[0].rulingPlanet}`}
                >
                  <strong>
                    {arch.internals[0].glyph}{'\uFE0E'} {arch.internals[0].name} · {arch.internals[0].rulingPlanet}
                  </strong>
                  <span>{arch.internals[0].sells}</span>
                </button>
                <button
                  type="button"
                  className="story-balance-pill story-balance-btn"
                  onClick={() => enterPlanet(arch.internals[1].index)}
                  title={`Enter ${arch.internals[1].rulingPlanet}`}
                >
                  <strong>
                    {arch.internals[1].glyph}{'\uFE0E'} {arch.internals[1].name} · {arch.internals[1].rulingPlanet}
                  </strong>
                  <span>{arch.internals[1].sells}</span>
                </button>
              </div>
            </>
          )}

          {storyStep === 4 && (
            <>
              <div className="story-eyebrow">Chapter 4 of 5 · The Complete Picture</div>
              <h2 className="story-title">Your Four-Part Blueprint</h2>
              <blockquote className="story-directive">“{manual.governingDirective}”</blockquote>
              <p className="story-copy">
                Notice your <strong>Tempo Flip</strong>: outwardly you lead with{' '}
                <strong>{extMod.plainName}</strong> ({arch.exterior.name} · {arch.exterior.rulingPlanet}), while underneath you are
                powered by <strong>{coreMod.plainName}</strong> ({arch.core.name} · {arch.core.rulingPlanet}).
              </p>
              <div className="story-blueprint-row">
                <div>
                  <span>Inner Engine</span>
                  <strong>
                    {arch.core.glyph}{'\uFE0E'} {arch.core.name} · {arch.core.rulingPlanet}
                  </strong>
                </div>
                <div>
                  <span>Outward Style</span>
                  <strong>
                    {arch.exterior.glyph}{'\uFE0E'} {arch.exterior.name} · {arch.exterior.rulingPlanet}
                  </strong>
                </div>
                <div>
                  <span>Balance (±3)</span>
                  <strong>
                    {arch.internals[0].name} · {arch.internals[1].name}
                  </strong>
                </div>
              </div>
            </>
          )}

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
            {activeChapterSign && (
              <button
                type="button"
                id="btn-enter-chapter-planet"
                className="lens-btn story-enter-btn"
                onClick={() => enterPlanet(activeChapterSign.index)}
              >
                <Globe size={14} />
                <span>Enter {activeChapterSign.rulingPlanet}</span>
              </button>
            )}
            <button
              type="button"
              id="btn-story-next"
              className="lens-btn is-primary"
              onClick={nextStoryStep}
            >
              <span>
                {storyStep === 1
                  ? 'Next: Outward Style'
                  : storyStep === 2
                    ? 'Next: Balance Scale'
                    : storyStep === 3
                      ? 'Next: Whole Map'
                      : 'Next: Living It'}
              </span>
              <ArrowRight size={14} />
            </button>
          </div>
        </article>
      )}

      {(showOrbitExplore || showMobilityDock) && (
        <div className="flight-actions">
          {showOrbitExplore && (
            <button
              type="button"
              className="lens-btn hud-interactive"
              onClick={() => setManualFlight(!manualFlight)}
            >
              {manualFlight ? 'Resume guided travel' : 'Explore freely'}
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
                Enter {nearbySign.rulingPlanet} ({nearbySign.name}){hideHud ? '' : ' · Press E'}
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
          aria-label="12 Consensus Zodiac Planets"
        >
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow">Astrological Consensus Planetary Rulers</div>
              <h2 className="drawer-title">Enter Any of the 12 Worlds</h2>
              <div className="drawer-subline">Fly to orbit or descend directly onto each planet&apos;s surface</div>
            </div>
            <button
              type="button"
              id="btn-worlds-close"
              className="drawer-close-btn"
              onClick={() => setWorldsOpen(false)}
              aria-label="Close planets list"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="worlds-grid">
              {ZODIAC_SIGNS.map((s) => {
                const realm = PLANETARY_REALMS[s.index];
                const isHere = isInsidePlanet && activeRealm.signIndex === s.index;
                const roleTag =
                  s.index === arch.core.index
                    ? 'Your Inner Engine'
                    : s.index === arch.exterior.index
                      ? 'Your Outward Style'
                      : s.index === arch.internals[0].index || s.index === arch.internals[1].index
                        ? 'Your Balance Scale'
                        : s.element;
                return (
                  <div key={s.name} className={`world-atlas-card ${isHere ? 'is-current' : ''}`}>
                    <div className="world-atlas-head">
                      <span
                        className="world-atlas-dot"
                        style={{ backgroundColor: s.visual.secondaryColor }}
                      />
                      <div>
                        <strong>
                          {s.glyph}{'\uFE0E'} {s.name} · {s.rulingPlanet}
                        </strong>
                        <small>{s.planetSubtitle}</small>
                      </div>
                      <span className="world-atlas-role">{roleTag}</span>
                    </div>
                    <p className="world-atlas-desc">{realm.realmTitle}</p>
                    <div className="world-atlas-actions">
                      <button
                        type="button"
                        id={`btn-enter-planet-${s.index}`}
                        className="dock-chip is-active"
                        onClick={() => {
                          setWorldsOpen(false);
                          if (!isHere) enterPlanet(s.index);
                        }}
                      >
                        {isHere ? 'Back to this world' : `Enter ${s.rulingPlanet} →`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      )}

      {/* AVATAR STUDIO SHEET */}
      <AvatarAtelierSheet />

      {/* CHAPTER 5: Scrollable Personal Reading Sheet */}
      {showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen && !worldsOpen && storyStep === 5 && (
        <aside
          className="story-reading-sheet hud-interactive"
          hidden={hideHud}
          role="region"
          aria-label="Living Your Archetype Reading"
        >
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow">Chapter 5 of 5 · Living Your Archetype</div>
              <div className="drawer-title-row">
                <span
                  className="drawer-glyph"
                  style={{ color: arch.exterior.visual.secondaryColor }}
                >
                  {arch.exterior.glyph}{'\uFE0E'}
                </span>
                <h2 className="drawer-title">{arch.exterior.name} Archetype</h2>
              </div>
              <div className="drawer-subline">
                {arch.core.name} ({arch.core.rulingPlanet}) Engine · {arch.exterior.rulingPlanet} Style
              </div>
            </div>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={() => setStoryStep(4)}
              aria-label="Back to whole map"
              title="Back to Chapter 4"
            >
              <ArrowLeft size={16} />
            </button>
          </div>

          <div className="drawer-scroll">
            <div className="drawer-section-stack">
              <section className="manual-block">
                <div className="block-label">Governing Principle</div>
                <blockquote className="directive-quote">“{manual.governingDirective}”</blockquote>
                <div className="sells-pill-row">
                  <span className="block-label">What You Naturally Bring</span>
                  <div className="sells-headline">{arch.exterior.sells}</div>
                  <div className="sells-sub">“{arch.exterior.proposition}”</div>
                </div>
              </section>

              <section className="manual-block">
                <div className="block-label">How Your 4 Parts Work Together</div>
                <ol className="sequence-list">
                  {manual.operatingSequence.map((step, i) => (
                    <li key={`${step.signName}-${i}`} className="sequence-item">
                      <span className="seq-index">0{i + 1}</span>
                      <div className="seq-body">
                        <div className="seq-head">
                          <strong>{step.signName}</strong> — {step.verb}
                          <span className="seq-role">{step.role}</span>
                        </div>
                        <p className="seq-copy">{step.instruction}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="manual-block">
                <div className="block-label">Growth Path</div>
                <div className="contrast-table">
                  <div className="contrast-head">
                    <span>When Unbalanced</span>
                    <span>When Developed</span>
                  </div>
                  {manual.masteryMatrix.map((row, idx) => (
                    <div key={idx} className="contrast-row">
                      <span className="contrast-weak">{row.underdeveloped}</span>
                      <span className="contrast-strong">{row.developed}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="manual-block">
                <div className="block-label risk-label">
                  <ShieldAlert size={13} />
                  <span>Blind Spot to Watch · {manual.centralRisk.name}</span>
                </div>
                <p className="block-copy">{manual.centralRisk.mechanism}</p>
                <ul className="counterweight-list">
                  {manual.centralRisk.counterweights.map((cw) => (
                    <li key={cw}>{cw}</li>
                  ))}
                </ul>
              </section>

              <section className="manual-block">
                <div className="block-label">Practical Guidance by Moment</div>
                <label className="field-group" style={{ marginBottom: 10 }}>
                  <span className="field-label">Choose a real-life moment</span>
                  <select
                    id="select-situation"
                    className="field-select"
                    value={activeSituation}
                    onChange={(e) => setActiveSituation(e.target.value as SituationId)}
                  >
                    {SITUATIONS.map((sit) => (
                      <option key={sit.id} value={sit.id}>
                        {sit.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="protocol-card" style={{ paddingTop: 4, borderTop: 'none' }}>
                  <h3 className="protocol-headline">{protocol.headline}</h3>
                  <div className="protocol-step">
                    <span className="protocol-tag">01 · Lead With {arch.exterior.name}</span>
                    <p>{protocol.leadWith}</p>
                  </div>
                  <div className="protocol-step">
                    <span className="protocol-tag">02 · Check Your Inner Engine &amp; Balance</span>
                    <p>{protocol.internalCheck}</p>
                  </div>
                  <div className="protocol-step is-boundary">
                    <span className="protocol-tag">03 · Clear Boundary</span>
                    <p>{protocol.hardBoundary}</p>
                  </div>
                  <div className="protocol-step is-close">
                    <span className="protocol-tag">04 · Best Next Move</span>
                    <p>{protocol.closingDirective}</p>
                  </div>
                </div>
              </section>

              <section className="manual-block">
                <div className="block-label">Work &amp; Natural Edge</div>
                <p className="block-copy">{manual.commercialSpecialization}</p>
                <p className="block-copy" style={{ marginTop: 6 }}>
                  {manual.businessOrientationNote}
                </p>
              </section>

              <section className="manual-block story-compare-cta-box">
                <div className="block-label">Curious About Someone Else?</div>
                <p className="block-copy">
                  Enter a partner, friend, or teammate&apos;s birthday to see how your two four-part
                  archetypes connect across the cosmos.
                </p>
                <button
                  type="button"
                  id="btn-reading-compare"
                  className="lens-btn is-primary"
                  style={{ marginTop: 8 }}
                  onClick={openCompare}
                >
                  <Users size={14} />
                  <span>Compare With Someone</span>
                </button>
              </section>

              <section className="manual-block">
                <button
                  type="button"
                  className="story-ref-toggle"
                  onClick={() => setRefExpanded((v) => !v)}
                  aria-expanded={refExpanded}
                >
                  <span>How all 12 signs &amp; ruling planets follow the +4 rule</span>
                  <ChevronDown
                    size={14}
                    style={{
                      transform: refExpanded ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {refExpanded && (
                  <div className="story-ref-list">
                    {ZODIAC_SIGNS.map((coreSign) => {
                      const mapped = getArchetypeByCore(coreSign.index);
                      const isMine = mapped.exterior.index === activeExteriorIndex;
                      return (
                        <div
                          key={coreSign.name}
                          className={`story-ref-row ${isMine ? 'is-mine' : ''}`}
                        >
                          <span>
                            {coreSign.glyph}{'\uFE0E'} {coreSign.name} ({coreSign.rulingPlanet}) →{' '}
                            <strong>
                              {mapped.exterior.glyph}{'\uFE0E'} {mapped.exterior.name}
                            </strong>
                          </span>
                          <span className="story-ref-gift">{mapped.exterior.sells}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="provenance-foot">
                <Info size={13} />
                <span>
                  ASTRAL IV is a custom symbolic four-sign model for reflection—not a clinical
                  personality test. Real decisions should always rest on real-world evidence and
                  character.
                </span>
              </div>
              <button type="button" className="lens-btn" onClick={() => setStoryStep(1)}>
                <RotateCw size={14} aria-hidden="true" />
                Replay reading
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
          aria-label="Compare With Someone"
        >
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow">1-on-1 Connection</div>
              <h2 className="drawer-title">Compare With Someone</h2>
              <div className="drawer-subline">
                Your Anchor: {arch.exterior.glyph}{'\uFE0E'} {arch.exterior.name} ({arch.core.name}{' '}
                Engine)
              </div>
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
                    Enter a partner, friend, family member, or colleague&apos;s birthday to light up
                    the bridge between your two four-part maps—and summon their companion avatar in
                    flight and inside every planet.
                  </p>

                  <label className="field-group" style={{ marginBottom: 10 }}>
                    <span className="field-label">Their First Name (Optional)</span>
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
                      <span className="field-label">Birth Month</span>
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
                    <span>See Our Connection</span>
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
                          {dualAnalysis.self.exterior.glyph}{'\uFE0E'}{' '}
                          {dualAnalysis.self.exterior.name}
                        </strong>
                        <small>{dualAnalysis.self.exterior.sells}</small>
                      </div>
                      <span className="compare-pair-amp">↔</span>
                      <div>
                        <span className="story-hl-label">{comparePerson.name}</span>
                        <strong>
                          {dualAnalysis.other.exterior.glyph}{'\uFE0E'}{' '}
                          {dualAnalysis.other.exterior.name}
                        </strong>
                        <small>{dualAnalysis.other.exterior.sells}</small>
                      </div>
                    </div>
                  </section>

                  <section className="manual-block">
                    <div className="block-label">How You Show Up Together</div>
                    <p className="block-copy">{dualAnalysis.commercialComplement}</p>
                    <p className="block-copy" style={{ marginTop: 6 }}>
                      {dualAnalysis.modalityNote}
                    </p>
                  </section>

                  {dualAnalysis.exactCrossEchoes.length > 0 && (
                    <section className="manual-block">
                      <div className="block-label">Where Your Maps Directly Meet</div>
                      <ul className="counterweight-list">
                        {dualAnalysis.exactCrossEchoes.map((echo) => (
                          <li key={echo}>{echo}</li>
                        ))}
                      </ul>
                    </section>
                  )}

                  <section className="manual-block">
                    <div className="block-label">How to Connect Best</div>
                    <div className="protocol-step" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Natural Strength</span>
                      <p>{dualAnalysis.protocol.leverage}</p>
                    </div>
                    <div className="protocol-step is-boundary" style={{ marginBottom: 8 }}>
                      <span className="protocol-tag">Watch Out For</span>
                      <p>{dualAnalysis.protocol.watchpoint}</p>
                    </div>
                    <div className="protocol-step is-close">
                      <span className="protocol-tag">Working Rhythm</span>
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
                    Compare Someone Else
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* BOTTOM 5-CHAPTER PROGRESS BAR (Space Mode) */}
      {!hideHud && showStoryChrome && !isInsidePlanet && !compareOpen && !atelierOpen && !worldsOpen && (
        <nav className="story-progress-bar hud-interactive" aria-label="Reading chapters" inert={Boolean(realmTransition)}>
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
                onClick={() => setStoryStep(ch.step)}
              >
                {ch.short}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
