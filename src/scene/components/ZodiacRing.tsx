import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SYSTEM_SCALE } from '../../config/app';
import { getArchetypeByExterior, ZODIAC_SIGNS } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { ZodiacPlanet, type ArchetypeRole } from './ZodiacPlanet';

/**
 * Renders the 12 Zodiac Worlds, the subtle golden-pearl orbital zodiac horizon,
 * the luminous Four-Sign Architecture geometry (with 3-Stage Animated Ignition),
 * and close-up Orbital Sanctuary diamond satellites around any focused planet.
 */
export function ZodiacRing({ detailedGraphics }: { detailedGraphics: boolean }) {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const focusedPlanetIndex = useUniverseStore((s) => s.focusedPlanetIndex);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const showFourSignGeometry = useUniverseStore((s) => !s.hudHidden && s.showFourSignGeometry);
  const showOrbitGuides = useUniverseStore((s) => !s.hudHidden && s.cosmos.showOrbitGuides);
  const planetScale = useUniverseStore((s) => s.cosmos.planetScale);
  const ignitionStage = useUniverseStore((s) => s.ignitionStage);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const openDrawer = useUniverseStore((s) => s.openDrawer);

  const pulseDotRef = useRef<THREE.Mesh>(null);
  const pulseDot2Ref = useRef<THREE.Mesh>(null);
  const sanctuaryGroupRef = useRef<THREE.Group>(null);
  const pulseProgress = useRef(0);
  const stageAnimRef = useRef(1);

  const archetype = useMemo(
    () => getArchetypeByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );

  // Reset progressive draw progress when entering stage 2 or 3
  useEffect(() => {
    if (ignitionStage === 2 || ignitionStage === 3) {
      stageAnimRef.current = 0;
    } else {
      stageAnimRef.current = 1;
    }
  }, [ignitionStage]);

  // Smooth closed zodiac horizon ring connecting all 12 planet positions
  const horizonRingGeometry = useMemo(() => {
    const pts = ZODIAC_SIGNS.map((s) => new THREE.Vector3(...s.position));
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    return new THREE.TubeGeometry(curve, 180, 0.042 * SYSTEM_SCALE, 8, true);
  }, []);

  // Active Four-Sign Geometry curves (+120° Core -> Exterior arc, ±90° Internal beams)
  const fourSignGeometry = useMemo(() => {
    const corePos = new THREE.Vector3(...archetype.core.position);
    const extPos = new THREE.Vector3(...archetype.exterior.position);
    const intAPos = new THREE.Vector3(...archetype.internals[0].position);
    const intBPos = new THREE.Vector3(...archetype.internals[1].position);

    const midCoreExt = corePos.clone().add(extPos).multiplyScalar(0.5);
    midCoreExt.multiplyScalar(0.76);
    midCoreExt.y += 15.0 * SYSTEM_SCALE;
    const coreToExtCurve = new THREE.QuadraticBezierCurve3(corePos, midCoreExt, extPos);
    const coreToExtGeo = new THREE.TubeGeometry(coreToExtCurve, 72, 0.21 * SYSTEM_SCALE, 10, false);

    const midA = corePos.clone().lerp(intAPos, 0.5);
    midA.y -= 5.0 * SYSTEM_SCALE;
    const internalACurve = new THREE.QuadraticBezierCurve3(corePos, midA, intAPos);
    const internalAGeo = new THREE.TubeGeometry(internalACurve, 48, 0.14 * SYSTEM_SCALE, 8, false);

    const midB = corePos.clone().lerp(intBPos, 0.5);
    midB.y -= 5.0 * SYSTEM_SCALE;
    const internalBCurve = new THREE.QuadraticBezierCurve3(corePos, midB, intBPos);
    const internalBGeo = new THREE.TubeGeometry(internalBCurve, 48, 0.14 * SYSTEM_SCALE, 8, false);

    const oppositionCurve = new THREE.LineCurve3(intAPos, intBPos);
    const oppositionGeo = new THREE.TubeGeometry(oppositionCurve, 24, 0.065 * SYSTEM_SCALE, 6, false);

    return {
      coreToExtCurve,
      coreToExtGeo,
      internalAGeo,
      internalBGeo,
      oppositionGeo,
    };
  }, [archetype]);

  useEffect(() => {
    return () => {
      horizonRingGeometry.dispose();
    };
  }, [horizonRingGeometry]);

  useEffect(() => {
    return () => {
      fourSignGeometry.coreToExtGeo.dispose();
      fourSignGeometry.internalAGeo.dispose();
      fourSignGeometry.internalBGeo.dispose();
      fourSignGeometry.oppositionGeo.dispose();
    };
  }, [fourSignGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = reducedMotion ? 0.06 : 0.24;
    pulseProgress.current = (pulseProgress.current + dt * speed) % 1;

    if (stageAnimRef.current < 1) {
      stageAnimRef.current = Math.min(1, stageAnimRef.current + dt * 0.9);
    }

    // Progressive drawRange animation during Ignition Stage 2 (+120°) & Stage 3 (±90°)
    const ceIndexCount = fourSignGeometry.coreToExtGeo.index?.count ?? 0;
    const intIndexCount = fourSignGeometry.internalAGeo.index?.count ?? 0;

    if (ignitionStage === 1) {
      fourSignGeometry.coreToExtGeo.setDrawRange(0, 0);
      fourSignGeometry.internalAGeo.setDrawRange(0, 0);
      fourSignGeometry.internalBGeo.setDrawRange(0, 0);
    } else if (ignitionStage === 2) {
      fourSignGeometry.coreToExtGeo.setDrawRange(0, Math.floor(ceIndexCount * stageAnimRef.current));
      fourSignGeometry.internalAGeo.setDrawRange(0, 0);
      fourSignGeometry.internalBGeo.setDrawRange(0, 0);
    } else if (ignitionStage === 3) {
      fourSignGeometry.coreToExtGeo.setDrawRange(0, ceIndexCount);
      const count = Math.floor(intIndexCount * stageAnimRef.current);
      fourSignGeometry.internalAGeo.setDrawRange(0, count);
      fourSignGeometry.internalBGeo.setDrawRange(0, count);
    } else {
      fourSignGeometry.coreToExtGeo.setDrawRange(0, ceIndexCount);
      fourSignGeometry.internalAGeo.setDrawRange(0, intIndexCount);
      fourSignGeometry.internalBGeo.setDrawRange(0, intIndexCount);
    }

    if (showFourSignGeometry && ignitionStage !== 1) {
      if (pulseDotRef.current) {
        const u = ignitionStage === 2 ? stageAnimRef.current : pulseProgress.current;
        pulseDotRef.current.position.copy(fourSignGeometry.coreToExtCurve.getPoint(u));
      }
      if (pulseDot2Ref.current) {
        const u2 = (pulseProgress.current + 0.5) % 1;
        pulseDot2Ref.current.position.copy(fourSignGeometry.coreToExtCurve.getPoint(u2));
      }
    }

    if (sanctuaryGroupRef.current) {
      sanctuaryGroupRef.current.rotation.y += dt * (reducedMotion ? 0.08 : 0.28);
    }
  });

  const getRoleForIndex = (idx: number): ArchetypeRole => {
    if (ignitionStage === 1) {
      return idx === archetype.core.index ? 'core' : null;
    }
    if (ignitionStage === 2) {
      if (idx === archetype.core.index) return 'core';
      if (idx === archetype.exterior.index) return 'exterior';
      return null;
    }
    if (idx === archetype.exterior.index) return 'exterior';
    if (idx === archetype.core.index) return 'core';
    if (idx === archetype.internals[0].index || idx === archetype.internals[1].index) {
      return 'internal';
    }
    return null;
  };

  const focusedSign =
    cameraMode === 'planet' && focusedPlanetIndex !== null && ignitionStage === 0
      ? ZODIAC_SIGNS[focusedPlanetIndex]
      : null;

  const scaleMult = planetScale === 'grand' ? 1.18 : 1.0;
  const isOverview = cameraMode === 'overview';

  return (
    <group name="zodiac-ring-system">
      {/* Hairline celestial zodiac ring horizon */}
      {showOrbitGuides && (
        <mesh geometry={horizonRingGeometry}>
          <meshBasicMaterial
            color="#E8C568"
            transparent
            opacity={isOverview ? 0.34 : 0.11}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Luminous Four-Sign Geometry (+120° Solar Gold Core -> Exterior & ±90° Amethyst-Pearl Internals) */}
      {showFourSignGeometry && (
        <group name="four-sign-geometry-overlay">
          {ignitionStage !== 1 && (
            <>
              <mesh geometry={fourSignGeometry.coreToExtGeo}>
                <meshBasicMaterial
                  color="#FFC538"
                  transparent
                  opacity={isOverview ? 0.94 : 0.09}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
              <mesh ref={pulseDotRef}>
                <sphereGeometry args={[0.98 * SYSTEM_SCALE, 16, 16]} />
                <meshBasicMaterial color="#FFF7D6" toneMapped={false} />
              </mesh>
              {ignitionStage !== 2 && (
                <mesh ref={pulseDot2Ref}>
                  <sphereGeometry args={[0.72 * SYSTEM_SCALE, 16, 16]} />
                  <meshBasicMaterial color="#FFC538" toneMapped={false} />
                </mesh>
              )}
            </>
          )}

          {(ignitionStage === 0 || ignitionStage === 3) && (
            <>
              <mesh geometry={fourSignGeometry.internalAGeo}>
                <meshBasicMaterial
                  color="#A56EFF"
                  transparent
                  opacity={isOverview ? 0.86 : 0.09}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
              <mesh geometry={fourSignGeometry.internalBGeo}>
                <meshBasicMaterial
                  color="#A56EFF"
                  transparent
                  opacity={isOverview ? 0.86 : 0.09}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
              <mesh geometry={fourSignGeometry.oppositionGeo}>
                <meshBasicMaterial
                  color="#8B5CF6"
                  transparent
                  opacity={isOverview ? 0.34 : 0.06}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            </>
          )}
        </group>
      )}

      {/* Orbital Sanctuary Interactive Observatory Probes (4 sleek metallic ringed telemetry beacons) */}
      {focusedSign && (
        <group
          ref={sanctuaryGroupRef}
          position={focusedSign.position}
          name="orbital-sanctuary-nodes"
        >
          {[
            { angle: 0, color: '#E8EEF8', tab: 'guide' as const },
            { angle: Math.PI * 0.5, color: '#E5C374', tab: 'manual' as const },
            { angle: Math.PI, color: '#A99CE8', tab: 'situations' as const },
            { angle: Math.PI * 1.5, color: '#68BEE8', tab: 'learn' as const },
          ].map((node, i) => {
            const orbitR = focusedSign.visual.radius * scaleMult * 2.55;
            return (
              <group
                key={i}
                position={[
                  Math.cos(node.angle) * orbitR,
                  Math.sin(i * 1.6) * focusedSign.visual.radius * 0.28,
                  Math.sin(node.angle) * orbitR,
                ]}
                onClick={(e) => {
                  e.stopPropagation();
                  openDrawer(node.tab);
                }}
                onPointerOver={() => {
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'default';
                }}
              >
                <mesh>
                  <sphereGeometry args={[focusedSign.visual.radius * 0.045, 16, 16]} />
                  <meshStandardMaterial
                    color="#D8DEE8"
                    emissive={node.color}
                    emissiveIntensity={0.75}
                    metalness={0.86}
                    roughness={0.24}
                  />
                </mesh>
                <mesh rotation={[Math.PI * 0.38, i * 0.7, 0]}>
                  <torusGeometry args={[focusedSign.visual.radius * 0.085, focusedSign.visual.radius * 0.005, 8, 28]} />
                  <meshStandardMaterial
                    color={node.color}
                    emissive={node.color}
                    emissiveIntensity={0.45}
                    metalness={0.88}
                    roughness={0.28}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* All Twelve Sculptural Zodiac Worlds */}
      {ZODIAC_SIGNS.map((sign) => (
        <ZodiacPlanet key={sign.name} sign={sign} role={getRoleForIndex(sign.index)} detailedGraphics={detailedGraphics} />
      ))}
    </group>
  );
}
