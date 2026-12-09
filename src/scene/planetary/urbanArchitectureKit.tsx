import * as THREE from 'three';

/**
 * Modular Scientifically Grounded Planetary Urban Architecture Kit (`urbanArchitectureKit.tsx`)
 * Replaces ceremonial "bridge + twin-pillar gate" motifs with authentic real-life planetary
 * engineering: pressurized habitats, sintered-regolith domes, NASA HAVOC buoyant aerostats,
 * orbital drydock gantries, solar arrays, cryo-tank farms, and thermal radiator banks.
 */

export function PressurizedHabitatBuilding({
  position,
  rotationY = 0,
  width = 5.4,
  height = 4.2,
  depth = 4.2,
  hullMat,
  frameMat,
  windowMat,
  accentMat,
  stories = 2,
  hasAirlock = true,
  hasComms = true,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
  hullMat: THREE.Material;
  frameMat: THREE.Material;
  windowMat: THREE.Material;
  accentMat: THREE.Material;
  stories?: number;
  hasAirlock?: boolean;
  hasComms?: boolean;
}) {
  const storyBandH = height / Math.max(1, stories);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded reinforced foundation plinth sunk cleanly into terrain/deck */}
      <mesh position={[0, 0.22, 0]} material={frameMat} castShadow receiveShadow>
        <boxGeometry args={[width + 0.55, 1.15, depth + 0.55]} />
      </mesh>
      {/* Main chamfered pressurized habitat shell */}
      <mesh position={[0, height * 0.5 + 0.45, 0]} material={hullMat} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
      </mesh>
      {/* Structural exoskeleton vertical pressure ribs */}
      {[-0.44, 0, 0.44].map((rx, i) => (
        <mesh
          key={i}
          position={[rx * width, height * 0.5 + 0.46, 0]}
          material={frameMat}
          castShadow
        >
          <boxGeometry args={[0.24, height + 0.16, depth + 0.22]} />
        </mesh>
      ))}
      {/* Horizontal pressurized observatory viewport ribbons per story */}
      {Array.from({ length: stories }).map((_, sIdx) => {
        const wy = 0.65 + (sIdx + 0.52) * storyBandH;
        return (
          <group key={sIdx}>
            <mesh position={[0, wy, depth * 0.5 + 0.03]} material={windowMat}>
              <planeGeometry args={[width * 0.78, storyBandH * 0.42]} />
            </mesh>
            <mesh position={[0, wy, -depth * 0.5 - 0.03]} rotation={[0, Math.PI, 0]} material={windowMat}>
              <planeGeometry args={[width * 0.78, storyBandH * 0.42]} />
            </mesh>
          </group>
        );
      })}
      {/* Roofline technical cornice & environmental life-support mechanical penthouse */}
      <mesh position={[0, height + 0.56, 0]} material={frameMat} castShadow receiveShadow>
        <boxGeometry args={[width + 0.26, 0.28, depth + 0.26]} />
      </mesh>
      <mesh position={[-width * 0.18, height + 0.96, -depth * 0.1]} material={accentMat} castShadow>
        <boxGeometry args={[width * 0.36, 0.56, depth * 0.42]} />
      </mesh>
      {/* Recessed architectural EVA airlock vestibule with structural frame & entry step */}
      {hasAirlock && (
        <group position={[0, 1.28, depth * 0.5 + 0.36]}>
          <mesh position={[0, 0.08, 0]} material={frameMat} castShadow receiveShadow>
            <boxGeometry args={[1.76, 2.15, 0.78]} />
          </mesh>
          <mesh position={[0, 0.02, 0.41]} material={accentMat} castShadow>
            <boxGeometry args={[1.18, 1.72, 0.08]} />
          </mesh>
          <mesh position={[0, 0.62, 0.46]} material={windowMat}>
            <boxGeometry args={[0.84, 0.22, 0.04]} />
          </mesh>
          {/* Grounded entry threshold landing step */}
          <mesh position={[0, -1.04, 0.56]} material={frameMat} receiveShadow>
            <boxGeometry args={[2.1, 0.24, 0.85]} />
          </mesh>
        </group>
      )}
      {/* Rooftop telemetry dish & weather mast */}
      {hasComms && (
        <group position={[width * 0.28, height + 0.7, 0]}>
          <mesh position={[0, 1.1, 0]} material={frameMat} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 2.2, 8]} />
          </mesh>
          <mesh position={[0, 1.85, 0.22]} rotation={[0.62, 0, 0]} material={accentMat} castShadow>
            <cylinderGeometry args={[0.68, 0.16, 0.22, 14]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Sintered-regolith or geodesic pressure dome civic hub (Mars, Moon, Pluto, Venus Highlands) */
export function PressureDomeHabitat({
  position,
  rotationY = 0,
  radius = 4.6,
  domeMat,
  ribMat,
  windowMat,
  accentMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  radius?: number;
  domeMat: THREE.Material;
  ribMat: THREE.Material;
  windowMat: THREE.Material;
  accentMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Grounded circular pressure foundation ring */}
      <mesh position={[0, 0.35, 0]} material={ribMat} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 1.06, radius * 1.14, 1.35, 20]} />
      </mesh>
      {/* Main hemispherical pressurized shell */}
      <mesh position={[0, 0.92, 0]} material={domeMat} castShadow receiveShadow>
        <sphereGeometry args={[radius, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      </mesh>
      {/* Crossed structural exoskeleton arch ribs */}
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ang, i) => (
        <mesh
          key={i}
          position={[0, 0.92, 0]}
          rotation={[0, ang, 0]}
          material={ribMat}
          castShadow
        >
          <torusGeometry args={[radius + 0.05, 0.13, 8, 28, Math.PI]} />
        </mesh>
      ))}
      {/* Glowing perimeter observation clerestory belt */}
      <mesh position={[0, 1.55, 0]} material={windowMat}>
        <cylinderGeometry args={[radius * 0.98, radius * 1.0, 0.62, 20, 1, true]} />
      </mesh>
      {/* Top cupola skylight ring */}
      <mesh position={[0, radius + 0.88, 0]} material={accentMat} castShadow>
        <cylinderGeometry args={[radius * 0.26, radius * 0.34, 0.32, 14]} />
      </mesh>
      {/* Pressurized tunnel airlock bay */}
      <group position={[0, 1.35, radius * 0.96]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={ribMat} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.12, 1.8, 12]} />
        </mesh>
        <mesh position={[0, 0.1, 0.92]} material={accentMat}>
          <boxGeometry args={[1.22, 1.68, 0.14]} />
        </mesh>
      </group>
    </group>
  );
}

