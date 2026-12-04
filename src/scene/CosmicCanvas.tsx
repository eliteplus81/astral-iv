import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../config/app';
import { ZODIAC_SIGNS } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';
import { CosmicCameraRig } from './CosmicCameraRig';
import { TpsFlightController } from './TpsFlightController';
import { EtherealAvatar } from '../avatar/EtherealAvatar';
import { ConvergenceNexus } from './components/ConvergenceNexus';
import { CircleConstellation3D } from './components/CircleConstellation3D';
import { CosmicDustAndStars } from './components/CosmicDustAndStars';
import { NebulaSkybox } from './components/NebulaSkybox';
import { SpiralGalaxies } from './components/SpiralGalaxies';
import { ZodiacRing } from './components/ZodiacRing';
import { SceneErrorBoundary } from './SceneErrorBoundary';

/** Signals warmup completion after initial GPU frames compile & draw cleanly */
function WarmupTracker() {
  const framesRef = useRef(0);
  const doneRef = useRef(false);
  const setSceneReady = useUniverseStore((s) => s.setSceneReady);

  useFrame(() => {
    if (doneRef.current) return;
    framesRef.current += 1;
    if (framesRef.current >= 2) {
      doneRef.current = true;
      setSceneReady(true);
    }
  });

  return null;
}

/** Reactive dynamic scene lights shifting subtly with the active Exterior */
function DynamicCosmicLights() {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const accentLightRef = useRef<THREE.DirectionalLight>(null);
  const targetColor = useRef(new THREE.Color('#38FFD6'));

  useEffect(() => {
    targetColor.current.set(ZODIAC_SIGNS[activeExteriorIndex].visual.secondaryColor);
  }, [activeExteriorIndex]);

  useFrame((_, delta) => {
    if (accentLightRef.current) {
      accentLightRef.current.color.lerp(targetColor.current, Math.min(delta, 0.05) * 2.0);
    }
  });

  return (
    <>
      <ambientLight intensity={0.22} color="#C8D6F0" />
      <pointLight position={[0, 0, 0]} intensity={2.4} distance={260} decay={0.6} color="#FFF1D6" />
      <directionalLight position={[120, 140, 110]} intensity={1.55} color="#FFF4E0" />
      <directionalLight
        ref={accentLightRef}
        position={[-140, -60, -110]}
        intensity={0.45}
        color="#8AB4E8"
      />
    </>
  );
}

export function CosmicCanvas() {
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const [usePostProcessing] = useState(qualityTier === 'ultra');
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const setWebglContextLost = useUniverseStore((s) => s.setWebglContextLost);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const focusOverview = useUniverseStore((s) => s.focusOverview);

  const dpr: [number, number] = qualityTier === 'ultra' ? [1, 1.5] : [1, 1.15];

  return (
    <div className="canvas-layer">
      <Canvas
        dpr={dpr}
        camera={{
          position: UNIVERSE_SCALE.overviewCameraPos,
          fov: 48,
          near: 0.4,
          far: 2400,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 1.04,
        }}
        onPointerMissed={() => {
          const mode = useUniverseStore.getState().cameraMode;
          if (mode === 'planet' || mode === 'nexus') {
            focusOverview();
          }
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            if (dom.isConnected) setWebglContextLost(true);
          };
          const handleRestored = () => {
            if (dom.isConnected) setWebglContextLost(false);
          };
          dom.addEventListener('webglcontextlost', handleLost, false);
          dom.addEventListener('webglcontextrestored', handleRestored, false);
        }}
      >
        <color attach="background" args={['#010205']} />
        <WarmupTracker />
        <DynamicCosmicLights />
        <NebulaSkybox />
        <SpiralGalaxies />
        <CosmicDustAndStars />
        <ConvergenceNexus />
        <ZodiacRing />
        <SceneErrorBoundary key={cameraMode === 'flight' ? 'traveler' : 'overview'}>
          <Suspense fallback={null}>
            <CircleConstellation3D />
            {cameraMode === 'flight' && <EtherealAvatar />}
          </Suspense>
        </SceneErrorBoundary>
        <TpsFlightController />
        <CosmicCameraRig />

        {/* Selective half-res mipmap bloom + AgX Tone Mapping */}
        {usePostProcessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={0.92}
              luminanceSmoothing={0.26}
              intensity={reducedMotion ? 0.36 : 0.62}
            />
            <Vignette offset={0.30} darkness={0.44} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
