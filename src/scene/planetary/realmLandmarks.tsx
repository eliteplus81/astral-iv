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
  createFracturedBasaltColumnGeo,
  createJaggedCragGeo,
  useRealmPbrMaterials,
} from './landmarkPrimitives';
import {
  BuoyantAerostatEnvelope,
  CryoTankCluster,
  IndustrialGantryTower,
  PressureDomeHabitat,
  PressurizedHabitatBuilding,
  SolarTrackingArray,
  ThermalRadiatorBank,
} from './urbanArchitectureKit';

interface LandmarkProps {
  reducedMotion: boolean;
}

/* ============================================================================
   0 · ARIES · MARS — Valles Marineris Sintered-Regolith Rim Colony
   Real science: 0.38g, 6 mbar CO2, ionizing radiation -> 3D-printed sintered
   regolith pressure domes, Sabatier CH4/LOX cryo tanks, dust-weathered solar
   wings, and a low cantilevered canyon observation deck (NO temple gate!).
   ============================================================================ */
function MarsCanyonLandmark({ reducedMotion }: LandmarkProps) {
  const dishRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (dishRef.current && !reducedMotion) {
      dishRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.22) * 0.35;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    regolithBrick: {
      surface: 'sinteredRegolith',
      repeatX: 3.0,
      repeatY: 2.2,
      color: '#C07D5B',
      roughness: 0.90,
      metalness: 0.04,
      normalScale: 1.35,
    },
    deckPlate: {
      surface: 'aerospaceHull',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#A98A7A',
      roughness: 0.68,
      metalness: 0.34,
      normalScale: 1.1,
    },
    steel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#5C4A42',
      roughness: 0.62,
      metalness: 0.66,
      normalScale: 1.2,
    },
    hullWhite: {
      surface: 'aerospaceHull',
      repeatX: 2.0,
      repeatY: 1.5,
      color: '#DDD3C8',
      roughness: 0.44,
      metalness: 0.24,
      normalScale: 1.0,
    },
    solar: {
      surface: 'solarCellArray',
      repeatX: 1.5,
      repeatY: 1.0,
      color: '#C2B4AA',
      roughness: 0.26,
      metalness: 0.52,
      normalScale: 0.9,
      envMapIntensity: 1.4,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFF0D6',
      emissive: '#FFAE5C',
      emissiveIntensity: 1.05,
      roughness: 0.16,
      metalness: 0.22,
    },
    accent: {
      surface: 'agedBronze',
      repeatX: 1.5,
      repeatY: 1.5,
      color: '#DF9B62',
      roughness: 0.40,
      metalness: 0.72,
    },
    glass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#F2C6A2',
      roughness: 0.22,
      metalness: 0.12,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = () => 0.22;
    const deck = buildWalkwayGeo(4.4, -22.0, 2.9, 18, () => 0, getY, 0.72, 2.8);
    const entryRamp = buildWalkwayGeo(5.6, 4.35, 2.9, 4, () => 0, (z) => ((5.6 - z) / 1.25) * 0.22, 0.42, 2.6);
    const truss = buildUndersideTrussGeo(3.8, -19.2, 2.32, 1.35, 11, () => 0, getY, 0.095);
    const railL = buildEdgeRailGeo(4.0, -17.4, -2.72, 0.84, 14, () => 0, getY, 0.055);
    const railR = buildEdgeRailGeo(4.0, -17.4, 2.72, 0.84, 14, () => 0, getY, 0.055);
    const glassL = buildGlassBarrierGeo(3.9, -17.5, -2.72, 0.16, 0.78, 12, () => 0, getY);
    const glassR = buildGlassBarrierGeo(3.9, -17.5, 2.72, 0.16, 0.78, 12, () => 0, getY);
    const tiePairs: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-2.3, -1.2, -5.0), new THREE.Vector3(-2.5, -7.2, 2.2)],
      [new THREE.Vector3(2.3, -1.2, -5.0), new THREE.Vector3(2.5, -7.2, 2.2)],
      [new THREE.Vector3(-2.3, -1.4, -12.0), new THREE.Vector3(-2.5, -9.2, -1.5)],
      [new THREE.Vector3(2.3, -1.4, -12.0), new THREE.Vector3(2.5, -9.2, -1.5)],
    ];
    const tieStruts = buildStayCablesGeo(tiePairs, 0.20);
    return { deck, entryRamp, truss, railL, railR, glassL, glassR, tieStruts };
  }, []);

  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  const bridgeY = 0.22;

  return (
    <group name="landmark-mars-canyon">
      {/* Grounded South-Rim Urban Colony Foundation: Sintered Regolith Domes, Modular Crew Habs, Sabatier Farm & Solar Wings */}
      <mesh position={[0, -0.18, 10.5]} material={mats.regolithBrick} receiveShadow>
        <cylinderGeometry args={[8.5, 9.6, 0.42, 16]} />
      </mesh>
      <PressureDomeHabitat
        position={[-12.2, sampleTerrainBaseHeight(0, -12.2, 8.5), 8.5]}
        rotationY={0.78}
        radius={4.8}
        domeMat={mats.regolithBrick}
        ribMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.accent}
      />
      <PressurizedHabitatBuilding
        position={[11.4, sampleTerrainBaseHeight(0, 11.4, 9.2), 9.2]}
        rotationY={-0.65}
        width={6.2}
        height={4.4}
        depth={4.6}
        hullMat={mats.hullWhite}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.accent}
      />
      <PressurizedHabitatBuilding
        position={[-10.5, sampleTerrainBaseHeight(0, -10.5, -0.8), -0.8]}
        rotationY={1.15}
        width={5.0}
        height={3.6}
        depth={3.8}
        stories={1}
        hullMat={mats.regolithBrick}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.accent}
      />
      <CryoTankCluster
        position={[10.8, sampleTerrainBaseHeight(0, 10.8, 0.2), 0.2]}
        rotationY={-0.42}
        tankMat={mats.hullWhite}
        frameMat={mats.steel}
        accentMat={mats.accent}
      />
      <SolarTrackingArray
        position={[-16.5, sampleTerrainBaseHeight(0, -16.5, 16.5), 16.5]}
        rotationY={0.55}
        panelMat={mats.solar}
        frameMat={mats.steel}
      />
      <SolarTrackingArray
        position={[16.2, sampleTerrainBaseHeight(0, 16.2, 15.8), 15.8]}
        rotationY={-0.48}
        panelMat={mats.solar}
        frameMat={mats.steel}
      />
      <IndustrialGantryTower
        position={[6.8, sampleTerrainBaseHeight(0, 6.8, 3.2), 3.2]}
        rotationY={Math.PI * 0.85}
        height={8.8}
        boomLength={5.8}
        steelMat={mats.steel}
        accentMat={mats.accent}
        lightMat={mats.windows}
      />

      {/* Cantilevered Steel-and-Composite Valles Marineris Observation Promenade (Unobstructed Horizon!) */}
      <mesh geometry={geos.deck} material={mats.deckPlate} castShadow receiveShadow />
      <mesh geometry={geos.entryRamp} material={mats.deckPlate} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.steel} castShadow receiveShadow />
      <mesh geometry={geos.tieStruts} material={mats.steel} castShadow />
      <mesh geometry={geos.railL} material={mats.accent} castShadow />
      <mesh geometry={geos.railR} material={mats.accent} castShadow />
      <mesh geometry={geos.glassL} material={mats.glass} />
      <mesh geometry={geos.glassR} material={mats.glass} />

      {[4.0, -3.0, -10.2, -17.4].map((pz) =>
        [-2.72, 2.72].map((px) => (
          <ArchitecturalBollard
            key={`${px}_${pz}`}
            position={[px, bridgeY, pz]}
            bodyMat={mats.steel}
            trimMat={mats.accent}
            glowColor="#FFD8A6"
            emissiveColor="#FF883C"
            height={1.0}
          />
        )),
      )}

      {/* Cantilevered Canyon Survey Telemetry Deck at (0, 0.22, -22) */}
      <group position={[0, bridgeY, -22]}>
        <mesh position={[0, -0.42, 0]} material={mats.deckPlate} castShadow receiveShadow>
          <cylinderGeometry args={[5.35, 4.75, 0.84, 24]} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.steel} castShadow>
          <torusGeometry args={[5.34, 0.12, 10, 40]} />
        </mesh>
        <EngineeredDeckKeel radius={4.7} depth={3.8} hullMat={mats.steel} trimMat={mats.accent} sides={18} />
        {/* Low-profile atmospheric lidar & canyon telemetry console on right rim edge */}
        <group position={[3.8, 0, -2.1]} ref={dishRef}>
          <mesh position={[0, 1.35, 0]} material={mats.steel} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 2.7, 10]} />
          </mesh>
          <mesh position={[0, 2.75, 0.3]} rotation={[0.68, 0, 0]} material={mats.hullWhite} castShadow>
            <cylinderGeometry args={[1.05, 0.24, 0.28, 16]} />
          </mesh>
        </group>
        <pointLight position={[0, 3.6, -1.2]} color="#FFB87C" intensity={14} distance={34} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   1 · TAURUS · VENUS HIGHLANDS — Aphrodite 92-Bar Pressure-Foundry Bastion
   Real science: 92 atm pressure, 465 °C supercritical CO2, columnar basalt ->
   heavy sloped titanium pressure bunkers, heat-pipe radiator banks, basalt
   foundry crucibles, and armored observation terrace (NO temple arch!).
   ============================================================================ */
function TaurusVenusLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    basaltDark: {
      surface: 'venusBasalt',
      repeatX: 1.5,
      repeatY: 1.8,
      color: '#8D7254',
      roughness: 0.88,
      metalness: 0.12,
      normalScale: 1.55,
    },
    armorTitanium: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 2.0,
      color: '#8E806C',
      roughness: 0.48,
      metalness: 0.68,
      normalScale: 1.15,
    },
    darkSteel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#463C32',
      roughness: 0.56,
      metalness: 0.72,
      normalScale: 1.3,
    },
    bronze: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#E5B869',
      roughness: 0.34,
      metalness: 0.84,
      envMapIntensity: 1.35,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFECC2',
      emissive: '#FF9E3A',
      emissiveIntensity: 1.15,
      roughness: 0.16,
      metalness: 0.25,
    },
    radiatorGlow: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#F09840',
      emissive: '#D85E18',
      emissiveIntensity: 0.78,
      roughness: 0.42,
      metalness: 0.62,
    },
  }));

  const colGeos = useMemo(
    () => [
      createFracturedBasaltColumnGeo(1.1, 1.0, 1.0),
      createFracturedBasaltColumnGeo(3.4, 1.0, 1.0),
    ],
    [],
  );
  useEffect(() => () => colGeos.forEach((g) => g.dispose()), [colGeos]);

  const hexColumns = useMemo(() => {
    const cols: { x: number; z: number; h: number; r: number; v: number; rotY: number }[] = [];
    const pairs: [number, number, number][] = [
      [-15.5, 4, 3.8], [15.5, 4, 3.5],
      [-16.2, -9, 5.2], [16.2, -9, 4.9],
      [-13.5, -24, 6.6], [13.5, -24, 6.8],
    ];
    pairs.forEach(([x, z, h], idx) => {
      cols.push({ x, z, h, r: 1.25, v: idx % 2, rotY: idx * 0.7 });
      cols.push({ x: x + (x < 0 ? -1.8 : 1.8), z: z - 1.1, h: h * 1.25, r: 1.35, v: (idx + 1) % 2, rotY: idx * 1.2 });
    });
    return cols;
  }, []);

  return (
    <group name="landmark-taurus-venus">
      {/* Grounded armored foundry causeway paving plates along ascending route */}
      {[8, 2, -4, -10, -16].map((z) => {
        const y = sampleTerrainBaseHeight(1, 0, z);
        return (
          <group key={z} position={[0, y, z]}>
            <mesh position={[0, -0.06, 0]} material={mats.darkSteel} receiveShadow>
              <boxGeometry args={[6.4, 0.24, 5.4]} />
            </mesh>
            {[-3.4, 3.4].map((bx) => (
              <ArchitecturalBollard
                key={bx}
                position={[bx, 0, 0]}
                bodyMat={mats.darkSteel}
                trimMat={mats.bronze}
                glowColor="#FFE2A8"
                emissiveColor="#E89030"
                height={1.1}
              />
            ))}
          </group>
        );
      })}

      {/* 92-Bar Armored Pressure Bunkers, Foundry Domes & Heat-Pipe Radiator Banks flanking the promenade */}
      <PressureDomeHabitat
        position={[-10.8, sampleTerrainBaseHeight(1, -10.8, 6.2), 6.2]}
        rotationY={0.82}
        radius={4.6}
        domeMat={mats.armorTitanium}
        ribMat={mats.darkSteel}
        windowMat={mats.windows}
        accentMat={mats.bronze}
      />
      <PressurizedHabitatBuilding
        position={[10.8, sampleTerrainBaseHeight(1, 10.8, 5.5), 5.5]}
        rotationY={-0.78}
        width={6.0}
        height={4.6}
        depth={4.8}
        hullMat={mats.armorTitanium}
        frameMat={mats.darkSteel}
        windowMat={mats.windows}
        accentMat={mats.bronze}
      />
      <ThermalRadiatorBank
        position={[-9.5, sampleTerrainBaseHeight(1, -9.5, -5.5), -5.5]}
        rotationY={0.32}
        finMat={mats.darkSteel}
        frameMat={mats.armorTitanium}
        glowMat={mats.radiatorGlow}
      />
      <ThermalRadiatorBank
        position={[9.5, sampleTerrainBaseHeight(1, 9.5, -5.5), -5.5]}
        rotationY={-0.32}
        finMat={mats.darkSteel}
        frameMat={mats.armorTitanium}
        glowMat={mats.radiatorGlow}
      />
      <PressurizedHabitatBuilding
        position={[-10.2, sampleTerrainBaseHeight(1, -10.2, -16.5), -16.5]}
        rotationY={0.52}
        width={5.6}
        height={4.8}
        depth={4.4}
        hullMat={mats.armorTitanium}
        frameMat={mats.darkSteel}
        windowMat={mats.windows}
        accentMat={mats.bronze}
      />
      <IndustrialGantryTower
        position={[9.6, sampleTerrainBaseHeight(1, 9.6, -16.8), -16.8]}
        rotationY={-2.3}
        height={10.2}
        boomLength={6.4}
        steelMat={mats.darkSteel}
        accentMat={mats.bronze}
        lightMat={mats.windows}
      />

      {/* Upper Highland Foundry Terrace at (0, 2.2, -21) */}
      <group position={[0, 2.2, -21]}>
        <mesh position={[0, -0.25, 0]} material={mats.darkSteel} castShadow receiveShadow>
          <cylinderGeometry args={[8.4, 9.2, 0.62, 16]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bronze} receiveShadow>
          <ringGeometry args={[6.4, 6.85, 32]} />
        </mesh>
        <PressureDomeHabitat
          position={[0, 0.04, -7.8]}
          rotationY={0}
          radius={5.2}
          domeMat={mats.armorTitanium}
          ribMat={mats.darkSteel}
          windowMat={mats.windows}
          accentMat={mats.bronze}
        />
        <pointLight position={[0, 4.5, -1.5]} color="#FFD692" intensity={16} distance={38} decay={2} />
      </group>

      {/* Natural fractured volcanic columnar basalt clusters in midground */}
      {hexColumns.map((c, idx) => (
        <mesh
          key={idx}
          geometry={colGeos[c.v]}
          material={mats.basaltDark}
          position={[c.x, sampleTerrainBaseHeight(1, c.x, c.z) - 0.5, c.z]}
          rotation={[0, c.rotY, 0]}
          scale={[c.r, c.h, c.r]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

/* ============================================================================
   2 · GEMINI · MERCURY TERMINATOR — Mobile Shadow-Rail Concourse
   Real science: +430 °C day / -180 °C night, airless 0.38g -> steel rail tracks
   along the dusk line, rail-mounted mobile pressurized habitat carriages,
   angled crinkled gold-Kapton thermal sunshield baffles, and optical heliographs!
   ============================================================================ */
function GeminiMercuryLandmark({ reducedMotion }: LandmarkProps) {
  const trackerRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (trackerRef.current && !reducedMotion) {
      trackerRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.28;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    titanium: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#CFD8E4',
      roughness: 0.34,
      metalness: 0.78,
      normalScale: 1.05,
      envMapIntensity: 1.45,
    },
    darkSteel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#4F5764',
      roughness: 0.54,
      metalness: 0.72,
      normalScale: 1.2,
    },
    kapton: {
      surface: 'kaptonFoil',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#F7D27A',
      roughness: 0.22,
      metalness: 0.92,
      normalScale: 1.35,
      envMapIntensity: 1.75,
    },
    solar: {
      surface: 'solarCellArray',
      repeatX: 1.6,
      repeatY: 1.0,
      color: '#9CB4D0',
      roughness: 0.20,
      metalness: 0.62,
      envMapIntensity: 1.5,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#E6F4FF',
      emissive: '#8EC8FA',
      emissiveIntensity: 1.05,
      roughness: 0.14,
      metalness: 0.22,
    },
    padStone: {
      surface: 'sinteredRegolith',
      repeatX: 3.0,
      repeatY: 3.0,
      color: '#7B8290',
      roughness: 0.84,
      metalness: 0.12,
      normalScale: 1.3,
    },
  }));

  const railGeo = useMemo(() => {
    const getX = (z: number) => getRouteCenterX(2, z);
    const getY = (z: number) => sampleTerrainBaseHeight(2, getX(z), z) + 0.08;
    return {
      left: buildEdgeRailGeo(12, -24, -2.55, 0.08, 22, getX, getY, 0.09),
      right: buildEdgeRailGeo(12, -24, 2.55, 0.08, 22, getX, getY, 0.09),
    };
  }, []);
  useEffect(() => () => {
    railGeo.left.dispose();
    railGeo.right.dispose();
  }, [railGeo]);

  const endX = getRouteCenterX(2, -24);
  const endY = sampleTerrainBaseHeight(2, endX, -24);

  return (
    <group name="landmark-gemini-mercury">
      {/* Heavy Twin Steel Terminator Transit Rails threading the ridge */}
      <mesh geometry={railGeo.left} material={mats.darkSteel} castShadow receiveShadow />
      <mesh geometry={railGeo.right} material={mats.darkSteel} castShadow receiveShadow />

      {/* Mobile Rail-Mounted Habitat Carriages & Angled Gold-Kapton Sunshield Walls */}
      {[-1.5, -12.5].map((z, idx) => {
        const cx = getRouteCenterX(2, z);
        const lx = cx - 7.8;
        const rx = cx + 7.8;
        const ly = sampleTerrainBaseHeight(2, lx, z);
        const ry = sampleTerrainBaseHeight(2, rx, z);
        return (
          <group key={z}>
            <PressurizedHabitatBuilding
              position={[lx, ly, z]}
              rotationY={1.38}
              width={6.4}
              height={3.6}
              depth={3.8}
              stories={1}
              hullMat={mats.titanium}
              frameMat={mats.darkSteel}
              windowMat={mats.windows}
              accentMat={mats.kapton}
              hasComms={idx === 1}
            />
            {/* Sunside tilted crinkled gold-Kapton thermal baffle shielding the terminator tracks */}
            <group position={[rx, ry, z]} rotation={[0, -0.32, 0.24]}>
              <mesh position={[0, 3.2, 0]} material={mats.darkSteel} castShadow receiveShadow>
                <boxGeometry args={[0.38, 6.4, 5.2]} />
              </mesh>
              <mesh position={[-0.22, 3.2, 0]} material={mats.kapton} castShadow>
                <boxGeometry args={[0.08, 5.9, 4.7]} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Terminator Concourse Thermal Radiators & Solar Wings */}
      <ThermalRadiatorBank
        position={[getRouteCenterX(2, 6.5) - 6.8, sampleTerrainBaseHeight(2, getRouteCenterX(2, 6.5) - 6.8, 6.5), 6.5]}
        rotationY={0.4}
        finMat={mats.titanium}
        frameMat={mats.darkSteel}
      />
      <SolarTrackingArray
        position={[getRouteCenterX(2, 6.0) + 7.2, sampleTerrainBaseHeight(2, getRouteCenterX(2, 6.0) + 7.2, 6.0), 6.0]}
        rotationY={-0.65}
        panelMat={mats.solar}
        frameMat={mats.darkSteel}
      />

      {/* Terminator Ridge Meridian Consortium Concourse & Optical Relay Hub at (endX, endY, -24) */}
      <group position={[endX, endY, -24]}>
        <mesh position={[0, -0.14, 0]} material={mats.padStone} castShadow receiveShadow>
          <cylinderGeometry args={[7.4, 8.2, 0.52, 16]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.kapton} receiveShadow>
          <ringGeometry args={[5.8, 6.22, 32]} />
        </mesh>
        <PressurizedHabitatBuilding
          position={[-6.8, 0, -4.6]}
          rotationY={0.55}
          width={5.6}
          height={4.6}
          depth={4.0}
          hullMat={mats.titanium}
          frameMat={mats.darkSteel}
          windowMat={mats.windows}
          accentMat={mats.kapton}
        />
        <group position={[6.2, 0, -4.4]} ref={trackerRef}>
          <mesh position={[0, 0.45, 0]} material={mats.darkSteel} castShadow>
            <cylinderGeometry args={[1.4, 1.8, 0.9, 10]} />
          </mesh>
          <mesh position={[0, 3.2, 0]} material={mats.titanium} castShadow>
            <cylinderGeometry args={[0.26, 0.42, 4.8, 12]} />
          </mesh>
          <mesh position={[0, 5.8, 0.45]} rotation={[0.55, 0, 0]} material={mats.kapton} castShadow>
            <cylinderGeometry args={[2.1, 0.45, 0.42, 18]} />
          </mesh>
        </group>
        <pointLight position={[0, 5.2, -1.0]} color="#DCEEFF" intensity={18} distance={38} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   3 · CANCER · THE MOON — Mare Tranquillitatis Artemis Regolith Commons
   Real science: 0.16g, airless silicate regolith, stark raking craters, Earthrise ->
   sintered lunar-regolith landing pad & domes, Kapton-wrapped Artemis cylindrical
   habitats, blast berms, solar arrays, and unobstructed Earthrise civic terrace!
   ============================================================================ */
function CancerMoonLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    sinteredLunar: {
      surface: 'sinteredRegolith',
      repeatX: 3.2,
      repeatY: 3.2,
      color: '#9BA2AE',
      roughness: 0.90,
      metalness: 0.04,
      normalScale: 1.35,
    },
    hullWhite: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 1.8,
      color: '#E6EAF0',
      roughness: 0.40,
      metalness: 0.24,
      normalScale: 1.0,
    },
    steel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#505866',
      roughness: 0.56,
      metalness: 0.72,
      normalScale: 1.15,
    },
    kaptonGold: {
      surface: 'kaptonFoil',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#F2C96C',
      roughness: 0.24,
      metalness: 0.92,
      normalScale: 1.4,
      envMapIntensity: 1.65,
    },
    solar: {
      surface: 'solarCellArray',
      repeatX: 1.5,
      repeatY: 1.0,
      color: '#A2BCD8',
      roughness: 0.18,
      metalness: 0.58,
      envMapIntensity: 1.5,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFF4DC',
      emissive: '#FFCC7C',
      emissiveIntensity: 1.1,
      roughness: 0.16,
      metalness: 0.2,
    },
  }));

  return (
    <group name="landmark-cancer-moon">
      {/* Sintered Regolith Arrival Landing Pad & Blast-Deflector Curbing */}
      <mesh position={[0, -0.14, 11.5]} material={mats.sinteredLunar} receiveShadow>
        <cylinderGeometry args={[6.8, 7.6, 0.36, 16]} />
      </mesh>
      <mesh position={[0, 0.06, 11.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.kaptonGold}>
        <ringGeometry args={[5.4, 5.75, 32]} />
      </mesh>

      {/* Artemis Lunar Regolith Domes & Kapton-Wrapped Pressurized Habitat Modules */}
      <PressureDomeHabitat
        position={[-11.2, sampleTerrainBaseHeight(3, -11.2, 4.5), 4.5]}
        rotationY={0.95}
        radius={4.8}
        domeMat={mats.sinteredLunar}
        ribMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.kaptonGold}
      />
      <PressurizedHabitatBuilding
        position={[10.4, sampleTerrainBaseHeight(3, 10.4, 3.2), 3.2]}
        rotationY={-0.88}
        width={6.0}
        height={4.2}
        depth={4.2}
        hullMat={mats.hullWhite}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.kaptonGold}
      />
      <PressurizedHabitatBuilding
        position={[-10.6, sampleTerrainBaseHeight(3, -10.6, -9.8), -9.8]}
        rotationY={1.12}
        width={5.4}
        height={3.8}
        depth={4.0}
        stories={1}
        hullMat={mats.hullWhite}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.kaptonGold}
      />
      <CryoTankCluster
        position={[11.2, sampleTerrainBaseHeight(3, 11.2, -8.5), -8.5]}
        rotationY={-0.55}
        tankMat={mats.kaptonGold}
        frameMat={mats.steel}
        accentMat={mats.hullWhite}
      />
      <SolarTrackingArray
        position={[-15.2, sampleTerrainBaseHeight(3, -15.2, 13.8), 13.8]}
        rotationY={0.5}
        panelMat={mats.solar}
        frameMat={mats.steel}
      />
      <SolarTrackingArray
        position={[15.0, sampleTerrainBaseHeight(3, 15.0, 13.0), 13.0]}
        rotationY={-0.5}
        panelMat={mats.solar}
        frameMat={mats.steel}
      />

      {/* Quiet Guide Bollards curving toward the Earthrise Commons */}
      {[5, -1, -7, -13].map((z) => {
        const cx = getRouteCenterX(3, z);
        return [-3.4, 3.4].map((side) => (
          <ArchitecturalBollard
            key={`${side}_${z}`}
            position={[cx + side, sampleTerrainBaseHeight(3, cx + side, z), z]}
            bodyMat={mats.steel}
            trimMat={mats.kaptonGold}
            glowColor="#E8F4FF"
            emissiveColor="#82B6F0"
            height={0.96}
          />
        ));
      })}

      {/* Open Low-Gravity Earthrise Civic Plaza at (0, 0, -19) — Zero obstructing pillars! */}
      <group position={[0, 0, -19]}>
        <mesh position={[0, -0.18, 0]} material={mats.sinteredLunar} castShadow receiveShadow>
          <cylinderGeometry args={[8.8, 9.6, 0.44, 24]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.kaptonGold} receiveShadow>
          <ringGeometry args={[7.2, 7.55, 48]} />
        </mesh>
        {/* Flanking low-rise lunar listening domes preserving full Earthrise horizon */}
        <PressureDomeHabitat
          position={[-9.5, 0, -3.5]}
          rotationY={0.62}
          radius={3.8}
          domeMat={mats.sinteredLunar}
          ribMat={mats.steel}
          windowMat={mats.windows}
          accentMat={mats.kaptonGold}
        />
        <PressureDomeHabitat
          position={[9.5, 0, -3.5]}
          rotationY={-0.62}
          radius={3.8}
          domeMat={mats.sinteredLunar}
          ribMat={mats.steel}
          windowMat={mats.windows}
          accentMat={mats.kaptonGold}
        />
        <pointLight position={[0, 4.2, -1.0]} color="#DCEEFF" intensity={15} distance={36} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   4 · LEO · THE SUN — Helios Corona Umbra Station
   Real science: Inspired by NASA Parker Solar Probe — colossal hexagonal
   carbon-carbon heat shield casting a cool protective umbra over terraced
   gold-titanium engineering decks, magnetic flux coils & radiator arrays!
   ============================================================================ */
