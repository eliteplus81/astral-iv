import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../config/app';
import { ZODIAC_SIGNS } from '../framework/zodiac';
import { flightRigState } from '../avatar/EtherealAvatar';
import type { AvatarEmoteId } from '../avatar/humanKinematics';
import { useUniverseStore } from '../store/useUniverseStore';
import { clearTouchFlightInput, touchFlightInput } from './flightInput';
import { PLANETARY_REALMS, samplePlanetTerrainHeight } from './planetary/planetaryTerrain';

const _forward = new THREE.Vector3();
const _inputRight = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _moveDir = new THREE.Vector3();
const _desiredCam = new THREE.Vector3();
const _lookAtPt = new THREE.Vector3();
const _planetPos = new THREE.Vector3();
const _destPos = new THREE.Vector3();
const _travelPos = new THREE.Vector3();

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function computeSunlitVantage(planetIndex: number, outDest: THREE.Vector3, outPlanet: THREE.Vector3) {
  const s = ZODIAC_SIGNS[planetIndex];
  const scaleMult = useUniverseStore.getState().cosmos.planetScale === 'grand' ? 1.18 : 1.0;
  const r = s.visual.radius * scaleMult;
  outPlanet.set(...s.position);
  const radOut = outPlanet.clone().setY(0).normalize();
  const tang = new THREE.Vector3(-radOut.z, 0, radOut.x);
  // Inward-tangential 44° sunlit gibbous vantage at true orbital altitude:
  // frames the colossal curved planet & crisp crescent terminator towering over the 1.75 m Traveler,
  // clearing planetary rings (Saturn Cassini / Uranus vertical) and solar corona cleanly.
  const vDir = radOut.multiplyScalar(-0.72).addScaledVector(tang, 0.69).normalize();
  const standOffMult =
    s.visual.ringStyle === 'saturnCassini'
      ? 3.35
      : s.visual.ringStyle === 'uranusVertical' || s.visual.isStar
        ? 2.85
        : 2.52;
  const standOff = r * standOffMult;
  outDest.copy(outPlanet).addScaledVector(vDir, standOff).add(new THREE.Vector3(0, r * 0.14, 0));
}

const EMOTE_HOTKEYS: Record<string, AvatarEmoteId> = {
  Digit1: 'wave',
  Digit2: 'wonder',
  Digit3: 'meditate',
  Digit4: 'soar',
  Digit5: 'inspect',
};

function jumpFromSurface(signIndex: number) {
  if (!flightRigState.grounded) return;
  const gravity = PLANETARY_REALMS[signIndex].gravityG;
  flightRigState.velocity.y = 7.4 + (1 - gravity) * 2.4;
  flightRigState.grounded = false;
}

/**
 * Full 6-DOF Space Flight, Planetary Surface Locomotion & 360° Interactive Orbit Controller
 * - Guided chapter travel with optional manual flight
 * - Free 360° pointer drag orbit + scroll zoom + Portrait/Chase/Cinematic camera presets (inspect avatar face & expressions!)
 * - Automatic atmospheric planetary entry when flying into any of the 12 consensus planets (or pressing E)
 * - Grounded bipedal walk/run/jump + seamless takeoff into 3D aerial flight inside every planet
 */
