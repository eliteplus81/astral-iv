import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { flightRigState } from '../../avatar/EtherealAvatar';
import { getCivilizationForPlanet, type MidnightVoteId } from '../../framework/openChordStory';
import { getArchetypeByExterior } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import {
  PLANETARY_REALMS,
  getRouteCenterX,
  sampleFloatingStructureHeight,
  samplePlanetTerrainHeight,
  sampleRouteMask,
} from './planetaryTerrain';

interface CitizenSlot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  phase: number;
  tintMix: number;
  patrolAmp: number;
  patrolAxisX: number;
  patrolAxisZ: number;
}

const _dummyObj = new THREE.Object3D();
const _tmpColor = new THREE.Color();
const _cPrimary = new THREE.Color();
const _cSecondary = new THREE.Color();

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Merges multiple indexed/non-indexed BufferGeometries into one clean indexed BufferGeometry */
function mergePartGeometries(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;
  const prepared = parts.map((raw) => {
    const g = raw.index ? raw : raw.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position as THREE.BufferAttribute;
    const idx = g.index;
    const idxCount = idx ? idx.count : pos.count;
    const info = { g, vertCount: pos.count, idxCount };
    totalVerts += pos.count;
    totalIndices += idxCount;
    return info;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint16Array(totalIndices);

  let vOff = 0;
  let iOff = 0;
  for (const { g, vertCount } of prepared) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const norm = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute | undefined;

    for (let i = 0; i < vertCount; i++) {
      const dst3 = (vOff + i) * 3;
      positions[dst3] = pos.getX(i);
      positions[dst3 + 1] = pos.getY(i);
      positions[dst3 + 2] = pos.getZ(i);
      normals[dst3] = norm.getX(i);
      normals[dst3 + 1] = norm.getY(i);
      normals[dst3 + 2] = norm.getZ(i);
      const dst2 = (vOff + i) * 2;
      uvs[dst2] = uv ? uv.getX(i) : 0.5;
      uvs[dst2 + 1] = uv ? uv.getY(i) : 0.5;
    }

    if (g.index) {
      const srcIdx = g.index.array;
      for (let k = 0; k < srcIdx.length; k++) {
        indices[iOff + k] = srcIdx[k] + vOff;
      }
      iOff += srcIdx.length;
    } else {
      for (let k = 0; k < vertCount; k++) {
        indices[iOff + k] = k + vOff;
      }
      iOff += vertCount;
    }
    vOff += vertCount;
    g.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  out.setIndex(new THREE.BufferAttribute(indices, 1));
  out.computeBoundingSphere();
  return out;
}

/**
 * Art-directed sculpted multi-part draped explorer/citizen silhouette (~1,080 tris total)
 * split strictly across 2 geometries:
 *   1. Draped woven cloak, layered shoulder mantle, sculpted hooded cowl, telemetry pack & lantern arm (~880 tris)
 *   2. Emissive handheld field lantern, recessed visor brow slit & soft radial lantern pool (~200 tris)
 */
function buildSculptedCitizenGeometries(): {
  garmentGeo: THREE.BufferGeometry;
  accentGeo: THREE.BufferGeometry;
} {
  // --- PART 1A: Graceful, human-proportioned fluted explorer cloak (Journey / Interstellar silhouette) ---
  const cloakProfile = [
    new THREE.Vector2(0.27, 0.0),
    new THREE.Vector2(0.23, 0.24),
    new THREE.Vector2(0.19, 0.58),
    new THREE.Vector2(0.165, 0.90),
    new THREE.Vector2(0.195, 1.15),
    new THREE.Vector2(0.225, 1.34),
    new THREE.Vector2(0.155, 1.43),
    new THREE.Vector2(0.088, 1.47),
  ];
  const cloak = new THREE.LatheGeometry(cloakProfile, 16);
  const cPos = cloak.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    const ang = Math.atan2(z, x);
    const hemFactor = 1.0 - Math.min(1, y / 1.47);
    // Tailored vertical cloth drapery + sweeping rear traveler cape (+Z; figure faces -Z)
    const pleat = 1.0 + Math.cos(ang * 5.0) * 0.075 * hemFactor + Math.sin(ang * 3.0 + y * 2.4) * 0.032;
    const backSweep = z > 0 ? z * (0.36 * hemFactor) : 0;
    const torsoFlattenZ = y > 0.85 ? 0.72 : 0.86;
    cPos.setXYZ(i, x * pleat, y, z * pleat * torsoFlattenZ + backSweep);
  }
  cloak.computeVertexNormals();

  // --- PART 1B: Draped traveler shawl / shoulder cowl wrap ---
  const mantleProfile = [
    new THREE.Vector2(0.245, 1.04),
    new THREE.Vector2(0.255, 1.24),
    new THREE.Vector2(0.215, 1.38),
    new THREE.Vector2(0.105, 1.47),
  ];
  const mantle = new THREE.LatheGeometry(mantleProfile, 14);
  const mPos = mantle.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < mPos.count; i++) {
    const x = mPos.getX(i);
    const y = mPos.getY(i);
    const z = mPos.getZ(i);
    const ang = Math.atan2(z, x);
    const pointDip = Math.cos(ang * 2.0) * 0.075;
    mPos.setXYZ(i, x * 1.03, y - pointDip * (1.47 - y), z * 0.74 + (z > 0 ? 0.055 : -0.015));
  }
  mantle.computeVertexNormals();

  // --- PART 1C: Sleek, human-scale hooded head cowl ---
  const hood = new THREE.SphereGeometry(0.122, 12, 9);
  const hPos = hood.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const y = hPos.getY(i);
    const z = hPos.getZ(i);
    const browPull = z < -0.03 && y > -0.01 ? -0.048 : 0;
    const peakTail = z > 0.03 ? 0.075 * (1.0 - Math.abs(y) * 2.4) : 0;
    hPos.setXYZ(i, x * 0.92, y * 1.18 + 1.59, z * 1.12 + browPull + peakTail);
  }
  hood.computeVertexNormals();

  // --- PART 1D: Slim survey telemetry pack & twin acoustic rods ---
  const pack = new THREE.BoxGeometry(0.18, 0.30, 0.10, 2, 2, 1);
  pack.rotateX(-0.08);
  pack.translate(0, 1.16, 0.17);

  const rodL = new THREE.CylinderGeometry(0.008, 0.010, 0.44, 6, 1);
  rodL.rotateX(-0.14);
  rodL.translate(-0.06, 1.48, 0.19);

  const rodR = new THREE.CylinderGeometry(0.007, 0.009, 0.30, 6, 1);
  rodR.rotateX(-0.10);
  rodR.translate(0.06, 1.41, 0.19);

  // --- PART 1E: Extended draped forearm sleeve holding handheld lantern forward-right ---
  const sleeve = new THREE.CylinderGeometry(0.044, 0.064, 0.44, 8, 2);
  sleeve.rotateZ(0.54);
  sleeve.rotateX(0.46);
  sleeve.translate(0.22, 1.10, -0.15);

  // --- PART 1F: Lantern cap & forged bail ---
  const lanternCap = new THREE.CylinderGeometry(0.020, 0.062, 0.055, 8, 1);
  lanternCap.translate(0.32, 0.96, -0.30);

  const garmentGeo = mergePartGeometries([cloak, mantle, hood, pack, rodL, rodR, sleeve, lanternCap]);

  // --- PART 2A: Warm glowing handheld lantern crystal ---
  const lanternCore = new THREE.OctahedronGeometry(0.074, 1);
  lanternCore.scale(0.84, 1.46, 0.84);
  lanternCore.translate(0.32, 0.85, -0.30);

  // --- PART 2B: Crisp recessed visor slit inside shadowed hood ---
  const visor = new THREE.BoxGeometry(0.105, 0.022, 0.030);
  visor.translate(0, 1.59, -0.125);

  // --- PART 2C: Subtle warm lantern floor reflection ring (zero extra pointLights!) ---
  const groundPool = new THREE.RingGeometry(0.08, 0.64, 14, 1);
  groundPool.rotateX(-Math.PI / 2);
  groundPool.translate(0.26, 0.03, -0.26);

  const accentGeo = mergePartGeometries([lanternCore, visor, groundPool]);
  return { garmentGeo, accentGeo };
}

