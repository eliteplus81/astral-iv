import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AvatarErrorBoundary } from '../../avatar/AvatarErrorBoundary';
import {
  flightRigState,
  SculptedEtherealFigure,
  type FluidPoseInput,
} from '../../avatar/EtherealAvatar';
import { isMixamoRuntimeAvailable } from '../../avatar/mixamoManifest';
import { MixamoTravelerFigure } from '../../avatar/MixamoAvatar';
import {
  analyzeDualConstellation,
  encodeShareToken,
  type CircleMember,
} from '../../circle/circleEngine';
import { SYSTEM_SCALE } from '../../config/app';
import { renderConstellationCardDataUrl } from '../../export/snapshotCard';
import { getArchetypeByCore } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';

/** Shared synchronous post-render WebGL capture channel (Safeguard #16 — zero blank PNGs) */
export const snapshotBridge: { capture: (() => string) | null } = { capture: null };

interface SummonedEtherealFigureProps {
  member: CircleMember;
  position: [number, number, number];
  scale?: number;
  followFlightWingman?: boolean;
}

function SummonedEtherealFigure({
  member,
  position,
  scale = 1,
  followFlightWingman = false,
}: SummonedEtherealFigureProps) {
  const arch = useMemo(() => getArchetypeByCore(member.coreIndex), [member.coreIndex]);
  const posRef = useRef(new THREE.Vector3(...position));
  const desiredRef = useRef(new THREE.Vector3());
  const poseBuf = useMemo<FluidPoseInput>(
    () => ({
      position: new THREE.Vector3(...position),
      yaw: 0,
      pitch: 0,
      roll: 0,
      speed: 0,
      glide: 0,
      boost: 0,
      yawVel: 0,
      vertVel: 0,
      swimPhase: 0,
      scale,
    }),
    [],
  );

  const sampleCompanionPose = useMemo(
    () => (t: number, dt: number) => {
      if (followFlightWingman) {
        const fx = -Math.sin(flightRigState.yaw);
        const fz = -Math.cos(flightRigState.yaw);
        const rx = Math.cos(flightRigState.yaw);
        const rz = -Math.sin(flightRigState.yaw);
        desiredRef.current.set(
          flightRigState.position.x + fx * 1.45 + rx * 2.15,
          flightRigState.position.y + (flightRigState.grounded ? 0 : 0.22 + Math.sin(t * 1.8 + member.coreIndex) * 0.14),
          flightRigState.position.z + fz * 1.45 + rz * 2.15,
        );
        posRef.current.lerp(desiredRef.current, 1 - Math.exp(-dt * 4.8));
        poseBuf.position.copy(posRef.current);
        poseBuf.yaw = flightRigState.yaw + (flightRigState.grounded ? -0.18 : 0.24);
        poseBuf.pitch = flightRigState.pitch * 0.34;
        poseBuf.roll = flightRigState.bankRoll * 0.72;
        poseBuf.speed = flightRigState.speed;
        poseBuf.forwardSpeed = flightRigState.forwardSpeed;
        poseBuf.strafeSpeed = flightRigState.strafeSpeed;
        poseBuf.glide = flightRigState.glideBlend;
        poseBuf.boost = flightRigState.boostAmount * 0.85;
        poseBuf.yawVel = flightRigState.yawVel * 0.65;
        poseBuf.vertVel = flightRigState.vertVel * 0.65;
        poseBuf.swimPhase = flightRigState.swimPhase + 1.2;
        poseBuf.walkPhase = flightRigState.walkPhase + 1.4;
        poseBuf.grounded = flightRigState.grounded;
        poseBuf.emote = flightRigState.emote;
        poseBuf.emoteTime = Math.max(0, flightRigState.emoteTime - 0.18);
        poseBuf.gazeYaw = -0.25;
        poseBuf.gazePitch = flightRigState.gazePitch * 0.7;
        poseBuf.scale = scale;
      } else {
        poseBuf.position.set(
          position[0],
          position[1] + Math.sin(t * 1.7 + member.coreIndex) * 0.35,
          position[2],
        );
        poseBuf.yaw = Math.atan2(position[0], position[2]);
        poseBuf.pitch = 0;
        poseBuf.roll = 0;
        poseBuf.speed = 3.8;
        poseBuf.glide = 0.08;
        poseBuf.boost = 0;
        poseBuf.yawVel = 0;
        poseBuf.vertVel = 0;
        poseBuf.swimPhase = t * 1.5;
        poseBuf.scale = scale;
      }
      return poseBuf;
    },
    [followFlightWingman, member.coreIndex, poseBuf, position, scale],
  );

  const useMixamo = member.avatar.avatarStyle === 'mixamo' && isMixamoRuntimeAvailable();
  const phaseOffset = 1.4 + member.coreIndex * 0.7;
  const fallbackFigure = (
    <SculptedEtherealFigure
      avatar={member.avatar.avatarStyle === 'mixamo' ? { ...member.avatar, avatarStyle: 'realist' } : member.avatar}
      archetype={arch}
      scale={scale}
      enableRibbons={followFlightWingman}
      phaseOffset={phaseOffset}
      samplePose={sampleCompanionPose}
    />
  );

  return (
    <Suspense fallback={null}>
      {useMixamo ? (
        <AvatarErrorBoundary
          key={`${member.id}:${member.avatar.avatarStyle}:${member.avatar.bodyForm}`}
          fallback={fallbackFigure}
        >
          <MixamoTravelerFigure
            avatar={member.avatar}
            archetype={arch}
            scale={scale}
            enableRibbons={followFlightWingman}
            phaseOffset={phaseOffset}
            samplePose={sampleCompanionPose}
          />
        </AvatarErrorBoundary>
      ) : (
        fallbackFigure
      )}
    </Suspense>
  );
}

