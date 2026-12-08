import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../config/app';
import { useUniverseStore } from '../store/useUniverseStore';

/**
 * Serene Author-Directed Overview Camera Rig
 * - Frames the full 12-world photorealistic solar system cleanly during Welcome, Chapter 4, Chapter 5, and Compare Someone
 * - Automatically shifts composition left when a right-hand Reading or Compare sheet is open on desktop
 * - Allows gentle optional drag-to-orbit without exposing any camera controls
 */
export function CosmicCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const { width, height } = useThree((state) => state.size);

  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const storyStep = useUniverseStore((s) => s.storyStep);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const compareOpen = useUniverseStore((s) => s.compareOpen);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);

  const desiredPos = useRef(new THREE.Vector3(...UNIVERSE_SCALE.overviewCameraPos));
  const desiredTarget = useRef(new THREE.Vector3(...UNIVERSE_SCALE.overviewTarget));
  const isTransitioning = useRef(false);
  const isDesktop = width >= 860;
  const aspect = width / Math.max(1, height);
  const mobileDistance = Math.max(12400, 8400 / Math.max(0.3, aspect));

  useEffect(() => {
    if (cameraMode !== 'overview') return;
    const hasRightSheet = isDesktop && (storyStep === 5 || compareOpen);

    if (arrivalOpen && isDesktop) {
      desiredTarget.current.set(0, -140, 0);
      desiredPos.current.set(0, 4100, 10200);
    } else if (hasRightSheet) {
      desiredTarget.current.set(...UNIVERSE_SCALE.panelOverviewTarget);
      desiredPos.current.set(...UNIVERSE_SCALE.panelOverviewCameraPos);
    } else if (!isDesktop) {
      desiredTarget.current.set(0, -mobileDistance * 0.11, 0);
      desiredPos.current.set(0, mobileDistance * 0.38, mobileDistance);
    } else {
      desiredTarget.current.set(...UNIVERSE_SCALE.overviewTarget);
      desiredPos.current.set(...UNIVERSE_SCALE.overviewCameraPos);
    }
    isTransitioning.current = true;
  }, [cameraMode, storyStep, arrivalOpen, compareOpen, isDesktop, mobileDistance]);

  const isOrbitActive = cameraMode === 'overview' && activeCinematic === null;

  useFrame((_, delta) => {
    if (!isOrbitActive) return;
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(delta, 0.05);

    if (isTransitioning.current) {
      const lerpFactor = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(desiredPos.current, lerpFactor);
      controls.target.lerp(desiredTarget.current, lerpFactor);

      if (
        camera.position.distanceTo(desiredPos.current) < 14 &&
        controls.target.distanceTo(desiredTarget.current) < 8
      ) {
        isTransitioning.current = false;
      }
    }

    controls.update();
  });

  if (!isOrbitActive) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      enablePan={false}
      dampingFactor={0.06}
      rotateSpeed={0.5}
      zoomSpeed={0.7}
      minDistance={2600}
      maxDistance={isDesktop ? 15000 : mobileDistance * 1.18}
      autoRotate={!reducedMotion}
      autoRotateSpeed={0.18}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
