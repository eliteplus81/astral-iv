import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FastForward } from 'lucide-react';
import { flightRigState } from '../avatar/EtherealAvatar';
import { UNIVERSE_SCALE } from '../config/app';
import { sampleFloatingStructureHeight, samplePlanetTerrainHeight } from './planetary/planetaryTerrain';
import { useUniverseStore } from '../store/useUniverseStore';

const _cinCam = new THREE.Vector3();
const _cinLook = new THREE.Vector3();
const _cinDir = new THREE.Vector3();
const _cinRight = new THREE.Vector3();
const _cinMid = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

/**
 * Real-Time 3D Cinematic Camera Director (`CinematicCameraDirector`)
 * Drives native 60fps Three.js shots with zero video assets and zero per-frame allocations:
 * - `origin_push`: Low-angle ridge push-in framing Traveler silhouette + giant sky celestial
 * - `two_shot`: Over-the-shoulder Player + Hero NPC framing with gazeYaw eye-line lock
 * - `ring_fracture`: Orbital sweep as the 12-planet Chord splits between Mara & Idris
 * - `midnight_crane`: Sweeping crane shot over the permanently transformed 12-planet ring
 */
export function CinematicCameraDirector() {
  const { camera } = useThree();
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const skipCinematic = useUniverseStore((s) => s.skipCinematic);

  const elapsedRef = useRef(0);
  const lastShotKeyRef = useRef<string>('');

  useFrame((_, rawDelta) => {
    if (!activeCinematic) {
      lastShotKeyRef.current = '';
      elapsedRef.current = 0;
      return;
    }

    const shotKey = `${activeCinematic.id}:${activeCinematic.npcId ?? ''}:${activeCinematic.caption}`;
    const isNewShot = shotKey !== lastShotKeyRef.current;
    if (isNewShot) {
      lastShotKeyRef.current = shotKey;
      elapsedRef.current = 0;
    }

    const dt = Math.min(rawDelta, 0.05);
    elapsedRef.current += dt;
    const progress = Math.min(1, elapsedRef.current / Math.max(0.5, activeCinematic.durationSec));
    const eased = progress * progress * (3 - 2 * progress);
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.5);

    if (activeCinematic.id === 'origin_push') {
      const realm = useUniverseStore.getState().activeRealm;
      const signIdx = realm.kind === 'planet' ? realm.signIndex : 0;
      const spawnFloat = sampleFloatingStructureHeight(signIdx, 0, 12);
      const spawnGround = spawnFloat ?? samplePlanetTerrainHeight(signIdx, 0, 12);
      // Use verified planet spawn coordinates if flightRigState hasn't yet snapped on first transition frame
      const px = Math.abs(flightRigState.position.x) > 120 ? 0 : flightRigState.position.x;
      const pz = Math.abs(flightRigState.position.z) > 120 ? 12 : flightRigState.position.z;
      const py = Math.abs(flightRigState.position.y - (spawnGround + 0.92)) > 40 ? spawnGround + 0.92 : flightRigState.position.y;

      const startZ = pz + 5.8;
      const endZ = pz + 3.4;
      const curZ = reducedMotion ? endZ : THREE.MathUtils.lerp(startZ, endZ, eased);
      const sideX = reducedMotion ? 1.15 : THREE.MathUtils.lerp(2.2, 0.95, eased);
      const camX = px + sideX;
      const camGround = sampleFloatingStructureHeight(signIdx, camX, curZ) ?? samplePlanetTerrainHeight(signIdx, camX, curZ);
      const camY = Math.max(py + 1.05, camGround + 1.75);

      _cinCam.set(camX, camY, curZ);
      _cinLook.set(px, py + 0.78, pz - 12.0);
      // Snap cleanly on entry or if transitioning from orbital coordinates (>35m away) so we never fly up through the terrain underside
      if (isNewShot || camera.position.distanceTo(_cinCam) > 35) {
        camera.position.copy(_cinCam);
      } else {
        camera.position.lerp(_cinCam, k);
      }
      camera.lookAt(_cinLook);
    } else if (activeCinematic.id === 'two_shot' && activeCinematic.npcPosition) {
      const p = flightRigState.position;
      const [nx, ny, nz] = activeCinematic.npcPosition;
      _cinDir.set(nx - p.x, 0, nz - p.z);
      const dist = Math.max(1.2, _cinDir.length());
      _cinDir.divideScalar(dist);
      _cinRight.crossVectors(_cinDir, _upAxis).normalize();

      // Lock Traveler's head/body eye-line cleanly onto the Hero NPC
      const faceYaw = Math.atan2(-_cinDir.x, -_cinDir.z);
      flightRigState.yaw = faceYaw;
      flightRigState.gazeYaw = 0;
      flightRigState.gazePitch = 0.02;

      // Classic over-the-shoulder two-shot framing both silhouettes cleanly above mobile caption strip
      _cinCam
        .copy(p)
        .addScaledVector(_cinDir, -2.55)
        .addScaledVector(_cinRight, 1.38);
      _cinCam.y = p.y + 0.54;

      _cinMid.set(
        THREE.MathUtils.lerp(p.x, nx, 0.66),
        THREE.MathUtils.lerp(p.y + 0.42, ny + 0.45, 0.66),
        THREE.MathUtils.lerp(p.z, nz, 0.66),
      );

      camera.position.lerp(_cinCam, k);
      camera.lookAt(_cinMid);
    } else if (activeCinematic.id === 'ring_fracture') {
      const sweepAng = reducedMotion ? 0.25 : THREE.MathUtils.lerp(-0.42, 0.35, eased);
      const rad = 9800;
      _cinCam.set(
        Math.sin(sweepAng) * rad,
        THREE.MathUtils.lerp(2800, 4400, reducedMotion ? 1 : eased),
        Math.cos(sweepAng) * rad,
      );
      _cinLook.set(0, -120, 0);
      camera.position.lerp(_cinCam, k);
      camera.lookAt(_cinLook);
    } else if (activeCinematic.id === 'midnight_crane') {
      const sweepAng = reducedMotion ? 0.12 : THREE.MathUtils.lerp(-0.34, 0.26, eased);
      const rad = THREE.MathUtils.lerp(10600, 9200, reducedMotion ? 1 : eased);
      const elev = THREE.MathUtils.lerp(3400, 5100, reducedMotion ? 1 : eased);
      _cinCam.set(Math.sin(sweepAng) * rad + UNIVERSE_SCALE.panelOverviewTarget[0] * 0.25, elev, Math.cos(sweepAng) * rad);
      _cinLook.set(0, -140, 0);
      camera.position.lerp(_cinCam, k);
      camera.lookAt(_cinLook);
    }

    // Auto-complete timed cinematics (two_shot stays active until dialogue closes or Skip is pressed)
    if (activeCinematic.id !== 'two_shot' && elapsedRef.current >= activeCinematic.durationSec) {
      skipCinematic();
    }
  });

  return null;
}