/** Real NASA HAVOC / gas-giant buoyant PTFE aerostat envelope tethered above floating cloud habitats */
export function BuoyantAerostatEnvelope({
  position,
  rotationY = 0,
  length = 16,
  radius = 4.2,
  envelopeMat,
  frameMat,
  beaconMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  length?: number;
  radius?: number;
  envelopeMat: THREE.Material;
  frameMat: THREE.Material;
  beaconMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Elongated pressurized aerodynamic lifting gas hull */}
      <mesh scale={[1, 0.84, length / (radius * 2)]} material={envelopeMat} castShadow>
        <sphereGeometry args={[radius, 22, 14]} />
      </mesh>
      {/* Circumferential load-bearing tension harness bands */}
      {[-0.28, 0, 0.28].map((frac, i) => (
        <mesh
          key={i}
          position={[0, 0, frac * length * 0.72]}
          scale={[1, 0.84, 1]}
          material={frameMat}
        >
          <torusGeometry args={[radius * (i === 1 ? 1.01 : 0.92), 0.11, 8, 28]} />
        </mesh>
      ))}
      {/* Rear aerodynamic stabilizer fins */}
      <mesh position={[0, 0, length * 0.38]} material={frameMat}>
        <boxGeometry args={[radius * 2.1, 0.14, 2.6]} />
      </mesh>
      <mesh position={[0, 0, length * 0.38]} material={frameMat}>
        <boxGeometry args={[0.14, radius * 1.75, 2.6]} />
      </mesh>
      {/* Suspended structural mooring keel & aviation beacon */}
      <mesh position={[0, -radius * 0.92, 0]} material={frameMat} castShadow>
        <boxGeometry args={[1.4, 0.65, length * 0.44]} />
      </mesh>
      <mesh position={[0, -radius * 1.02, length * 0.2]} material={beaconMat}>
        <sphereGeometry args={[0.22, 10, 10]} />
      </mesh>
      {/* Vertical mooring cables reaching down toward the urban cloud deck */}
      {[-length * 0.18, length * 0.18].map((cz, i) => (
        <mesh key={i} position={[0, -radius * 0.92 - 4.5, cz]} material={frameMat}>
          <cylinderGeometry args={[0.045, 0.045, 9.0, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/** Heavy orbital/canyon structural drydock gantry crane & floodlight tower */
export function IndustrialGantryTower({
  position,
  rotationY = 0,
  height = 11.5,
  boomLength = 7.5,
  steelMat,
  accentMat,
  lightMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  boomLength?: number;
  steelMat: THREE.Material;
  accentMat: THREE.Material;
  lightMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Anchored heavy base pedestal */}
      <mesh position={[0, 0.45, 0]} material={steelMat} castShadow receiveShadow>
        <boxGeometry args={[2.5, 1.3, 2.5]} />
      </mesh>
      {/* Four corner lattice structural columns */}
      {[
        [-0.78, -0.78],
        [0.78, -0.78],
        [-0.78, 0.78],
        [0.78, 0.78],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, height * 0.5 + 0.6, cz]} material={steelMat} castShadow>
          <boxGeometry args={[0.24, height, 0.24]} />
        </mesh>
      ))}
      {/* Horizontal bracing rings */}
      {[0.28, 0.56, 0.84, 1.0].map((frac, idx) => (
        <mesh key={idx} position={[0, 0.6 + height * frac, 0]} material={accentMat} castShadow>
          <boxGeometry args={[1.95, 0.26, 1.95]} />
        </mesh>
      ))}
      {/* Cantilevered crane boom truss + floodlight bar */}
      <group position={[0, height + 0.65, 0]}>
        <mesh position={[boomLength * 0.32, 0.25, 0]} material={steelMat} castShadow>
          <boxGeometry args={[boomLength, 0.62, 1.15]} />
        </mesh>
        <mesh position={[-1.4, 0.45, 0]} material={accentMat} castShadow>
          <boxGeometry args={[2.1, 0.95, 1.45]} />
        </mesh>
        <mesh position={[boomLength * 0.68, -0.15, 0]} material={lightMat}>
          <boxGeometry args={[0.95, 0.22, 0.72]} />
        </mesh>
      </group>
    </group>
  );
}

/** Articulated monocrystalline solar tracking wing */
export function SolarTrackingArray({
  position,
  rotationY = 0,
  tiltX = 0.34,
  scale = 1,
  panelMat,
  frameMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  tiltX?: number;
  scale?: number;
  panelMat: THREE.Material;
  frameMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.2, 0]} material={frameMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.58, 0.5, 8]} />
      </mesh>
      <mesh position={[0, 1.35, 0]} material={frameMat} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 2.2, 8]} />
      </mesh>
      <group position={[0, 2.45, 0]} rotation={[tiltX, 0, 0]}>
        <mesh material={frameMat} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.14, 2.35]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} material={panelMat} receiveShadow>
          <boxGeometry args={[4.16, 0.04, 2.14]} />
        </mesh>
      </group>
    </group>
  );
}

