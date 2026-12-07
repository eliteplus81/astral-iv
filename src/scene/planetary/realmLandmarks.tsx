import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getRouteCenterX,
  sampleFloatingStructureHeight,
  sampleTerrainBaseHeight,
} from './planetaryTerrain';
import {
  ArchitecturalBollard,
  EngineeredDeckKeel,
  buildEdgeRailGeo,
  buildGlassBarrierGeo,
  buildStayCablesGeo,
  buildUndersideTrussGeo,
  buildWalkwayGeo,
  createCrystalClusterGeo,
  createFracturedBasaltColumnGeo,
  createJaggedCragGeo,
  useRealmPbrMaterials,
} from './landmarkPrimitives';

interface LandmarkProps {
  reducedMotion: boolean;
}

/* ============================================================================
   0 · ARIES · MARS — Valles Marineris Cantilevered Steel & Masonry Overlook
   ============================================================================ */
function MarsCanyonLandmark({ reducedMotion }: LandmarkProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += Math.min(delta, 0.05) * (reducedMotion ? 0.04 : 0.14);
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    deckStone: {
      surface: 'carvedStone',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#C27E5B',
      roughness: 0.84,
      metalness: 0.08,
      normalScale: 1.15,
    },
    overlookDeck: {
      surface: 'carvedStone',
      repeatX: 4.0,
      repeatY: 4.0,
      color: '#C27E5B',
      roughness: 0.84,
      metalness: 0.08,
      normalScale: 1.15,
    },
    inlaySteel: {
      surface: 'weatheredIron',
      repeatX: 1.4,
      repeatY: 9.5,
      color: '#7E5A4C',
      roughness: 0.56,
      metalness: 0.54,
      normalScale: 1.05,
    },
    iron: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#9A6048',
      roughness: 0.66,
      metalness: 0.62,
      normalScale: 1.3,
      envMapIntensity: 1.25,
    },
    bronze: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#E6BD78',
      roughness: 0.34,
      metalness: 0.84,
      normalScale: 0.95,
      envMapIntensity: 1.35,
    },
    glass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#F2C098',
      roughness: 0.22,
      metalness: 0.12,
      normalScale: 0.65,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      envMapIntensity: 1.4,
    },
  }));

  const geos = useMemo(() => {
    const getY = () => 0.22;
    const deck = buildWalkwayGeo(4.4, -22.0, 2.9, 18, () => 0, getY, 0.72, 2.8);
    // Gentle threshold ramp bridging Mars rim terrain (z = 5.6, y = 0) smoothly up to bridge top (z = 4.4, y = 0.22)
    const entryRamp = buildWalkwayGeo(5.6, 4.35, 2.9, 4, () => 0, (z) => ((5.6 - z) / 1.25) * 0.22, 0.42, 2.6);
    const truss = buildUndersideTrussGeo(3.8, -19.2, 2.32, 1.35, 11, () => 0, getY, 0.095);
    const railL = buildEdgeRailGeo(4.0, -17.4, -2.72, 0.84, 14, () => 0, getY, 0.065);
    const railR = buildEdgeRailGeo(4.0, -17.4, 2.72, 0.84, 14, () => 0, getY, 0.065);
    const glassL = buildGlassBarrierGeo(3.9, -17.5, -2.72, 0.16, 0.78, 12, () => 0, getY);
    const glassR = buildGlassBarrierGeo(3.9, -17.5, 2.72, 0.16, 0.78, 12, () => 0, getY);
    // Heavy diagonal cantilever steel tie-backs anchored cleanly into the south cliff wall
    const tiePairs: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-2.3, -1.2, -5.0), new THREE.Vector3(-2.5, -7.2, 2.2)],
      [new THREE.Vector3(2.3, -1.2, -5.0), new THREE.Vector3(2.5, -7.2, 2.2)],
      [new THREE.Vector3(-2.3, -1.4, -12.0), new THREE.Vector3(-2.5, -9.2, -1.5)],
      [new THREE.Vector3(2.3, -1.4, -12.0), new THREE.Vector3(2.5, -9.2, -1.5)],
      [new THREE.Vector3(-2.3, -1.2, -5.0), new THREE.Vector3(2.3, -5.2, 0.2)],
      [new THREE.Vector3(2.3, -1.2, -5.0), new THREE.Vector3(-2.3, -5.2, 0.2)],
    ];
    const tieStruts = buildStayCablesGeo(tiePairs, 0.20);
    return { deck, entryRamp, truss, railL, railR, glassL, glassR, tieStruts };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  const bridgeY = 0.22;

  return (
    <group name="landmark-mars-canyon">
      {/* Beveled sandstone & steel cantilevered bridge deck + smooth threshold ramp */}
      <mesh geometry={geos.deck} material={mats.deckStone} castShadow receiveShadow />
      <mesh geometry={geos.entryRamp} material={mats.deckStone} castShadow receiveShadow />
      <mesh position={[0, bridgeY + 0.015, -8.8]} material={mats.inlaySteel} receiveShadow>
        <boxGeometry args={[2.05, 0.03, 25.8]} />
      </mesh>
      {/* Structural underside Warren steel girder truss & cliff tie-backs */}
      <mesh geometry={geos.truss} material={mats.iron} castShadow receiveShadow />
      <mesh geometry={geos.tieStruts} material={mats.iron} castShadow />

      {/* Handrails + etched glass canyon windbreaks */}
      <mesh geometry={geos.railL} material={mats.bronze} castShadow />
      <mesh geometry={geos.railR} material={mats.bronze} castShadow />
      <mesh geometry={geos.glassL} material={mats.glass} />
      <mesh geometry={geos.glassR} material={mats.glass} />

      {/* Twin sleek angled aerospace-sandstone canyon survey beacons framing Valles Marineris without blocking the vista */}
      {[-4.35, 4.35].map((px, i) => (
        <group key={i} position={[px, 0, 2.4]} rotation={[0, px < 0 ? 0.18 : -0.18, 0]}>
          <mesh position={[0, 0.34, 0]} material={mats.iron} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.94, 0.68, 8]} />
          </mesh>
          <mesh position={[0, 1.55, 0]} material={mats.deckStone} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.62, 1.85, 8]} />
          </mesh>
          <mesh position={[px < 0 ? -0.45 : 0.45, 1.15, 0]} rotation={[0, 0, px < 0 ? -0.26 : 0.26]} material={mats.iron} castShadow>
            <boxGeometry args={[0.14, 1.95, 0.36]} />
          </mesh>
          <mesh position={[0, 2.55, 0]} material={mats.bronze} castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.46, 0.20, 8]} />
          </mesh>
          <mesh position={[0, 2.78, 0]}>
            <cylinderGeometry args={[0.20, 0.20, 0.22, 8]} />
            <meshStandardMaterial color="#FFD098" emissive="#FF863E" emissiveIntensity={1.35} roughness={0.2} />
          </mesh>
          <mesh position={[0, 2.94, 0]} material={mats.bronze} castShadow>
            <cylinderGeometry args={[0.32, 0.38, 0.10, 8]} />
          </mesh>
        </group>
      ))}

      {/* Hooded industrial survey bollards anchoring bridge rails cleanly (ZERO cartoon lollipops) */}
      {[4.0, -3.0, -10.2, -17.4].map((pz) =>
        [-2.72, 2.72].map((px) => (
          <ArchitecturalBollard
            key={`${px}_${pz}`}
            position={[px, bridgeY, pz]}
            bodyMat={mats.iron}
            trimMat={mats.bronze}
            glowColor="#FFD8A6"
            emissiveColor="#FF883C"
            height={1.06}
          />
        )),
      )}

      {/* Circular Horizon Compass Overlook Deck at (0, 0.22, -22) */}
      <group position={[0, bridgeY, -22]}>
        <mesh position={[0, -0.42, 0]} material={mats.overlookDeck} castShadow receiveShadow>
          <cylinderGeometry args={[5.35, 4.75, 0.84, 36]} />
        </mesh>
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bronze} receiveShadow>
          <ringGeometry args={[3.95, 4.38, 48]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.iron} castShadow>
          <torusGeometry args={[5.34, 0.12, 10, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={4.7} depth={3.8} hullMat={mats.iron} trimMat={mats.bronze} sides={24} />

        {/* Heavy twin canted steel-and-masonry canyon horizon portal frames */}
        {[-4.25, 4.25].map((ax, i) => (
          <group key={i} position={[ax, 0, -1.6]} rotation={[0, 0, ax < 0 ? -0.13 : 0.13]}>
            <mesh position={[0, 0.6, 0]} material={mats.iron} castShadow receiveShadow>
              <boxGeometry args={[1.45, 1.2, 1.65]} />
            </mesh>
            <mesh position={[0, 4.4, 0]} material={mats.deckStone} castShadow receiveShadow>
              <boxGeometry args={[0.92, 7.6, 1.15]} />
            </mesh>
            <mesh position={[ax < 0 ? -0.52 : 0.52, 4.4, 0]} material={mats.iron} castShadow>
              <boxGeometry args={[0.22, 7.8, 0.72]} />
            </mesh>
            <mesh position={[0, 8.35, 0]} material={mats.bronze} castShadow>
              <boxGeometry args={[1.25, 0.34, 1.45]} />
            </mesh>
          </group>
        ))}

        {/* Precision calibrated brass Valles Marineris azimuth compass sight-ring */}
        <mesh ref={ringRef} position={[0, 5.4, -2.0]} rotation={[0.16, 0, 0]} material={mats.bronze} castShadow>
          <torusGeometry args={[3.8, 0.16, 14, 64]} />
        </mesh>
        <mesh position={[0, 5.4, -2.0]} rotation={[0.16, 0, 0]} material={mats.iron} castShadow>
          <torusGeometry args={[3.42, 0.06, 10, 48]} />
        </mesh>
        <pointLight position={[0, 4.5, -1.2]} color="#FFB87C" intensity={18} distance={38} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   1 · TAURUS · VENUS — Fractured Columnar Basalt Causeway & Aphrodite Arch
   ============================================================================ */
function TaurusVenusLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    basaltDark: {
      surface: 'venusBasalt',
      repeatX: 1.4,
      repeatY: 1.8,
      color: '#B89B76',
      roughness: 0.86,
      metalness: 0.12,
      normalScale: 1.55,
    },
    basaltLight: {
      surface: 'carvedStone',
      repeatX: 2.0,
      repeatY: 1.6,
      color: '#B68F5E',
      roughness: 0.80,
      metalness: 0.10,
      normalScale: 1.35,
    },
    bronze: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#EBC06E',
      roughness: 0.32,
      metalness: 0.86,
      normalScale: 1.0,
      envMapIntensity: 1.35,
    },
    sulfurPool: {
      surface: 'venusBasalt',
      repeatX: 3.0,
      repeatY: 3.0,
      color: '#F2AE44',
      emissive: '#D8781C',
      emissiveIntensity: 0.52,
      roughness: 0.18,
      metalness: 0.32,
      normalScale: 0.45,
    },
  }));

  // Three varied Giant's Causeway fractured hexagonal basalt column archetypes
  const colGeos = useMemo(() => {
    return [
      createFracturedBasaltColumnGeo(1.1, 1.0, 1.0),
      createFracturedBasaltColumnGeo(3.4, 1.0, 1.0),
      createFracturedBasaltColumnGeo(6.7, 1.0, 1.0),
    ];
  }, []);

  useEffect(() => {
    return () => {
      colGeos.forEach((g) => g.dispose());
    };
  }, [colGeos]);

  const hexColumns = useMemo(() => {
    const cols: { x: number; z: number; h: number; r: number; variant: number; rotY: number }[] = [];
    const pairs: [number, number, number][] = [
      [-6.8, 7, 2.4], [6.8, 7, 2.7],
      [-7.4, 2, 3.4], [7.4, 2, 3.1],
      [-6.6, -3, 4.1], [6.6, -3, 4.4],
      [-7.8, -9, 5.1], [7.8, -9, 4.8],
      [-8.6, -15, 5.9], [8.6, -15, 5.5],
      [-10.4, -21, 6.8], [10.4, -21, 7.1],
      [-9.2, -26, 7.5], [9.2, -26, 7.2],
    ];
    let idx = 0;
    for (const [x, z, h] of pairs) {
      cols.push({ x, z, h, r: 1.08, variant: idx++ % 3, rotY: idx * 0.52 });
      cols.push({ x: x + (x < 0 ? -1.45 : 1.45), z: z - 0.88, h: h * 1.28, r: 1.22, variant: idx++ % 3, rotY: idx * 0.88 });
      cols.push({ x: x + (x < 0 ? -0.58 : 0.58), z: z + 1.12, h: h * 0.72, r: 0.94, variant: idx++ % 3, rotY: idx * 1.12 });
    }
    // Rocky fractured rim clusters hugging both flanking geothermal mineral pools
    for (const poolX of [-14.5, 14.5]) {
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2 + (poolX < 0 ? 0.2 : 0.7);
        const rx = poolX + Math.cos(ang) * 5.2;
        const rz = -7 + Math.sin(ang) * 5.2;
        cols.push({ x: rx, z: rz, h: 1.1 + (k % 3) * 0.55, r: 0.95 + (k % 2) * 0.25, variant: k % 3, rotY: ang });
      }
    }
    return cols;
  }, []);

  const steps = useMemo(() => {
    const arr: { z: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const z = 2.5 - i * 1.9;
      arr.push({ z, y: sampleTerrainBaseHeight(1, 0, z) });
    }
    return arr;
  }, []);

  return (
    <group name="landmark-taurus-venus">
      {/* Stepped carved volcanic-stone flagstones ascending along the causeway */}
      {steps.map((st, idx) => (
        <group key={idx} position={[0, st.y - 0.08, st.z]}>
          <mesh material={mats.basaltLight} castShadow receiveShadow>
            <boxGeometry args={[7.2, 0.28, 1.72]} />
          </mesh>
          <mesh position={[0, 0.145, 0.78]} material={mats.bronze} receiveShadow>
            <boxGeometry args={[6.9, 0.04, 0.10]} />
          </mesh>
        </group>
      ))}

      {/* Giant's Causeway fractured hexagonal basalt columns */}
      {hexColumns.map((c, idx) => {
        const gy = sampleTerrainBaseHeight(1, c.x, c.z);
        return (
          <mesh
            key={idx}
            geometry={colGeos[c.variant]}
            material={mats.basaltDark}
            position={[c.x, gy + c.h * 0.36, c.z]}
            rotation={[0, c.rotY, 0]}
            scale={[c.r, c.h, c.r]}
            castShadow
            receiveShadow
          />
        );
      })}

      {/* Flanking geothermal glowing amber mineral caldera pools with rocky ledges */}
      {[-14.5, 14.5].map((px, i) => (
        <mesh key={i} position={[px, -0.78, -7]} rotation={[-Math.PI / 2, 0, 0]} material={mats.sulfurPool} receiveShadow>
          <circleGeometry args={[5.35, 32]} />
        </mesh>
      ))}

      {/* Sculpted basalt & bronze volcanic braziers flanking the ascent */}
      {[1.5, -5.5, -12.5].map((bz) =>
        [-4.45, 4.45].map((bx) => {
          const by = sampleTerrainBaseHeight(1, bx, bz);
          return (
            <ArchitecturalBollard
              key={`${bx}_${bz}`}
              position={[bx, by, bz]}
              bodyMat={mats.basaltDark}
              trimMat={mats.bronze}
              glowColor="#FFE4A6"
              emissiveColor="#FF962E"
              height={1.48}
            />
          );
        }),
      )}

      {/* Monumental Carved Basalt Triumphal Sanctuary Arch & Courtyard at (0, 2.2, -21) */}
      <group position={[0, 2.2, -21]}>
        <mesh position={[0, -0.16, 0]} material={mats.basaltLight} castShadow receiveShadow>
          <cylinderGeometry args={[8.4, 9.2, 0.48, 6]} />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bronze} receiveShadow>
          <ringGeometry args={[6.0, 6.55, 6]} />
        </mesh>

        {/* Twin monumental stepped hexagonal piers with fluted bronze collars */}
        {[-4.65, 4.65].map((px, i) => (
          <group key={i} position={[px, 0, -2.5]}>
            <mesh position={[0, 0.65, 0]} material={mats.basaltDark} castShadow receiveShadow>
              <cylinderGeometry args={[1.95, 2.15, 1.3, 6]} />
            </mesh>
            <mesh position={[0, 4.8, 0]} material={mats.basaltLight} castShadow receiveShadow>
              <cylinderGeometry args={[1.28, 1.62, 7.8, 6]} />
            </mesh>
            <mesh position={[0, 4.5, 0]} material={mats.bronze} castShadow>
              <cylinderGeometry args={[1.54, 1.54, 0.28, 6]} />
            </mesh>
            <mesh position={[0, 8.85, 0]} material={mats.bronze} castShadow receiveShadow>
              <cylinderGeometry args={[1.78, 1.38, 0.68, 6]} />
            </mesh>
          </group>
        ))}

        {/* Coffered carved basalt entablature lintel + gilded open Venusian astrolabe crest */}
        <mesh position={[0, 9.55, -2.5]} material={mats.basaltLight} castShadow receiveShadow>
          <boxGeometry args={[12.6, 1.18, 2.25]} />
        </mesh>
        <mesh position={[0, 10.22, -2.5]} material={mats.bronze} castShadow>
          <boxGeometry args={[13.2, 0.24, 2.55]} />
        </mesh>
        <mesh position={[0, 11.45, -2.5]} material={mats.bronze} castShadow>
          <torusGeometry args={[1.65, 0.16, 12, 48]} />
        </mesh>
        <mesh position={[0, 11.45, -2.5]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.15, 1.15, 0.14, 32]} />
          <meshStandardMaterial
            color="#F5CC7A"
            emissive="#D99230"
            emissiveIntensity={0.42}
            roughness={0.26}
            metalness={0.86}
          />
        </mesh>
        <pointLight position={[0, 6.5, -1.5]} color="#FFD48A" intensity={22} distance={42} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   2 · GEMINI · MERCURY — Aerospace Solar-Mirror Heliostats & Monolith Aperture
   ============================================================================ */
