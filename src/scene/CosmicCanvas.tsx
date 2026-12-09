import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, SSAO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../config/app';
import { ZODIAC_SIGNS } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';
import { CosmicCameraRig } from './CosmicCameraRig';
import { CinematicCameraDirector } from './CinematicDirector';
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

/** Keeps camera near/far tight on planetary surfaces (crisp SSAO) and deep in orbital space */
function CameraClipSync({ isInsidePlanet }: { isInsidePlanet: boolean }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    const nextNear = isInsidePlanet ? 0.2 : 0.35;
    const nextFar = isInsidePlanet ? 2600 : 48000;
    if (camera.near !== nextNear || camera.far !== nextFar) {
      camera.near = nextNear;
      camera.far = nextFar;
      camera.updateProjectionMatrix();
    }
  }, [camera, isInsidePlanet]);
  return null;
}

/** Keeps WebGLRenderer toneMapping synced so AgX runs exactly once (never double-tonemapped!) */
function ToneMappingSync({ usePostProcessing }: { usePostProcessing: boolean }) {
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.toneMapping = usePostProcessing ? THREE.NoToneMapping : THREE.AgXToneMapping;
    gl.toneMappingExposure = 1.06;
  }, [gl, usePostProcessing]);
  return null;
}

/** Exposes read-only WebGL renderer.info telemetry for automated Playwright budget & leak verification */
function RendererTelemetryProbe() {
  const { gl, scene } = useThree();
  const frameCountRef = useRef(0);
  const telemetryRef = useRef({
    calls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    planetSignIndex: null as number | null,
    qualityTier: 'balanced' as string,
    crowdCalls: 0,
    crowdTris: 0,
    npcCalls: 0,
    npcTris: 0,
    phase1AddedCalls: 0,
    phase1AddedTris: 0,
  });

  useEffect(() => {
    const win = window as unknown as { __ASTRAL_TELEMETRY__?: typeof telemetryRef.current };
    win.__ASTRAL_TELEMETRY__ = telemetryRef.current;
    return () => {
      delete win.__ASTRAL_TELEMETRY__;
    };
  }, []);

  useFrame(() => {
    const t = telemetryRef.current;
    t.calls = gl.info.render.calls;
    t.triangles = gl.info.render.triangles;
    t.geometries = gl.info.memory.geometries;
    t.textures = gl.info.memory.textures;
    const st = useUniverseStore.getState();
    t.planetSignIndex = st.activeRealm.kind === 'planet' ? st.activeRealm.signIndex : null;
    t.qualityTier = st.qualityTier;

    frameCountRef.current += 1;
    if (frameCountRef.current % 10 === 1) {
      let crowdCalls = 0;
      let crowdTris = 0;
      let npcCalls = 0;
      let npcTris = 0;

      const countSubtree = (root: THREE.Object3D | undefined, isCrowd: boolean) => {
        if (!root) return;
        root.traverseVisible((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh || !mesh.geometry) return;
          const idx = mesh.geometry.index;
          const pos = mesh.geometry.attributes.position;
          const baseTris = idx ? idx.count / 3 : pos ? pos.count / 3 : 0;
          const instCount = (mesh as THREE.InstancedMesh).isInstancedMesh
            ? (mesh as THREE.InstancedMesh).count
            : 1;
          const tris = Math.round(baseTris * instCount);
          if (isCrowd) {
            crowdCalls += 1;
            crowdTris += tris;
          } else {
            npcCalls += 1;
            npcTris += tris;
          }
        });
      };

      if (t.planetSignIndex !== null) {
        countSubtree(scene.getObjectByName(`planetary-crowd-${t.planetSignIndex}`), true);
        countSubtree(scene.getObjectByName(`planetary-npcs-${t.planetSignIndex}`), false);
      }

      t.crowdCalls = crowdCalls;
      t.crowdTris = crowdTris;
      t.npcCalls = npcCalls;
      t.npcTris = npcTris;
      t.phase1AddedCalls = crowdCalls + npcCalls;
      t.phase1AddedTris = crowdTris + npcTris;
    }
  });

  return null;
}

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
      <ambientLight intensity={0.24} color="#CEDBF2" />
      <hemisphereLight args={['#B8D2F8', '#141B2D', 0.34]} />
      <pointLight position={[0, 0, 0]} intensity={2.8} distance={0} decay={0} color="#FFF4DF" />
      <directionalLight position={[1800, 2100, 1650]} intensity={1.75} color="#FFF6E6" />
      <directionalLight
        ref={accentLightRef}
        position={[-2100, -750, -1650]}
        intensity={0.55}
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
  const usePostProcessing = renderScene && !softwareRenderer;
  const dpr: number | [number, number] = softwareRenderer ? 0.55 : detailedGraphics ? [1.25, 2] : [1, 1.5];
  const isInsidePlanet = activeRealm.kind === 'planet';
  const showAvatar = cameraMode === 'flight' || cameraMode === 'atelier' || isInsidePlanet;

  return (
    <div className="canvas-layer">
      <Canvas
        shadows={!softwareRenderer}
        dpr={dpr}
        frameloop={softwareRenderer ? 'never' : 'always'}
        camera={{
          position: UNIVERSE_SCALE.overviewCameraPos,
          fov: 43,
          near: 0.35,
          far: 48000,
        }}
        gl={{
          antialias: !softwareRenderer,
          powerPreference: 'high-performance',
          // Avoid double tone-mapping when EffectComposer runs AgX!
          toneMapping: usePostProcessing ? THREE.NoToneMapping : THREE.AgXToneMapping,
          toneMappingExposure: 1.06,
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
        <CameraClipSync isInsidePlanet={isInsidePlanet} />
        <ToneMappingSync usePostProcessing={usePostProcessing} />
        {softwareRenderer && renderScene && <RenderClock fps={24} />}
        {renderScene && <WarmupTracker />}
        {renderScene && <RendererTelemetryProbe />}
        {sceneReady && !softwareRenderer && !webglContextLost && (
          <CosmicEnvironment resolution={detailedGraphics ? 256 : 128} />
        )}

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
        {renderScene && <CinematicCameraDirector />}
        {renderScene && !isInsidePlanet && <CosmicCameraRig />}

        {/* Cinema Post-Processing: Planetary Real-Time SSAO + 4x MSAA + Selective HDR Bloom + AgX Filmic Tone Mapping */}
        {usePostProcessing && isInsidePlanet && (
          <EffectComposer key="planet-fx" enableNormalPass multisampling={4}>
            <SSAO
              blendFunction={BlendFunction.MULTIPLY}
              samples={16}
              rings={4}
              luminanceInfluence={0.54}
              radius={0.18}
              bias={0.024}
              intensity={1.6}
              worldDistanceThreshold={36}
              worldDistanceFalloff={12}
              worldProximityThreshold={1.35}
              worldProximityFalloff={0.55}
              depthAwareUpsampling
            />
            <Bloom
              mipmapBlur
              luminanceThreshold={1.08}
              luminanceSmoothing={0.32}
              intensity={reducedMotion ? 0.16 : detailedGraphics ? 0.34 : 0.26}
            />
            <Vignette offset={0.38} darkness={0.26} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
        {usePostProcessing && !isInsidePlanet && (
          <EffectComposer key="space-fx" multisampling={4}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.08}
              luminanceSmoothing={0.32}
              intensity={reducedMotion ? 0.16 : detailedGraphics ? 0.36 : 0.28}
            />
            <Vignette offset={0.38} darkness={0.26} />
            <ToneMapping mode={ToneMappingMode.AGX} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