function LeoSunLandmark({ reducedMotion }: LandmarkProps) {
  const coilRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (coilRef.current && !reducedMotion) {
      coilRef.current.rotation.y += Math.min(delta, 0.05) * 0.25;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    carbonShield: {
      surface: 'carbonHeatShield',
      repeatX: 4.0,
      repeatY: 4.0,
      color: '#464A54',
      roughness: 0.46,
      metalness: 0.42,
      normalScale: 1.4,
    },
    titanium: {
      surface: 'aerospaceHull',
      repeatX: 2.5,
      repeatY: 2.5,
      color: '#D4C29E',
      roughness: 0.36,
      metalness: 0.72,
      normalScale: 1.1,
    },
    goldFoil: {
      surface: 'kaptonFoil',
      repeatX: 2.5,
      repeatY: 2.5,
      color: '#FFCE68',
      roughness: 0.20,
      metalness: 0.94,
      normalScale: 1.35,
      envMapIntensity: 1.8,
    },
    darkSteel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#483830',
      roughness: 0.52,
      metalness: 0.76,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFF4D8',
      emissive: '#FFBA4A',
      emissiveIntensity: 1.25,
      roughness: 0.14,
      metalness: 0.2,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(4, 0, z) ?? 0;
    const deck = buildWalkwayGeo(5.0, -13.0, 2.75, 18, () => 0, getY, 0.72, 2.8);
    const truss = buildUndersideTrussGeo(4.4, -12.4, 2.15, 1.35, 9, () => 0, getY, 0.10);
    const railL = buildEdgeRailGeo(4.6, -12.4, -2.55, 0.85, 16, () => 0, getY, 0.06);
    const railR = buildEdgeRailGeo(4.6, -12.4, 2.55, 0.85, 16, () => 0, getY, 0.06);
    return { deck, truss, railL, railR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-leo-sun">
      {/* Arrival Telemetry Deck at (0, 0, 10) */}
      <group position={[0, 0, 10]}>
        <mesh position={[0, -0.46, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[6.3, 5.5, 0.92, 6]} />
        </mesh>
        <EngineeredDeckKeel radius={5.4} depth={4.2} hullMat={mats.carbonShield} trimMat={mats.goldFoil} sides={6} />
      </group>

      {/* Thermal-Shielded Structural Concourse */}
      <mesh geometry={geos.deck} material={mats.titanium} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkSteel} castShadow />
      <mesh geometry={geos.railL} material={mats.goldFoil} castShadow />
      <mesh geometry={geos.railR} material={mats.goldFoil} castShadow />

      {/* Parker-Inspired Overhead Hexagonal Carbon-Carbon Thermal Shield Canopy */}
      <group position={[0, 12.6, -20]} rotation={[0.16, 0, 0]}>
        <mesh material={mats.carbonShield} castShadow receiveShadow>
          <cylinderGeometry args={[12.5, 13.4, 0.95, 6]} />
        </mesh>
        <mesh position={[0, -0.55, 0]} material={mats.goldFoil}>
          <cylinderGeometry args={[11.6, 12.2, 0.24, 6]} />
        </mesh>
      </group>

      {/* Elevated Corona Research Plaza at (0, 1.4, -20) */}
      <group position={[0, 1.4, -20]}>
        <mesh position={[0, -0.5, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[8.3, 7.2, 1.0, 6]} />
        </mesh>
        <EngineeredDeckKeel radius={7.1} depth={5.6} hullMat={mats.carbonShield} trimMat={mats.goldFoil} sides={6} />

        {/* Twin structural heat-shield support pylons & magnetic containment deck modules */}
        {[-6.2, 6.2].map((sx) => (
          <group key={sx} position={[sx, 0, -2.5]}>
            <mesh position={[0, 5.4, 0]} material={mats.darkSteel} castShadow>
              <cylinderGeometry args={[0.42, 0.65, 11.2, 8]} />
            </mesh>
            <ThermalRadiatorBank
              position={[sx < 0 ? -1.4 : 1.4, 0, 2.2]}
              rotationY={sx < 0 ? 0.5 : -0.5}
              finMat={mats.carbonShield}
              frameMat={mats.goldFoil}
              glowMat={mats.windows}
            />
          </group>
        ))}

        {/* Shielded Solar-Corona Control Habitat Module */}
        <PressurizedHabitatBuilding
          position={[0, 0, -6.2]}
          rotationY={0}
          width={6.8}
          height={4.0}
          depth={3.8}
          stories={1}
          hullMat={mats.carbonShield}
          frameMat={mats.darkSteel}
          windowMat={mats.windows}
          accentMat={mats.goldFoil}
          hasComms={false}
        />

        {/* Rotating Magnetic-Flux Diagnostic Ring under the Carbon Canopy */}
        <group ref={coilRef} position={[0, 6.2, -3.5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.goldFoil}>
            <torusGeometry args={[3.4, 0.14, 10, 40]} />
          </mesh>
        </group>
        <pointLight position={[0, 6.0, -1.5]} color="#FFD684" intensity={22} distance={42} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   5 · VIRGO · MERCURY CALORIS — Concentric Impact-Basin Observatory Town
   Real science: Multi-ring Caloris impact basin, extreme thermal swing, vacuum ->
   stepped concentric metrology terrace, modular labs, twin radio interferometers.
   ============================================================================ */
function VirgoMercuryLandmark({ reducedMotion }: LandmarkProps) {
  const dishL = useRef<THREE.Group>(null);
  const dishR = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (dishL.current) dishL.current.rotation.y = Math.sin(t * 0.2) * 0.25;
    if (dishR.current) dishR.current.rotation.y = -Math.sin(t * 0.2) * 0.25;
  });

  const mats = useRealmPbrMaterials(() => ({
    sintered: {
      surface: 'sinteredRegolith',
      repeatX: 3.0,
      repeatY: 3.0,
      color: '#A59882',
      roughness: 0.86,
      metalness: 0.08,
      normalScale: 1.3,
    },
    hull: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 1.8,
      color: '#D6CEBF',
      roughness: 0.38,
      metalness: 0.42,
    },
    steel: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#5A5248',
      roughness: 0.56,
      metalness: 0.68,
    },
    kapton: {
      surface: 'kaptonFoil',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#ECC97A',
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.6,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFF4DA',
      emissive: '#F2C068',
      emissiveIntensity: 1.05,
      roughness: 0.16,
      metalness: 0.2,
    },
  }));

  return (
    <group name="landmark-virgo-mercury">
      {/* Concentric Metrology Labs & Thermal Shielded Instrumentation along Caloris Floor */}
      <PressurizedHabitatBuilding
        position={[-10.4, sampleTerrainBaseHeight(5, -10.4, 4.0), 4.0]}
        rotationY={0.95}
        width={5.8}
        height={4.2}
        depth={4.0}
        hullMat={mats.hull}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.kapton}
      />
      <PressurizedHabitatBuilding
        position={[10.4, sampleTerrainBaseHeight(5, 10.4, 4.0), 4.0]}
        rotationY={-0.95}
        width={5.8}
        height={4.2}
        depth={4.0}
        hullMat={mats.hull}
        frameMat={mats.steel}
        windowMat={mats.windows}
        accentMat={mats.kapton}
      />
      <ThermalRadiatorBank
        position={[-9.2, sampleTerrainBaseHeight(5, -9.2, -7.2), -7.2]}
        rotationY={0.45}
        finMat={mats.hull}
        frameMat={mats.steel}
      />
      <ThermalRadiatorBank
        position={[9.2, sampleTerrainBaseHeight(5, 9.2, -7.2), -7.2]}
        rotationY={-0.45}
        finMat={mats.hull}
        frameMat={mats.steel}
      />

      {/* Stepped Concentric Caloris Interferometry Terrace at (0, 0.85, -21) */}
      <group position={[0, 0.85, -21]}>
        <mesh position={[0, -0.22, 0]} material={mats.sintered} castShadow receiveShadow>
          <cylinderGeometry args={[9.2, 10.2, 0.56, 24]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.kapton} receiveShadow>
          <ringGeometry args={[7.4, 7.82, 48]} />
        </mesh>
        {/* Twin precision radio interferometry dishes flanking the open basin floor */}
        {[-7.2, 7.2].map((dx, i) => (
          <group key={dx} position={[dx, 0, -2.6]} ref={i === 0 ? dishL : dishR}>
            <mesh position={[0, 0.65, 0]} material={mats.steel} castShadow>
              <cylinderGeometry args={[1.35, 1.75, 1.3, 12]} />
            </mesh>
            <mesh position={[0, 3.0, 0]} material={mats.hull} castShadow>
              <cylinderGeometry args={[0.32, 0.48, 3.8, 12]} />
            </mesh>
            <mesh position={[0, 5.1, 0.5]} rotation={[0.58, 0, 0]} material={mats.hull} castShadow>
              <cylinderGeometry args={[2.55, 0.55, 0.52, 20]} />
            </mesh>
          </group>
        ))}
        <PressureDomeHabitat
          position={[0, 0, -7.2]}
          radius={4.2}
          domeMat={mats.hull}
          ribMat={mats.steel}
          windowMat={mats.windows}
          accentMat={mats.kapton}
        />
        <pointLight position={[0, 4.6, -1.0]} color="#FFE8C2" intensity={16} distance={36} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   6 · LIBRA · VENUS CLOUD DECK — 55 km NASA HAVOC Buoyant Aerostat City
   Real science: At 55 km altitude, pressure is ~1 atm and temperature ~25-60 °C;
   breathable N2/O2 is a lifting gas in CO2! Multi-tier buoyant civic decks,
   glazed habitat galleries on twin mooring wings, and 4 giant tethered PTFE
   dirigible envelopes overhead (NO rose-gold temple arches!).
   ============================================================================ */
function LibraVenusLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    hullWhite: {
      surface: 'aerospaceHull',
      repeatX: 2.6,
      repeatY: 2.6,
      color: '#F2E7DF',
      roughness: 0.34,
      metalness: 0.22,
      normalScale: 0.95,
    },
    ptfeEnvelope: {
      surface: 'aerospaceHull',
      repeatX: 3.0,
      repeatY: 2.0,
      color: '#F8ECE2',
      roughness: 0.48,
      metalness: 0.08,
      normalScale: 0.6,
    },
    champagne: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#E5BC96',
      roughness: 0.28,
      metalness: 0.82,
      envMapIntensity: 1.4,
    },
    frameDark: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#6A5B5A',
      roughness: 0.50,
      metalness: 0.65,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.2,
      repeatY: 1.0,
      color: '#FFF4E2',
      emissive: '#FFC48A',
      emissiveIntensity: 1.0,
      roughness: 0.14,
      metalness: 0.2,
    },
    glass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FBE6DA',
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = () => 0;
    const deck = buildWalkwayGeo(6.2, -24.0, 2.85, 16, () => 0, getY, 0.72, 3.0);
    const truss = buildUndersideTrussGeo(5.6, -22.5, 2.2, 1.25, 10, () => 0, getY, 0.09);
    const railL = buildEdgeRailGeo(5.6, -21.0, -2.65, 0.85, 14, () => 0, getY, 0.055);
    const railR = buildEdgeRailGeo(5.6, -21.0, 2.65, 0.85, 14, () => 0, getY, 0.055);
    const glassL = buildGlassBarrierGeo(5.6, -21.0, -2.65, 0.15, 0.80, 12, () => 0, getY);
    const glassR = buildGlassBarrierGeo(5.6, -21.0, 2.65, 0.15, 0.80, 12, () => 0, getY);
    return { deck, truss, railL, railR, glassL, glassR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-libra-venus">
      {/* Arrival Aerostat Gondola Terrace at (0, 0, 10.5) */}
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.44, 0]} material={mats.hullWhite} castShadow receiveShadow>
          <cylinderGeometry args={[5.7, 5.1, 0.88, 24]} />
        </mesh>
        <EngineeredDeckKeel radius={5.0} depth={3.8} hullMat={mats.frameDark} trimMat={mats.champagne} sides={18} />
      </group>

      {/* Central Sunlit Buoyant Civic Promenade */}
      <mesh geometry={geos.deck} material={mats.hullWhite} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.frameDark} castShadow />
      <mesh geometry={geos.railL} material={mats.champagne} castShadow />
      <mesh geometry={geos.railR} material={mats.champagne} castShadow />
      <mesh geometry={geos.glassL} material={mats.glass} />
      <mesh geometry={geos.glassR} material={mats.glass} />

      {/* Twin Cantilevered Aerostat Mooring Wings at z = -6 (exact match to sampleFloatingStructureHeight) */}
      <mesh position={[0, -0.36, -6]} material={mats.hullWhite} castShadow receiveShadow>
        <boxGeometry args={[32.0, 0.72, 4.6]} />
      </mesh>
      {[-16, 16].map((wx) => (
        <group key={wx} position={[wx, 0, -6]}>
          <mesh position={[0, -0.42, 0]} material={mats.hullWhite} castShadow receiveShadow>
            <cylinderGeometry args={[4.5, 4.0, 0.84, 20]} />
          </mesh>
          <EngineeredDeckKeel radius={3.9} depth={3.4} hullMat={mats.frameDark} trimMat={mats.champagne} sides={14} />
          <PressurizedHabitatBuilding
            position={[wx < 0 ? -1.4 : 1.4, 0, -0.8]}
            rotationY={wx < 0 ? Math.PI * 0.48 : -Math.PI * 0.48}
            width={4.6}
            height={4.4}
            depth={3.6}
            hullMat={mats.hullWhite}
            frameMat={mats.frameDark}
            windowMat={mats.windows}
            accentMat={mats.champagne}
          />
          {/* Giant Tethered NASA HAVOC PTFE Dirigible Lifting Envelope directly overhead! */}
          <BuoyantAerostatEnvelope
            position={[0, 12.8, 0]}
            rotationY={0}
            length={18}
            radius={4.3}
            envelopeMat={mats.ptfeEnvelope}
            frameMat={mats.champagne}
            beaconMat={mats.windows}
          />
        </group>
      ))}

      {/* Far Civic Cloud-Deck Observatory Plaza at (0, 0, -24) + Twin Overhead Dirigibles */}
      <group position={[0, 0, -24]}>
        <mesh position={[0, -0.46, 0]} material={mats.hullWhite} castShadow receiveShadow>
          <cylinderGeometry args={[6.5, 5.8, 0.92, 24]} />
        </mesh>
        <EngineeredDeckKeel radius={5.7} depth={4.4} hullMat={mats.frameDark} trimMat={mats.champagne} sides={18} />
        <PressureDomeHabitat
          position={[-5.2, 0, -3.2]}
          rotationY={0.5}
          radius={3.2}
          domeMat={mats.hullWhite}
          ribMat={mats.frameDark}
          windowMat={mats.windows}
          accentMat={mats.champagne}
        />
        <PressureDomeHabitat
          position={[5.2, 0, -3.2]}
          rotationY={-0.5}
          radius={3.2}
          domeMat={mats.hullWhite}
          ribMat={mats.frameDark}
          windowMat={mats.windows}
          accentMat={mats.champagne}
        />
        <BuoyantAerostatEnvelope
          position={[-9.5, 14.5, -5.5]}
          rotationY={0.18}
          length={20}
          radius={4.6}
          envelopeMat={mats.ptfeEnvelope}
          frameMat={mats.champagne}
          beaconMat={mats.windows}
        />
        <BuoyantAerostatEnvelope
          position={[9.5, 14.5, -5.5]}
          rotationY={-0.18}
          length={20}
          radius={4.6}
          envelopeMat={mats.ptfeEnvelope}
          frameMat={mats.champagne}
          beaconMat={mats.windows}
        />
        <pointLight position={[0, 4.8, -1.5]} color="#FFE8D6" intensity={16} distance={38} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   7 · SCORPIO · PLUTO — Sputnik Planitia Cryo-Station & Thermal Stilt-Walk
   Real science: 44 K (-229 °C), 0.06g, nitrogen-ice glacier plain ringed by
   dark red-tholin water-ice mountains beneath Charon -> thermally insulated
   composite stilt boardwalk, cryo-vault pressurized domes with warm amber
   windows, cryo-storage spheres, and natural tholin crags (NO fantasy crystals!).
   ============================================================================ */
function ScorpioPlutoLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    tholin: {
      surface: 'tholinRock',
      repeatX: 1.0,
      repeatY: 1.0,
      color: '#AC6F68',
      roughness: 0.88,
      metalness: 0.05,
      normalScale: 1.75,
    },
    tholinDark: {
      surface: 'tholinRock',
      repeatX: 1.2,
      repeatY: 1.2,
      color: '#7C4B46',
      roughness: 0.90,
      metalness: 0.05,
      normalScale: 1.8,
    },
    cryoHull: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 2.0,
      color: '#BCCBDA',
      roughness: 0.36,
      metalness: 0.42,
      normalScale: 1.0,
    },
    darkTitanium: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#344052',
      roughness: 0.50,
      metalness: 0.72,
    },
    amberHearth: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFEBC4',
      emissive: '#FFAE4E',
      emissiveIntensity: 1.35,
      roughness: 0.14,
      metalness: 0.18,
    },
    accentCopper: {
      surface: 'agedBronze',
      repeatX: 1.8,
      repeatY: 1.8,
      color: '#C8A074',
      roughness: 0.34,
      metalness: 0.78,
    },
  }));

  const geos = useMemo(
    () => ({
      cragLeft: createJaggedCragGeo(1.7, 3.2, 11.2),
      cragRight: createJaggedCragGeo(2.9, 3.5, 12.8),
      cragShoulder: createJaggedCragGeo(5.1, 2.3, 7.2),
    }),
    [],
  );
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-scorpio-pluto">
      {/* Thermally Insulated Composite Stilt-Walk Planks keeping warm boots/pipes off frozen N2 ice */}
      {[9, 3, -3, -9, -15].map((z) => {
        const y = sampleTerrainBaseHeight(7, 0, z);
        return (
          <group key={z} position={[0, y, z]}>
            <mesh position={[0, 0.03, 0]} material={mats.darkTitanium} receiveShadow>
              <boxGeometry args={[4.6, 0.14, 5.4]} />
            </mesh>
            {[-2.45, 2.45].map((bx) => (
              <ArchitecturalBollard
                key={bx}
                position={[bx, 0, 0]}
                bodyMat={mats.darkTitanium}
                trimMat={mats.accentCopper}
                glowColor="#FFE2B2"
                emissiveColor="#FFA442"
                height={1.0}
              />
            ))}
          </group>
        );
      })}

      {/* Sputnik Planitia Cryo-Vault Pressurized Domes, Archivist Habitat & Cryo-Storage Spheres */}
      <PressureDomeHabitat
        position={[-10.4, sampleTerrainBaseHeight(7, -10.4, 3.5), 3.5]}
        rotationY={0.85}
        radius={4.5}
        domeMat={mats.cryoHull}
        ribMat={mats.darkTitanium}
        windowMat={mats.amberHearth}
        accentMat={mats.accentCopper}
      />
      <PressurizedHabitatBuilding
        position={[10.8, sampleTerrainBaseHeight(7, 10.8, 2.8), 2.8]}
        rotationY={-0.88}
        width={6.0}
        height={4.2}
        depth={4.2}
        hullMat={mats.cryoHull}
        frameMat={mats.darkTitanium}
        windowMat={mats.amberHearth}
        accentMat={mats.accentCopper}
      />
      <PressurizedHabitatBuilding
        position={[-9.8, sampleTerrainBaseHeight(7, -9.8, -10.5), -10.5]}
        rotationY={1.08}
        width={5.4}
        height={3.6}
        depth={3.8}
        stories={1}
        hullMat={mats.cryoHull}
        frameMat={mats.darkTitanium}
        windowMat={mats.amberHearth}
        accentMat={mats.accentCopper}
      />
      <CryoTankCluster
        position={[10.4, sampleTerrainBaseHeight(7, 10.4, -9.6), -9.6]}
        rotationY={-0.5}
        tankMat={mats.cryoHull}
        frameMat={mats.darkTitanium}
        accentMat={mats.accentCopper}
      />

      {/* Sputnik Planitia Acoustic Overlook Platform & Flanking Natural Cthulhu Tholin Water-Ice Peaks */}
      <group position={[0, 0, -21.5]}>
        <mesh position={[0, 0.02, 0]} material={mats.darkTitanium} receiveShadow>
          <cylinderGeometry args={[6.8, 7.4, 0.24, 16]} />
        </mesh>
        <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.accentCopper}>
          <ringGeometry args={[5.4, 5.75, 32]} />
        </mesh>
        {/* Natural red-tholin water-ice peaks framed far left & right (wide open window for Charon!) */}
        <mesh geometry={geos.cragLeft} material={mats.tholin} position={[-11.8, 0, -1.5]} rotation={[0.04, 0.4, -0.07]} castShadow receiveShadow />
        <mesh geometry={geos.cragShoulder} material={mats.tholinDark} position={[-14.6, 0, 1.2]} rotation={[-0.05, 1.1, -0.14]} castShadow receiveShadow />
        <mesh geometry={geos.cragRight} material={mats.tholin} position={[12.2, 0, -2.0]} rotation={[-0.05, -0.5, 0.08]} castShadow receiveShadow />
        <mesh geometry={geos.cragShoulder} material={mats.tholinDark} position={[15.0, 0, 0.8]} rotation={[0.06, 0.6, 0.14]} castShadow receiveShadow />
        <pointLight position={[0, 4.2, -1.5]} color="#FFD6A0" intensity={16} distance={38} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   8 · SAGITTARIUS · JUPITER — Jovian Heated-Hydrogen Storm-Deck Aerostat Rig
   Real science: 2.4g upper atmosphere, violent zonal ammonia shear -> heavy
   armored steel-and-titanium rig suspended under twin giant aerostat envelopes,
   curved wind-baffle bulkheads, pressurized control towers & probe gantries!
   ============================================================================ */