function GeminiMercuryLandmark({ reducedMotion }: LandmarkProps) {
  const coreRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (coreRef.current) {
      const t = state.clock.elapsedTime * (reducedMotion ? 0.2 : 1.0);
      coreRef.current.rotation.y = t * 0.42;
      coreRef.current.position.y = 6.2 + Math.sin(t * 1.4) * 0.22;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    titanium: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 3.0,
      color: '#D2DCE8',
      roughness: 0.30,
      metalness: 0.86,
      normalScale: 1.05,
      envMapIntensity: 1.45,
    },
    darkFrame: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#6E7886',
      roughness: 0.56,
      metalness: 0.68,
      normalScale: 1.2,
    },
    foilMirror: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 3.0,
      color: '#F7E3B5',
      roughness: 0.12,
      metalness: 0.94,
      normalScale: 0.45,
      envMapIntensity: 1.75,
    },
    padStone: {
      surface: 'carvedStone',
      repeatX: 3.0,
      repeatY: 3.0,
      color: '#88909E',
      roughness: 0.78,
      metalness: 0.18,
      normalScale: 1.3,
    },
  }));

  const endX = getRouteCenterX(2, -24);
  const endY = sampleTerrainBaseHeight(2, endX, -24);
  const heliostats = useMemo(() => {
    const list: { x: number; y: number; z: number; side: number }[] = [];
    for (let z = 7; z >= -19; z -= 5.2) {
      const cx = getRouteCenterX(2, z);
      for (const side of [-1, 1]) {
        const px = cx + side * 3.85;
        list.push({ x: px, y: sampleTerrainBaseHeight(2, px, z), z, side });
      }
    }
    return list;
  }, []);

  return (
    <group name="landmark-gemini-mercury">
      {/* Articulated aerospace solar-mirror heliostats flanking the curving terminator spine */}
      {heliostats.map((h, idx) => (
        <group key={idx} position={[h.x, h.y, h.z]} rotation={[0, h.side * 0.32, 0]}>
          {/* Grounded tripod strut base & hydraulic collar */}
          <mesh position={[0, 0.14, 0]} material={mats.darkFrame} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.48, 0.30, 8]} />
          </mesh>
          {[0, 1, 2].map((leg) => {
            const la = (leg * Math.PI * 2) / 3;
            return (
              <mesh
                key={leg}
                position={[Math.cos(la) * 0.36, 0.32, Math.sin(la) * 0.36]}
                rotation={[Math.sin(la) * 0.45, 0, -Math.cos(la) * 0.45]}
                material={mats.titanium}
                castShadow
              >
                <cylinderGeometry args={[0.04, 0.055, 0.72, 6]} />
              </mesh>
            );
          })}
          {/* Telescoping mast + elevation gimbal yoke */}
          <mesh position={[0, 0.96, 0]} material={mats.titanium} castShadow receiveShadow>
            <cylinderGeometry args={[0.09, 0.12, 1.48, 10]} />
          </mesh>
          {/* Tilted reflective JWST-style segmented solar collector wing with titanium ribs */}
          <group position={[0, 1.88, 0]} rotation={[0.24, 0, h.side * -0.22]}>
            <mesh material={mats.darkFrame} castShadow receiveShadow>
              <boxGeometry args={[0.18, 1.58, 1.04]} />
            </mesh>
            <mesh position={[h.side * -0.10, 0, 0]} material={mats.foilMirror} castShadow>
              <boxGeometry args={[0.04, 1.42, 0.88]} />
            </mesh>
            {/* Crossed spacecraft mirror lattice ribs */}
            <mesh position={[h.side * -0.125, 0, 0]} material={mats.titanium}>
              <boxGeometry args={[0.03, 1.44, 0.04]} />
            </mesh>
            <mesh position={[h.side * -0.125, 0, 0]} material={mats.titanium}>
              <boxGeometry args={[0.03, 0.04, 0.90]} />
            </mesh>
            <mesh position={[h.side * -0.13, 0.74, 0]}>
              <boxGeometry args={[0.05, 0.07, 0.82]} />
              <meshStandardMaterial color="#E6F4FF" emissive="#82C4F5" emissiveIntensity={1.1} roughness={0.2} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Twin Chamfered Aerospace Titanium Solar-Sail Monoliths framing Mercury's rising Sun */}
      <group position={[endX, endY, -24]}>
        <mesh position={[0, -0.12, 0]} material={mats.padStone} castShadow receiveShadow>
          <cylinderGeometry args={[6.0, 6.8, 0.52, 8]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.titanium} receiveShadow>
          <ringGeometry args={[4.4, 4.82, 8]} />
        </mesh>

        {/* Left & right ribbed solar-sail monolith blades opening in a dramatic V-aperture */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 3.35, 0, -1.2]} rotation={[0.05, side * -0.22, side * -0.17]}>
            <mesh position={[0, 0.65, 0]} material={mats.darkFrame} castShadow receiveShadow>
              <boxGeometry args={[1.75, 1.3, 2.55]} />
            </mesh>
            <mesh position={[0, 5.8, 0]} material={mats.titanium} castShadow receiveShadow>
              <boxGeometry args={[1.18, 10.6, 2.15]} />
            </mesh>
            {/* Inner reflective golden-silver solar mirror face */}
            <mesh position={[side * -0.62, 5.8, 0]} material={mats.foilMirror} castShadow>
              <boxGeometry args={[0.10, 9.8, 1.72]} />
            </mesh>
            {/* Outer structural spine ribs */}
            {[2.4, 5.4, 8.4].map((ry) => (
              <mesh key={ry} position={[side * 0.62, ry, 0]} material={mats.darkFrame} castShadow>
                <boxGeometry args={[0.24, 0.36, 2.25]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Suspended gyroscopic light-collector prism core */}
        <group ref={coreRef} position={[0, 6.2, -1.2]}>
          <mesh material={mats.titanium} castShadow>
            <torusGeometry args={[1.65, 0.08, 10, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0.4, 0]} material={mats.foilMirror}>
            <torusGeometry args={[1.28, 0.06, 10, 40]} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.78, 0]} />
            <meshStandardMaterial
              color="#F2F8FF"
              emissive="#98D2FF"
              emissiveIntensity={1.15}
              roughness={0.14}
              metalness={0.62}
            />
          </mesh>
        </group>
        <pointLight position={[0, 6.2, -0.5]} color="#C8E4FF" intensity={20} distance={40} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   3 · CANCER · THE MOON — Crescent Lunar Stone Terrace & Earthrise Truss Arc
   ============================================================================ */
function CancerMoonLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    sinteredStone: {
      surface: 'carvedStone',
      repeatX: 2.5,
      repeatY: 2.5,
      color: '#B6BECB',
      roughness: 0.88,
      metalness: 0.08,
      normalScale: 1.4,
    },
    darkRegolithStone: {
      surface: 'lunarRegolith',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#8890A0',
      roughness: 0.92,
      metalness: 0.06,
      normalScale: 1.45,
    },
    titanium: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#DFE8F4',
      roughness: 0.30,
      metalness: 0.84,
      normalScale: 0.95,
      envMapIntensity: 1.35,
    },
    darkMetal: {
      surface: 'weatheredIron',
      repeatX: 1.8,
      repeatY: 1.8,
      color: '#6C788C',
      roughness: 0.54,
      metalness: 0.65,
      normalScale: 1.15,
    },
  }));

  const markers = useMemo(() => {
    const list: { x: number; y: number; z: number }[] = [];
    for (let z = 8.5; z >= -10.5; z -= 4.75) {
      const cx = getRouteCenterX(3, z);
      for (const side of [-1, 1]) {
        const px = cx + side * 3.15;
        list.push({ x: px, y: sampleTerrainBaseHeight(3, px, z), z });
      }
    }
    return list;
  }, []);

  const benchAngles = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= 9; i++) {
      arr.push(Math.PI * 0.62 + (i / 9) * Math.PI * 0.72);
    }
    return arr;
  }, []);

  // Diagonal tension braces stabilizing the Lunar Earthrise Observatory Arc
  const arcBracesGeo = useMemo(() => {
    const pairs: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-4.6, 5.2, 0), new THREE.Vector3(-6.2, 0.1, -1.6)],
      [new THREE.Vector3(-4.6, 5.2, 0), new THREE.Vector3(-6.2, 0.1, 1.4)],
      [new THREE.Vector3(4.6, 5.2, 0), new THREE.Vector3(6.2, 0.1, -1.6)],
      [new THREE.Vector3(4.6, 5.2, 0), new THREE.Vector3(6.2, 0.1, 1.4)],
    ];
    return buildStayCablesGeo(pairs, 0.08);
  }, []);

  useEffect(() => {
    return () => {
      arcBracesGeo.dispose();
    };
  }, [arcBracesGeo]);

  return (
    <group name="landmark-cancer-moon">
      {/* Low Artemis/Apollo-inspired brushed-titanium lunar survey beacons */}
      {markers.map((m, i) => (
        <ArchitecturalBollard
          key={i}
          position={[m.x, m.y, m.z]}
          bodyMat={mats.darkMetal}
          trimMat={mats.titanium}
          glowColor="#E8F4FF"
          emissiveColor="#86BEFA"
          height={0.92}
        />
      ))}

      {/* Crescent Tidal Amphitheater Plaza at (0, 0, -19) */}
      <group position={[0, 0, -19]}>
        <mesh position={[0, -0.08, 0]} material={mats.sinteredStone} castShadow receiveShadow>
          <cylinderGeometry args={[8.4, 9.2, 0.30, 48]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.titanium} receiveShadow>
          <ringGeometry args={[6.4, 6.82, 48]} />
        </mesh>

        {/* Two stepped crescent sintered-stone amphitheater tiers wrapping left & back-left */}
        {[0, 1].map((tier) => {
          const rad = 8.4 + tier * 1.48;
          const h = 0.68 + tier * 0.78;
          return benchAngles.map((ang, k) => (
            <group
              key={`${tier}_${k}`}
              position={[Math.cos(ang) * rad, 0, Math.sin(ang) * rad]}
              rotation={[0, -ang, 0]}
            >
              <mesh position={[0, h * 0.5, 0]} material={tier === 0 ? mats.sinteredStone : mats.darkRegolithStone} castShadow receiveShadow>
                <boxGeometry args={[1.25, h, 2.18]} />
              </mesh>
              <mesh position={[0, h + 0.05, 0]} material={mats.titanium} castShadow receiveShadow>
                <boxGeometry args={[1.32, 0.08, 2.22]} />
              </mesh>
            </group>
          ));
        })}

        {/* Structural Brushed-Titanium Lunar Earthrise Horizon Arc framing photorealistic Earthrise */}
        <group position={[2.2, 0, -4.6]} rotation={[0, -0.34, 0]}>
          {[-4.65, 4.65].map((px, i) => (
            <group key={i} position={[px, 0, 0]} rotation={[0, 0, px < 0 ? -0.11 : 0.11]}>
              <mesh position={[0, 0.42, 0]} material={mats.darkMetal} castShadow receiveShadow>
                <cylinderGeometry args={[0.68, 0.85, 0.84, 8]} />
              </mesh>
              <mesh position={[0, 3.8, 0]} material={mats.titanium} castShadow receiveShadow>
                <cylinderGeometry args={[0.28, 0.48, 6.8, 12]} />
              </mesh>
              {[1.8, 3.8, 5.8].map((ry) => (
                <mesh key={ry} position={[0, ry, 0]} material={mats.darkMetal} castShadow>
                  <cylinderGeometry args={[0.42, 0.42, 0.16, 12]} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh geometry={arcBracesGeo} material={mats.darkMetal} castShadow />
          {/* Double concentric titanium vernier horizon arcs with radial calibration struts */}
          <mesh position={[0, 6.2, 0]} rotation={[0.08, 0, 0]} material={mats.titanium} castShadow>
            <torusGeometry args={[4.65, 0.17, 14, 64, Math.PI]} />
          </mesh>
          <mesh position={[0, 6.2, 0]} rotation={[0.08, 0, 0]}>
            <torusGeometry args={[4.25, 0.06, 10, 56, Math.PI]} />
            <meshStandardMaterial color="#E6F4FF" emissive="#82C2FA" emissiveIntensity={0.68} roughness={0.2} metalness={0.75} />
          </mesh>
          {[0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.85].map((a, si) => (
            <mesh
              key={si}
              position={[Math.cos(a) * 4.45, 6.2 + Math.sin(a) * 4.45, Math.sin(a) * 0.35]}
              rotation={[0.08, 0, a - Math.PI / 2]}
              material={mats.darkMetal}
              castShadow
            >
              <boxGeometry args={[0.06, 0.42, 0.08]} />
            </mesh>
          ))}
          <pointLight position={[0, 4.2, 1.5]} color="#C2DFFF" intensity={18} distance={38} decay={2} />
        </group>
      </group>
    </group>
  );
}

/* ============================================================================
   4 · LEO · THE SUN — Heat-Shielded Helios Coronal Bridge & Astrolabe Arch
   ============================================================================ */
function LeoSunLandmark({ reducedMotion }: LandmarkProps) {
  const heartRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (heartRef.current) {
      const t = state.clock.elapsedTime * (reducedMotion ? 0.2 : 1.0);
      heartRef.current.rotation.y = t * 0.48;
      heartRef.current.rotation.x = Math.sin(t * 0.7) * 0.16;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    heatShield: {
      surface: 'weatheredIron',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#9C5C38',
      roughness: 0.56,
      metalness: 0.58,
      normalScale: 1.35,
      envMapIntensity: 1.3,
    },
    darkHull: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#6C3A22',
      roughness: 0.62,
      metalness: 0.64,
      normalScale: 1.25,
    },
    gold: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#F4CA74',
      roughness: 0.26,
      metalness: 0.88,
      normalScale: 0.9,
      envMapIntensity: 1.5,
    },
    amberGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFD48C',
      roughness: 0.20,
      metalness: 0.16,
      normalScale: 0.6,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(4, 0, z) ?? 0;
    const bridge = buildWalkwayGeo(5.0, -13.0, 2.75, 22, () => 0, getY, 0.68, 2.6);
    const truss = buildUndersideTrussGeo(4.5, -12.5, 2.25, 1.35, 9, () => 0, getY, 0.095);
    const railL = buildEdgeRailGeo(4.2, -12.6, -2.55, 0.78, 22, () => 0, getY, 0.075);
    const railR = buildEdgeRailGeo(4.2, -12.6, 2.55, 0.78, 22, () => 0, getY, 0.075);
    const glassL = buildGlassBarrierGeo(4.2, -12.6, -2.55, 0.16, 0.72, 18, () => 0, getY);
    const glassR = buildGlassBarrierGeo(4.2, -12.6, 2.55, 0.16, 0.72, 18, () => 0, getY);
    return { bridge, truss, railL, railR, glassL, glassR };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  const sunRayAngles = [-0.96, -0.64, -0.32, 0, 0.32, 0.64, 0.96];

  return (
    <group name="landmark-leo-sun">
      {/* Arrival Solar Terrace at (0, 0, 10) */}
      <group position={[0, 0, 10]}>
        <mesh position={[0, -0.44, 0]} material={mats.heatShield} castShadow receiveShadow>
          <cylinderGeometry args={[6.3, 5.4, 0.88, 36]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold} castShadow>
          <torusGeometry args={[6.25, 0.14, 12, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={5.4} depth={3.8} hullMat={mats.darkHull} trimMat={mats.gold} glowEmissive="#FF9E32" />
      </group>

      {/* Soaring Arched Heat-Shielded Solar Bridge + Underside Radiator Truss */}
      <mesh geometry={geos.bridge} material={mats.heatShield} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkHull} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.gold} castShadow />
      <mesh geometry={geos.railR} material={mats.gold} castShadow />
      <mesh geometry={geos.glassL} material={mats.amberGlass} />
      <mesh geometry={geos.glassR} material={mats.amberGlass} />

      {/* Thermal radiator louvers & terminal stanchions along bridge */}
      {[4.2, 1.2, -4.0, -9.2, -12.6].map((bz, idx) => {
        const by = sampleFloatingStructureHeight(4, 0, bz) ?? 0;
        const isEnd = idx === 0 || idx === 4;
        return [-2.55, 2.55].map((bx) =>
          isEnd ? (
            <ArchitecturalBollard
              key={`${bx}_${bz}`}
              position={[bx, by, bz]}
              bodyMat={mats.darkHull}
              trimMat={mats.gold}
              glowColor="#FFF0B8"
              emissiveColor="#FF9E30"
              height={1.04}
            />
          ) : (
            <group key={`${bx}_${bz}`} position={[bx, by, bz]} rotation={[0, 0, bx < 0 ? 0.22 : -0.22]}>
              <mesh position={[0, 1.05, 0]} material={mats.darkHull} castShadow receiveShadow>
                <boxGeometry args={[0.22, 2.15, 0.56]} />
              </mesh>
              <mesh position={[bx < 0 ? 0.12 : -0.12, 1.15, 0]} material={mats.gold} castShadow>
                <boxGeometry args={[0.08, 1.95, 0.28]} />
              </mesh>
            </group>
          ),
        );
      })}

      {/* Elevated Coronal Sanctuary Dais at (0, 1.4, -20) */}
      <group position={[0, 1.4, -20]}>
        <mesh position={[0, -0.48, 0]} material={mats.heatShield} castShadow receiveShadow>
          <cylinderGeometry args={[8.3, 7.1, 0.96, 40]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold} receiveShadow>
          <ringGeometry args={[5.8, 6.35, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={7.0} depth={5.2} hullMat={mats.darkHull} trimMat={mats.gold} glowEmissive="#FF9E32" />

        {/* Layered Sculpted Sunburst Astrolabe Arch */}
        <group position={[0, 0, -3.2]}>
          <mesh position={[0, 5.2, 0]} material={mats.gold} castShadow>
            <torusGeometry args={[4.85, 0.26, 14, 64, Math.PI]} />
          </mesh>
          <mesh position={[0, 5.2, 0]} material={mats.darkHull} castShadow>
            <torusGeometry args={[4.38, 0.12, 10, 56, Math.PI]} />
          </mesh>
          {[-4.85, 4.85].map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              <mesh position={[0, 0.55, 0]} material={mats.darkHull} castShadow receiveShadow>
                <boxGeometry args={[1.45, 1.1, 1.65]} />
              </mesh>
              <mesh position={[0, 2.9, 0]} material={mats.heatShield} castShadow receiveShadow>
                <boxGeometry args={[0.92, 4.6, 1.18]} />
              </mesh>
              <mesh position={[0, 5.25, 0]} material={mats.gold} castShadow>
                <boxGeometry args={[1.25, 0.34, 1.42]} />
              </mesh>
            </group>
          ))}
          {/* Sleek beveled metallic sunburst crown fins */}
          {sunRayAngles.map((ang, i) => {
            const len = i === 3 ? 3.5 : 2.3 + (3 - Math.abs(i - 3)) * 0.34;
            return (
              <mesh
                key={i}
                position={[Math.sin(ang) * (5.25 + len * 0.44), 5.2 + Math.cos(ang) * (5.25 + len * 0.44), 0]}
                rotation={[0, 0, -ang]}
                material={mats.gold}
                castShadow
              >
                <boxGeometry args={[0.26, len, 0.16]} />
              </mesh>
            );
          })}
          {/* Suspended multi-ring coronal heart */}
          <group ref={heartRef} position={[0, 5.2, 0]}>
            <mesh material={mats.gold}>
              <torusGeometry args={[1.45, 0.08, 10, 44]} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.84, 0]} />
              <meshStandardMaterial color="#FFF6D4" emissive="#FFB84A" emissiveIntensity={1.55} roughness={0.14} />
            </mesh>
          </group>
          <pointLight position={[0, 5.2, 1.5]} color="#FFD27A" intensity={26} distance={48} decay={2} />
        </group>
      </group>
    </group>
  );
}

/* ============================================================================
   5 · VIRGO · MERCURY — Caloris Basin Ashlar Meridian & Equatorial Armillary
   ============================================================================ */
function VirgoMercuryLandmark({ reducedMotion }: LandmarkProps) {
  const outerRef = useRef<THREE.Mesh>(null);
  const midRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.18 : 1.0);
    if (outerRef.current) outerRef.current.rotation.y += dt * 0.22;
    if (midRef.current) midRef.current.rotation.x += dt * 0.28;
    if (innerRef.current) innerRef.current.rotation.z -= dt * 0.36;
  });

  const mats = useRealmPbrMaterials(() => ({
    ashlar: {
      surface: 'carvedStone',
      repeatX: 2.5,
      repeatY: 2.5,
      color: '#BEB098',
      roughness: 0.78,
      metalness: 0.10,
      normalScale: 1.35,
    },
    slate: {
      surface: 'mercuryCrust',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#9C907E',
      roughness: 0.84,
      metalness: 0.14,
      normalScale: 1.4,
    },
    bronze: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#EBD094',
      roughness: 0.28,
      metalness: 0.88,
      normalScale: 0.95,
      envMapIntensity: 1.45,
    },
    polarIce: {
      surface: 'plutoIce',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#DCECF6',
      roughness: 0.26,
      metalness: 0.18,
      normalScale: 1.0,
    },
  }));

  return (
    <group name="landmark-virgo-mercury">
      {/* Precision carved stone meridian transit bars & bronze vernier stelae */}
      {[8, 3, -2, -7, -12].map((mz) => {
        const my = sampleTerrainBaseHeight(5, 0, mz);
        return (
          <group key={mz} position={[0, my, mz]}>
            <mesh position={[0, 0.03, 0]} material={mats.ashlar} receiveShadow>
              <boxGeometry args={[4.8, 0.09, 0.95]} />
            </mesh>
            <mesh position={[0, 0.08, 0]} material={mats.bronze} receiveShadow>
              <boxGeometry args={[4.4, 0.04, 0.24]} />
            </mesh>
            {[-2.85, 2.85].map((mx) => (
              <ArchitecturalBollard
                key={mx}
                position={[mx, 0, 0]}
                bodyMat={mats.ashlar}
                trimMat={mats.bronze}
                glowColor="#FFF2D6"
                emissiveColor="#DDB874"
                height={1.18}
              />
            ))}
          </group>
        );
      })}

      {/* Glinting polar-shadowed frost ice pockets tucked into north-flank hollows */}
      {[[-24, -14], [26, -18], [-19, -36]].map(([ix, iz], idx) => (
        <mesh
          key={idx}
          position={[ix, sampleTerrainBaseHeight(5, ix, iz) + 0.18, iz]}
          rotation={[-Math.PI / 2, 0, idx * 0.8]}
          material={mats.polarIce}
          receiveShadow
        >
          <circleGeometry args={[3.5, 24]} />
        </mesh>
      ))}

      {/* Concentric Caloris Basin Observatory Plaza & Multi-Ring Equatorial Armillary at (0, 0.85, -21) */}
      <group position={[0, 0.85, -21]}>
        <mesh position={[0, -0.15, 0]} material={mats.slate} castShadow receiveShadow>
          <cylinderGeometry args={[8.8, 9.6, 0.42, 48]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bronze} receiveShadow>
          <ringGeometry args={[7.4, 7.88, 64]} />
        </mesh>
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bronze} receiveShadow>
          <ringGeometry args={[4.4, 4.74, 64]} />
        </mesh>

        {/* Flanking curved low masonry transit quadrant walls */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 7.6, 0.62, -1.6]} rotation={[0, side * -0.35, 0]}>
            <mesh material={mats.ashlar} castShadow receiveShadow>
              <boxGeometry args={[0.95, 1.25, 4.8]} />
            </mesh>
            <mesh position={[0, 0.68, 0]} material={mats.bronze} castShadow>
              <boxGeometry args={[1.08, 0.12, 4.92]} />
            </mesh>
          </group>
        ))}

        {/* Precision stepped gnomon pedestal & counter-rotating riveted bronze armillary */}
        <group position={[0, 0, -1.8]}>
          <mesh position={[0, 0.45, 0]} material={mats.slate} castShadow receiveShadow>
            <cylinderGeometry args={[2.2, 2.55, 0.9, 12]} />
          </mesh>
          <mesh position={[0, 1.55, 0]} material={mats.ashlar} castShadow receiveShadow>
            <cylinderGeometry args={[1.38, 1.82, 1.55, 12]} />
          </mesh>
          <mesh position={[0, 2.38, 0]} material={mats.bronze} castShadow>
            <cylinderGeometry args={[1.54, 1.48, 0.18, 12]} />
          </mesh>
          {/* Calibrated slanted meridian gnomon blade */}
          <mesh position={[0, 4.0, -0.45]} rotation={[0.42, 0, 0]} material={mats.bronze} castShadow>
            <boxGeometry args={[0.24, 6.2, 0.85]} />
          </mesh>
          <mesh ref={outerRef} position={[0, 5.6, 0]} rotation={[0.35, 0.2, 0]} material={mats.bronze} castShadow>
            <torusGeometry args={[3.9, 0.15, 14, 64]} />
          </mesh>
          <mesh ref={midRef} position={[0, 5.6, 0]} rotation={[0.85, 0.5, 0.3]} material={mats.bronze} castShadow>
            <torusGeometry args={[2.95, 0.11, 12, 56]} />
          </mesh>
          <mesh ref={innerRef} position={[0, 5.6, 0]} rotation={[-0.4, 0.8, 0.6]} material={mats.bronze}>
            <torusGeometry args={[2.0, 0.08, 10, 48]} />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <sphereGeometry args={[0.42, 24, 24]} />
            <meshStandardMaterial color="#FFF4DC" emissive="#E0C892" emissiveIntensity={1.05} roughness={0.18} />
          </mesh>
          <pointLight position={[0, 5.6, 1.2]} color="#FFE8C2" intensity={18} distance={38} decay={2} />
        </group>
      </group>
    </group>
  );
}