export function TpsFlightController() {
  const { camera, gl } = useThree();

  const keysRef = useRef<Set<string>>(new Set());
  const dragRef = useRef({ pointerId: null as number | null, lastX: 0, lastY: 0, userDragged: false });
  const manualOrbit = useRef<{ yaw: number; targetYaw: number | null } | null>(null);
  const prevCameraModeRef = useRef<string>('');
  const previousDestination = useRef<ReturnType<typeof useUniverseStore.getState>['autopilotDestination']>(null);
  const prevRealmKeyRef = useRef<string>('space');
  const prevPresetRef = useRef<string>('chase');
  const prevEmoteRef = useRef<AvatarEmoteId>('none');
  const prevBarrelNonceRef = useRef<number>(0);
  const lastSpaceTapRef = useRef<number>(0);
  const entryCooldownRef = useRef<number>(0);
  const previousReducedMotion = useRef(false);
  const guidedApproach = useRef(false);
  const wasFlyingOnPlanet = useRef(false);
  const orbitTravel = useRef({ start: new THREE.Vector3(), control: new THREE.Vector3(), elapsed: 0, duration: 1 });
  const cameraMotion = useRef(0);
  const cameraFocus = useRef(new THREE.Vector3());

  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const activeRealm = useUniverseStore((s) => s.activeRealm);
  const autopilotDestination = useUniverseStore((s) => s.autopilotDestination);
  const journeyStationIndex = useUniverseStore((s) => s.journeyStationIndex);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const cameraPreset = useUniverseStore((s) => s.cameraPreset);
  const activeEmote = useUniverseStore((s) => s.activeEmote);
  const barrelRollNonce = useUniverseStore((s) => s.barrelRollNonce);
  const planetFlightMode = useUniverseStore((s) => s.planetFlightMode);
  const manualFlight = useUniverseStore((s) => s.manualFlight);
  const realmTransition = useUniverseStore((s) => s.realmTransition);
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const planetaryApproach = useUniverseStore((s) => s.planetaryApproach);
  const controlsPaused = useUniverseStore(
    (s) => s.arrivalOpen || s.compareOpen || s.atlasOpen,
  );
  const clearAutopilot = useUniverseStore((s) => s.clearAutopilot);
  const clearPlanetaryApproach = useUniverseStore((s) => s.clearPlanetaryApproach);
  const openNpcDialogue = useUniverseStore((s) => s.openNpcDialogue);
  const recoverOriginArtifact = useUniverseStore((s) => s.recoverOriginArtifact);

  // Sync keyboard, pointer-drag 360° orbit, and scroll zoom
  useEffect(() => {
    const dom = gl.domElement;

    const isTextInputFocused = () => {
      const el = document.activeElement;
      return el !== null && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTextInputFocused()) return;
      const st = useUniverseStore.getState();
      if (st.arrivalOpen || st.compareOpen || st.atlasOpen || st.atelierOpen || st.realmTransition) return;
      if (document.querySelector('dialog[open]')) return;
      if (!st.manualFlight) return;

      const code = e.code;
      if (code === 'Space' && e.target instanceof HTMLElement && e.target.closest('button, a, [role="button"]')) {
        return;
      }
      const inAvatarMode = st.cameraMode === 'flight' || st.activeRealm.kind === 'planet';

      // Emote hotkeys 1-5
      if (inAvatarMode && EMOTE_HOTKEYS[code]) {
        st.setActiveEmote(EMOTE_HOTKEYS[code]);
        return;
      }

      // Cycle camera angle (Chase -> Portrait -> Cinematic)
      if (inAvatarMode && code === 'KeyV' && !e.repeat) {
        const next =
          st.cameraPreset === 'chase'
            ? 'portrait'
            : st.cameraPreset === 'portrait'
              ? 'cinematic'
              : 'chase';
        st.setCameraPreset(next);
        dragRef.current.userDragged = false;
        return;
      }

      // Barrel roll flourish
      if (inAvatarMode && code === 'KeyQ' && !e.repeat) {
        st.triggerBarrelRoll();
        return;
      }

      // Toggle walk / aerial flight inside a planet
      if (st.activeRealm.kind === 'planet' && code === 'KeyF' && !e.repeat) {
        st.setPlanetFlightMode(!st.planetFlightMode);
        return;
      }

      // Double-tap Space inside planet to take off into flight!
      if (st.activeRealm.kind === 'planet' && code === 'Space' && !e.repeat) {
        const now = performance.now();
        if (!st.planetFlightMode && !flightRigState.grounded && now - lastSpaceTapRef.current < 380) {
          st.setPlanetFlightMode(true);
          flightRigState.velocity.y = 8.0;
        } else if (!st.planetFlightMode) jumpFromSurface(st.activeRealm.signIndex);
        lastSpaceTapRef.current = now;
      }

      // Enter nearby planet (in space) OR Exit to space (inside planet with R)
      if (code === 'KeyE' && !e.repeat && st.cameraMode === 'flight') {
        if (st.activeRealm.kind === 'space' && st.nearbyPlanetIndex !== null) {
          st.enterPlanet(st.nearbyPlanetIndex);
          return;
        }
      }
      if (code === 'KeyR' && !e.repeat && st.activeRealm.kind === 'planet') {
        st.exitPlanetToOrbit();
        return;
      }

      keysRef.current.add(code);
      if (
        inAvatarMode &&
        (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight')
      ) {
        e.preventDefault();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const onBlur = () => {
      keysRef.current.clear();
      dragRef.current.pointerId = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const st = useUniverseStore.getState();
      if (st.arrivalOpen || st.compareOpen || st.atlasOpen || st.realmTransition) return;
      if (st.cameraMode !== 'flight' && st.cameraMode !== 'atelier' && st.activeRealm.kind !== 'planet') return;
      if (dragRef.current.pointerId !== null || (e.button !== 0 && e.button !== 2)) return;
      dragRef.current.pointerId = e.pointerId;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragRef.current.pointerId !== e.pointerId) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) {
        dragRef.current.userDragged = true;
      }
      const orbit = manualOrbit.current;
      if (orbit) {
        orbit.yaw = wrapAngle(orbit.yaw - dx * 0.0065);
        orbit.targetYaw = null;
      } else {
        flightRigState.camOrbitYaw = wrapAngle(flightRigState.camOrbitYaw - dx * 0.0065);
      }
      flightRigState.camOrbitPitch = THREE.MathUtils.clamp(
        flightRigState.camOrbitPitch + dy * 0.0055,
        -0.78,
        1.08,
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragRef.current.pointerId === e.pointerId) dragRef.current.pointerId = null;
    };

    const onWheel = (e: WheelEvent) => {
      const st = useUniverseStore.getState();
      if (st.arrivalOpen || st.compareOpen || st.atlasOpen || st.realmTransition) return;
      if (st.cameraMode !== 'flight' && st.cameraMode !== 'atelier' && st.activeRealm.kind !== 'planet') return;
      const minD = st.cameraMode === 'atelier' ? 1.8 : 2.1;
      const maxD = st.cameraMode === 'atelier' ? 5.2 : 16.5;
      flightRigState.camDistance = THREE.MathUtils.clamp(
        flightRigState.camDistance + e.deltaY * 0.0045,
        minD,
        maxD,
      );
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    if (controlsPaused) {
      keysRef.current.clear();
      dragRef.current.pointerId = null;
      clearTouchFlightInput();
      return;
    }
    const dt = Math.min(delta, 0.05);
    const inPlanet = activeRealm.kind === 'planet';

    // Atmospheric entry dive / orbital ascent camera feel during realm transitions (preserving exact store timers)
    if (realmTransition) {
      keysRef.current.clear();
      dragRef.current.pointerId = null;
      clearTouchFlightInput();
      if (!reducedMotion) {
        if (realmTransition.phase === 'entering' && !inPlanet) {
          const targetSign = ZODIAC_SIGNS[realmTransition.signIndex];
          _planetPos.set(...targetSign.position);
          _travelPos.copy(_planetPos).sub(flightRigState.position);
          const distToCenter = _travelPos.length();
          if (distToCenter > targetSign.visual.radius * 0.5) {
            const diveSpeed = Math.max(22, (distToCenter - targetSign.visual.radius) * 1.6);
            _travelPos.divideScalar(distToCenter);
            flightRigState.position.addScaledVector(_travelPos, dt * diveSpeed);
            camera.position.addScaledVector(_travelPos, dt * (diveSpeed * 1.04));
          }
          camera.lookAt(_planetPos);
        } else if (realmTransition.phase === 'exiting' && inPlanet) {
          flightRigState.position.y += dt * 4.8;
          camera.position.addScaledVector(_up, dt * 5.2);
          _lookAtPt.copy(flightRigState.position).add(new THREE.Vector3(0, 6.5, -18));
          camera.lookAt(_lookAtPt);
        }
      }
      return;
    }

    if (!manualFlight) {
      manualOrbit.current = null;
      keysRef.current.clear();
      clearTouchFlightInput();
    }
    const active = cameraMode === 'flight' || cameraMode === 'atelier' || inPlanet;
    const enteredFlight = prevCameraModeRef.current !== 'flight' &&
      prevCameraModeRef.current !== 'atelier' && cameraMode === 'flight';
    const enteredAtelier = prevCameraModeRef.current !== 'atelier' && cameraMode === 'atelier';
    prevCameraModeRef.current = cameraMode;

    if (!active) return;
    if (!reducedMotion) cameraMotion.current += dt;

    if (entryCooldownRef.current > 0) {
      entryCooldownRef.current = Math.max(0, entryCooldownRef.current - dt);
    }

    // Sync active emote timer
    if (activeEmote !== prevEmoteRef.current) {
      prevEmoteRef.current = activeEmote;
      flightRigState.emote = activeEmote;
      flightRigState.emoteTime = 0;
    } else if (flightRigState.emote !== 'none') {
      flightRigState.emoteTime += dt;
    }

    // Trigger barrel roll animation
    if (barrelRollNonce !== prevBarrelNonceRef.current) {
      prevBarrelNonceRef.current = barrelRollNonce;
      flightRigState.barrelRollVel = Math.PI * 3.4;
    }
    if (Math.abs(flightRigState.barrelRollVel) > 0.05 || Math.abs(flightRigState.barrelRoll) > 0.01) {
      flightRigState.barrelRoll += flightRigState.barrelRollVel * dt;
      flightRigState.barrelRollVel *= Math.exp(-dt * 2.8);
      if (flightRigState.barrelRoll >= Math.PI * 2) {
        flightRigState.barrelRoll = 0;
        flightRigState.barrelRollVel = 0;
      }
    }

    // Handle realm switch (entering or leaving a planet!)
    const realmKey = inPlanet ? `planet:${activeRealm.signIndex}` : 'space';
    const switchedRealm = realmKey !== prevRealmKeyRef.current;
    prevRealmKeyRef.current = realmKey;

    if (switchedRealm) {
      manualOrbit.current = null;
      wasFlyingOnPlanet.current = false;
      dragRef.current.userDragged = false;
      entryCooldownRef.current = 2.0;
      if (inPlanet) {
        const gY = samplePlanetTerrainHeight(activeRealm.signIndex, 0, 12);
        flightRigState.position.set(0, gY + 1.02, 12);
        flightRigState.velocity.set(0, 0, 0);
        flightRigState.yaw = 0; // Face toward central planetary landmark & horizon (-Z)
        flightRigState.prevYaw = 0;
        flightRigState.pitch = 0;
        flightRigState.bankRoll = 0;
        flightRigState.glideBlend = 0;
        flightRigState.grounded = true;
        flightRigState.camOrbitYaw = 0.14;
        flightRigState.camOrbitPitch = reducedMotion ? -0.03 : 0.12;
        flightRigState.camDistance = reducedMotion ? 4.6 : 5.3;
        guidedApproach.current = !reducedMotion && !manualFlight;
      } else {
        guidedApproach.current = false;
        // Exited back to space right outside that planet
        const idx = journeyStationIndex;
        computeSunlitVantage(idx, _destPos, _planetPos);
        flightRigState.position.copy(_destPos);
        const faceDir = _planetPos.clone().sub(flightRigState.position).normalize();
        flightRigState.yaw = Math.atan2(-faceDir.x, -faceDir.z);
        flightRigState.prevYaw = flightRigState.yaw;
        flightRigState.pitch = Math.asin(THREE.MathUtils.clamp(faceDir.y, -0.65, 0.65));
        flightRigState.velocity.set(0, 0, 0);
        flightRigState.grounded = false;
        flightRigState.camOrbitYaw = 0;
        flightRigState.camOrbitPitch = 0.14;
        flightRigState.camDistance = 5.0;
      }
    }

    camera.getWorldDirection(_forward);
    if (manualFlight && !manualOrbit.current) {
      const yaw = switchedRealm || enteredFlight
        ? flightRigState.yaw + flightRigState.camOrbitYaw
        : Math.atan2(-_forward.x, -_forward.z);
      if (!switchedRealm && !enteredFlight) {
        flightRigState.camOrbitPitch = THREE.MathUtils.clamp(-Math.asin(_forward.y), -0.78, 1.08);
      }
      manualOrbit.current = { yaw, targetYaw: null };
    }
    const orbit = manualOrbit.current;

    // A preset is an explicit camera move. Avatar turns never steer a manual camera.
    const presetChanged = cameraPreset !== prevPresetRef.current;
    if (presetChanged) {
      prevPresetRef.current = cameraPreset;
      dragRef.current.userDragged = false;
    }

    if (!dragRef.current.userDragged && (!orbit || presetChanged || orbit.targetYaw !== null)) {
      const targetYaw =
        cameraMode === 'atelier' || cameraPreset === 'portrait'
          ? Math.PI - 0.24
          : cameraPreset === 'cinematic'
            ? 1.12
            : manualFlight || reducedMotion ? 0 : Math.sin(cameraMotion.current * 0.6) * 0.18;
      const targetPitch =
        cameraMode === 'atelier' || cameraPreset === 'portrait'
          ? 0.08
          : cameraPreset === 'cinematic'
            ? 0.06
            : inPlanet
              ? -0.02
              : 0.12;
      const targetDist =
        cameraMode === 'atelier'
          ? 2.45
          : cameraPreset === 'portrait'
            ? 2.65
            : cameraPreset === 'cinematic'
              ? 4.4
              : inPlanet
                ? 4.5
                : 5.0;
      const k = 1 - Math.exp(-dt * 7.0);
      if (orbit) {
        if (presetChanged) orbit.targetYaw = wrapAngle(flightRigState.yaw + targetYaw);
        if (orbit.targetYaw !== null) {
          const remaining = wrapAngle(orbit.targetYaw - orbit.yaw);
          orbit.yaw = wrapAngle(orbit.yaw + remaining * k);
          if (Math.abs(remaining) < 0.003 && Math.abs(targetPitch - flightRigState.camOrbitPitch) < 0.003
            && Math.abs(targetDist - flightRigState.camDistance) < 0.015) orbit.targetYaw = null;
        }
      } else {
        flightRigState.camOrbitYaw = wrapAngle(
          flightRigState.camOrbitYaw + wrapAngle(targetYaw - flightRigState.camOrbitYaw) * k,
        );
      }
      flightRigState.camOrbitPitch = THREE.MathUtils.lerp(flightRigState.camOrbitPitch, targetPitch, k);
      flightRigState.camDistance = THREE.MathUtils.lerp(flightRigState.camDistance, targetDist, k);
    }

    // Read directional inputs from the optional keyboard and touch controls.
    const keys = keysRef.current;
    const touch = touchFlightInput.held;
    let inFwd = touchFlightInput.forward;
    let inStrafe = touchFlightInput.strafe;
    let inVert = Number(touch.has('up')) - Number(touch.has('down'));
    if (keys.has('KeyW') || keys.has('ArrowUp')) inFwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) inFwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) inStrafe += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) inStrafe -= 1;
    if (keys.has('Space')) inVert += 1;
    if (keys.has('KeyC') || keys.has('ControlLeft') || keys.has('ControlRight')) inVert -= 1;
    const isBoost = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.has('boost');
    if (touchFlightInput.jumpRequested) {
      if (activeRealm.kind === 'planet' && !planetFlightMode) jumpFromSurface(activeRealm.signIndex);
      touchFlightInput.jumpRequested = false;
    }
    const hasManualInput = Math.abs(inFwd) > 0.02 || Math.abs(inStrafe) > 0.02 || Math.abs(inVert) > 0.02;

    // Read the rendered view, including pitch and terrain clearance. Walking
    // uses its ground projection, while flight follows the camera sightline.
    _inputRight.crossVectors(_forward, _up).normalize();
    const walking = inPlanet && !planetFlightMode;
    if (walking) _forward.setY(0).normalize();
    _moveDir.copy(_forward).multiplyScalar(inFwd).addScaledVector(_inputRight, inStrafe);
    if (!walking) _moveDir.addScaledVector(_up, inVert * 0.85);
    _moveDir.multiplyScalar(1 / Math.max(1, _moveDir.length()));

    if (manualFlight || reducedMotion) guidedApproach.current = false;
    if (hasManualInput && cameraMode === 'flight') {
      // Gently release sitting/standing emotes when actively flying/walking (keep wave & soar!)
      if (flightRigState.emote === 'meditate' || flightRigState.emote === 'inspect' || flightRigState.emote === 'wonder') {
        useUniverseStore.getState().setActiveEmote('none');
      }
    }

    // =========================================================================
    // MODE A: AVATAR STUDIO (ATELIER) — Crisp Front-3/4 Studio Portrait
    // =========================================================================
    if (cameraMode === 'atelier') {
      if (enteredAtelier) {
        dragRef.current.userDragged = false;
        manualOrbit.current = null;
        if (!inPlanet) {
          computeSunlitVantage(journeyStationIndex, _destPos, _planetPos);
          // Ensure the Traveler is positioned cleanly in sunlit orbital space (not at default origin or obscured by a giant planet)
          const pRadius = ZODIAC_SIGNS[journeyStationIndex].visual.radius;
          const distFromPlanet = flightRigState.position.distanceTo(_planetPos);
          if (flightRigState.position.length() < 260 || distFromPlanet < pRadius * 1.65) {
            flightRigState.position.copy(_destPos);
          }
          const faceDir = _planetPos.clone().sub(flightRigState.position).normalize();
          flightRigState.yaw = Math.atan2(-faceDir.x, -faceDir.z);
          flightRigState.prevYaw = flightRigState.yaw;
        }
        flightRigState.camOrbitYaw = Math.PI - 0.24;
        flightRigState.camOrbitPitch = 0.08;
        flightRigState.camDistance = 2.45;
      }
      flightRigState.velocity.set(0, 0, 0);
      flightRigState.speed = 0;
      flightRigState.glideBlend = 0;
      flightRigState.boostAmount = 0;
      flightRigState.yawVel = 0;
      flightRigState.vertVel = 0;
      flightRigState.gazeYaw = 0;
      flightRigState.gazePitch = 0;
      const orbitWorldYaw = flightRigState.yaw + flightRigState.camOrbitYaw;
      const dist = flightRigState.camDistance;
      const cp = Math.cos(flightRigState.camOrbitPitch);
      const sp = Math.sin(flightRigState.camOrbitPitch);
      const isDesktop = window.innerWidth >= 860;
      _desiredCam.set(
        flightRigState.position.x + Math.sin(orbitWorldYaw) * cp * dist,
        flightRigState.position.y + 0.35 + sp * dist,
        flightRigState.position.z + Math.cos(orbitWorldYaw) * cp * dist,
      );
      _right.set(Math.cos(orbitWorldYaw), 0, -Math.sin(orbitWorldYaw));
      // Offset camera to camera-right (+_right) so avatar frames cleanly in the open LEFT half beside the right-hand Studio drawer!
      if (isDesktop) {
        _desiredCam.addScaledVector(_right, 0.66);
      }
      if (enteredAtelier || reducedMotion || camera.position.distanceTo(_desiredCam) > 20) {
        camera.position.copy(_desiredCam);
      } else {
        camera.position.lerp(_desiredCam, 1 - Math.exp(-dt * 9.0));
      }
      _lookAtPt.copy(flightRigState.position).add(new THREE.Vector3(0, isDesktop ? 0.22 : -0.55, 0));
      if (isDesktop) _lookAtPt.addScaledVector(_right, 0.66);
      camera.lookAt(_lookAtPt);
      return;
    }

    // =========================================================================
    // MODE B: INSIDE ANY OF THE 12 CONSENSUS PLANETS (WALK + RUN + JUMP + FLY!)
    // =========================================================================
    if (inPlanet) {
      const signIndex = activeRealm.signIndex;
      const realm = PLANETARY_REALMS[signIndex];

      const footOffset = 0.92; // MakeHuman body bbox min Y = -0.90
      const groundY = samplePlanetTerrainHeight(
        signIndex,
        flightRigState.position.x,
        flightRigState.position.z,
        flightRigState.position.y - footOffset,
      );

      // If walking off the edge of a floating cloud/solar sanctuary platform, launch effortlessly into flight!
      if (realm.isFloatingDeck && !planetFlightMode && groundY < -5) {
        useUniverseStore.getState().setPlanetFlightMode(true);
      }

      if (planetFlightMode) {
        // Full 3D atmospheric flight inside the planet!
        if (!wasFlyingOnPlanet.current && flightRigState.grounded) {
          flightRigState.velocity.y = Math.max(flightRigState.velocity.y, 7.5);
        }
        flightRigState.grounded = false;
        const maxSpeed = isBoost ? 28 : 15;
        _travelPos.copy(_moveDir).multiplyScalar(maxSpeed);
        flightRigState.velocity.lerp(_travelPos, 1 - Math.exp(-dt * (hasManualInput ? 9 : 5.5)));
        flightRigState.position.addScaledVector(flightRigState.velocity, dt);

        // Soft touchdown onto planetary surface/deck when descending near ground
        const newGroundY = samplePlanetTerrainHeight(
          signIndex,
          flightRigState.position.x,
          flightRigState.position.z,
          flightRigState.position.y - footOffset,
        );
        if (flightRigState.position.y <= newGroundY + footOffset + 0.08 && flightRigState.velocity.y <= 0.2) {
          flightRigState.position.y = newGroundY + footOffset;
          flightRigState.velocity.y = 0;
          flightRigState.grounded = true;
          useUniverseStore.getState().setPlanetFlightMode(false);
        }

        // Soar high past atmospheric ceiling -> automatically return to space orbit!
        if (flightRigState.position.y > 84 && entryCooldownRef.current <= 0) {
          useUniverseStore.getState().exitPlanetToOrbit();
        }
      } else {
        // Grounded bipedal walking / sprinting / jumping on planetary terrain!
        const walkMax = isBoost ? 11.8 : 6.4;
        let targetVx = _moveDir.x * walkMax;
        if (guidedApproach.current && flightRigState.position.z <= 4.3) guidedApproach.current = false;
        let targetVz = guidedApproach.current
          ? -Math.min(2.6, Math.max(0.6, flightRigState.position.z - 4))
          : _moveDir.z * walkMax;

        // Phase 1 One-Tap Guided Approach (`Go to Landmark` / `Approach Mara|Idris|Solene`)
        if (planetaryApproach && !hasManualInput) {
          guidedApproach.current = false;
          const dx = planetaryApproach.x - flightRigState.position.x;
          const dz = planetaryApproach.z - flightRigState.position.z;
          const dist = Math.hypot(dx, dz);
          const stopDist = planetaryApproach.kind === 'npc' ? 3.2 : 2.6;
          if (dist <= stopDist || reducedMotion) {
            if (reducedMotion && dist > stopDist) {
              const stepRatio = (dist - stopDist) / Math.max(0.01, dist);
              flightRigState.position.x += dx * stepRatio;
              flightRigState.position.z += dz * stepRatio;
            }
            const faceYaw = Math.atan2(-dx, -dz);
            flightRigState.yaw = faceYaw;
            targetVx = 0;
            targetVz = 0;
            const target = planetaryApproach;
            clearPlanetaryApproach();
            if (target.kind === 'npc' && target.npcId) {
              const ny = samplePlanetTerrainHeight(signIndex, target.x, target.z) + 0.92;
              openNpcDialogue(target.npcId, [target.x, ny, target.z]);
            } else if (target.kind === 'landmark') {
              recoverOriginArtifact();
            }
          } else {
            const spd = Math.min(5.2, Math.max(2.2, dist * 0.65));
            targetVx = (dx / dist) * spd;
            targetVz = (dz / dist) * spd;
            const faceYaw = Math.atan2(-dx, -dz);
            flightRigState.yaw = wrapAngle(
              flightRigState.yaw + wrapAngle(faceYaw - flightRigState.yaw) * (1 - Math.exp(-dt * 9)),
            );
          }
        } else if (planetaryApproach && hasManualInput) {
          clearPlanetaryApproach();
        }

        const walkBlend = 1 - Math.exp(-dt * 11);
        flightRigState.velocity.x = THREE.MathUtils.lerp(flightRigState.velocity.x, targetVx, walkBlend);
        flightRigState.velocity.z = THREE.MathUtils.lerp(flightRigState.velocity.z, targetVz, walkBlend);

        // Planet-authentic gravity (low floaty leaps on Moon & Pluto!)
        const grav = 14.5 * Math.max(0.28, realm.gravityG);
        if (!flightRigState.grounded) {
          flightRigState.velocity.y -= grav * dt;
        }

        flightRigState.position.addScaledVector(flightRigState.velocity, dt);
        const newGroundY = samplePlanetTerrainHeight(
          signIndex,
          flightRigState.position.x,
          flightRigState.position.z,
          flightRigState.position.y - footOffset,
        );
        if (flightRigState.position.y <= newGroundY + footOffset) {
          flightRigState.position.y = newGroundY + footOffset;
          flightRigState.velocity.y = 0;
          flightRigState.grounded = true;
        } else if (flightRigState.position.y > newGroundY + footOffset + 0.35) {
          flightRigState.grounded = false;
        }

        const horizSpd = Math.hypot(flightRigState.velocity.x, flightRigState.velocity.z);
        if (flightRigState.grounded && horizSpd > 0.15) {
          flightRigState.walkPhase += dt * horizSpd * 1.45;
        }
      }
      wasFlyingOnPlanet.current = planetFlightMode;

      // Soft horizontal exploration boundary inside planet
      const radFromCenter = Math.hypot(flightRigState.position.x, flightRigState.position.z);
      if (radFromCenter > 118) {
        const inv = 118 / radFromCenter;
        flightRigState.position.x *= inv;
        flightRigState.position.z *= inv;
      }
    } else {
      // =========================================================================
      // MODE C: DEEP SPACE 6-DOF FLIGHT + CHAPTER AUTOPILOT HANDOFF
      // =========================================================================
      const targetIdx =
        autopilotDestination?.kind === 'planet' ? autopilotDestination.index : journeyStationIndex;
      computeSunlitVantage(targetIdx, _destPos, _planetPos);

      const switchedTarget =
        (enteredFlight || previousDestination.current !== autopilotDestination || previousReducedMotion.current !== reducedMotion) &&
        autopilotDestination !== null;
      previousDestination.current = autopilotDestination;
      previousReducedMotion.current = reducedMotion;

      if (switchedTarget) {
        dragRef.current.userDragged = false;
        const targetRadius = ZODIAC_SIGNS[targetIdx].visual.radius;
        if (enteredFlight && !switchedRealm && !reducedMotion) {
          _travelPos.copy(_destPos).sub(_planetPos).normalize();
          flightRigState.position.copy(_destPos).addScaledVector(_travelPos, Math.max(24, targetRadius * 0.35));
        }
        const travel = orbitTravel.current;
        travel.start.copy(flightRigState.position);
        const distance = travel.start.distanceTo(_destPos);
        travel.control.copy(travel.start).lerp(_destPos, 0.5);
        travel.control.y += Math.min(820, distance * 0.16);
        travel.elapsed = 0;
        travel.duration = THREE.MathUtils.clamp(distance / 1400, 1.15, 3.0);
        flightRigState.velocity.set(0, 0, 0);
        if (reducedMotion) {
          flightRigState.position.copy(_destPos);
          flightRigState.glideBlend = 0;
        }
      }

      flightRigState.grounded = false;

      // Measure altitude to nearest world so free flight feels nimble near a planet's atmosphere
      // and scales smoothly up to interplanetary cruise speed across the 3,400 m solar ring.
      const planetScaleMult = useUniverseStore.getState().cosmos.planetScale === 'grand' ? 1.18 : 1.0;
      let nearestSurfAlt = Math.max(0, flightRigState.position.length() - UNIVERSE_SCALE.centralStarRadius);
      for (let i = 0; i < ZODIAC_SIGNS.length; i++) {
        const s = ZODIAC_SIGNS[i];
        const d = Math.hypot(
          flightRigState.position.x - s.position[0],
          flightRigState.position.y - s.position[1],
          flightRigState.position.z - s.position[2],
        );
        const alt = Math.max(0, d - s.visual.radius * planetScaleMult);
        if (alt < nearestSurfAlt) nearestSurfAlt = alt;
      }

      if (autopilotDestination) {
        const travel = orbitTravel.current;
        travel.elapsed = Math.min(travel.duration, travel.elapsed + Math.min(delta, 0.12));
        const progress = reducedMotion ? 1 : travel.elapsed / travel.duration;
        const t = progress * progress * (3 - 2 * progress);
        _travelPos.copy(travel.start).multiplyScalar((1 - t) ** 2)
          .addScaledVector(travel.control, 2 * t * (1 - t))
          .addScaledVector(_destPos, t * t);
        if (dt > 0) {
          flightRigState.velocity.copy(_travelPos).sub(flightRigState.position).multiplyScalar(1 / dt);
        }
        const toBody = _planetPos.clone().sub(flightRigState.position).normalize();
        const faceYaw = Math.atan2(-toBody.x, -toBody.z);
        const facePitch = Math.asin(THREE.MathUtils.clamp(toBody.y, -0.7, 0.7)) - 0.02;
        const facingBlend = reducedMotion ? 1 : Math.min(1, dt * 6);
        flightRigState.yaw = wrapAngle(flightRigState.yaw + wrapAngle(faceYaw - flightRigState.yaw) * facingBlend);
        flightRigState.pitch += (facePitch - flightRigState.pitch) * facingBlend;
        if (progress === 1) clearAutopilot();
      } else {
        // Free flight retains gentle glide with altitude-aware orbital & interplanetary cruise speed.
        const baseSpd = THREE.MathUtils.clamp(24 + nearestSurfAlt * 0.45, 24, 520);
        const maxSpd = isBoost ? Math.min(1150, baseSpd * 2.35) : baseSpd;
        _travelPos.copy(_moveDir).multiplyScalar(maxSpd);
        flightRigState.velocity.lerp(_travelPos, 1 - Math.exp(-dt * (hasManualInput ? 8.5 : 4.8)));
      }

      flightRigState.position.addScaledVector(flightRigState.velocity, dt);

      // Keep traveler inside the solar system bounds
      const maxSolarRadius = UNIVERSE_SCALE.ringRadius * 2.2;
      if (flightRigState.position.length() > maxSolarRadius) {
        flightRigState.position.setLength(maxSolarRadius);
      }

      // Continuous Proximity Detection for ALL 12 Consensus Planets + Automatic Atmospheric Entry!
      let closestIdx: number | null = null;
      let closestSurfDist = Infinity;
      let autoEnterIdx: number | null = null;
      for (let i = 0; i < ZODIAC_SIGNS.length; i++) {
        const s = ZODIAC_SIGNS[i];
        const rWorld = s.visual.radius * planetScaleMult;
        const dx = flightRigState.position.x - s.position[0];
        const dy = flightRigState.position.y - s.position[1];
        const dz = flightRigState.position.z - s.position[2];
        const d = Math.hypot(dx, dy, dz);
        const surfDist = d - rWorld;
        const promptSurfRadius = rWorld * 3.0 + 40;
        const entryRadius = rWorld * 1.18;
        if (surfDist < promptSurfRadius && surfDist < closestSurfDist) {
          closestSurfDist = surfDist;
          closestIdx = i;
        }
        if (d < entryRadius && manualFlight && entryCooldownRef.current <= 0) {
          autoEnterIdx = i;
        }
      }

      if (!manualFlight) {
        closestIdx = targetIdx;
      }

      const stNow = useUniverseStore.getState();
      if (stNow.nearbyPlanetIndex !== closestIdx) {
        stNow.setNearbyPlanet(closestIdx);
      }
      if (autoEnterIdx !== null && !stNow.realmTransition) {
        stNow.enterPlanet(autoEnterIdx);
        return;
      }
    }

    // =========================================================================
    // SHARED KINEMATICS SIGNALS (Velocity, Banking, Strafe, Swim Phase & Gaze)
    // =========================================================================
    if (orbit) {
      const horizontal = Math.hypot(_moveDir.x, _moveDir.z);
      if (horizontal > 0.04) {
        const yaw = Math.atan2(-_moveDir.x, -_moveDir.z);
        const turn = wrapAngle(yaw - flightRigState.yaw);
        flightRigState.yaw = wrapAngle(flightRigState.yaw + turn * (1 - Math.exp(-dt * 12)));
      }
      const pitch = walking ? 0 : Math.atan2(_moveDir.y, horizontal);
      flightRigState.pitch = THREE.MathUtils.lerp(flightRigState.pitch, THREE.MathUtils.clamp(pitch, -0.75, 0.75), 1 - Math.exp(-dt * 7));
      flightRigState.camOrbitYaw = wrapAngle(orbit.yaw - flightRigState.yaw);
    }
    flightRigState.speed = flightRigState.velocity.length();
    const fwdX = -Math.sin(flightRigState.yaw);
    const fwdZ = -Math.cos(flightRigState.yaw);
    const rgtX = Math.cos(flightRigState.yaw);
    const rgtZ = -Math.sin(flightRigState.yaw);
    flightRigState.forwardSpeed = flightRigState.velocity.x * fwdX + flightRigState.velocity.z * fwdZ;
    flightRigState.strafeSpeed = flightRigState.velocity.x * rgtX + flightRigState.velocity.z * rgtZ;

    const dYaw = wrapAngle(flightRigState.yaw - flightRigState.prevYaw);
    flightRigState.prevYaw = flightRigState.yaw;
    const instYawVel = dt > 1e-4 ? THREE.MathUtils.clamp(dYaw / dt, -4.0, 4.0) : 0;
    flightRigState.yawVel = THREE.MathUtils.lerp(flightRigState.yawVel, instYawVel, 1 - Math.exp(-dt * 8.0));
    flightRigState.vertVel = THREE.MathUtils.lerp(flightRigState.vertVel, flightRigState.velocity.y, 1 - Math.exp(-dt * 6.5));

    const tgtGlide = flightRigState.grounded
      ? 0
      : Math.min(1, Math.pow(Math.min(1, flightRigState.speed / 15), 0.78));
    flightRigState.glideBlend = THREE.MathUtils.lerp(flightRigState.glideBlend, tgtGlide, 1 - Math.exp(-dt * 5.2));
    if (!reducedMotion) {
      flightRigState.swimPhase += dt * (1.35 + flightRigState.glideBlend * 2.1);
    }
    flightRigState.bankRoll = THREE.MathUtils.lerp(
      flightRigState.bankRoll,
      THREE.MathUtils.clamp(flightRigState.yawVel * 0.20, -0.45, 0.45),
      1 - Math.exp(-dt * 6.5),
    );
    flightRigState.boostAmount = THREE.MathUtils.lerp(
      flightRigState.boostAmount,
      isBoost && flightRigState.speed > 10 && !flightRigState.grounded ? 1 : 0,
      1 - Math.exp(-dt * 6.0),
    );

    // Natural Human Gaze Tracking: make subtle eye contact when user orbits camera in front of avatar!
    const absOrbit = Math.abs(wrapAngle(flightRigState.camOrbitYaw));
    if (absOrbit > 1.75) {
      const lookBackYaw = wrapAngle(Math.PI - flightRigState.camOrbitYaw);
      flightRigState.gazeYaw = THREE.MathUtils.lerp(
        flightRigState.gazeYaw,
        THREE.MathUtils.clamp(lookBackYaw * 0.55, -0.48, 0.48),
        1 - Math.exp(-dt * 5.0),
      );
      flightRigState.gazePitch = THREE.MathUtils.lerp(
        flightRigState.gazePitch,
        THREE.MathUtils.clamp(flightRigState.camOrbitPitch * 0.45, -0.25, 0.25),
        1 - Math.exp(-dt * 5.0),
      );
    } else {
      flightRigState.gazeYaw = THREE.MathUtils.lerp(flightRigState.gazeYaw, 0, 1 - Math.exp(-dt * 4.0));
      flightRigState.gazePitch = THREE.MathUtils.lerp(flightRigState.gazePitch, 0, 1 - Math.exp(-dt * 4.0));
    }

    // Yield camera cleanly while CinematicDirector owns the shot (zero camera fight!)
    if (activeCinematic) {
      return;
    }

    // =========================================================================
    // CINEMATIC 360° ORBIT / CHASE / PORTRAIT CAMERA FRAMING
    // =========================================================================
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isPortraitScreen = aspect < 0.8;
    const isFrontPortrait = absOrbit > 1.75 || cameraPreset === 'portrait';
    const orbitWorldYaw = orbit?.yaw ?? flightRigState.yaw + flightRigState.camOrbitYaw;
    const dist = flightRigState.camDistance + flightRigState.boostAmount * 0.85;
    const cp = Math.cos(flightRigState.camOrbitPitch);
    const sp = Math.sin(flightRigState.camOrbitPitch);

    // Orbit around avatar's upper torso/head height
    const focusY = isFrontPortrait ? 0.34 : 0.42;
    _desiredCam.set(
      flightRigState.position.x + Math.sin(orbitWorldYaw) * cp * dist,
      flightRigState.position.y + focusY + sp * dist,
      flightRigState.position.z + Math.cos(orbitWorldYaw) * cp * dist,
    );

    // Prevent camera from clipping below terrain inside a planet
    if (inPlanet) {
      const camGround = samplePlanetTerrainHeight(activeRealm.signIndex, _desiredCam.x, _desiredCam.z);
      if (_desiredCam.y < camGround + 0.85) {
        _desiredCam.y = camGround + 0.85;
      }
    }

    // Shift camera slightly left in Space Chapter view so BOTH Traveler and hero planet sit cleanly in the open right 62% clear of the left reading card!
    _right.set(Math.cos(orbitWorldYaw), 0, -Math.sin(orbitWorldYaw));
    const showChapterShift = !inPlanet && !manualFlight && !isFrontPortrait && !isPortraitScreen;
    if (showChapterShift) {
      _desiredCam.addScaledVector(_right, -0.82);
    }

    const snapThreshold = Math.max(28, flightRigState.speed * dt * 4.5);
    if (orbit || reducedMotion || switchedRealm || camera.position.distanceTo(_desiredCam) > snapThreshold) {
      camera.position.copy(_desiredCam);
    } else {
      camera.position.lerp(_desiredCam, 1 - Math.exp(-dt * 9.5));
    }

    if (showChapterShift && !dragRef.current.userDragged) {
      // Hero framing during scripted chapters: keep the human-scale Traveler cleanly framed
      // at ~72% from left while the colossal sunlit planet fills the open right half clear of the left card.
      const targetIdx =
        autopilotDestination?.kind === 'planet' ? autopilotDestination.index : journeyStationIndex;
      _planetPos.set(...ZODIAC_SIGNS[targetIdx].position);
      const distToPlanet = Math.max(12, flightRigState.position.distanceTo(_planetPos));
      _lookAtPt
        .copy(_planetPos)
        .addScaledVector(_right, -(0.82 + distToPlanet * 0.055))
        .addScaledVector(_up, 0.35);
    } else {
      _lookAtPt.copy(flightRigState.position).add(new THREE.Vector3(0, focusY, 0));
      if (!orbit && !isPortraitScreen && !isFrontPortrait && !inPlanet) {
        _lookAtPt.addScaledVector(_right, 0.35);
      }
    }
    if (orbit || reducedMotion || enteredFlight || switchedRealm || dragRef.current.userDragged) {
      cameraFocus.current.copy(_lookAtPt);
    } else {
      cameraFocus.current.lerp(_lookAtPt, 1 - Math.exp(-dt * 8));
    }
    camera.lookAt(cameraFocus.current);
  });

  return null;
}
