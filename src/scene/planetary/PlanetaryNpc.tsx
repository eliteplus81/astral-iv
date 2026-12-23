import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AvatarErrorBoundary } from '../../avatar/AvatarErrorBoundary';
import { flightRigState, SculptedEtherealFigure, type FluidPoseInput } from '../../avatar/EtherealAvatar';
import { MixamoTravelerFigure } from '../../avatar/MixamoAvatar';
import { preloadMixamoCharacter } from '../../avatar/mixamoLoader';
import { isMixamoRuntimeAvailable } from '../../avatar/mixamoManifest';
import type { HeroNpcId } from '../../framework/openChordStory';
import { getArchetypeByCore } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import {
  getActivePlanetNpcs,
  getHeroNpcDialogueLines,
  getOriginLandmarkCoords,
  HERO_NPC_AVATARS,
  type ActivePlanetNpcSpec,
} from './planetaryNpcData';

export {
  getActivePlanetNpcs,
  getHeroNpcDialogueLines,
  getOriginLandmarkCoords,
  HERO_NPC_AVATARS,
  type ActivePlanetNpcSpec,
};

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function GroundedHeroNpc({
  spec,
  detailedGraphics,
}: {
  spec: ActivePlanetNpcSpec;
  detailedGraphics: boolean;
}) {
  const activeNpcDialogue = useUniverseStore((s) => s.activeNpcDialogue);
  const openNpcDialogue = useUniverseStore((s) => s.openNpcDialogue);
  const archetype = useMemo(() => getArchetypeByCore(spec.coreIndex), [spec.coreIndex]);
  const npcPosVec = useMemo(() => new THREE.Vector3(...spec.position), [spec.position]);
  const poseRef = useRef<FluidPoseInput>({
    position: npcPosVec.clone(),
    yaw: spec.baseYaw,
    pitch: 0,
    roll: 0,
    speed: 0,
    glide: 0,
    boost: 0,
    yawVel: 0,
    vertVel: 0,
    swimPhase: 0,
    walkPhase: 0,
    grounded: true,
    emote: spec.idleEmote,
    emoteTime: 0,
    gazeYaw: 0,
    gazePitch: 0,
    scale: 1,
  });

  const npcPerf = useMemo(
    () => ({ balancedLod: !detailedGraphics, throttleBeyondDist: 18 }),
    [detailedGraphics],
  );

  const samplePose = useMemo(() => {
    return (t: number, dt: number): FluidPoseInput => {
      const p = poseRef.current;
      p.position.copy(npcPosVec);
      const dx = flightRigState.position.x - npcPosVec.x;
      const dz = flightRigState.position.z - npcPosVec.z;
      const dist = Math.hypot(dx, dz);
      const isTalking = useUniverseStore.getState().activeNpcDialogue === spec.id;

      // Turn smoothly toward the approaching Traveler within 12m or during two-shot dialogue
      const targetYaw = dist < 12 || isTalking ? Math.atan2(-dx, -dz) : spec.baseYaw;
      const diff = wrapAngle(targetYaw - p.yaw);
      p.yaw = wrapAngle(p.yaw + diff * (1 - Math.exp(-dt * 4.5)));
      p.gazeYaw = THREE.MathUtils.clamp(diff * 0.55, -0.45, 0.45);
      p.gazePitch = isTalking ? 0.02 : Math.sin(t * 0.4) * 0.04;
      p.emote = isTalking ? 'inspect' : dist < 8.5 && spec.idleEmote === 'wave' ? 'wave' : spec.idleEmote;
      p.emoteTime = t;
      return p;
    };
  }, [npcPosVec, spec.baseYaw, spec.id, spec.idleEmote]);

  // Subtle baked contact shadow disc directly beneath NPC feet (Detailed desktop only; Balanced relies on planetary SSAO)
  const shadowAssets = useMemo(() => {
    if (!detailedGraphics) return null;
    const geo = new THREE.CircleGeometry(0.48, 16);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: '#04060E',
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    return { geo, mat };
  }, [detailedGraphics]);

  useEffect(() => {
    return () => {
      shadowAssets?.geo.dispose();
      shadowAssets?.mat.dispose();
    };
  }, [shadowAssets]);

  const useMixamo = isMixamoRuntimeAvailable();
  const fallbackNpc = (
    <SculptedEtherealFigure
      avatar={{ ...spec.avatar, avatarStyle: 'realist' }}
      archetype={archetype}
      enableRibbons={false}
      npcPerformance={npcPerf}
      phaseOffset={spec.coreIndex * 1.3}
      samplePose={samplePose}
    />
  );

  return (
    <group
      name={`hero-npc-${spec.id}`}
      onClick={(e) => {
        e.stopPropagation();
        if (activeNpcDialogue !== spec.id) {
          openNpcDialogue(spec.id, spec.position);
        }
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {useMixamo ? (
        <AvatarErrorBoundary key={`npc-${spec.id}`} fallback={fallbackNpc}>
          <MixamoTravelerFigure
            avatar={spec.avatar}
            archetype={archetype}
            enableRibbons={false}
            npcPerformance={npcPerf}
            phaseOffset={spec.coreIndex * 1.3}
            samplePose={samplePose}
          />
        </AvatarErrorBoundary>
      ) : (
        fallbackNpc
      )}
      {shadowAssets && (
        <mesh
          geometry={shadowAssets.geo}
          material={shadowAssets.mat}
          position={[spec.position[0], spec.position[1] - 0.89, spec.position[2]]}
        />
      )}
    </group>
  );
}

/** Single-draw-call luminous Level 1 Origin Artifact Beacon grounded on the Core world's landmark */
function OriginArtifactBeacon({ signIndex }: { signIndex: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const recoverOriginArtifact = useUniverseStore((s) => s.recoverOriginArtifact);
  const coords = useMemo(() => getOriginLandmarkCoords(signIndex), [signIndex]);

  const { geo, mat } = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.42, 1);
    const m = new THREE.MeshBasicMaterial({
      color: '#FFE599',
      toneMapped: false,
      wireframe: false,
    });
    return { geo: g, mat: m };
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    if (!reducedMotion) {
      meshRef.current.rotation.y += Math.min(delta, 0.05) * 1.1;
      meshRef.current.position.y = coords[1] + 1.35 + Math.sin(state.clock.elapsedTime * 2.2) * 0.14;
    }
    // Auto-recover when the Traveler walks within 4.4m of the Sanctuary Landmark
    const d = Math.hypot(flightRigState.position.x - coords[0], flightRigState.position.z - coords[2]);
    if (d < 4.4 && !useUniverseStore.getState().openChord.originArtifactRecovered) {
      recoverOriginArtifact();
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geo}
      material={mat}
      position={[coords[0], coords[1] + 1.35, coords[2]]}
      onClick={(e) => {
        e.stopPropagation();
        recoverOriginArtifact();
      }}
    />
  );
}

/**
 * Mounts grounded physical 3D Hero NPCs (Mara, Idris, Solene) + Level 1 Origin Artifact Beacon
 * strictly for the currently active planet, tracking proximity without per-frame allocations.
 */
export function PlanetaryNpcLayer({
  signIndex,
  detailedGraphics,
}: {
  signIndex: number;
  detailedGraphics: boolean;
}) {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const firstCall = useUniverseStore((s) => s.openChord.firstCall);
  const midnightVote = useUniverseStore((s) => s.openChord.midnightVote);
  const originArtifactRecovered = useUniverseStore((s) => s.openChord.originArtifactRecovered);
  const isEpilogueWalk = useUniverseStore((s) => s.isEpilogueWalk);
  const setNearbyNpc = useUniverseStore((s) => s.setNearbyNpc);

  const arch = useMemo(() => getArchetypeByCore((activeExteriorIndex + 8) % 12), [activeExteriorIndex]);
  const npcs = useMemo(
    () =>
      getActivePlanetNpcs({
        signIndex,
        coreIndex: arch.core.index,
        exteriorIndex: arch.exterior.index,
        firstCall,
        midnightVote,
        isEpilogueWalk,
        detailedGraphics,
      }),
    [arch.core.index, arch.exterior.index, detailedGraphics, firstCall, isEpilogueWalk, midnightVote, signIndex],
  );

  const showOriginBeacon = !originArtifactRecovered && !isEpilogueWalk && signIndex === arch.core.index;
  // On Balanced/mobile, ensure Scorpio Core's Level 1 Beacon + Idris + Crowd never exceeds the 8-draw-call budget
  const visibleNpcs = showOriginBeacon && !detailedGraphics && signIndex === 7 ? [] : npcs;
  const proxAccRef = useRef(0);

  useFrame((_, rawDelta) => {
    proxAccRef.current += Math.min(rawDelta, 0.05);
    if (proxAccRef.current < 0.2) return;
    proxAccRef.current = 0;

    let closest: HeroNpcId | null = null;
    let bestDist = 7.5;
    for (let i = 0; i < visibleNpcs.length; i++) {
      const n = visibleNpcs[i];
      const d = Math.hypot(flightRigState.position.x - n.position[0], flightRigState.position.z - n.position[2]);
      if (d < bestDist) {
        bestDist = d;
        closest = n.id;
      }
    }
    setNearbyNpc(closest);
  });

  useEffect(() => {
    if (isMixamoRuntimeAvailable()) {
      preloadMixamoCharacter('masculine');
      preloadMixamoCharacter('feminine');
    }
    return () => {
      setNearbyNpc(null);
    };
  }, [setNearbyNpc]);

  return (
    <group name={`planetary-npcs-${signIndex}`}>
      {showOriginBeacon && <OriginArtifactBeacon signIndex={signIndex} />}
      {visibleNpcs.map((spec) => (
        <Suspense key={spec.id} fallback={null}>
          <GroundedHeroNpc spec={spec} detailedGraphics={detailedGraphics} />
        </Suspense>
      ))}
    </group>
  );
}