/* ============================================================================
   6 · LIBRA · VENUS — Veined Rose-Marble Promenade & Balanced Aerostat Wings
   ============================================================================ */
function LibraVenusLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    marble: {
      surface: 'roseMarble',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#F6E8E0',
      roughness: 0.42,
      metalness: 0.10,
      normalScale: 0.9,
      envMapIntensity: 1.25,
    },
    roseTrim: {
      surface: 'roseMarble',
      repeatX: 1.4,
      repeatY: 6.0,
      color: '#CCA29C',
      roughness: 0.48,
      metalness: 0.14,
      normalScale: 1.0,
    },
    champagne: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#F2D8A4',
      roughness: 0.24,
      metalness: 0.88,
      normalScale: 0.8,
      envMapIntensity: 1.45,
    },
    aerostatHull: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#C4A6A0',
      roughness: 0.44,
      metalness: 0.62,
      normalScale: 1.0,
    },
    glass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FCEAE2',
      roughness: 0.18,
      metalness: 0.10,
      normalScale: 0.5,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      envMapIntensity: 1.4,
    },
  }));

  const geos = useMemo(() => {
    const promenade = buildWalkwayGeo(6.2, -24.0, 2.85, 16, () => 0, () => 0, 0.68, 2.8);
    const truss = buildUndersideTrussGeo(5.0, -21.0, 2.25, 1.15, 10, () => 0, () => 0, 0.08);
    const railL = buildEdgeRailGeo(5.2, -18.5, -2.68, 0.78, 12, () => 0, () => 0, 0.06);
    const railR = buildEdgeRailGeo(5.2, -18.5, 2.68, 0.78, 12, () => 0, () => 0, 0.06);
    const glassL = buildGlassBarrierGeo(5.2, -8.3, -2.68, 0.14, 0.72, 6, () => 0, () => 0);
    const glassR = buildGlassBarrierGeo(5.2, -8.3, 2.68, 0.14, 0.72, 6, () => 0, () => 0);
    const glassL2 = buildGlassBarrierGeo(-8.3, -18.5, -2.68, 0.14, 0.72, 6, () => 0, () => 0);
    const glassR2 = buildGlassBarrierGeo(-8.3, -18.5, 2.68, 0.14, 0.72, 6, () => 0, () => 0);
    return { promenade, truss, railL, railR, glassL, glassR, glassL2, glassR2 };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-libra-venus">
      {/* Arrival Rose-Marble Balcony at (0, 0, 10.5) */}
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.36, 0]} material={mats.marble} castShadow receiveShadow>
          <cylinderGeometry args={[5.7, 4.8, 0.72, 36]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.champagne} castShadow>
          <torusGeometry args={[5.68, 0.12, 12, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={4.8} depth={3.2} hullMat={mats.aerostatHull} trimMat={mats.champagne} />
      </group>

      {/* Central Veined Rose-Marble Promenade + Underside Aerostat Truss */}
      <mesh geometry={geos.promenade} material={mats.marble} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.aerostatHull} castShadow />
      <mesh position={[0, 0.015, -8.9]} material={mats.roseTrim} receiveShadow>
        <boxGeometry args={[1.42, 0.03, 29.6]} />
      </mesh>
      <mesh geometry={geos.railL} material={mats.champagne} castShadow />
      <mesh geometry={geos.railR} material={mats.champagne} castShadow />
      <mesh geometry={geos.glassL} material={mats.glass} />
      <mesh geometry={geos.glassR} material={mats.glass} />
      <mesh geometry={geos.glassL2} material={mats.glass} />
      <mesh geometry={geos.glassR2} material={mats.glass} />

      {/* Fluted champagne-brass colonnade arches with plinths & capitals */}
      {[2.0, -14.0].map((az) => (
        <group key={az} position={[0, 0, az]}>
          {[-2.58, 2.58].map((ax) => (
            <group key={ax} position={[ax, 0, 0]}>
              <mesh position={[0, 0.32, 0]} material={mats.marble} castShadow receiveShadow>
                <boxGeometry args={[0.58, 0.64, 0.58]} />
              </mesh>
              <mesh position={[0, 2.4, 0]} material={mats.champagne} castShadow receiveShadow>
                <cylinderGeometry args={[0.15, 0.20, 3.9, 14]} />
              </mesh>
              <mesh position={[0, 4.35, 0]} material={mats.marble} castShadow>
                <boxGeometry args={[0.48, 0.22, 0.48]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 4.42, 0]} material={mats.champagne} castShadow>
            <torusGeometry args={[2.58, 0.14, 12, 44, Math.PI]} />
          </mesh>
        </group>
      ))}

      {/* Twin Balanced Scale Cross-Arms at z = -6 reaching (-16, -6) & (+16, -6) */}
      <mesh position={[0, -0.34, -6]} material={mats.marble} castShadow receiveShadow>
        <boxGeometry args={[32.0, 0.68, 4.6]} />
      </mesh>
      <mesh position={[0, 0.015, -6]} material={mats.roseTrim} receiveShadow>
        <boxGeometry args={[31.4, 0.03, 1.2]} />
      </mesh>
      {[-16, 16].map((sx, idx) => (
        <group key={idx} position={[sx, 0, -6]}>
          <mesh position={[0, -0.38, 0]} material={mats.marble} castShadow receiveShadow>
            <cylinderGeometry args={[4.5, 3.8, 0.76, 36]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.champagne} castShadow>
            <torusGeometry args={[4.48, 0.12, 12, 44]} />
          </mesh>
          <EngineeredDeckKeel radius={3.8} depth={2.8} hullMat={mats.aerostatHull} trimMat={mats.champagne} />
          {/* 4 Slender fluted champagne columns grounding the vaulted scale pavilion arches solidly to the deck */}
          {[[-3.2, 0], [3.2, 0], [0, -3.2], [0, 3.2]].map(([cx, cz], ci) => (
            <mesh key={ci} position={[cx, 1.3, cz]} material={mats.champagne} castShadow receiveShadow>
              <cylinderGeometry args={[0.11, 0.14, 2.6, 12]} />
            </mesh>
          ))}
          <mesh position={[0, 2.6, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.champagne} castShadow>
            <torusGeometry args={[3.2, 0.12, 12, 44, Math.PI]} />
          </mesh>
          <mesh position={[0, 2.6, 0]} material={mats.champagne} castShadow>
            <torusGeometry args={[3.2, 0.10, 10, 44, Math.PI]} />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#FFF0E6" emissive="#F2B4BC" emissiveIntensity={0.95} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Horizon Belvedere Pavilion at (0, 0, -24) */}
      <group position={[0, 0, -24]}>
        <mesh position={[0, -0.42, 0]} material={mats.marble} castShadow receiveShadow>
          <cylinderGeometry args={[6.5, 5.5, 0.84, 40]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.champagne} receiveShadow>
          <ringGeometry args={[4.8, 5.28, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={5.5} depth={3.8} hullMat={mats.aerostatHull} trimMat={mats.champagne} />
        <mesh position={[0, 0.2, -1.6]} material={mats.champagne} castShadow>
          <torusGeometry args={[5.4, 0.20, 14, 64, Math.PI]} />
        </mesh>
        <mesh position={[0, 0.2, -1.6]} rotation={[0, 0.45, 0]} material={mats.roseTrim} castShadow>
          <torusGeometry args={[4.3, 0.13, 12, 56, Math.PI]} />
        </mesh>
        <mesh position={[0, 4.4, -1.6]}>
          <sphereGeometry args={[0.48, 24, 24]} />
          <meshStandardMaterial color="#FFF6F0" emissive="#F6C8C0" emissiveIntensity={1.0} roughness={0.16} />
        </mesh>
        <pointLight position={[0, 4.4, 0.6]} color="#FFE2D8" intensity={18} distance={42} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   7 · SCORPIO · PLUTO — Fractured Crimson Tholin Crags & Glacial Crystal Rift
   (ZERO smooth party-hat cones — authentic stratified rock & faceted ice!)
   ============================================================================ */
function ScorpioPlutoLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    tholin: {
      surface: 'tholinRock',
      repeatX: 1.0,
      repeatY: 1.0,
      color: '#B87870',
      roughness: 0.86,
      metalness: 0.06,
      normalScale: 1.75,
    },
    tholinDark: {
      surface: 'tholinRock',
      repeatX: 1.2,
      repeatY: 1.2,
      color: '#88544E',
      roughness: 0.90,
      metalness: 0.05,
      normalScale: 1.8,
    },
    iceCrystal: {
      surface: 'frostedGlass',
      repeatX: 1.5,
      repeatY: 2.0,
      color: '#C4E8FF',
      emissive: '#3C8AD4',
      emissiveIntensity: 0.36,
      roughness: 0.16,
      metalness: 0.18,
      normalScale: 0.9,
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 1.55,
    },
    riftGlow: {
      surface: 'plutoIce',
      repeatX: 3.0,
      repeatY: 4.0,
      color: '#88D4FF',
      emissive: '#3A8CE0',
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.20,
      normalScale: 1.0,
    },
  }));

  const geos = useMemo(() => {
    return {
      cragLeftMain: createJaggedCragGeo(1.7, 3.1, 11.4),
      cragLeftShoulder: createJaggedCragGeo(4.3, 2.1, 6.8),
      cragRightMain: createJaggedCragGeo(2.9, 3.4, 13.2),
      cragRightShoulder: createJaggedCragGeo(6.1, 2.2, 7.8),
      wayCrystalL: createCrystalClusterGeo(1.2, 0.34, 1.55),
      wayCrystalR: createCrystalClusterGeo(4.8, 0.34, 1.48),
      gateCrystalL: createCrystalClusterGeo(2.4, 0.92, 5.8),
      gateCrystalR: createCrystalClusterGeo(5.7, 0.98, 6.4),
      screeBase: createJaggedCragGeo(8.2, 0.75, 0.55),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-scorpio-pluto">
      {/* Razor-faceted crystalline nitrogen-ice clusters emerging from dark tholin scree along the glacier path */}
      {[8, 2, -4, -10, -16].map((gz, rowIdx) =>
        [-3.45, 3.45].map((gx) => {
          const gy = sampleTerrainBaseHeight(7, gx, gz);
          return (
            <group key={`${gx}_${gz}`} position={[gx, gy, gz]} rotation={[0, rowIdx * 1.1 + (gx < 0 ? 0.3 : -0.4), 0]}>
              <mesh geometry={geos.screeBase} material={mats.tholinDark} castShadow receiveShadow />
              <mesh
                geometry={gx < 0 ? geos.wayCrystalL : geos.wayCrystalR}
                material={mats.iceCrystal}
                castShadow
                receiveShadow
              />
            </group>
          );
        }),
      )}

      {/* Twin Jagged Stratified Cthulhu Tholin Cliff Crags & Faceted Glacier Buttresses framing Charon */}
      <group position={[0, 0, -21.5]}>
        {/* Left jagged fractured tholin cliff massif */}
        <group position={[-6.7, 0, 0]}>
          <mesh geometry={geos.cragLeftMain} material={mats.tholin} rotation={[0.04, 0.4, -0.09]} castShadow receiveShadow />
          <mesh
            geometry={geos.cragLeftShoulder}
            material={mats.tholinDark}
            position={[-2.4, 0, 1.3]}
            rotation={[-0.06, 1.2, -0.16]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geos.gateCrystalL}
            material={mats.iceCrystal}
            position={[1.7, 0, -0.5]}
            rotation={[0.06, -0.35, 0.14]}
            castShadow
            receiveShadow
          />
        </group>

        {/* Right taller jagged fractured tholin cliff massif */}
        <group position={[7.1, 0, -0.8]}>
          <mesh geometry={geos.cragRightMain} material={mats.tholin} rotation={[-0.05, -0.5, 0.10]} castShadow receiveShadow />
          <mesh
            geometry={geos.cragRightShoulder}
            material={mats.tholinDark}
            position={[2.5, 0, 1.1]}
            rotation={[0.07, 0.6, 0.18]}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={geos.gateCrystalR}
            material={mats.iceCrystal}
            position={[-1.8, 0, 0.4]}
            rotation={[-0.05, 0.5, -0.14]}
            castShadow
            receiveShadow
          />
        </group>

        {/* Luminous sunken glacial ice fissure glow beyond the twin crag portal */}
        <mesh position={[0, -4.6, -12.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.riftGlow} receiveShadow>
          <planeGeometry args={[16, 20]} />
        </mesh>
        <pointLight position={[0, 4.5, -2]} color="#90CCFF" intensity={22} distance={48} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   8 · SAGITTARIUS · JUPITER — Cable-Stayed Storm Sky Bridge & Radar Towers
   ============================================================================ */
function JupiterSkyBridgeLandmark({ reducedMotion }: LandmarkProps) {
  const vaneRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (vaneRef.current) {
      vaneRef.current.rotation.y += Math.min(delta, 0.05) * (reducedMotion ? 0.15 : 0.72);
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    hullSteel: {
      surface: 'weatheredIron',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#966048',
      roughness: 0.60,
      metalness: 0.60,
      normalScale: 1.35,
      envMapIntensity: 1.3,
    },
    deckPlate: {
      surface: 'weatheredIron',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#BA7E5A',
      roughness: 0.58,
      metalness: 0.48,
      normalScale: 1.3,
    },
    brass: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#EEC478',
      roughness: 0.28,
      metalness: 0.88,
      normalScale: 0.95,
      envMapIntensity: 1.45,
    },
    stormGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#F8D4AA',
      roughness: 0.22,
      metalness: 0.14,
      normalScale: 0.6,
      transparent: true,
      opacity: 0.30,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(8, 0, z) ?? 0;
    const bridge = buildWalkwayGeo(5.8, -20.5, 2.9, 28, () => 0, getY, 0.74, 2.8);
    const truss = buildUndersideTrussGeo(5.0, -19.8, 2.38, 1.55, 13, () => 0, getY, 0.10);
    const railL = buildEdgeRailGeo(4.8, -19.8, -2.7, 0.92, 28, () => 0, getY, 0.08);
    const railR = buildEdgeRailGeo(4.8, -19.8, 2.7, 0.92, 28, () => 0, getY, 0.08);
    const glassL = buildGlassBarrierGeo(4.8, -19.8, -2.7, 0.16, 0.86, 22, () => 0, getY);
    const glassR = buildGlassBarrierGeo(4.8, -19.8, 2.7, 0.16, 0.86, 22, () => 0, getY);

    // Real diagonal steel suspension stay-cables radiating from the 4 parabolic arches down to bridge deck anchors!
    const cablePairs: [THREE.Vector3, THREE.Vector3][] = [];
    for (const az of [1.5, -4.5, -10.5, -16.5]) {
      const ay = getY(az);
      for (const side of [-1, 1]) {
        const crownPt = new THREE.Vector3(side * 2.15, ay + 2.95, az);
        const midPt = new THREE.Vector3(side * 2.78, ay + 2.05, az);
        const zFwd = Math.max(-19.6, az - 2.8);
        const zBack = Math.min(4.6, az + 2.8);
        cablePairs.push([crownPt, new THREE.Vector3(side * 2.7, getY(zFwd) + 0.92, zFwd)]);
        cablePairs.push([crownPt, new THREE.Vector3(side * 2.7, getY(zBack) + 0.92, zBack)]);
        cablePairs.push([midPt, new THREE.Vector3(side * 2.7, getY(az) + 0.92, az)]);
      }
    }
    // Cross-bracing on the twin north observatory towers
    for (const px of [-4.8, 4.8]) {
      cablePairs.push([new THREE.Vector3(px - 0.65, 1.2, -28.4), new THREE.Vector3(px + 0.65, 4.8, -28.4)]);
      cablePairs.push([new THREE.Vector3(px + 0.65, 1.2, -28.4), new THREE.Vector3(px - 0.65, 4.8, -28.4)]);
      cablePairs.push([new THREE.Vector3(px - 0.65, 4.8, -28.4), new THREE.Vector3(px + 0.65, 8.2, -28.4)]);
      cablePairs.push([new THREE.Vector3(px + 0.65, 4.8, -28.4), new THREE.Vector3(px - 0.65, 8.2, -28.4)]);
    }
    const stayCables = buildStayCablesGeo(cablePairs, 0.044);

    return { bridge, truss, railL, railR, glassL, glassR, stayCables };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-jupiter-skybridge">
      {/* South Storm Launch Deck at (0, 0, 11) */}
      <group position={[0, 0, 11]}>
        <mesh position={[0, -0.46, 0]} material={mats.hullSteel} castShadow receiveShadow>
          <cylinderGeometry args={[6.3, 5.4, 0.92, 36]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass} castShadow>
          <torusGeometry args={[6.26, 0.14, 12, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={5.4} depth={4.2} hullMat={mats.hullSteel} trimMat={mats.brass} glowEmissive="#FF983A" />
      </group>

      {/* Sweeping Cable-Stayed Arched Storm Sky Bridge + Full 3D Underside Steel Girder Truss */}
      <mesh geometry={geos.bridge} material={mats.deckPlate} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.hullSteel} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.brass} castShadow />
      <mesh geometry={geos.railR} material={mats.brass} castShadow />
      <mesh geometry={geos.glassL} material={mats.stormGlass} />
      <mesh geometry={geos.glassR} material={mats.stormGlass} />
      <mesh geometry={geos.stayCables} material={mats.brass} castShadow />

      {/* Terminal anchor bollards */}
      {[4.8, -19.8].map((tz) => {
        const ty = sampleFloatingStructureHeight(8, 0, tz) ?? 0;
        return [-2.7, 2.7].map((tx) => (
          <ArchitecturalBollard
            key={`${tx}_${tz}`}
            position={[tx, ty, tz]}
            bodyMat={mats.hullSteel}
            trimMat={mats.brass}
            glowColor="#FFE2A8"
            emissiveColor="#FF9638"
            height={1.14}
          />
        ));
      })}

      {/* Four Monumental Double-Ribbed Suspension Arches straddling the sky bridge */}
      {[1.5, -4.5, -10.5, -16.5].map((az) => {
        const ay = sampleFloatingStructureHeight(8, 0, az) ?? 0;
        return (
          <group key={az} position={[0, ay, az]}>
            <mesh position={[0, 0.55, 0]} material={mats.brass} castShadow>
              <torusGeometry args={[3.12, 0.17, 12, 44, Math.PI]} />
            </mesh>
            <mesh position={[0, 0.55, 0]} material={mats.hullSteel} castShadow>
              <torusGeometry args={[2.82, 0.08, 10, 40, Math.PI]} />
            </mesh>
            {[-2.82, 2.82].map((ax) => (
              <ArchitecturalBollard
                key={ax}
                position={[ax, 0, 0]}
                bodyMat={mats.hullSteel}
                trimMat={mats.brass}
                glowColor="#FFE4AE"
                emissiveColor="#FF9E42"
                height={1.15}
              />
            ))}
          </group>
        );
      })}

      {/* North Great Red Spot Observatory Tower Deck at (0, 0, -26) */}
      <group position={[0, 0, -26]}>
        <mesh position={[0, -0.50, 0]} material={mats.hullSteel} castShadow receiveShadow>
          <cylinderGeometry args={[7.9, 6.8, 1.0, 36]} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.brass} receiveShadow>
          <ringGeometry args={[5.8, 6.35, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={6.8} depth={5.6} hullMat={mats.hullSteel} trimMat={mats.brass} glowEmissive="#FF983A" />

        {/* Twin Armored Storm-Watcher Pylon Towers + Radar Gantry + Rotating Anemometer */}
        {[-4.8, 4.8].map((px, i) => (
          <group key={i} position={[px, 0, -2.4]}>
            <mesh position={[0, 0.65, 0]} material={mats.hullSteel} castShadow receiveShadow>
              <boxGeometry args={[1.85, 1.3, 2.15]} />
            </mesh>
            <mesh position={[0, 5.4, 0]} material={mats.deckPlate} castShadow receiveShadow>
              <boxGeometry args={[1.28, 9.6, 1.55]} />
            </mesh>
            {/* Armored horizontal girder bands */}
            {[2.8, 5.4, 8.0].map((gy) => (
              <mesh key={gy} position={[0, gy, 0]} material={mats.brass} castShadow>
                <boxGeometry args={[1.48, 0.24, 1.72]} />
              </mesh>
            ))}
            {/* Stepped weather-radar finial */}
            <mesh position={[0, 10.45, 0]} material={mats.brass} castShadow>
              <cylinderGeometry args={[0.35, 0.85, 1.15, 8]} />
            </mesh>
            <mesh position={[0, 11.4, 0]} material={mats.hullSteel} castShadow>
              <cylinderGeometry args={[0.06, 0.10, 1.2, 8]} />
            </mesh>
            <mesh position={[0, 8.6, 0.86]}>
              <boxGeometry args={[0.62, 0.34, 0.16]} />
              <meshStandardMaterial color="#FFF0C4" emissive="#FF9838" emissiveIntensity={1.35} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* High ribbed truss cross-gantry bridging the storm pylons */}
        <mesh position={[0, 8.2, -2.4]} material={mats.brass} castShadow receiveShadow>
          <boxGeometry args={[11.2, 0.56, 1.15]} />
        </mesh>
        <mesh position={[0, 7.62, -2.4]} material={mats.hullSteel} castShadow>
          <boxGeometry args={[9.4, 0.22, 0.72]} />
        </mesh>
        <group ref={vaneRef} position={[0, 9.7, -2.4]}>
          <mesh material={mats.brass} castShadow>
            <torusGeometry args={[1.9, 0.10, 12, 44]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} material={mats.brass} castShadow>
            <torusGeometry args={[1.9, 0.10, 12, 44]} />
          </mesh>
          <mesh material={mats.hullSteel}>
            <sphereGeometry args={[0.36, 16, 16]} />
          </mesh>
        </group>
        <pointLight position={[0, 7.2, -1.0]} color="#FFC886" intensity={24} distance={48} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   9 · CAPRICORN · SATURN — Ashlar Masonry Ring-Watcher Citadel & Portal Arch
   ============================================================================ */
function CapricornSaturnLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    ashlar: {
      surface: 'carvedStone',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#C8B89C',
      roughness: 0.72,
      metalness: 0.12,
      normalScale: 1.25,
    },
    plazaStone: {
      surface: 'carvedStone',
      repeatX: 4.5,
      repeatY: 4.5,
      color: '#C8B89C',
      roughness: 0.68,
      metalness: 0.12,
      normalScale: 1.1,
    },
    darkSlate: {
      surface: 'carvedStone',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#7A6E5C',
      roughness: 0.78,
      metalness: 0.22,
      normalScale: 1.4,
    },
    gold: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#F2D28E',
      roughness: 0.26,
      metalness: 0.88,
      normalScale: 0.9,
      envMapIntensity: 1.45,
    },
    warmGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FAE8C4',
      roughness: 0.20,
      metalness: 0.12,
      normalScale: 0.55,
      transparent: true,
      opacity: 0.30,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(9, 0, z) ?? 0;
    const ramp = buildWalkwayGeo(4.8, -13.5, 3.55, 24, () => 0, getY, 0.82, 2.8);
    const truss = buildUndersideTrussGeo(4.2, -12.8, 2.9, 1.45, 9, () => 0, getY, 0.11);
    const railL = buildEdgeRailGeo(4.1, -13.0, -3.25, 0.76, 24, () => 0, getY, 0.09);
    const railR = buildEdgeRailGeo(4.1, -13.0, 3.25, 0.76, 24, () => 0, getY, 0.09);
    const glassL = buildGlassBarrierGeo(4.1, -13.0, -3.25, 0.18, 0.70, 18, () => 0, getY);
    const glassR = buildGlassBarrierGeo(4.1, -13.0, 3.25, 0.18, 0.70, 18, () => 0, getY);
    return { ramp, truss, railL, railR, glassL, glassR };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-capricorn-saturn">
      {/* Lower Octagonal Arrival Citadel Terrace at (0, 0, 10.5) */}
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.46, 0]} material={mats.plazaStone} castShadow receiveShadow>
          <cylinderGeometry args={[6.5, 5.7, 0.92, 8]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold} receiveShadow>
          <ringGeometry args={[5.5, 5.96, 8]} />
        </mesh>
        <EngineeredDeckKeel radius={5.6} depth={4.2} hullMat={mats.darkSlate} trimMat={mats.gold} sides={8} />
      </group>

      {/* Grand Ascending Ashlar Citadel Stair-Ramp (y = 0 -> +2.8) + Underside Vault Truss */}
      <mesh geometry={geos.ramp} material={mats.ashlar} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkSlate} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.gold} castShadow />
      <mesh geometry={geos.railR} material={mats.gold} castShadow />
      <mesh geometry={geos.glassL} material={mats.warmGlass} />
      <mesh geometry={geos.glassR} material={mats.warmGlass} />

      {/* Monumental hooded stone-and-gold ramp bollards anchoring both balustrades */}
      {[4.1, 1.2, -4.5, -10.5, -13.0].map((rz) => {
        const ry = sampleFloatingStructureHeight(9, 0, rz) ?? 0;
        return [-3.25, 3.25].map((rx) => (
          <ArchitecturalBollard
            key={`${rx}_${rz}`}
            position={[rx, ry, rz]}
            bodyMat={mats.darkSlate}
            trimMat={mats.gold}
            glowColor="#FFF0C8"
            emissiveColor="#E6BA68"
            height={1.26}
          />
        ));
      })}

      {/* Upper Ring-Watcher Citadel Plaza at (0, 2.8, -20.5) */}
      <group position={[0, 2.8, -20.5]}>
        <mesh position={[0, -0.52, 0]} material={mats.plazaStone} castShadow receiveShadow>
          <cylinderGeometry args={[8.7, 7.6, 1.04, 16]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold} receiveShadow>
          <ringGeometry args={[6.8, 7.38, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={7.5} depth={6.2} hullMat={mats.darkSlate} trimMat={mats.gold} sides={16} />

        {/* Monumental Buttressed Ashlar Horizon Portal Arch framing Saturn's arching Cassini sky rings */}
        <group position={[0, 0, -3.6]}>
          {[-5.25, 5.25].map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              {/* Stepped foundation plinth */}
              <mesh position={[0, 0.55, 0]} material={mats.darkSlate} castShadow receiveShadow>
                <boxGeometry args={[2.25, 1.1, 2.45]} />
              </mesh>
              {/* Main running-bond ashlar masonry pier */}
              <mesh position={[0, 4.15, 0]} material={mats.ashlar} castShadow receiveShadow>
                <boxGeometry args={[1.65, 6.7, 1.85]} />
              </mesh>
              {/* Fluted vertical side pilasters & mid-level bronze frieze band */}
              <mesh position={[px < 0 ? -0.88 : 0.88, 3.8, 0]} material={mats.darkSlate} castShadow>
                <boxGeometry args={[0.28, 6.4, 1.25]} />
              </mesh>
              <mesh position={[0, 4.2, 0]} material={mats.gold} castShadow>
                <boxGeometry args={[1.82, 0.22, 1.98]} />
              </mesh>
              {/* Tiered bronze architrave capital */}
              <mesh position={[0, 7.75, 0]} material={mats.gold} castShadow receiveShadow>
                <boxGeometry args={[2.12, 0.58, 2.25]} />
              </mesh>
            </group>
          ))}
          {/* Coffered monumental lintel & bronze upper cornice */}
          <mesh position={[0, 8.48, 0]} material={mats.darkSlate} castShadow receiveShadow>
            <boxGeometry args={[13.6, 0.92, 2.05]} />
          </mesh>
          <mesh position={[0, 9.04, 0]} material={mats.gold} castShadow>
            <boxGeometry args={[14.2, 0.22, 2.35]} />
          </mesh>
          {/* Central gilded Saturnian ring-dial crest (keeps clean headroom on short landscape) */}
          <mesh position={[0, 9.72, 0]} rotation={[0.45, 0, 0]} material={mats.gold} castShadow>
            <torusGeometry args={[1.82, 0.14, 12, 48]} />
          </mesh>
          <mesh position={[0, 9.72, 0]} material={mats.ashlar}>
            <sphereGeometry args={[0.62, 20, 20]} />
          </mesh>
          <pointLight position={[0, 6.4, 1.5]} color="#FFE8BA" intensity={22} distance={45} decay={2} />
        </group>
      </group>
    </group>
  );
}

/* ============================================================================
   10 · AQUARIUS · URANUS — Brushed Titanium & Cyan-Glass 98°-Tilted Skyway
   ============================================================================ */
function AquariusUranusLandmark({ reducedMotion }: LandmarkProps) {
  const ringRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += Math.min(delta, 0.05) * (reducedMotion ? 0.08 : 0.26);
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    titanium: {
      surface: 'brushedMetal',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#DCEAF2',
      roughness: 0.28,
      metalness: 0.86,
      normalScale: 1.0,
      envMapIntensity: 1.5,
    },
    darkAlloy: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#7292A4',
      roughness: 0.42,
      metalness: 0.78,
      normalScale: 1.1,
    },
    cyanGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#88E2F2',
      roughness: 0.20,
      metalness: 0.28,
      normalScale: 0.85,
      envMapIntensity: 1.45,
    },
    railGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#B4F4FF',
      roughness: 0.16,
      metalness: 0.12,
      normalScale: 0.5,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getX = (z: number) => getRouteCenterX(10, z);
    const getY = (z: number) => sampleFloatingStructureHeight(10, getX(z), z) ?? 0;
    const skyway = buildWalkwayGeo(5.4, -22.2, 2.95, 24, getX, getY, 0.58, 2.6);
    const truss = buildUndersideTrussGeo(4.8, -21.2, 2.38, 1.25, 11, getX, getY, 0.085);
    const railL = buildEdgeRailGeo(4.6, -21.2, -2.75, 0.68, 24, getX, getY, 0.068);
    const railR = buildEdgeRailGeo(4.6, -21.2, 2.75, 0.68, 24, getX, getY, 0.068);
    const glassL = buildGlassBarrierGeo(4.6, -21.2, -2.75, 0.14, 0.62, 20, getX, getY);
    const glassR = buildGlassBarrierGeo(4.6, -21.2, 2.75, 0.14, 0.62, 20, getX, getY);
    return { skyway, truss, railL, railR, glassL, glassR };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-aquarius-uranus">
      {/* Arrival Aerospace Titanium Ring Deck at (0, 0, 10.5) */}
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.34, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[5.9, 5.1, 0.68, 36]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.4, 4.9, 48]} />
          <meshStandardMaterial color="#B8F6FF" emissive="#56C8DC" emissiveIntensity={0.52} roughness={0.2} metalness={0.5} />
        </mesh>
        <EngineeredDeckKeel radius={5.1} depth={3.2} hullMat={mats.darkAlloy} trimMat={mats.titanium} glowEmissive="#64D8EC" />
      </group>

      {/* Angled Cantilevered Etched Cyan-Glass Skyway + Underside Titanium Space-Frame Truss */}
      <mesh geometry={geos.skyway} material={mats.cyanGlass} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkAlloy} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.titanium} castShadow />
      <mesh geometry={geos.railR} material={mats.titanium} castShadow />
      <mesh geometry={geos.glassL} material={mats.railGlass} />
      <mesh geometry={geos.glassR} material={mats.railGlass} />

      {/* Hooded aerospace telemetry stanchions anchoring skyway ends & bays */}
      {[4.6, -2.0, -9.0, -16.0, -21.2].map((pz) => {
        const px = getRouteCenterX(10, pz);
        const py = sampleFloatingStructureHeight(10, px, pz) ?? 0;
        return [-2.75, 2.75].map((side) => (
          <ArchitecturalBollard
            key={`${side}_${pz}`}
            position={[px + side, py, pz]}
            bodyMat={mats.darkAlloy}
            trimMat={mats.titanium}
            glowColor="#D4FBFF"
            emissiveColor="#62DCEB"
            height={0.86}
          />
        ));
      })}

      {/* Aerodynamic cantilevered titanium arch ribs anchored solidly to both curbs of the skyway */}
      {[0, -7.2, -14.4].map((az) => {
        const ax = getRouteCenterX(10, az);
        const ay = sampleFloatingStructureHeight(10, ax, az) ?? 0;
        return (
          <group key={az} position={[ax, ay + 0.55, az]} rotation={[0.16, -0.14, 0]}>
            <mesh material={mats.titanium} castShadow>
              <torusGeometry args={[2.95, 0.13, 12, 48, Math.PI]} />
            </mesh>
            <mesh material={mats.darkAlloy}>
              <torusGeometry args={[2.68, 0.06, 8, 40, Math.PI]} />
            </mesh>
          </group>
        );
      })}

      {/* Tilted Ring Observatory Node at (3.8, 1.2, -24) */}
      <group position={[3.8, 1.2, -24]}>
        <mesh position={[0, -0.40, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[6.7, 5.8, 0.80, 36]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.0, 5.5, 48]} />
          <meshStandardMaterial color="#B8F6FF" emissive="#64D6EA" emissiveIntensity={0.58} roughness={0.18} />
        </mesh>
        <EngineeredDeckKeel radius={5.8} depth={4.2} hullMat={mats.darkAlloy} trimMat={mats.titanium} glowEmissive="#64D8EC" />

        {/* Precision-machined 98°-Tilted Concentric Observatory Gyro-Rings with radial spokes */}
        <group ref={ringRef} position={[0, 4.6, -1.2]} rotation={[0.15, 0.18, 1.44]}>
          <mesh material={mats.titanium} castShadow>
            <torusGeometry args={[6.2, 0.24, 14, 72]} />
          </mesh>
          <mesh material={mats.darkAlloy} castShadow>
            <torusGeometry args={[5.5, 0.09, 10, 64]} />
          </mesh>
          <mesh>
            <torusGeometry args={[4.4, 0.14, 12, 64]} />
            <meshStandardMaterial color="#B8F6FF" emissive="#68DCEB" emissiveIntensity={0.62} roughness={0.18} metalness={0.55} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} rotation={[0, 0, (k * Math.PI) / 4]} material={mats.titanium}>
              <boxGeometry args={[0.12, 1.8, 0.12]} />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 4.6, -1.2]}>
          <octahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial color="#E6FCFF" emissive="#7AE8FA" emissiveIntensity={1.15} roughness={0.14} />
        </mesh>
        <pointLight position={[0, 4.8, 1.2]} color="#A8F2FF" intensity={22} distance={46} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   11 · PISCES · NEPTUNE — Etched Cobalt-Glass S-Curve Skyway & Wave Pavilion
   ============================================================================ */