/**
 * Milestone 4 3D Circle & Team Constellations + Synchronous Snapshot Capture Bridge
 * - Dual Compare: Layered high-signal arcs (Exterior <-> Exterior, exact cross-layer echoes, Core <-> Core)
 *   plus summoned ethereal wingman companion avatar.
 * - Team Mode (3+ members): Spatial 12-sign capability halos over covered worlds + Celestial Council avatars
 *   around the Convergence Nexus (zero spaghetti cross-beams!).
 */
export function CircleConstellation3D() {
  const { gl, scene, camera } = useThree();

  const userCoreIndex = useUniverseStore((s) => s.userCoreIndex);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const circleMembers = useUniverseStore((s) => s.circleMembers);
  const circleOpen = useUniverseStore((s) => s.circleOpen);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const atlasOpen = useUniverseStore((s) => s.atlasOpen);
  const atelierOpen = useUniverseStore((s) => s.atelierOpen);
  const selectedCompanionId = useUniverseStore((s) => s.selectedCompanionId);
  const beamFilter = useUniverseStore((s) => s.beamFilter);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const activeRealm = useUniverseStore((s) => s.activeRealm);

  const selfCoreIndex = userCoreIndex ?? (activeExteriorIndex + 8) % 12;
  const selectedCompanion = useMemo(
    () => circleMembers.find((m) => m.id === selectedCompanionId) ?? circleMembers[0] ?? null,
    [circleMembers, selectedCompanionId],
  );

  // Register synchronous post-render WebGL capture callback (Safeguard #16)
  useEffect(() => {
    snapshotBridge.capture = () => {
      const st = useUniverseStore.getState();
      const core = st.userCoreIndex ?? (st.activeExteriorIndex + 8) % 12;
      const comp = st.circleMembers.find((m) => m.id === st.selectedCompanionId) ?? null;
      // Force fresh synchronous render immediately before copying framebuffer
      gl.render(scene, camera);
      return renderConstellationCardDataUrl({
        glCanvas: gl.domElement,
        selfCoreIndex: core,
        shareToken: encodeShareToken(core, st.avatar),
        companion: st.circleOpen && st.circleTab === 'dual' ? comp : null,
        teamCount: st.circleMembers.length,
      });
    };
    return () => {
      snapshotBridge.capture = null;
    };
  }, [gl, scene, camera]);

  // Dual high-signal bridge geometries (Safeguard #9)
  const dualBridgeMeshes = useMemo(() => {
    if (!selectedCompanion) return [];
    const analysis = analyzeDualConstellation(
      selfCoreIndex,
      selectedCompanion.coreIndex,
      selectedCompanion.name,
    );
    return analysis.bridges
      .filter((b) => {
        if (beamFilter === 'all') return true;
        if (beamFilter === 'exterior') return b.kind === 'exterior_pair';
        if (beamFilter === 'cross') return b.kind === 'cross_echo';
        return b.kind === 'core_pair';
      })
      .map((b, idx) => {
        const a = new THREE.Vector3(...b.fromSign.position);
        const c = new THREE.Vector3(...b.toSign.position);
        if (a.distanceToSquared(c) < 1) return null;
        const mid = a
          .clone()
          .add(c)
          .multiplyScalar(0.45)
          .add(new THREE.Vector3(0, (14 + idx * 5) * SYSTEM_SCALE, 0));
        const curve = new THREE.QuadraticBezierCurve3(a, mid, c);
        return {
          key: `${b.kind}_${idx}_${b.fromSign.index}_${b.toSign.index}`,
          geo: new THREE.TubeGeometry(
            curve,
            52,
            (b.kind === 'exterior_pair' ? 0.34 : 0.22) * SYSTEM_SCALE,
            8,
            false,
          ),
          color: b.color,
          opacity: b.kind === 'exterior_pair' ? 0.86 : 0.72,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selfCoreIndex, selectedCompanion, beamFilter]);

  useEffect(() => {
    return () => {
      dualBridgeMeshes.forEach((m) => m.geo.dispose());
    };
  }, [dualBridgeMeshes]);

  const showWingman = !arrivalOpen && !atlasOpen && !atelierOpen && selectedCompanion &&
    (cameraMode === 'flight' || activeRealm.kind === 'planet');

  if (circleMembers.length === 0 || (!circleOpen && !showWingman)) return null;

  const isTeamMode = false;

  return (
    <group name="circle-constellation-3d">
      {/* 1. Dual Relational High-Signal Bridges (active in space during 1-on-1 Compare Someone) */}
      {!isTeamMode &&
        circleOpen &&
        activeRealm.kind === 'space' &&
        dualBridgeMeshes.map((b) => (
          <mesh key={b.key} geometry={b.geo}>
            <meshBasicMaterial
              color={b.color}
              transparent
              opacity={b.opacity}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}

      {/* 2. Summoned Companion Wingman in Flight Mode AND Inside Planetary Realms! */}
      {!isTeamMode && showWingman && selectedCompanion && (
        <SummonedEtherealFigure
          member={selectedCompanion}
          position={[8, 15, 58]}
          scale={0.96}
          followFlightWingman
        />
      )}

      {/* 3. Team Mode Spatial 12-Sign Capability Halos + Council Avatars */}
      {isTeamMode &&
        circleMembers.map((member, idx) => {
          const arch = getArchetypeByCore(member.coreIndex);
          const p = arch.exterior.position;
          const angle = (idx / Math.max(1, circleMembers.length)) * Math.PI * 2;
          const councilPos: [number, number, number] = [
            Math.cos(angle) * 20,
            7.5,
            Math.sin(angle) * 20,
          ];
          return (
            <group key={member.id}>
              {/* Luminous vertical capability halo around covered Exterior planet */}
              <mesh position={[p[0], p[1], p[2]]} rotation={[Math.PI * 0.5, 0, 0]}>
                <torusGeometry args={[arch.exterior.visual.radius * 2.15, 0.16 * SYSTEM_SCALE, 10, 56]} />
                <meshBasicMaterial
                  color={arch.exterior.visual.secondaryColor}
                  transparent
                  opacity={0.78}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              {/* Summoned Celestial Council Avatar orbiting Convergence Nexus */}
              <SummonedEtherealFigure member={member} position={councilPos} scale={3.6} />
            </group>
          );
        })}
    </group>
  );
}