function JupiterSkyBridgeLandmark({ reducedMotion }: LandmarkProps) {
  const beaconRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (beaconRef.current && !reducedMotion) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.85 + Math.sin(state.clock.elapsedTime * 3.0) * 0.45;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    armorSteel: {
      surface: 'weatheredIron',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#6E5A4E',
      roughness: 0.52,
      metalness: 0.72,
      normalScale: 1.25,
    },
    hullTan: {
      surface: 'aerospaceHull',
      repeatX: 2.4,
      repeatY: 2.0,
      color: '#D8BCA2',
      roughness: 0.42,
      metalness: 0.36,
    },
    aerostat: {
      surface: 'aerospaceHull',
      repeatX: 3.0,
      repeatY: 2.0,
      color: '#E8CFB4',
      roughness: 0.50,
      metalness: 0.12,
    },
    amberMetal: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#E6A85C',
      roughness: 0.32,
      metalness: 0.82,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FFF0D2',
      emissive: '#FFAA48',
      emissiveIntensity: 1.15,
      roughness: 0.14,
      metalness: 0.2,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(8, 0, z) ?? 0;
    const deck = buildWalkwayGeo(5.8, -20.5, 2.9, 24, () => 0, getY, 0.84, 3.0);
    const truss = buildUndersideTrussGeo(5.0, -19.8, 2.3, 1.55, 11, () => 0, getY, 0.12);
    const railL = buildEdgeRailGeo(5.2, -19.8, -2.72, 0.90, 22, () => 0, getY, 0.07);
    const railR = buildEdgeRailGeo(5.2, -19.8, 2.72, 0.90, 22, () => 0, getY, 0.07);
    return { deck, truss, railL, railR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-sagittarius-jupiter">
      {/* Arrival Rig Deck at (0, 0, 11) */}
      <group position={[0, 0, 11]}>
        <mesh position={[0, -0.48, 0]} material={mats.hullTan} castShadow receiveShadow>
          <cylinderGeometry args={[6.3, 5.5, 0.96, 16]} />
        </mesh>
        <EngineeredDeckKeel radius={5.4} depth={4.4} hullMat={mats.armorSteel} trimMat={mats.amberMetal} sides={12} />
      </group>

      {/* Reinforced Storm-Span Rig Deck */}
      <mesh geometry={geos.deck} material={mats.hullTan} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.armorSteel} castShadow />
      <mesh geometry={geos.railL} material={mats.amberMetal} castShadow />
      <mesh geometry={geos.railR} material={mats.amberMetal} castShadow />

      {/* Twin Giant Heated-Hydrogen Lifting Aerostats Flanking the Storm-Deck */}
      <BuoyantAerostatEnvelope
        position={[-12.5, 14.5, -8.5]}
        rotationY={0.12}
        length={24}
        radius={5.2}
        envelopeMat={mats.aerostat}
        frameMat={mats.armorSteel}
        beaconMat={mats.windows}
      />
      <BuoyantAerostatEnvelope
        position={[12.5, 14.5, -8.5]}
        rotationY={-0.12}
        length={24}
        radius={5.2}
        envelopeMat={mats.aerostat}
        frameMat={mats.armorSteel}
        beaconMat={mats.windows}
      />

      {/* Far Storm-Observatory & Probe-Launch Rig Plaza at (0, 0, -26) */}
      <group position={[0, 0, -26]}>
        <mesh position={[0, -0.52, 0]} material={mats.hullTan} castShadow receiveShadow>
          <cylinderGeometry args={[7.9, 7.0, 1.04, 16]} />
        </mesh>
        <EngineeredDeckKeel radius={6.9} depth={5.6} hullMat={mats.armorSteel} trimMat={mats.amberMetal} sides={14} />

        <PressurizedHabitatBuilding
          position={[-5.2, 0, -3.5]}
          rotationY={0.55}
          width={5.4}
          height={5.0}
          depth={4.0}
          hullMat={mats.hullTan}
          frameMat={mats.armorSteel}
          windowMat={mats.windows}
          accentMat={mats.amberMetal}
        />
        <IndustrialGantryTower
          position={[5.6, 0, -3.2]}
          rotationY={-2.3}
          height={11.0}
          boomLength={7.0}
          steelMat={mats.armorSteel}
          accentMat={mats.amberMetal}
          lightMat={mats.windows}
        />
        <mesh ref={beaconRef} position={[5.6, 12.2, -3.2]}>
          <sphereGeometry args={[0.35, 12, 12]} />
          <meshStandardMaterial color="#FFE0A0" emissive="#FF7E26" emissiveIntensity={1.2} />
        </mesh>
        <pointLight position={[0, 5.2, -1.5]} color="#FFD2A0" intensity={18} distance={42} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   9 · CAPRICORN · SATURN — Cassini Ring-Shadow Cryo-Drydock Citadel
   COMPLETELY REPLACES the stone temple arch! Builds Mara's real aerospace
   drydock district: brushed-titanium assembly decks, pressurized multi-story
   crew quarters with glowing bay windows, cryo-tank farms, and twin steel
   gantry crane towers framing Saturn's arching Cassini rings & golden Titan!
   ============================================================================ */
function CapricornSaturnLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    deckTitanium: {
      surface: 'aerospaceHull',
      repeatX: 2.6,
      repeatY: 2.6,
      color: '#C8C0B2',
      roughness: 0.44,
      metalness: 0.46,
      normalScale: 1.1,
    },
    darkSteel: {
      surface: 'weatheredIron',
      repeatX: 2.2,
      repeatY: 2.2,
      color: '#484E5A',
      roughness: 0.52,
      metalness: 0.74,
      normalScale: 1.25,
    },
    hullSlate: {
      surface: 'aerospaceHull',
      repeatX: 2.2,
      repeatY: 1.8,
      color: '#B8B4AC',
      roughness: 0.42,
      metalness: 0.40,
    },
    champagne: {
      surface: 'agedBronze',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#E8C580',
      roughness: 0.28,
      metalness: 0.86,
      envMapIntensity: 1.45,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.4,
      repeatY: 1.0,
      color: '#FFF4DA',
      emissive: '#FFC268',
      emissiveIntensity: 1.18,
      roughness: 0.14,
      metalness: 0.22,
    },
    aerostatGold: {
      surface: 'aerospaceHull',
      repeatX: 3.0,
      repeatY: 2.0,
      color: '#DFCFAF',
      roughness: 0.48,
      metalness: 0.14,
    },
    warmGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#FAE8C4',
      roughness: 0.20,
      metalness: 0.12,
      transparent: true,
      opacity: 0.30,
      side: THREE.DoubleSide,
    },
  }));

  const geos = useMemo(() => {
    const getY = (z: number) => sampleFloatingStructureHeight(9, 0, z) ?? 0;
    const ramp = buildWalkwayGeo(4.8, -13.5, 3.55, 24, () => 0, getY, 0.82, 2.8);
    const truss = buildUndersideTrussGeo(4.2, -12.8, 2.9, 1.45, 9, () => 0, getY, 0.11);
    const railL = buildEdgeRailGeo(4.1, -13.0, -3.25, 0.78, 24, () => 0, getY, 0.075);
    const railR = buildEdgeRailGeo(4.1, -13.0, 3.25, 0.78, 24, () => 0, getY, 0.075);
    const glassL = buildGlassBarrierGeo(4.1, -13.0, -3.25, 0.18, 0.72, 18, () => 0, getY);
    const glassR = buildGlassBarrierGeo(4.1, -13.0, 3.25, 0.18, 0.72, 18, () => 0, getY);
    return { ramp, truss, railL, railR, glassL, glassR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-capricorn-saturn">
      {/* Lower Octagonal Drydock Arrival Landing Deck at (0, 0, 10.5) */}
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.46, 0]} material={mats.deckTitanium} castShadow receiveShadow>
          <cylinderGeometry args={[6.5, 5.7, 0.92, 8]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.champagne} receiveShadow>
          <ringGeometry args={[5.5, 5.92, 8]} />
        </mesh>
        <EngineeredDeckKeel radius={5.6} depth={4.2} hullMat={mats.darkSteel} trimMat={mats.champagne} sides={8} />
      </group>

      {/* Ascending Brushed-Titanium Industrial Drydock Ramp (y = 0 -> +2.8) */}
      <mesh geometry={geos.ramp} material={mats.deckTitanium} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkSteel} castShadow receiveShadow />
      <mesh geometry={geos.railL} material={mats.champagne} castShadow />
      <mesh geometry={geos.railR} material={mats.champagne} castShadow />
      <mesh geometry={geos.glassL} material={mats.warmGlass} />
      <mesh geometry={geos.glassR} material={mats.warmGlass} />

      {[4.1, -1.5, -7.5, -13.0].map((rz) => {
        const ry = sampleFloatingStructureHeight(9, 0, rz) ?? 0;
        return [-3.25, 3.25].map((rx) => (
          <ArchitecturalBollard
            key={`${rx}_${rz}`}
            position={[rx, ry, rz]}
            bodyMat={mats.darkSteel}
            trimMat={mats.champagne}
            glowColor="#FFF0C8"
            emissiveColor="#E6BA68"
            height={1.15}
          />
        ));
      })}

      {/* Flanking Outrigger Industrial Drydock Modules & Buoyant Lifting Hulls (Structurally Trussed to Main Ramp) */}
      <group position={[-11.8, 1.4, -7.2]}>
        <mesh position={[0, -0.45, 0]} material={mats.darkSteel} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.9, 10.2]} />
        </mesh>
        <EngineeredDeckKeel radius={4.8} depth={4.6} hullMat={mats.darkSteel} trimMat={mats.champagne} sides={12} />
        {/* Structural steel cross-truss bridge girder anchoring the outrigger deck directly to the main central concourse */}
        <mesh position={[6.2, -0.55, 0]} material={mats.darkSteel} castShadow>
          <boxGeometry args={[5.8, 0.56, 2.4]} />
        </mesh>
        <mesh position={[6.2, -1.65, 0]} rotation={[0, 0, 0.34]} material={mats.champagne} castShadow>
          <boxGeometry args={[6.2, 0.24, 0.28]} />
        </mesh>
        <PressurizedHabitatBuilding
          position={[0, 0, 0]}
          rotationY={Math.PI * 0.45}
          width={6.8}
          height={5.2}
          depth={4.6}
          hullMat={mats.hullSlate}
          frameMat={mats.darkSteel}
          windowMat={mats.windows}
          accentMat={mats.champagne}
        />
        <BuoyantAerostatEnvelope
          position={[-2.4, 15.5, -2.5]}
          rotationY={0.1}
          length={20}
          radius={4.6}
          envelopeMat={mats.aerostatGold}
          frameMat={mats.darkSteel}
          beaconMat={mats.windows}
        />
      </group>
      <group position={[11.8, 1.4, -7.2]}>
        <mesh position={[0, -0.45, 0]} material={mats.darkSteel} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.9, 10.2]} />
        </mesh>
        <EngineeredDeckKeel radius={4.8} depth={4.6} hullMat={mats.darkSteel} trimMat={mats.champagne} sides={12} />
        <mesh position={[-6.2, -0.55, 0]} material={mats.darkSteel} castShadow>
          <boxGeometry args={[5.8, 0.56, 2.4]} />
        </mesh>
        <mesh position={[-6.2, -1.65, 0]} rotation={[0, 0, -0.34]} material={mats.champagne} castShadow>
          <boxGeometry args={[6.2, 0.24, 0.28]} />
        </mesh>
        <CryoTankCluster
          position={[0, 0, 2.2]}
          rotationY={-Math.PI * 0.45}
          tankMat={mats.hullSlate}
          frameMat={mats.darkSteel}
          accentMat={mats.champagne}
        />
        <PressurizedHabitatBuilding
          position={[0.5, 0, -2.4]}
          rotationY={-Math.PI * 0.48}
          width={5.6}
          height={4.6}
          depth={4.0}
          hullMat={mats.hullSlate}
          frameMat={mats.darkSteel}
          windowMat={mats.windows}
          accentMat={mats.champagne}
        />
        <BuoyantAerostatEnvelope
          position={[2.4, 15.5, -2.5]}
          rotationY={-0.1}
          length={20}
          radius={4.6}
          envelopeMat={mats.aerostatGold}
          frameMat={mats.darkSteel}
          beaconMat={mats.windows}
        />
      </group>

      {/* Upper Ring-Steward Drydock Assembly Plaza at (0, 2.8, -20.5) */}
      <group position={[0, 2.8, -20.5]}>
        <mesh position={[0, -0.52, 0]} material={mats.deckTitanium} castShadow receiveShadow>
          <cylinderGeometry args={[8.7, 7.6, 1.04, 16]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.champagne} receiveShadow>
          <ringGeometry args={[6.8, 7.32, 48]} />
        </mesh>
        <EngineeredDeckKeel radius={7.5} depth={6.2} hullMat={mats.darkSteel} trimMat={mats.champagne} sides={16} />

        {/* Twin Monumental Steel Drydock Gantry Crane Towers framing Saturn's Cassini Rings (NO Greek arch!) */}
        <IndustrialGantryTower
          position={[-7.0, 0, -4.4]}
          rotationY={0.28}
          height={10.8}
          boomLength={7.2}
          steelMat={mats.darkSteel}
          accentMat={mats.champagne}
          lightMat={mats.windows}
        />
        <IndustrialGantryTower
          position={[7.0, 0, -4.4]}
          rotationY={Math.PI - 0.28}
          height={10.8}
          boomLength={7.2}
          steelMat={mats.darkSteel}
          accentMat={mats.champagne}
          lightMat={mats.windows}
        />
        <pointLight position={[0, 6.4, 1.0]} color="#FFE8BA" intensity={20} distance={46} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   10 · AQUARIUS · URANUS — 98° Axial-Tilt Cryo-Methane Lattice Habitat
   Real science: Ice giant tilted 97.8°, pale cyan methane-ice haze, vertical
   epsilon rings -> cantilevered titanium & cyan-glazed cryo-research modules,
   vertical-axis atmospheric scoops, and tethered cryo-aerostats!
   ============================================================================ */