function PiscesNeptuneLandmark({ reducedMotion }: LandmarkProps) {
  const pearlRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (pearlRef.current) {
      const t = state.clock.elapsedTime * (reducedMotion ? 0.2 : 1.0);
      pearlRef.current.position.y = 4.6 + Math.sin(t * 1.3) * 0.30;
      pearlRef.current.rotation.y = t * 0.42;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    sapphireDeck: {
      surface: 'frostedGlass',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#4882D6',
      roughness: 0.26,
      metalness: 0.32,
      normalScale: 0.95,
      envMapIntensity: 1.4,
    },
    hullAlloy: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#46689E',
      roughness: 0.42,
      metalness: 0.76,
      normalScale: 1.1,
    },
    pearlSilver: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#DCEAF8',
      roughness: 0.24,
      metalness: 0.88,
      normalScale: 0.85,
      envMapIntensity: 1.5,
    },
    seaGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#88C8FF',
      roughness: 0.16,
      metalness: 0.14,
      normalScale: 0.55,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getX = (z: number) => getRouteCenterX(11, z);
    const getY = (z: number) => sampleFloatingStructureHeight(11, getX(z), z) ?? 0;
    const bridge = buildWalkwayGeo(5.8, -20.8, 2.85, 30, getX, getY, 0.60, 2.6);
    const truss = buildUndersideTrussGeo(5.0, -19.8, 2.32, 1.30, 12, getX, getY, 0.088);
    const railL = buildEdgeRailGeo(4.8, -19.8, -2.65, 0.72, 30, getX, getY, 0.072);
    const railR = buildEdgeRailGeo(4.8, -19.8, 2.65, 0.72, 30, getX, getY, 0.072);
    const glassL = buildGlassBarrierGeo(4.8, -19.8, -2.65, 0.14, 0.66, 24, getX, getY);
    const glassR = buildGlassBarrierGeo(4.8, -19.8, 2.65, 0.14, 0.66, 24, getX, getY);
    return { bridge, truss, railL, railR, glassL, glassR };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  return (
    <group name="landmark-pisces-neptune">
      {/* Arrival Marine-Observatory Wave Deck at (0, 0, 11) */}
      <group position={[0, 0, 11]}>
        <mesh position={[0, -0.36, 0]} material={mats.sapphireDeck} castShadow receiveShadow>
          <cylinderGeometry args={[5.9, 5.1, 0.72, 36]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.pearlSilver} castShadow>
          <torusGeometry args={[5.88, 0.12, 12, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={5.1} depth={3.4} hullMat={mats.hullAlloy} trimMat={mats.pearlSilver} glowEmissive="#58AEFF" />
      </group>

      {/* Graceful Curving S-Curve Etched Sapphire Boardwalk + Curved Space-Frame Truss */}
      <mesh geometry={geos.bridge} material={mats.sapphireDeck} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.hullAlloy} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.pearlSilver} castShadow />
      <mesh geometry={geos.railR} material={mats.pearlSilver} castShadow />
      <mesh geometry={geos.glassL} material={mats.seaGlass} />
      <mesh geometry={geos.glassR} material={mats.seaGlass} />

      {/* Hooded brushed-silver & sapphire-optic deck stanchions curving along the S-bridge */}
      {[4.8, 1.2, -4.5, -10.5, -16.5, -19.8].map((bz) => {
        const bx = getRouteCenterX(11, bz);
        const by = sampleFloatingStructureHeight(11, bx, bz) ?? 0;
        return [-2.65, 2.65].map((side) => (
          <ArchitecturalBollard
            key={`${side}_${bz}`}
            position={[bx + side, by, bz]}
            bodyMat={mats.hullAlloy}
            trimMat={mats.pearlSilver}
            glowColor="#DCF0FF"
            emissiveColor="#62B4FF"
            height={1.12}
          />
        ));
      })}

      {/* Azure Dream-Beacon Wave-Rib Observatory Pavilion at (0, 0, -25.5) */}
      <group position={[0, 0, -25.5]}>
        <mesh position={[0, -0.44, 0]} material={mats.sapphireDeck} castShadow receiveShadow>
          <cylinderGeometry args={[7.5, 6.4, 0.88, 40]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.5, 6.02, 48]} />
          <meshStandardMaterial color="#88CEFF" emissive="#52A4F8" emissiveIntensity={0.56} roughness={0.18} />
        </mesh>
        <EngineeredDeckKeel radius={6.4} depth={4.4} hullMat={mats.hullAlloy} trimMat={mats.pearlSilver} glowEmissive="#58AEFF" />

        {/* Five sweeping brushed-titanium & sapphire wave-ribbed observatory arches */}
        {[-0.68, -0.34, 0, 0.34, 0.68].map((ang, i) => (
          <mesh
            key={i}
            position={[0, 0.2, -1.2]}
            rotation={[0.16, ang, 0]}
            material={i % 2 === 0 ? mats.pearlSilver : mats.hullAlloy}
            castShadow
          >
            <torusGeometry args={[5.6 + (2 - Math.abs(i - 2)) * 0.45, 0.18, 12, 56, Math.PI]} />
          </mesh>
        ))}

        {/* Floating multi-ringed luminous hydro-pearl beacon */}
        <group ref={pearlRef} position={[0, 4.6, -1.2]}>
          <mesh material={mats.pearlSilver}>
            <torusGeometry args={[1.28, 0.06, 10, 44]} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.72, 28, 28]} />
            <meshStandardMaterial color="#EAF6FF" emissive="#76C2FF" emissiveIntensity={1.25} roughness={0.14} />
          </mesh>
        </group>
        <pointLight position={[0, 5.0, 1.0]} color="#88CCFF" intensity={24} distance={48} decay={2} />
      </group>
    </group>
  );
}

/** Dispatches the unique PBR architectural & geological environment for each of the 12 zodiac worlds */
export function PlanetaryRealmLandmark({
  signIndex,
  reducedMotion,
}: {
  signIndex: number;
  reducedMotion: boolean;
}) {
  switch (signIndex) {
    case 0:
      return <MarsCanyonLandmark reducedMotion={reducedMotion} />;
    case 1:
      return <TaurusVenusLandmark />;
    case 2:
      return <GeminiMercuryLandmark reducedMotion={reducedMotion} />;
    case 3:
      return <CancerMoonLandmark />;
    case 4:
      return <LeoSunLandmark reducedMotion={reducedMotion} />;
    case 5:
      return <VirgoMercuryLandmark reducedMotion={reducedMotion} />;
    case 6:
      return <LibraVenusLandmark />;
    case 7:
      return <ScorpioPlutoLandmark />;
    case 8:
      return <JupiterSkyBridgeLandmark reducedMotion={reducedMotion} />;
    case 9:
      return <CapricornSaturnLandmark />;
    case 10:
      return <AquariusUranusLandmark reducedMotion={reducedMotion} />;
    default:
      return <PiscesNeptuneLandmark reducedMotion={reducedMotion} />;
  }
}