/** Deterministic, terrain-grounded midground citizen placement (8m–45m, never floating or blocking route) */
function computeCitizenSlots(signIndex: number, targetCount: number, midnightVote: MidnightVoteId | null): CitizenSlot[] {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const rand = seeded(5407 + signIndex * 131);
  const slots: CitizenSlot[] = [];

  if (realm.isFloatingDeck) {
    // Verified deck/bridge coordinates for floating worlds (especially Saturn drydocks!)
    const candidates: [number, number, number][] = [];
    if (signIndex === 9) {
      // Saturn · The Ring-Stewards: keep the ceremonial stairs clear for Mara's sightline; stage in midground on upper drydock terraces & outer arrival wings!
      candidates.push(
        [-5.6, -17.2, 0.6], [5.6, -17.4, -0.6], [-6.6, -20.4, 0.8], [6.6, -20.6, -0.8],
        [-5.0, -24.5, 0.45], [5.0, -24.4, -0.45], [-2.8, -26.4, 0.2], [2.8, -26.5, -0.2],
        [-5.8, -22.2, 0.7], [5.8, -22.0, -0.7], [-4.2, -15.6, 0.5], [4.2, -15.8, -0.5],
        [-5.0, 8.8, 0.5], [5.0, 9.0, -0.5], [-5.4, 11.8, 0.65], [5.4, 11.8, -0.65],
        [-6.2, -18.8, 0.7], [6.2, -18.8, -0.7], [-3.8, -25.6, 0.3], [3.8, -25.6, -0.3],
        [-1.9, -27.2, 0.1], [1.9, -27.0, -0.1],
      );
    } else if (signIndex === 6) {
      // Libra · Rose-Gold Accord: central promenade flanks + twin scale wings
      candidates.push(
        [-11.5, -6.2, 0.3], [-14.2, -7.8, 0.6], [-16.5, -4.4, 0.9], [-8.2, -5.6, 0.4],
        [11.5, -6.2, -0.3], [14.2, -7.8, -0.6], [16.5, -4.4, -0.9], [8.2, -5.6, -0.4],
        [-4.2, 9.2, 0.5], [4.2, 9.2, -0.5], [-2.1, 1.5, 1.1], [2.1, -1.5, -1.1],
        [-2.1, -12.5, 1.0], [2.1, -14.5, -1.0], [-4.4, -22.0, 0.6], [4.4, -22.0, -0.6],
        [-3.8, -26.2, 0.3], [3.8, -26.2, -0.3], [-15.2, -8.2, 0.4], [15.2, -8.2, -0.4],
        [-12.8, -4.8, 0.2], [12.8, -4.8, -0.2],
      );
    } else {
      // Sun (4), Jupiter (8), Uranus (10), Neptune (11): arrival perimeter, bridge edges, & far sanctuary plaza
      const farZ = signIndex === 4 ? -20 : signIndex === 10 ? -24 : -25.5;
      const farCx = getRouteCenterX(signIndex, farZ);
      for (let i = 0; i < 24; i++) {
        if (i < 6) {
          const a = (i / 6) * Math.PI * 2 + 0.35;
          candidates.push([Math.cos(a) * 4.5, 10.5 + Math.sin(a) * 4.5, a + Math.PI]);
        } else if (i < 14) {
          const z = 3.5 - ((i - 6) / 8) * 19.0;
          const cx = getRouteCenterX(signIndex, z);
          const side = i % 2 === 0 ? -1 : 1;
          candidates.push([cx + side * 2.15, z, side > 0 ? -Math.PI * 0.45 : Math.PI * 0.45]);
        } else {
          const a = ((i - 14) / 10) * Math.PI * 2;
          candidates.push([farCx + Math.cos(a) * 5.2, farZ + Math.sin(a) * 5.2, a + Math.PI]);
        }
      }
    }

    for (let i = 0; i < candidates.length && slots.length < targetCount; i++) {
      const [x, z, yaw] = candidates[i];
      const deckY = sampleFloatingStructureHeight(signIndex, x, z);
      if (deckY === null) continue;
      // Keep clear of immediate spawn point (0, 12) and NPC overlook centerpiece (0, -16)
      if (Math.hypot(x, z - 12) < 3.4) continue;
      if (Math.hypot(x, z + 18) < 2.6) continue;
      const canPatrol = slots.length < 3 && Math.abs(x) < 3.2 && z < 2 && z > -11;
      slots.push({
        x,
        y: deckY,
        z,
        yaw: yaw + (rand() - 0.5) * 0.35,
        scale: 0.93 + rand() * 0.14,
        phase: rand() * Math.PI * 2,
        tintMix: rand(),
        patrolAmp: canPatrol ? 1.4 : 0,
        patrolAxisX: 0,
        patrolAxisZ: 1,
      });
    }
    return slots;
  }

  // Solid planets (Pluto, Mercury Terminator, Mars, Venus Highlands, Moon, Caloris):
  // Stage clusters of 2-4 citizens in midground terraces/plazas (8m–42m) flanking the central route!
  const clusterCount = Math.max(4, Math.ceil(targetCount / 3));
  const clusterCenters: [number, number][] = [];

  for (let attempt = 0; attempt < 180 && clusterCenters.length < clusterCount; attempt++) {
    const z = 8 - rand() * 42; // z in [-34, 8] (midground ahead of spawn z=12!)
    const cx = getRouteCenterX(signIndex, z);
    const side = clusterCenters.length % 2 === 0 ? -1 : 1;
    const lateral = 6.2 + rand() * 16.5;
    const x = cx + side * lateral;
    const distFromSpawn = Math.hypot(x, z - 12);
    if (distFromSpawn < 8.5 || distFromSpawn > 44.0) continue;
    if (sampleRouteMask(signIndex, x, z) > 0.25) continue;
    if (signIndex === 0 && z < -6 && z > -36 && Math.abs(x) < 10) continue; // Clear Mars chasm

    // Slope stability check so citizens never stand on vertical cliff faces
    const y0 = samplePlanetTerrainHeight(signIndex, x, z);
    const y1 = samplePlanetTerrainHeight(signIndex, x + 1.4, z);
    const y2 = samplePlanetTerrainHeight(signIndex, x - 1.4, z);
    const y3 = samplePlanetTerrainHeight(signIndex, x, z + 1.4);
    const y4 = samplePlanetTerrainHeight(signIndex, x, z - 1.4);
    if (Math.max(y0, y1, y2, y3, y4) - Math.min(y0, y1, y2, y3, y4) > 1.25) continue;
    if (signIndex === 0 && y0 < -3.0) continue;

    clusterCenters.push([x, z]);
  }

  for (let cIdx = 0; cIdx < clusterCenters.length && slots.length < targetCount; cIdx++) {
    const [cx, cz] = clusterCenters[cIdx];
    const members = Math.min(3, targetCount - slots.length);
    for (let m = 0; m < members; m++) {
      const a = (m / Math.max(1, members)) * Math.PI * 2 + rand() * 0.5;
      const rad = members === 1 ? 0 : 1.05 + rand() * 1.1;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      const y = samplePlanetTerrainHeight(signIndex, x, z);
      // In four_open / twelve_full epilogues, citizens orient subtly toward the main landmark/overlook
      const faceCenter =
        midnightVote === 'four_open' || midnightVote === 'twelve_full'
          ? Math.atan2(-(0 - x), -(-18 - z))
          : Math.atan2(-(cx - x), -(cz - z)) + (m === 0 ? Math.PI : 0);
      slots.push({
        x,
        y,
        z,
        yaw: faceCenter + (rand() - 0.5) * 0.4,
        scale: 0.92 + rand() * 0.16,
        phase: rand() * Math.PI * 2,
        tintMix: rand(),
        patrolAmp: m === 0 && cIdx < 3 ? 1.5 : 0,
        patrolAxisX: Math.cos(a + Math.PI * 0.5),
        patrolAxisZ: Math.sin(a + Math.PI * 0.5),
      });
    }
  }

  return slots;
}