/**
 * 2.39:1 Letterbox Bars, Timed Editorial Subtitles & Persistent Skip Chip (`CinematicOverlay`)
 * Works cleanly across desktop, portrait phones, short landscape, and prefers-reduced-motion.
 */
export function CinematicOverlay() {
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const skipCinematic = useUniverseStore((s) => s.skipCinematic);

  useEffect(() => {
    if (!activeCinematic) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipCinematic();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCinematic, skipCinematic]);

  if (!activeCinematic) return null;

  const isTwoShot = activeCinematic.id === 'two_shot';

  return (
    <div
      className={`cinematic-overlay ${isTwoShot ? 'is-two-shot' : ''}`}
      role="region"
      aria-label="Cinematic sequence"
    >
      <div className="cinematic-bar is-top" aria-hidden="true" />
      <div className="cinematic-bar is-bottom" aria-hidden="true" />

      <div className="cinematic-controls hud-interactive">
        <button
          type="button"
          id="btn-skip-cinematic"
          className="hud-chip cinematic-skip-btn"
          onClick={skipCinematic}
        >
          <FastForward size={13} aria-hidden="true" />
          <span>{isTwoShot ? 'End conversation' : 'Skip scene'}</span>
        </button>
      </div>

      {!isTwoShot && (
        <div className="cinematic-caption-wrap" aria-live="polite">
          {activeCinematic.subline && (
            <span className="cinematic-subline">{activeCinematic.subline}</span>
          )}
          <p className="cinematic-caption">{activeCinematic.caption}</p>
        </div>
      )}
    </div>
  );
}
