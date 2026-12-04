import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ZODIAC_SIGNS } from '../framework/zodiac';
import { flightRigState } from '../avatar/EtherealAvatar';
import { useUniverseStore } from '../store/useUniverseStore';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _desiredCam = new THREE.Vector3();
const _lookAtPt = new THREE.Vector3();
const _planetPos = new THREE.Vector3();
const _destPos = new THREE.Vector3();

function computeSunlitVantage(planetIndex: number, outDest: THREE.Vector3, outPlanet: THREE.Vector3) {
  const s = ZODIAC_SIGNS[planetIndex];
  outPlanet.set(...s.position);
  const radOut = outPlanet.clone().setY(0).normalize();
  const tang = new THREE.Vector3(-radOut.z, 0, radOut.x);
  // 72° NASA sunlit-gibbous flyby vantage: rich sunlit geology + crisp ring shadow
  const vDir = radOut.multiplyScalar(-0.28).addScaledVector(tang, 0.96).normalize();
  const standOff = s.visual.radius * 3.15 + 8.0;
  outDest.copy(outPlanet).addScaledVector(vDir, standOff).add(new THREE.Vector3(0, 2.2, 0));
}

/**
 * Pure Author-Directed Cinematic Traveler Director (Zero Manual Flight Simulator Controls)
 * - Automatically glides your 3D Celestial Traveler between your 4 worlds across Chapters 1 -> 2 -> 3
 * - Snaps cleanly onto a scenic approach curve when entering Chapter 1 so arrival glide feels instant and magical
 * - Holds a calm weightless breathing hover facing each sunlit world once arrived
 */