function AquariusUranusLandmark({ reducedMotion }: LandmarkProps) {
  const scoopRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (scoopRef.current && !reducedMotion) {
      scoopRef.current.rotation.y += Math.min(delta, 0.05) * 0.65;
    }
  });

  const mats = useRealmPbrMaterials(() => ({
    titanium: {
      surface: 'aerospaceHull',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#C6E2EA',
      roughness: 0.32,
      metalness: 0.56,
    },
    darkAlloy: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#344F5C',
      roughness: 0.48,
      metalness: 0.72,
    },
    cyanGlass: {
      surface: 'frostedGlass',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#9AEAF8',
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#E6FAFF',
      emissive: '#6CE4FF',
      emissiveIntensity: 1.12,
      roughness: 0.14,
      metalness: 0.2,
    },
    accentCyan: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#88DCEB',
      roughness: 0.26,
      metalness: 0.84,
      envMapIntensity: 1.5,
    },
  }));

  const geos = useMemo(() => {
    const getX = (z: number) => getRouteCenterX(10, z);
    const getY = (z: number) => sampleFloatingStructureHeight(10, getX(z), z) ?? 0;
    const deck = buildWalkwayGeo(5.4, -22.2, 2.95, 22, getX, getY, 0.76, 3.0);
    const truss = buildUndersideTrussGeo(4.8, -21.4, 2.3, 1.35, 11, getX, getY, 0.10);
    const railL = buildEdgeRailGeo(4.8, -21.4, -2.75, 0.84, 20, getX, getY, 0.06);
    const railR = buildEdgeRailGeo(4.8, -21.4, 2.75, 0.84, 20, getX, getY, 0.06);
    const glassL = buildGlassBarrierGeo(4.8, -21.4, -2.75, 0.16, 0.78, 16, getX, getY);
    const glassR = buildGlassBarrierGeo(4.8, -21.4, 2.75, 0.16, 0.78, 16, getX, getY);
    return { deck, truss, railL, railR, glassL, glassR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-aquarius-uranus">
      <group position={[0, 0, 10.5]}>
        <mesh position={[0, -0.45, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[5.9, 5.2, 0.9, 12]} />
        </mesh>
        <EngineeredDeckKeel radius={5.1} depth={4.0} hullMat={mats.darkAlloy} trimMat={mats.accentCyan} sides={12} />
      </group>

      <mesh geometry={geos.deck} material={mats.titanium} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkAlloy} castShadow />
      <mesh geometry={geos.railL} material={mats.accentCyan} castShadow />
      <mesh geometry={geos.railR} material={mats.accentCyan} castShadow />
      <mesh geometry={geos.glassL} material={mats.cyanGlass} />
      <mesh geometry={geos.glassR} material={mats.cyanGlass} />

      {/* Cantilevered Cryo-Methane Observatory Terrace at (3.8, 1.2, -24) */}
      <group position={[3.8, 1.2, -24]}>
        <mesh position={[0, -0.48, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[6.7, 5.9, 0.96, 16]} />
        </mesh>
        <EngineeredDeckKeel radius={5.8} depth={4.8} hullMat={mats.darkAlloy} trimMat={mats.accentCyan} sides={14} />

        <PressurizedHabitatBuilding
          position={[-5.4, 0, -2.8]}
          rotationY={0.62}
          width={5.2}
          height={4.4}
          depth={3.8}
          hullMat={mats.titanium}
          frameMat={mats.darkAlloy}
          windowMat={mats.windows}
          accentMat={mats.accentCyan}
        />
        <PressureDomeHabitat
          position={[5.2, 0, -2.8]}
          rotationY={-0.62}
          radius={3.4}
          domeMat={mats.titanium}
          ribMat={mats.darkAlloy}
          windowMat={mats.windows}
          accentMat={mats.accentCyan}
        />
        {/* Vertical-axis atmospheric methane wind-scoop turbine */}
        <group position={[0, 0, -6.4]}>
          <mesh position={[0, 4.2, 0]} material={mats.darkAlloy} castShadow>
            <cylinderGeometry args={[0.24, 0.36, 8.4, 10]} />
          </mesh>
          <group ref={scoopRef} position={[0, 6.2, 0]}>
            {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a, idx) => (
              <mesh key={idx} position={[Math.cos(a) * 1.65, 0, Math.sin(a) * 1.65]} rotation={[0, -a, 0]} material={mats.accentCyan}>
                <boxGeometry args={[0.16, 3.8, 0.72]} />
              </mesh>
            ))}
          </group>
        </group>
        <BuoyantAerostatEnvelope
          position={[-10.5, 13.5, -2.0]}
          rotationY={0.22}
          length={18}
          radius={4.1}
          envelopeMat={mats.titanium}
          frameMat={mats.accentCyan}
          beaconMat={mats.windows}
        />
        <pointLight position={[0, 5.0, -1.5]} color="#B6F4FF" intensity={16} distance={38} decay={2} />
      </group>
    </group>
  );
}