/**
 * High-Craft, 2-Draw-Call Living Planetary Civilizations (`PlanetaryCrowd.tsx`)
 * - Sculpted multi-part draped silhouette + handheld lantern/visor (~1,080 tris/citizen)
 * - Strictly 2 THREE.InstancedMesh draw calls, zero extra pointLights, castShadow=false
 * - Single uTime GPU vertex shader sway (frozen cleanly on prefers-reduced-motion)
 * - Scaled cleanly: 11 citizens on Balanced/mobile, 22 on Detailed desktop
 * - Ending-reactive lantern warmth & non-blocking overheard ambient murmurs
 */
export function PlanetaryCrowd({
  signIndex,
  detailedGraphics,
}: {
  signIndex: number;
  detailedGraphics: boolean;
}) {
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const midnightVote = useUniverseStore((s) => s.openChord.midnightVote);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const setOverheardMurmur = useUniverseStore((s) => s.setOverheardMurmur);

  const arch = useMemo(() => getArchetypeByExterior(activeExteriorIndex), [activeExteriorIndex]);
  const isPhase1Populated =
    signIndex === 9 || // Saturn — The Ring-Stewards
    signIndex === 7 || // Pluto — The Rim-Walkers
    signIndex === 2 || // Mercury Terminator — The Twilight Scribes
    signIndex === arch.core.index ||
    signIndex === arch.exterior.index;

  const civ = useMemo(() => getCivilizationForPlanet(signIndex), [signIndex]);
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const targetCount = detailedGraphics ? 22 : 11;

  const garmentRef = useRef<THREE.InstancedMesh>(null);
  const accentRef = useRef<THREE.InstancedMesh>(null);
  const patrolAccRef = useRef(0);
  const murmurAccRef = useRef(0);
  const lastMurmurClusterRef = useRef(-1);

  const slots = useMemo(
    () => (isPhase1Populated ? computeCitizenSlots(signIndex, targetCount, midnightVote) : []),
    [isPhase1Populated, midnightVote, signIndex, targetCount],
  );

  // Build sculpted geometries + GPU-animated shader materials cleanly per active planet
  const assets = useMemo(() => {
    if (!isPhase1Populated || slots.length === 0) return null;
    const { garmentGeo, accentGeo } = buildSculptedCitizenGeometries();

    const phases = new Float32Array(slots.length);
    for (let i = 0; i < slots.length; i++) phases[i] = slots[i].phase;
    const phaseAttr = new THREE.InstancedBufferAttribute(phases, 1);
    garmentGeo.setAttribute('aPhase', phaseAttr);
    accentGeo.setAttribute('aPhase', phaseAttr);

    const timeUniform = { value: 0 };
    const rimColorUniform = { value: new THREE.Color(realm.skyHorizon).lerp(new THREE.Color(realm.sunColor), 0.35) };
    const lanternBoostUniform = { value: 1.25 };

    // 1. Matte woven PBR garment with GPU cloak sway + Fresnel atmospheric rim highlight
    const garmentMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.88,
      metalness: 0.08,
    });
    garmentMat.customProgramCacheKey = () => 'astral-crowd-garment-v2';
    garmentMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform;
      shader.uniforms.uRimColor = rimColorUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aPhase;
uniform float uTime;
varying float vGarmentY;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vGarmentY = position.y;
float cSwayH = clamp(position.y / 1.68, 0.0, 1.0);
float cBreath = sin(uTime * 1.45 + aPhase) * 0.012 * cSwayH;
float cWind = sin(uTime * 1.9 + aPhase * 1.7 + position.y * 2.1) * 0.022 * (0.25 + 0.75 * cSwayH);
transformed.x += cWind;
transformed.y += cBreath;
transformed.z += cos(uTime * 1.25 + aPhase) * 0.010 * cSwayH;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uRimColor;
varying float vGarmentY;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
// Rich multi-tone woven cloak depth: grounded dark hem, contrasting traveler mantle, shadowed hood
float hemAO = mix(0.62, 1.0, smoothstep(0.0, 0.42, vGarmentY));
float mantleBand = smoothstep(1.02, 1.12, vGarmentY) * (1.0 - smoothstep(1.42, 1.50, vGarmentY));
float cowlShade = mix(1.0, 0.72, smoothstep(1.48, 1.64, vGarmentY));
diffuseColor.rgb *= hemAO * cowlShade * mix(0.84, 1.16, mantleBand);`,
        )
        .replace(
          '#include <dithering_fragment>',
          `vec3 cV = normalize(vViewPosition);
float cRim = pow(1.0 - clamp(abs(dot(normalize(normal), cV)), 0.0, 1.0), 2.8);
gl_FragColor.rgb += uRimColor * cRim * 0.28;
#include <dithering_fragment>`,
        );
    };

    // 2. Emissive lantern + visor + warm ground glow accent (catches AgX + selective Bloom, zero pointLights!)
    const accentMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(civ.lanternColor),
      toneMapped: false,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    accentMat.customProgramCacheKey = () => 'astral-crowd-lantern-v1';
    accentMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform;
      shader.uniforms.uLanternBoost = lanternBoostUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aPhase;