/** Clustered spherical cryo-propellant / life-support storage tanks */
export function CryoTankCluster({
  position,
  rotationY = 0,
  tankMat,
  frameMat,
  accentMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  tankMat: THREE.Material;
  frameMat: THREE.Material;
  accentMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.22, 0]} material={frameMat} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.75, 2.4]} />
      </mesh>
      {[-1.4, 0, 1.4].map((tx, i) => (
        <group key={i} position={[tx, 1.45, 0]}>
          <mesh material={tankMat} castShadow receiveShadow>
            <sphereGeometry args={[0.92, 16, 12]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={accentMat}>
            <torusGeometry args={[0.94, 0.055, 8, 22]} />
          </mesh>
          <mesh position={[0, -0.82, 0]} material={frameMat}>
            <cylinderGeometry args={[0.38, 0.52, 0.65, 8]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.42, 0]} rotation={[0, 0, Math.PI / 2]} material={frameMat}>
        <cylinderGeometry args={[0.08, 0.08, 3.2, 8]} />
      </mesh>
    </group>
  );
}

/** Multi-fin thermal heat-rejection radiator array (essential on Venus, Mercury, Moon & Sun) */
export function ThermalRadiatorBank({
  position,
  rotationY = 0,
  finMat,
  frameMat,
  glowMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  finMat: THREE.Material;
  frameMat: THREE.Material;
  glowMat?: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.28, 0]} material={frameMat} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.75, 1.6]} />
      </mesh>
      {[-1.1, -0.36, 0.36, 1.1].map((fx, i) => (
        <mesh key={i} position={[fx, 2.35, 0]} material={finMat} castShadow receiveShadow>
          <boxGeometry args={[0.12, 3.8, 1.35]} />
        </mesh>
      ))}
      <mesh position={[0, 4.25, 0]} material={glowMat ?? frameMat}>
        <boxGeometry args={[3.0, 0.22, 0.42]} />
      </mesh>
    </group>
  );
}