/* ============================================================================
   11 · PISCES · NEPTUNE — Supersonic Wind-Shielded Deep-Atmosphere Habitat
   Real science: Fastest winds in the Solar System (2,100 km/h), cobalt-azure
   methane storms, cratered Triton overhead -> curved aerodynamic titanium
   wind-deflector cowls & vaulted diamond-glass storm canopies sheltering
   streamlined pressurized habitat pods!
   ============================================================================ */
function PiscesNeptuneLandmark() {
  const mats = useRealmPbrMaterials(() => ({
    hullCobalt: {
      surface: 'aerospaceHull',
      repeatX: 2.4,
      repeatY: 2.4,
      color: '#9CBCE2',
      roughness: 0.34,
      metalness: 0.52,
    },
    darkNavy: {
      surface: 'weatheredIron',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#263858',
      roughness: 0.46,
      metalness: 0.74,
    },
    silverTrim: {
      surface: 'brushedMetal',
      repeatX: 2.0,
      repeatY: 2.0,
      color: '#C8DCFA',
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.5,
    },
    canopyGlass: {
      surface: 'frostedGlass',
      repeatX: 3.0,
      repeatY: 1.5,
      color: '#8EC4FA',
      roughness: 0.14,
      metalness: 0.12,
      transparent: true,
      opacity: 0.30,
      side: THREE.DoubleSide,
    },
    windows: {
      surface: 'litHabitatWindows',
      repeatX: 2.0,
      repeatY: 1.0,
      color: '#E6F2FF',
      emissive: '#74B8FF',
      emissiveIntensity: 1.15,
      roughness: 0.14,
      metalness: 0.2,
    },
  }));

  const geos = useMemo(() => {
    const getX = (z: number) => getRouteCenterX(11, z);
    const getY = (z: number) => sampleFloatingStructureHeight(11, getX(z), z) ?? 0;
    const deck = buildWalkwayGeo(5.8, -20.8, 2.85, 24, getX, getY, 0.76, 3.0);
    const truss = buildUndersideTrussGeo(5.2, -20.0, 2.25, 1.35, 11, getX, getY, 0.10);
    const railL = buildEdgeRailGeo(5.2, -20.0, -2.65, 0.85, 22, getX, getY, 0.06);
    const railR = buildEdgeRailGeo(5.2, -20.0, 2.65, 0.85, 22, getX, getY, 0.06);
    const glassL = buildGlassBarrierGeo(5.2, -20.0, -2.65, 0.16, 0.82, 18, getX, getY);
    const glassR = buildGlassBarrierGeo(5.2, -20.0, 2.65, 0.16, 0.82, 18, getX, getY);
    return { deck, truss, railL, railR, glassL, glassR };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  return (
    <group name="landmark-pisces-neptune">
      <group position={[0, 0, 11]}>
        <mesh position={[0, -0.45, 0]} material={mats.hullCobalt} castShadow receiveShadow>
          <cylinderGeometry args={[5.9, 5.2, 0.9, 20]} />
        </mesh>
        <EngineeredDeckKeel radius={5.1} depth={4.2} hullMat={mats.darkNavy} trimMat={mats.silverTrim} sides={16} />
      </group>

      <mesh geometry={geos.deck} material={mats.hullCobalt} castShadow receiveShadow />
      <mesh geometry={geos.truss} material={mats.darkNavy} castShadow />
      <mesh geometry={geos.railL} material={mats.silverTrim} castShadow />
      <mesh geometry={geos.railR} material={mats.silverTrim} castShadow />
      <mesh geometry={geos.glassL} material={mats.canopyGlass} />
      <mesh geometry={geos.glassR} material={mats.canopyGlass} />

      {/* Streamlined Aerodynamic Wind-Shield Baffle Ribs arching over the storm concourse */}
      {[1.5, -5.5, -12.5].map((z) => {
        const cx = getRouteCenterX(11, z);
        const cy = sampleFloatingStructureHeight(11, cx, z) ?? 0;
        return (
          <group key={z} position={[cx, cy, z]}>
            <mesh rotation={[0, 0, 0]} material={mats.silverTrim} castShadow>
              <torusGeometry args={[3.15, 0.12, 8, 28, Math.PI]} />
            </mesh>
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.canopyGlass}>
              <cylinderGeometry args={[3.1, 3.1, 3.6, 18, 1, true, -Math.PI / 2, Math.PI]} />
            </mesh>
          </group>
        );
      })}

      {/* Sheltered Deep-Atmosphere Acoustic Habitat Plaza at (0, 0, -25.5) */}
      <group position={[0, 0, -25.5]}>
        <mesh position={[0, -0.5, 0]} material={mats.hullCobalt} castShadow receiveShadow>
          <cylinderGeometry args={[7.5, 6.7, 1.0, 24]} />
        </mesh>
        <EngineeredDeckKeel radius={6.6} depth={5.4} hullMat={mats.darkNavy} trimMat={mats.silverTrim} sides={18} />

        {/* Streamlined Pressurized Acoustic Domes sheltered behind curved wind cowls */}
        <PressureDomeHabitat
          position={[-5.2, 0, -2.8]}
          rotationY={0.55}
          radius={3.4}
          domeMat={mats.hullCobalt}
          ribMat={mats.darkNavy}
          windowMat={mats.windows}
          accentMat={mats.silverTrim}
        />
        <PressureDomeHabitat
          position={[5.2, 0, -2.8]}
          rotationY={-0.55}
          radius={3.4}
          domeMat={mats.hullCobalt}
          ribMat={mats.darkNavy}
          windowMat={mats.windows}
          accentMat={mats.silverTrim}
        />
        <BuoyantAerostatEnvelope
          position={[11.2, 13.8, -3.0]}
          rotationY={-0.18}
          length={19}
          radius={4.2}
          envelopeMat={mats.hullCobalt}
          frameMat={mats.darkNavy}
          beaconMat={mats.windows}
        />
        <pointLight position={[0, 5.0, -1.5]} color="#9AC8FF" intensity={18} distance={42} decay={2} />
      </group>
    </group>
  );
}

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
    case 11:
      return <PiscesNeptuneLandmark />;
    default:
      return <MarsCanyonLandmark reducedMotion={reducedMotion} />;
  }
}
