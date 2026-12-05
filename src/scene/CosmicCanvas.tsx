import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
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
import { CosmicEnvironment } from './components/CosmicEnvironment';
import { NebulaSkybox } from './components/NebulaSkybox';
import { SpiralGalaxies } from './components/SpiralGalaxies';
import { ZodiacRing } from './components/ZodiacRing';
import { PlanetaryRealm } from './planetary/PlanetaryRealm';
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

function RenderClock({ fps }: { fps: number }) {
  const advance = useThree((state) => state.advance);

  useEffect(() => {
    let elapsed = 0;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) {
        elapsed += Math.min(now - previous, 120) / 1000;
        advance(elapsed);
      }
      previous = now;
    }, 1000 / fps);
    return () => window.clearInterval(timer);
  }, [advance, fps]);

  return null;
}

/** Reactive dynamic space lights (used in deep-space solar system realm) */
function DynamicCosmicLights() {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const accentLightRef = useRef<THREE.DirectionalLight>(null);
  const targetColor = useRef(new THREE.Color('#8AB4E8'));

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
      <ambientLight intensity={0.20} color="#C8D6F0" />
      <pointLight position={[0, 0, 0]} intensity={2.6} distance={280} decay={0.55} color="#FFF1D6" />
      <directionalLight position={[120, 140, 110]} intensity={1.45} color="#FFF4E0" />
      <directionalLight
        ref={accentLightRef}
        position={[-140, -60, -110]}
        intensity={0.35}
        color="#8AB4E8"
      />
    </>
  );
}

export function CosmicCanvas({ softwareRenderer, softwareAccepted, onDetectSoftware }: {
  softwareRenderer: boolean;
  softwareAccepted: boolean;
  onDetectSoftware: (software: boolean) => void;
}) {
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const [rendererReady, setRendererReady] = useState(false);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const setWebglContextLost = useUniverseStore((s) => s.setWebglContextLost);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const activeRealm = useUniverseStore((s) => s.activeRealm);
  const sceneReady = useUniverseStore((s) => s.sceneReady);
  const webglContextLost = useUniverseStore((s) => s.webglContextLost);
  const selectedCompanionId = useUniverseStore((s) => s.selectedCompanionId);
  const focusOverview = useUniverseStore((s) => s.focusOverview);

  const renderScene = rendererReady && (!softwareRenderer || softwareAccepted);
  const detailedGraphics = qualityTier === 'ultra' && !softwareRenderer;
  const usePostProcessing = renderScene && detailedGraphics;
  const dpr: number | [number, number] = softwareRenderer ? 0.55 : detailedGraphics ? [1, 1.5] : [0.85, 1];
  const isInsidePlanet = activeRealm.kind === 'planet';
  const showAvatar = cameraMode === 'flight' || cameraMode === 'atelier' || isInsidePlanet;

  return (
    <div className="canvas-layer">
      <Canvas
        dpr={dpr}
        frameloop={softwareRenderer ? 'never' : 'always'}
        camera={{
          position: UNIVERSE_SCALE.overviewCameraPos,
          fov: 46,
          near: 0.25,
          far: 2600,
        }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          // Avoid double tone-mapping when EffectComposer runs AgX!
          toneMapping: usePostProcessing ? THREE.NoToneMapping : THREE.AgXToneMapping,
          toneMappingExposure: 1.0,
        }}
        onPointerMissed={() => {
          const mode = useUniverseStore.getState().cameraMode;
          if (mode === 'planet' || mode === 'nexus') {
            focusOverview();
          }
        }}
        onCreated={({ gl }) => {
          const context = gl.getContext();
          const info = context.getExtension('WEBGL_debug_renderer_info');
          const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
          onDetectSoftware(/swiftshader|llvmpipe|software rasterizer|basic render driver/i.test(renderer));
          setRendererReady(true);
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
        {softwareRenderer && renderScene && <RenderClock fps={24} />}
        {renderScene && <WarmupTracker />}
        {sceneReady && usePostProcessing && !webglContextLost && <CosmicEnvironment />}

        {/* Keep space materials alive so returning to orbit reuses compiled shaders. */}
        {renderScene && (
          <group visible={!isInsidePlanet}>
            <DynamicCosmicLights />
            <NebulaSkybox />
            <SpiralGalaxies />
            <CosmicDustAndStars />
            <ConvergenceNexus />
            <ZodiacRing detailedGraphics={detailedGraphics} />
          </group>
        )}
        {renderScene && isInsidePlanet && (
          <PlanetaryRealm signIndex={activeRealm.signIndex} detailedGraphics={detailedGraphics} />
        )}

        {renderScene && (
          <SceneErrorBoundary key={selectedCompanionId ?? 'circle'}>
            <Suspense fallback={null}><CircleConstellation3D /></Suspense>
          </SceneErrorBoundary>
        )}
        {renderScene && showAvatar && (
          <SceneErrorBoundary>
            <Suspense fallback={null}><EtherealAvatar /></Suspense>
          </SceneErrorBoundary>
        )}

        {renderScene && <TpsFlightController />}
        {renderScene && !isInsidePlanet && <CosmicCameraRig />}

        {/* Restrained selective HDR bloom + single-pass AgX filmic tone mapping */}
        {usePostProcessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.08}
              luminanceSmoothing={0.28}
              intensity={reducedMotion ? 0.22 : 0.36}
            />
            <Vignette offset={0.34} darkness={0.38} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