uniform float uTime;
varying float vPulse;
varying float vHeightA;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vHeightA = position.y;
float aMask = step(0.10, position.y);
float aSwayH = clamp(position.y / 1.65, 0.0, 1.0);
transformed.x += sin(uTime * 1.9 + aPhase * 1.7 + position.y * 2.1) * 0.024 * (0.25 + 0.75 * aSwayH) * aMask;
transformed.y += sin(uTime * 1.45 + aPhase) * 0.016 * aMask;
vPulse = 0.84 + 0.16 * sin(uTime * 2.6 + aPhase * 2.1);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uLanternBoost;
varying float vPulse;
varying float vHeightA;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
float floorScale = mix(0.24, 1.0, step(0.10, vHeightA));
diffuseColor.rgb *= uLanternBoost * vPulse * floorScale;
diffuseColor.a *= mix(0.28, 0.96, step(0.10, vHeightA));`,
        );
    };

    return {
      garmentGeo,
      accentGeo,
      garmentMat,
      accentMat,
      timeUniform,
      lanternBoostUniform,
    };
  }, [civ.lanternColor, isPhase1Populated, realm.skyHorizon, realm.sunColor, slots]);

  // Populate initial matrices & per-instance civilization colors
  useEffect(() => {
    if (!assets || !garmentRef.current || !accentRef.current) return;
    _cPrimary.set(civ.garmentPrimary);
    _cSecondary.set(civ.garmentSecondary);

    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      _dummyObj.position.set(s.x, s.y, s.z);
      _dummyObj.rotation.set(0, s.yaw, 0);
      _dummyObj.scale.setScalar(s.scale);
      _dummyObj.updateMatrix();
      garmentRef.current.setMatrixAt(i, _dummyObj.matrix);
      accentRef.current.setMatrixAt(i, _dummyObj.matrix);

      _tmpColor.copy(_cPrimary).lerp(_cSecondary, s.tintMix * 0.75);
      garmentRef.current.setColorAt(i, _tmpColor);
    }
    garmentRef.current.instanceMatrix.needsUpdate = true;
    accentRef.current.instanceMatrix.needsUpdate = true;
    if (garmentRef.current.instanceColor) garmentRef.current.instanceColor.needsUpdate = true;
  }, [assets, civ.garmentPrimary, civ.garmentSecondary, slots]);

  // Update ending-reactive lantern brilliance cleanly
  useEffect(() => {
    if (!assets) return;
    let boost = 1.25;
    if (midnightVote === 'undecided_silence') {
      boost = 0.28;
    } else if (midnightVote === 'four_open') {
      boost = signIndex === 7 ? 1.72 : signIndex === 9 ? 0.42 : 1.35;
    } else if (midnightVote === 'twelve_full') {
      boost = signIndex === 9 ? 1.62 : signIndex === 7 ? 0.34 : 1.35;
    }
    assets.lanternBoostUniform.value = boost;
  }, [assets, midnightVote, signIndex]);

  // Strict GPU disposal on unmount / planet exit (0 geometry leaks!)
  useEffect(() => {
    return () => {
      if (!assets) return;
      assets.garmentGeo.dispose();
      assets.accentGeo.dispose();
      assets.garmentMat.dispose();
      assets.accentMat.dispose();
    };
  }, [assets]);

  // Allocation-free GPU sway tick + throttled patrol walkers + overheard proximity murmurs
  useFrame((_, rawDelta) => {
    if (!assets) return;
    const dt = Math.min(rawDelta, 0.05);

    if (!reducedMotion) {
      assets.timeUniform.value += dt;

      // Update only the 3 slow patrolling walkers at ~16Hz (allocation-free)
      patrolAccRef.current += dt;
      if (patrolAccRef.current >= 0.06 && garmentRef.current && accentRef.current) {
        patrolAccRef.current = 0;
        const t = assets.timeUniform.value;
        let touched = false;
        for (let i = 0; i < slots.length; i++) {
          const s = slots[i];
          if (s.patrolAmp <= 0) continue;
          const wave = Math.sin(t * 0.42 + s.phase);
          const px = s.x + s.patrolAxisX * wave * s.patrolAmp;
          const pz = s.z + s.patrolAxisZ * wave * s.patrolAmp;
          const py = samplePlanetTerrainHeight(signIndex, px, pz);
          const dirSign = Math.cos(t * 0.42 + s.phase) >= 0 ? 1 : -1;
          const yaw = Math.atan2(-(s.patrolAxisX * dirSign), -(s.patrolAxisZ * dirSign));
          _dummyObj.position.set(px, py, pz);
          _dummyObj.rotation.set(0, yaw, 0);
          _dummyObj.scale.setScalar(s.scale);
          _dummyObj.updateMatrix();
          garmentRef.current.setMatrixAt(i, _dummyObj.matrix);
          accentRef.current.setMatrixAt(i, _dummyObj.matrix);
          touched = true;
        }
        if (touched) {
          garmentRef.current.instanceMatrix.needsUpdate = true;
          accentRef.current.instanceMatrix.needsUpdate = true;
        }
      }
    }

    // Throttled non-blocking ambient murmur check (every 0.35s)
    murmurAccRef.current += dt;
    if (murmurAccRef.current >= 0.35) {
      murmurAccRef.current = 0;
      const px = flightRigState.position.x;
      const pz = flightRigState.position.z;
      let nearestIdx = -1;
      let nearestDist = 9.5;
      for (let i = 0; i < slots.length; i++) {
        const d = Math.hypot(px - slots[i].x, pz - slots[i].z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = i;
        }
      }

      if (nearestIdx >= 0) {
        const clusterBucket = nearestIdx % 2;
        if (lastMurmurClusterRef.current !== clusterBucket) {
          lastMurmurClusterRef.current = clusterBucket;
          const line =
            midnightVote === 'four_open'
              ? civ.murmurFourOpen
              : midnightVote === 'twelve_full'
                ? civ.murmurTwelveFull
                : midnightVote === 'undecided_silence'
                  ? civ.murmurSilence
                  : civ.murmursDefault[clusterBucket];
          setOverheardMurmur({ civilization: civ.name, line });
        }
      } else if (lastMurmurClusterRef.current !== -1) {
        lastMurmurClusterRef.current = -1;
        setOverheardMurmur(null);
      }
    }
  });

  if (!assets || slots.length === 0) return null;

  return (
    <group name={`planetary-crowd-${signIndex}`}>
      {/* Draw call 1: Sculpted draped cloak + hooded cowl + field pack + rim-lit matte PBR */}
      <instancedMesh
        ref={garmentRef}
        args={[assets.garmentGeo, assets.garmentMat, slots.length]}
        castShadow={false}
        receiveShadow={false}
        frustumCulled={false}
      />
      {/* Draw call 2: Emissive handheld lantern + visor slit + warm radial ground pool */}
      <instancedMesh
        ref={accentRef}
        args={[assets.accentGeo, assets.accentMat, slots.length]}
        castShadow={false}
        receiveShadow={false}
        frustumCulled={false}
      />
    </group>
  );
}
