import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarProfile } from '../../avatar/avatarConfig';
import { AvatarErrorBoundary } from '../../avatar/AvatarErrorBoundary';
import { flightRigState, SculptedEtherealFigure, type FluidPoseInput } from '../../avatar/EtherealAvatar';
import { MixamoTravelerFigure } from '../../avatar/MixamoAvatar';
import { preloadMixamoCharacter } from '../../avatar/mixamoLoader';
import { isMixamoRuntimeAvailable } from '../../avatar/mixamoManifest';
import type { AvatarEmoteId } from '../../avatar/humanKinematics';
import {
  OPEN_CHORD_CAST,
  type ChordPartnerId,
  type HeroNpcId,
  type MidnightVoteId,
} from '../../framework/openChordStory';
import { getArchetypeByCore } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import {
  getRouteCenterX,
  sampleFloatingStructureHeight,
  samplePlanetTerrainHeight,
} from './planetaryTerrain';

export interface ActivePlanetNpcSpec {
  id: HeroNpcId;
  name: string;
  roleTitle: string;
  position: readonly [number, number, number];
  baseYaw: number;
  avatar: AvatarProfile;
  coreIndex: number;
  idleEmote: AvatarEmoteId;
}

/** Bespoke racially diverse Mixamo AvatarProfile looks for Mara, Idris, and Solene */
export const HERO_NPC_AVATARS: Readonly<Record<HeroNpcId, AvatarProfile>> = {
  mara: {
    avatarStyle: 'mixamo',
    bodyForm: 'feminine',
    heritage: 'latine',
    eyeTone: 'deep_brown',
    skinTone: '#A86D4A',
    skinCelestialSheen: 0.16,
    hairStyle: 'swept',
    hairColor: '#241812',
    garmentStyle: 'tunic',
    garmentPrimary: '#2A313D',
    garmentSecondary: '#D8BA88',
    iridescence: 0.08,
    trimFinish: 'champagne',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
  idris: {
    avatarStyle: 'mixamo',
    bodyForm: 'masculine',
    heritage: 'east_african',
    eyeTone: 'deep_brown',
    skinTone: '#4E2B1C',
    skinCelestialSheen: 0.20,
    hairStyle: 'coils',
    hairColor: '#131417',
    garmentStyle: 'tunic',
    garmentPrimary: '#1D2E42',
    garmentSecondary: '#90B8DC',
    iridescence: 0.08,
    trimFinish: 'silver',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
  solene: {
    avatarStyle: 'mixamo',
    bodyForm: 'feminine',
    heritage: 'east_asian',
    eyeTone: 'amber',
    skinTone: '#DCAC86',
    skinCelestialSheen: 0.14,
    hairStyle: 'swept',
    hairColor: '#16181F',
    garmentStyle: 'tunic',
    garmentPrimary: '#1D2434',
    garmentSecondary: '#CFDCEB',
    iridescence: 0.10,
    trimFinish: 'silver',
    crownStyle: 'none',
    showRibbons: false,
    showOrbitMoons: false,
  },
};

function resolveLandmarkCoords(signIndex: number, offsetX = 0, targetZ = -17.5): [number, number, number] {
  const baseX = getRouteCenterX(signIndex, targetZ);
  let x = baseX + offsetX;
  let z = targetZ;
  const floatingY = sampleFloatingStructureHeight(signIndex, x, z);
  if (floatingY !== null) {
    return [x, floatingY, z];
  }
  // Fallback onto exact deck centerline if offset stepped off floating bridge
  const centerFloatY = sampleFloatingStructureHeight(signIndex, baseX, targetZ);
  if (centerFloatY !== null) {
    x = baseX;
    return [x, centerFloatY, z];
  }
  // Solid planets
  const y = samplePlanetTerrainHeight(signIndex, x, z);
  return [x, y, z];
}

export function getOriginLandmarkCoords(signIndex: number): [number, number, number] {
  const z = signIndex === 0 ? -17.5 : -15.5;
  return resolveLandmarkCoords(signIndex, 0, z);
}

/**
 * Resolves the grounded Hero NPCs for the currently active planet, strictly respecting:
 * - Max 1 skinned Hero NPC on Balanced/mobile (`!detailedGraphics`)
 * - Up to 2–3 on Detailed desktop for multi-character Epilogue Walks
 * - Empty overlook (`[]`) on Ending 5 (`undecided_silence`)
 */
export function getActivePlanetNpcs(params: {
  signIndex: number;
  coreIndex: number;
  exteriorIndex: number;
  firstCall: ChordPartnerId | null;
  midnightVote: MidnightVoteId | null;
  isEpilogueWalk: boolean;
  detailedGraphics: boolean;
}): ActivePlanetNpcSpec[] {
  const { signIndex, exteriorIndex, firstCall, midnightVote, isEpilogueWalk, detailedGraphics } = params;

  // Ending 5 — 12:01 AM Undecided Silence: completely empty overlook
  if (midnightVote === 'undecided_silence' && isEpilogueWalk) {
    return [];
  }

  const makeSpec = (id: HeroNpcId, offsetX = 0, z = -17.5, idleEmote: AvatarEmoteId = 'none'): ActivePlanetNpcSpec => {
    const [x, groundY, pz] = resolveLandmarkCoords(signIndex, offsetX, z);
    const cast = OPEN_CHORD_CAST[id];
    // Face cleanly back along the approach route toward the incoming Traveler (+Z)
    return {
      id,
      name: cast.name,
      roleTitle: cast.role,
      position: [x, groundY + 0.92, pz],
      baseYaw: Math.PI,
      avatar: HERO_NPC_AVATARS[id],
      coreIndex: cast.coreIndex,
      idleEmote,
    };
  };

  const list: ActivePlanetNpcSpec[] = [];

  // Core story home worlds: Saturn (Mara), Pluto (Idris), Mercury Terminator (Solene)
  if (signIndex === 9) {
    // Saturn: Mara at the ring-watcher plaza; in twelve_full Epilogue Walk on Detailed desktop, Idris also pauses near the ramp edge
    list.push(makeSpec('mara', 0, -19.2, midnightVote === 'twelve_full' ? 'inspect' : 'none'));
    if (detailedGraphics && midnightVote === 'twelve_full' && isEpilogueWalk) {
      list.push(makeSpec('idris', 3.4, -17.2, 'meditate'));
    }
  } else if (signIndex === 7) {
    // Pluto: Idris waits on Sputnik Planitia (unless twelve_full Epilogue Walk shows the locked barrier after he leaves)
    if (!(midnightVote === 'twelve_full' && isEpilogueWalk)) {
      list.push(makeSpec('idris', 0, -17.5, midnightVote === 'four_open' ? 'wave' : 'inspect'));
    }
  } else if (signIndex === 2) {
    // Mercury Terminator: Solene at the twin solar-mirror ridge
    list.push(makeSpec('solene', 0, -17.5, 'inspect'));
  } else if (signIndex === exteriorIndex) {
    // Level 2 Exterior Confrontation: Mara (if answered Mara first) or Idris (otherwise) physically waits at the overlook
    const partner: HeroNpcId = firstCall === 'mara' ? 'mara' : 'idris';
    list.push(makeSpec(partner, 0, -16.5, 'inspect'));
  }

  // Enforce Balanced/mobile hard cap: max 1 full skinned Hero NPC on screen
  return detailedGraphics ? list.slice(0, 3) : list.slice(0, 1);
}

export function getHeroNpcDialogueLines(
  npcId: HeroNpcId,
  params: {
    exteriorName: string;
    firstCall: ChordPartnerId | null;
    midnightVote: MidnightVoteId | null;
    originArtifactRecovered: boolean;
    artifactName: string;
    isEpilogueWalk: boolean;
  },
): { heading: string; quote: string; followUp: string } {
  const { exteriorName, firstCall, midnightVote, originArtifactRecovered, artifactName, isEpilogueWalk } = params;

  if (midnightVote === 'four_open' && isEpilogueWalk) {
    if (npcId === 'idris') {
      return {
        heading: 'Idris · Sputnik Planitia Overlook',
        quote: '“Listen across the glacier. The woman from Station Four just heard her mother’s song clear the terminator—no turnstile, no clearance. Four anchors hold.”',
        followUp: '“Mara will hate this week, and ten people still need real placement on Monday. Don’t let the quiet sky make you forget what we asked her crew to carry.”',
      };
    }
    return {
      heading: 'Mara · Saturn Drydock Bay 4',
      quote: '“The spare bays are powered down to skeleton dusk crew. You kept your word to Pluto—now show up at 08:00 and sit beside me on every single severance call.”',
      followUp: '“At least you walked down here in person instead of hiding behind an orbital memo.”',
    };
  }

  if (midnightVote === 'twelve_full' && isEpilogueWalk) {
    if (npcId === 'mara') {
      return {
        heading: 'Mara · Saturn Ring-Watcher Plaza',
        quote: '“All fourteen crew cleared their morning rosters, and the wire settled my bond at 00:05. The drydocks are alive—and Idris left his anchor key on the rail before boarding the shuttle.”',
        followUp: '“Keep that Appendix C review threshold posted in daylight. If we hit the number, I’ll stand beside you when we force the board vote.”',
      };
    }
    if (npcId === 'idris') {
      return {
        heading: 'Idris · Departure Airlock',
        quote: '“Every unconsented master drive is packed in my case. You didn’t lie about what you chose, and you didn’t ask me to clap for it.”',
        followUp: '“When you ever actually open that dark gap over Pluto, send me the public log. Until then, keep the crew whole.”',
      };
    }
  }

  if (npcId === 'mara') {
    return {
      heading: 'Mara · Chief Structural Steward',
      quote:
        firstCall === 'mara'
          ? `“You called me first, and now you’re standing on the deck—good. Look out at these drydocks: fourteen technicians left safer jobs on my name, and your ${exteriorName} offer never once said what happens to them if we walk.”`
          : `“You answered Idris before you called me, and now you’re here. Fine—look at the rigs with your own eyes before you sign ten families out of a year’s work.”`,
      followUp: originArtifactRecovered
        ? `“I see you pulled ${artifactName} off the ridge. Keep it ready for 11:54—Solene respects hard records more than speeches.”`
        : '“Check my unsent spring ledger before midnight. I burned my own bond so you two wouldn’t panic.”',
    };
  }

  if (npcId === 'idris') {
    return {
      heading: 'Idris · Acoustic Archivist',
      quote:
        firstCall === 'idris'
          ? `“You heard the lock before you chased the clock. Stand here and listen to the Rim-Walkers—they sang into my recorder because your ${exteriorName} promise sounded like an open door.”`
          : `“You called Mara’s ledger before you called me. Now you’re standing on the rim—read page nine and tell these families why their own voices belong behind a paywall.”`,
      followUp: originArtifactRecovered
        ? `“You brought ${artifactName}. Good—put it on the midnight table before Solene tells us there’s only one math.”`
        : '“Look at my four-world sketch in Chapter 3. Four anchors, zero Consortium money, nobody locked outside.”',
    };
  }

  return {
    heading: 'Solene · Meridian Consortium Director',
    quote: '“Welcome to the terminator ridge. My scribes tracked every line of the charter—an unfunded commons dies in eighteen months; a twelve-world Meridian bridge holds for thirty years.”',
    followUp: originArtifactRecovered
      ? `“I heard you recovered ${artifactName}. Bring verifiable numbers to 11:54 PM, not requests for forty-eight more hours.”`
      : '“Midnight is board policy, not theatrics. Decide what you are willing to lose before the clock hits zero.”',
  };
}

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
