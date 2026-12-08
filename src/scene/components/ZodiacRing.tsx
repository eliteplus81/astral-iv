import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SYSTEM_SCALE } from '../../config/app';
import { OPEN_CHORD_CAST } from '../../framework/openChordStory';
import { getArchetypeByExterior, ZODIAC_SIGNS } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { ZodiacPlanet, type ArchetypeRole } from './ZodiacPlanet';

/** Crisp non-hue-dependent narrative marker texture (◆ Mara / ◎ Idris / ◇ Outer-Rim Debt) */
function createCastMarkerTexture(symbol: string, title: string, subtitle: string, strokeHex: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 520;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const x = 24;
  const y = 16;
  const w = canvas.width - 48;
  const h = 96;
  ctx.fillStyle = 'rgba(7, 11, 24, 0.84)';
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = strokeHex;
  ctx.font = '600 22px "Barlow Condensed", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${symbol}  ${title.toUpperCase()}`, canvas.width / 2, 54);

  ctx.fillStyle = '#E6ECF8';
  ctx.font = '500 21px Fahkwang, system-ui, sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 90);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Renders the 12 Zodiac Worlds, the subtle golden-pearl orbital zodiac horizon,
 * the luminous Four-Sign Architecture geometry (with 3-Stage Animated Ignition),
 * Open Chord cast constellation markers (◆ Mara / ◎ Idris / ◇ Outer-Rim Debt),
 * Chapter 5 permanent ring transformation (4-world open vs 12-world with outer gap),
 * and close-up Orbital Sanctuary diamond satellites around any focused planet.
 */
export function ZodiacRing({ detailedGraphics }: { detailedGraphics: boolean }) {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const focusedPlanetIndex = useUniverseStore((s) => s.focusedPlanetIndex);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const storyStep = useUniverseStore((s) => s.storyStep);
  const midnightVote = useUniverseStore((s) => s.openChord.midnightVote);
  const activeCinematic = useUniverseStore((s) => s.activeCinematic);
  const hudHidden = useUniverseStore((s) => s.hudHidden);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const showFourSignGeometry = useUniverseStore((s) => !s.hudHidden && s.showFourSignGeometry);
  const showOrbitGuides = useUniverseStore((s) => !s.hudHidden && s.cosmos.showOrbitGuides);
  const planetScale = useUniverseStore((s) => s.cosmos.planetScale);
  const ignitionStage = useUniverseStore((s) => s.ignitionStage);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const openDrawer = useUniverseStore((s) => s.openDrawer);

  const pulseDotRef = useRef<THREE.Mesh>(null);
  const pulseDot2Ref = useRef<THREE.Mesh>(null);
  const meridianPulseRef = useRef<THREE.Mesh>(null);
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

  // Chapter 5 (twelve_full): Radiant Meridian ring spanning 11 worlds with a deliberate dark gap across Pluto (index 7)
  const meridianGapRing = useMemo(() => {
    const orderedIndices = [8, 9, 10, 11, 0, 1, 2, 3, 4, 5, 6];
    const pts = orderedIndices.map((idx) => new THREE.Vector3(...ZODIAC_SIGNS[idx].position));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
    const geo = new THREE.TubeGeometry(curve, 180, 0.115 * SYSTEM_SCALE, 10, false);
    return { curve, geo };
  }, []);

  // Active Four-Sign Geometry curves (+120° Core -> Exterior arc, ±90° Internal beams, & 4-world open chord loop)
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

    // Chapter 5 (four_open): Unbroken luminous 4-world chord polygon connecting the player's four worlds
    const openChordLoop = new THREE.CatmullRomCurve3(
      [corePos, intAPos, extPos, intBPos],
      true,
      'catmullrom',
      0.35,
    );
    const openChordLoopGeo = new THREE.TubeGeometry(openChordLoop, 120, 0.155 * SYSTEM_SCALE, 10, true);

    return {
      coreToExtCurve,
      coreToExtGeo,
      internalAGeo,
      internalBGeo,
      oppositionGeo,
      openChordLoop,
      openChordLoopGeo,
    };
  }, [archetype]);

  const castMarkerTextures = useMemo(() => {
    const mara = createCastMarkerTexture(
      OPEN_CHORD_CAST.mara.symbol,
      'Mara',
      OPEN_CHORD_CAST.mara.planetLabel,
      '#F1DDC2',
    );
    const idris = createCastMarkerTexture(
      OPEN_CHORD_CAST.idris.symbol,
      'Idris',
      OPEN_CHORD_CAST.idris.planetLabel,
      '#A8D8FF',
    );
    const outerGap = createCastMarkerTexture(
      '◇',
      'Outer-Rim Debt',
      'Appendix C · Pluto Gap',
      '#FFAE8E',
    );
    return { mara, idris, outerGap };
  }, []);

  useEffect(() => {
    return () => {
      horizonRingGeometry.dispose();
      meridianGapRing.geo.dispose();
      castMarkerTextures.mara?.dispose();
      castMarkerTextures.idris?.dispose();
      castMarkerTextures.outerGap?.dispose();
    };
  }, [castMarkerTextures, horizonRingGeometry, meridianGapRing]);

  useEffect(() => {
    return () => {
      fourSignGeometry.coreToExtGeo.dispose();
      fourSignGeometry.internalAGeo.dispose();
      fourSignGeometry.internalBGeo.dispose();
      fourSignGeometry.oppositionGeo.dispose();
      fourSignGeometry.openChordLoopGeo.dispose();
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
        const curve = midnightVote === 'four_open' ? fourSignGeometry.openChordLoop : fourSignGeometry.coreToExtCurve;
        pulseDotRef.current.position.copy(curve.getPoint(u));
      }
      if (pulseDot2Ref.current) {
        const u2 = (pulseProgress.current + 0.5) % 1;
        const curve = midnightVote === 'four_open' ? fourSignGeometry.openChordLoop : fourSignGeometry.coreToExtCurve;
        pulseDot2Ref.current.position.copy(curve.getPoint(u2));
      }
    }

    if (midnightVote === 'twelve_full' && meridianPulseRef.current) {
      meridianPulseRef.current.position.copy(meridianGapRing.curve.getPoint(pulseProgress.current));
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
  const showCastMarkers = isOverview && !hudHidden && !arrivalOpen && storyStep >= 4;
  const maraSign = ZODIAC_SIGNS[OPEN_CHORD_CAST.mara.exteriorIndex];
  const idrisSign = ZODIAC_SIGNS[OPEN_CHORD_CAST.idris.exteriorIndex];
  const maraOverlapsPlayer = getRoleForIndex(maraSign.index) !== null;
  const idrisOverlapsPlayer = getRoleForIndex(idrisSign.index) !== null;

  const getChordStateForPlanet = (idx: number) => {
    if (midnightVote === 'undecided_silence') {
      return 'silence_dim' as const;
    }
    if (midnightVote === 'four_open') {
      return getRoleForIndex(idx) !== null ? 'four_lit' as const : 'four_dim' as const;
    }
    if (midnightVote === 'twelve_full') {
      return idx === OPEN_CHORD_CAST.idris.exteriorIndex ? 'outer_gap' as const : 'twelve_lit' as const;
    }
    return 'default' as const;
  };
  const isRingFracturing = activeCinematic?.id === 'ring_fracture';
  const isSilenceEnding = midnightVote === 'undecided_silence';

  return (
    <group name="zodiac-ring-system">
      {/* Hairline celestial zodiac ring horizon (dims in 4-world open / silence endings, severed at Pluto in 12-world ending) */}
      {showOrbitGuides && (
        <mesh geometry={horizonRingGeometry}>
          <meshBasicMaterial
            color={isSilenceEnding ? '#7A89A8' : isRingFracturing ? '#FFAE5C' : '#E8C568'}
            transparent
            opacity={
              isSilenceEnding
                ? 0.16
                : midnightVote === 'four_open'
                  ? (isOverview ? 0.08 : 0.04)
                  : midnightVote === 'twelve_full'
                    ? 0.07
                    : isRingFracturing
                      ? 0.72
                      : (isOverview ? 0.34 : 0.11)
            }
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Chapter 5 (twelve_full): Radiant 12-world Meridian Chord with deliberate dark outer-rim gap across Pluto */}
      {midnightVote === 'twelve_full' && !hudHidden && (
        <group name="meridian-twelve-chord">
          <mesh geometry={meridianGapRing.geo}>
            <meshBasicMaterial
              color="#FFE28A"
              transparent
              opacity={isOverview ? 0.90 : 0.16}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={meridianPulseRef}>
            <sphereGeometry args={[1.05 * SYSTEM_SCALE, 16, 16]} />
            <meshBasicMaterial color="#FFF8DE" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Luminous Four-Sign Geometry (+120° Solar Gold Core -> Exterior, ±90° Internals & 4-World Open Chord) */}
      {showFourSignGeometry && (
        <group name="four-sign-geometry-overlay">
          {midnightVote === 'four_open' && (
            <mesh geometry={fourSignGeometry.openChordLoopGeo}>
              <meshBasicMaterial
                color="#FFF0BF"
                transparent
                opacity={isOverview ? 0.96 : 0.16}
                toneMapped={false}
                depthWrite={false}
              />
            </mesh>
          )}
          {ignitionStage !== 1 && (
            <>
              <mesh geometry={fourSignGeometry.coreToExtGeo}>
                <meshBasicMaterial
                  color={isSilenceEnding ? '#6F7E9B' : midnightVote === 'four_open' ? '#FFE182' : isRingFracturing ? '#FFB85C' : '#FFC538'}
                  transparent
                  opacity={isSilenceEnding ? 0.22 : isOverview ? (midnightVote === 'four_open' ? 1.0 : 0.94) : 0.09}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
              {!isSilenceEnding && (
                <mesh ref={pulseDotRef}>
                  <sphereGeometry args={[0.98 * SYSTEM_SCALE, 16, 16]} />
                  <meshBasicMaterial color="#FFF7D6" toneMapped={false} />
                </mesh>
              )}
              {ignitionStage !== 2 && !isSilenceEnding && (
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
                  color={isSilenceEnding ? '#64728D' : midnightVote === 'four_open' ? '#E9D5FF' : '#A56EFF'}
                  transparent
                  opacity={isSilenceEnding ? 0.18 : isOverview ? (midnightVote === 'four_open' ? 0.94 : 0.86) : 0.09}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
              <mesh geometry={fourSignGeometry.internalBGeo}>
                <meshBasicMaterial
                  color={isSilenceEnding ? '#64728D' : midnightVote === 'four_open' ? '#E9D5FF' : '#A56EFF'}
                  transparent
                  opacity={isSilenceEnding ? 0.18 : isOverview ? (midnightVote === 'four_open' ? 0.94 : 0.86) : 0.09}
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

      {/* Chapter 4–5 Cast Constellation Markers (non-hue-dependent shapes: ◆ Mara / ◎ Idris / ◇ Outer-Rim Debt) */}
      {showCastMarkers && (
        <group name="open-chord-cast-markers">
          {/* ◆ Mara — Capricorn · Saturn (rotated 4-segment ring forms a crisp diamond) */}
          <group position={maraSign.position}>
            <mesh rotation={[Math.PI * 0.5, 0, Math.PI * 0.25]}>
              <ringGeometry args={[maraSign.visual.radius * scaleMult * 2.55, maraSign.visual.radius * scaleMult * 2.72, 4]} />
              <meshBasicMaterial color="#F1DDC2" side={THREE.DoubleSide} transparent opacity={0.86} toneMapped={false} depthWrite={false} />
            </mesh>
            {castMarkerTextures.mara && (
              <sprite
                position={[0, -(maraSign.visual.radius * scaleMult + (maraOverlapsPlayer ? 9.5 : 5.4) * SYSTEM_SCALE), 0]}
                scale={[15.5 * SYSTEM_SCALE, 3.8 * SYSTEM_SCALE, 1]}
              >
                <spriteMaterial map={castMarkerTextures.mara} transparent depthTest={false} depthWrite={false} opacity={0.94} />
              </sprite>
            )}
          </group>

          {/* ◎ Idris (before vote / 4-world open) OR ◇ Outer-Rim Debt Gap (12-world Meridian vote) on Scorpio · Pluto */}
          <group position={idrisSign.position}>
            {midnightVote === 'twelve_full' ? (
              <>
                <mesh rotation={[Math.PI * 0.5, 0, 0]}>
                  <ringGeometry args={[idrisSign.visual.radius * scaleMult * 3.1, idrisSign.visual.radius * scaleMult * 3.45, 4]} />
                  <meshBasicMaterial color="#FFAE8E" side={THREE.DoubleSide} transparent opacity={0.92} toneMapped={false} depthWrite={false} />
                </mesh>
                {castMarkerTextures.outerGap && (
                  <sprite
                    position={[0, -(idrisSign.visual.radius * scaleMult + (idrisOverlapsPlayer ? 9.8 : 5.8) * SYSTEM_SCALE), 0]}
                    scale={[16.8 * SYSTEM_SCALE, 4.1 * SYSTEM_SCALE, 1]}
                  >
                    <spriteMaterial map={castMarkerTextures.outerGap} transparent depthTest={false} depthWrite={false} opacity={0.96} />
                  </sprite>
                )}
              </>
            ) : (
              <>
                <mesh rotation={[Math.PI * 0.5, 0, 0]}>
                  <ringGeometry args={[idrisSign.visual.radius * scaleMult * 2.2, idrisSign.visual.radius * scaleMult * 2.42, 40]} />
                  <meshBasicMaterial color="#A8D8FF" side={THREE.DoubleSide} transparent opacity={0.84} toneMapped={false} depthWrite={false} />
                </mesh>
                <mesh rotation={[Math.PI * 0.5, 0, 0]}>
                  <ringGeometry args={[idrisSign.visual.radius * scaleMult * 3.15, idrisSign.visual.radius * scaleMult * 3.35, 40]} />
                  <meshBasicMaterial color="#A8D8FF" side={THREE.DoubleSide} transparent opacity={0.62} toneMapped={false} depthWrite={false} />
                </mesh>
                {castMarkerTextures.idris && (
                  <sprite
                    position={[0, -(idrisSign.visual.radius * scaleMult + (idrisOverlapsPlayer ? 9.5 : 5.4) * SYSTEM_SCALE), 0]}
                    scale={[15.5 * SYSTEM_SCALE, 3.8 * SYSTEM_SCALE, 1]}
                  >
                    <spriteMaterial map={castMarkerTextures.idris} transparent depthTest={false} depthWrite={false} opacity={0.94} />
                  </sprite>
                )}
              </>
            )}
          </group>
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
        <ZodiacPlanet
          key={sign.name}
          sign={sign}
          role={getRoleForIndex(sign.index)}
          detailedGraphics={detailedGraphics}
          chordState={getChordStateForPlanet(sign.index)}
        />
      ))}
    </group>
  );
}