export function TpsFlightController() {
  const { camera } = useThree();
  const prevCameraModeRef = useRef<string>('');
  const prevDestIndexRef = useRef<number>(-1);
  const previousReducedMotion = useRef(false);

  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const autopilotDestination = useUniverseStore((s) => s.autopilotDestination);
  const journeyStationIndex = useUniverseStore((s) => s.journeyStationIndex);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const clearAutopilot = useUniverseStore((s) => s.clearAutopilot);

  useFrame((_, delta) => {
    const enteredFlight = prevCameraModeRef.current !== 'flight' && cameraMode === 'flight';
    prevCameraModeRef.current = cameraMode;
    if (cameraMode !== 'flight') return;

    const dt = Math.min(delta, 0.05);
    const targetIdx =
      autopilotDestination?.kind === 'planet' ? autopilotDestination.index : journeyStationIndex;
    computeSunlitVantage(targetIdx, _destPos, _planetPos);

    const switchedTarget = enteredFlight || prevDestIndexRef.current !== targetIdx ||
      previousReducedMotion.current !== reducedMotion;
    previousReducedMotion.current = reducedMotion;
    // On entering Chapter 1-3 or advancing to a new chapter's world, start Traveler ~12u back
    // along the collinear sunlit-gibbous approach ray so the sunlit planet is hero-framed from Frame 1
    if (switchedTarget) {
      const vDir = _destPos.clone().sub(_planetPos).normalize();
      flightRigState.position
        .copy(_destPos)
        .addScaledVector(vDir, 12)
        .add(new THREE.Vector3(0, 1.2, 0));
      const faceDir = _planetPos.clone().sub(flightRigState.position).normalize();
      flightRigState.yaw = Math.atan2(-faceDir.x, -faceDir.z);
      flightRigState.prevYaw = flightRigState.yaw;
      flightRigState.pitch = Math.asin(THREE.MathUtils.clamp(faceDir.y, -0.65, 0.65));
      const glideDir = _destPos.clone().sub(flightRigState.position).normalize();
      flightRigState.velocity.copy(glideDir).multiplyScalar(14);
      prevDestIndexRef.current = targetIdx;
      if (reducedMotion) {
        flightRigState.position.copy(_destPos);
        flightRigState.velocity.set(0, 0, 0);
        flightRigState.glideBlend = 0;
        if (autopilotDestination) clearAutopilot();
      }
    }

    // Smooth collinear glide into sunlit orbit, always facing the hero planet
    const toDest = _destPos.clone().sub(flightRigState.position);
    const dist = toDest.length();

    const toBody = _planetPos.clone().sub(flightRigState.position).normalize();
    const faceYaw = Math.atan2(-toBody.x, -toBody.z);
    const facePitch = Math.asin(THREE.MathUtils.clamp(toBody.y, -0.7, 0.7)) - 0.03;
    let dyaw = faceYaw - flightRigState.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    flightRigState.yaw += dyaw * Math.min(1, dt * 6.0);
    flightRigState.pitch += (facePitch - flightRigState.pitch) * Math.min(1, dt * 6.0);

    if (!reducedMotion && autopilotDestination && dist > 1.2) {
      const dir = toDest.normalize();
      const autoSpeed = THREE.MathUtils.clamp(dist * 1.55, 4.5, 22);
      flightRigState.velocity.lerp(dir.multiplyScalar(autoSpeed), 1 - Math.exp(-dt * 5.2));
    } else {
      flightRigState.velocity.multiplyScalar(Math.exp(-dt * 5.2));
      if (autopilotDestination && dist <= 1.5) {
        clearAutopilot();
      }
    }

    flightRigState.position.addScaledVector(flightRigState.velocity, dt);
    flightRigState.speed = flightRigState.velocity.length();

    // Fluid kinematics for celestial silk & gentle breathing
    let dYaw = flightRigState.yaw - flightRigState.prevYaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    flightRigState.prevYaw = flightRigState.yaw;
    const instYawVel = dt > 1e-4 ? THREE.MathUtils.clamp(dYaw / dt, -3.5, 3.5) : 0;
    flightRigState.yawVel = THREE.MathUtils.lerp(flightRigState.yawVel, instYawVel, 1 - Math.exp(-dt * 7.5));
    flightRigState.vertVel = THREE.MathUtils.lerp(flightRigState.vertVel, flightRigState.velocity.y, 1 - Math.exp(-dt * 6.0));
    const tgtGlide = Math.min(1, Math.pow(Math.min(1, flightRigState.speed / 16), 0.8));
    flightRigState.glideBlend = THREE.MathUtils.lerp(flightRigState.glideBlend, tgtGlide, 1 - Math.exp(-dt * 5.0));
    if (!reducedMotion) flightRigState.swimPhase += dt * (1.35 + flightRigState.glideBlend * 1.75);
    flightRigState.bankRoll = THREE.MathUtils.lerp(
      flightRigState.bankRoll,
      THREE.MathUtils.clamp(flightRigState.yawVel * 0.18, -0.32, 0.32),
      1 - Math.exp(-dt * 6.0),
    );
    flightRigState.boostAmount = 0;
    flightRigState.focusZoom = 0;

    // Cinematic over-the-shoulder framing keeping Traveler & sunlit planet 100% clear of Chapter Card:
    // Desktop: card on left -> Traveler at ~56% X, Planet at ~68% X
    // Mobile portrait: card on bottom -> Traveler & Planet elevated in upper 50% of screen
    const cp = Math.cos(flightRigState.pitch);
    _forward
      .set(-Math.sin(flightRigState.yaw) * cp, Math.sin(flightRigState.pitch), -Math.cos(flightRigState.yaw) * cp)
      .normalize();
    _right.crossVectors(_forward, _up).normalize();

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isPortrait = aspect < 0.8;
    const backDist = isPortrait ? 6.2 : 5.2;
    const camRight = isPortrait ? 0.32 : 1.05;
    const camUp = isPortrait ? 1.0 : 0.82;

    _desiredCam
      .copy(flightRigState.position)
      .addScaledVector(_forward, -backDist)
      .addScaledVector(_right, camRight)
      .addScaledVector(_up, camUp);

    if (reducedMotion || switchedTarget || camera.position.distanceTo(_desiredCam) > 22) {
      camera.position.copy(_desiredCam);
    } else {
      camera.position.lerp(_desiredCam, 1 - Math.exp(-dt * 9.5));
    }

    if (isPortrait) {
      _lookAtPt.copy(_planetPos).addScaledVector(_right, -0.4).addScaledVector(_up, -6.5);
    } else {
      _lookAtPt.copy(_planetPos).addScaledVector(_right, -9.0).addScaledVector(_up, 0.25);
    }
    camera.lookAt(_lookAtPt);
  });

  return null;
}
