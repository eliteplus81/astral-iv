import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createTiledPbrMaps, type PbrSurfaceId } from './pbrTextures';

export interface PbrMaterialSpec {
  surface: PbrSurfaceId;
  repeatX?: number;
  repeatY?: number;
  color?: string;
  roughness?: number;
  metalness?: number;
  normalScale?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  envMapIntensity?: number;
  side?: THREE.Side;
}

/**
 * Creates a typed dictionary of seamless PBR-textured MeshStandardMaterials
 * (albedo + Sobel tangent normal + roughness maps) and disposes all GPU resources cleanly on unmount.
 */
export function useRealmPbrMaterials<K extends string>(
  factory: () => Record<K, PbrMaterialSpec>,
): Record<K, THREE.MeshStandardMaterial> {
  const bundle = useMemo(() => {
    const specs = factory();
    const materials = {} as Record<K, THREE.MeshStandardMaterial>;
    const disposers: (() => void)[] = [];

    for (const key of Object.keys(specs) as K[]) {
      const s = specs[key];
      const maps = createTiledPbrMaps(s.surface, s.repeatX ?? 2, s.repeatY ?? s.repeatX ?? 2);
      const ns = s.normalScale ?? 1.15;
      const mat = new THREE.MeshStandardMaterial({
        color: s.color ?? '#FFFFFF',
        map: maps.map,
        normalMap: maps.normalMap,
        normalScale: new THREE.Vector2(ns, ns),
        roughnessMap: maps.roughnessMap,
        roughness: s.roughness ?? 0.85,
        metalness: s.metalness ?? 0.1,
        emissive: s.emissive ? new THREE.Color(s.emissive) : new THREE.Color('#000000'),
        emissiveIntensity: s.emissiveIntensity ?? 0,
        transparent: s.transparent ?? false,
        opacity: s.opacity ?? 1,
        envMapIntensity: s.envMapIntensity ?? 1.15,
        side: s.side ?? THREE.FrontSide,
      });
      materials[key] = mat;
      disposers.push(() => {
        mat.dispose();
        maps.dispose();
      });
    }

    return { materials, disposers };
    // Factory is intentionally evaluated once per mounted realm landmark component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      bundle.disposers.forEach((fn) => fn());
    };
  }, [bundle]);

  return bundle.materials;
}

/**
 * Builds a crisp, chamfered architectural bridge/ramp/walkway mesh whose walkable top deck
 * matches getX(z) & getY(z) millimeter-accurately with samplePlanetTerrainHeight.
 * Uses split face normals for sharp beveled masonry/metal edges and distortion-free metric UVs.
 */
export function buildWalkwayGeo(
  zStart: number,
  zEnd: number,
  halfWidth: number,
  segments: number,
  getX: (z: number) => number,
  getY: (z: number) => number,
  thickness = 0.62,
  tileMeters = 3.0,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Cross-section profile around centerline (dx, dy) ordered CCW from top-left:
  // Includes chamfered deck curb lips + recessed fascia soffit!
  const hw = halfWidth;
  const curb = Math.min(0.24, hw * 0.10);
  const botHW = hw * 0.80;
  const profile: [number, number][] = [
    [-hw + curb, 0], // 0: top deck left
    [hw - curb, 0], // 1: top deck right
    [hw, -curb * 0.65], // 2: right bevel shoulder
    [hw, -thickness * 0.56], // 3: right fascia mid
    [botHW, -thickness], // 4: right underside keel
    [-botHW, -thickness], // 5: left underside keel
    [-hw, -thickness * 0.56], // 6: left fascia mid
    [-hw, -curb * 0.65], // 7: left bevel shoulder
  ];

  // Precompute cross-section perimeter coordinates for distortion-free UVs
  const ringV: number[] = [0];
  for (let p = 0; p < profile.length; p++) {
    const a = profile[p];
    const b = profile[(p + 1) % profile.length];
    ringV.push(ringV[p] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }

  // Sample centerline points + cumulative arc length along walkway
  const pts: { x: number; y: number; z: number; dist: number }[] = [];
  let accum = 0;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const z = zStart + (zEnd - zStart) * u;
    const x = getX(z);
    const y = getY(z);
    if (i > 0) {
      const prev = pts[i - 1];
      accum += Math.hypot(x - prev.x, y - prev.y, z - prev.z);
    }
    pts.push({ x, y, z, dist: accum });
  }

  // Emit crisp split-normal quad strips per face edge around profile
  const pushQuad = (
    ax: number, ay: number, az: number, au: number, av: number,
    bx: number, by: number, bz: number, bu: number, bv: number,
    cx: number, cy: number, cz: number, cu: number, cv: number,
    dx: number, dy: number, dz: number, du: number, dv: number,
  ) => {
    const base = positions.length / 3;
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
    uvs.push(au, av, bu, bv, cu, cv, du, dv);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  const pLen = profile.length;
  for (let i = 0; i < segments; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const v0 = p0.dist / tileMeters;
    const v1 = p1.dist / tileMeters;

    for (let e = 0; e < pLen; e++) {
      const [ox0, oy0] = profile[e];
      const [ox1, oy1] = profile[(e + 1) % pLen];
      const u0 = ringV[e] / tileMeters;
      const u1 = ringV[e + 1] / tileMeters;

      // Winding faces outward when zEnd < zStart (traveling -Z)
      pushQuad(
        p0.x + ox0, p0.y + oy0, p0.z, u0, v0,
        p0.x + ox1, p0.y + oy1, p0.z, u1, v0,
        p1.x + ox1, p1.y + oy1, p1.z, u1, v1,
        p1.x + ox0, p1.y + oy0, p1.z, u0, v1,
      );
    }
  }

  // Front & back flat end caps (fan from profile center)
  const addCap = (pt: { x: number; y: number; z: number }, flip: boolean) => {
    const centerIdx = positions.length / 3;
    positions.push(pt.x, pt.y - thickness * 0.48, pt.z);
    uvs.push(0.5, 0.5);
    const startIdx = positions.length / 3;
    for (let e = 0; e < pLen; e++) {
      const [ox, oy] = profile[e];
      positions.push(pt.x + ox, pt.y + oy, pt.z);
      uvs.push(ox / tileMeters + 0.5, oy / tileMeters + 0.5);
    }
    for (let e = 0; e < pLen; e++) {
      const next = (e + 1) % pLen;
      if (flip) {
        indices.push(centerIdx, startIdx + e, startIdx + next);
      } else {
        indices.push(centerIdx, startIdx + next, startIdx + e);
      }
    }
  };
  addCap(pts[0], false);
  addCap(pts[segments], true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Smooth cylindrical metallic handrail following curved/arched walkways */
export function buildEdgeRailGeo(
  zStart: number,
  zEnd: number,
  offsetX: number,
  offsetY: number,
  segments: number,
  getX: (z: number) => number,
  getY: (z: number) => number,
  radius = 0.075,
): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const z = zStart + (zEnd - zStart) * u;
    pts.push(new THREE.Vector3(getX(z) + offsetX, getY(z) + offsetY, z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments * 2, radius, 8, false);
}

/** Sleek architectural etched-glass guardrail ribbon running cleanly below bridge handrails */
export function buildGlassBarrierGeo(
  zStart: number,
  zEnd: number,
  offsetX: number,
  yBottom: number,
  yTop: number,
  segments: number,
  getX: (z: number) => number,
  getY: (z: number) => number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let accum = 0;
  let prevX = getX(zStart);
  let prevY = getY(zStart);
  let prevZ = zStart;

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const z = zStart + (zEnd - zStart) * u;
    const x = getX(z);
    const y = getY(z);
    if (i > 0) accum += Math.hypot(x - prevX, y - prevY, z - prevZ);
    prevX = x;
    prevY = y;
    prevZ = z;
    positions.push(x + offsetX, y + yBottom, z);
    positions.push(x + offsetX, y + yTop, z);
    uvs.push(accum / 2.4, 0, accum / 2.4, 1);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 2;
    indices.push(a, a + 1, b + 1, a, b + 1, b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Appends a 6-sided structural steel strut / cable segment between two 3D points into raw buffers */
function appendStrutSegment(
  positions: number[],
  uvs: number[],
  indices: number[],
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  radius: number,
  sides = 6,
) {
  const dir = new THREE.Vector3().subVectors(p1, p0);
  const len = dir.length();
  if (len < 0.001) return;
  dir.divideScalar(len);

  const up = Math.abs(dir.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const right = new THREE.Vector3().crossVectors(dir, up).normalize();
  const fwd = new THREE.Vector3().crossVectors(right, dir).normalize();

  const base = positions.length / 3;
  for (let i = 0; i <= sides; i++) {
    const ang = (i / sides) * Math.PI * 2;
    const ca = Math.cos(ang) * radius;
    const sa = Math.sin(ang) * radius;
    const rx = right.x * ca + fwd.x * sa;
    const ry = right.y * ca + fwd.y * sa;
    const rz = right.z * ca + fwd.z * sa;
    positions.push(p0.x + rx, p0.y + ry, p0.z + rz);
    positions.push(p1.x + rx, p1.y + ry, p1.z + rz);
    uvs.push(i / sides, 0, i / sides, len / 2.0);
  }
  for (let i = 0; i < sides; i++) {
    const a = base + i * 2;
    const b = a + 2;
    indices.push(a, b, b + 1, a, b + 1, a + 1);
  }
}

/**
 * Builds a single merged 3D structural underside girder space-frame truss beneath bridges & skyways
 * (twin bottom chords + diagonal Warren web bracing + lateral cross-beams).
 */
export function buildUndersideTrussGeo(
  zStart: number,
  zEnd: number,
  halfSpanX: number,
  dropDepth: number,
  bays: number,
  getX: (z: number) => number,
  getY: (z: number) => number,
  strutRadius = 0.095,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const topNodesL: THREE.Vector3[] = [];
  const topNodesR: THREE.Vector3[] = [];
  const botNodesL: THREE.Vector3[] = [];
  const botNodesR: THREE.Vector3[] = [];

  for (let i = 0; i <= bays; i++) {
    const u = i / bays;
    const z = zStart + (zEnd - zStart) * u;
    const cx = getX(z);
    const ty = getY(z) - 0.56;
    // Taper truss depth gracefully at both deck anchor ends for realistic engineering profile
    const archDepth = dropDepth * (0.42 + 0.58 * Math.sin(u * Math.PI));
    const bx = halfSpanX * 0.72;
    topNodesL.push(new THREE.Vector3(cx - halfSpanX, ty, z));
    topNodesR.push(new THREE.Vector3(cx + halfSpanX, ty, z));
    botNodesL.push(new THREE.Vector3(cx - bx, ty - archDepth, z));
    botNodesR.push(new THREE.Vector3(cx + bx, ty - archDepth, z));
  }

  for (let i = 0; i < bays; i++) {
    // Bottom longitudinal chords
    appendStrutSegment(positions, uvs, indices, botNodesL[i], botNodesL[i + 1], strutRadius * 1.15);
    appendStrutSegment(positions, uvs, indices, botNodesR[i], botNodesR[i + 1], strutRadius * 1.15);
    // Vertical & diagonal Warren truss webs along both sides
    appendStrutSegment(positions, uvs, indices, topNodesL[i], botNodesL[i], strutRadius * 0.9);
    appendStrutSegment(positions, uvs, indices, topNodesR[i], botNodesR[i], strutRadius * 0.9);
    if (i % 2 === 0) {
      appendStrutSegment(positions, uvs, indices, topNodesL[i], botNodesL[i + 1], strutRadius * 0.85);
      appendStrutSegment(positions, uvs, indices, topNodesR[i], botNodesR[i + 1], strutRadius * 0.85);
    } else {
      appendStrutSegment(positions, uvs, indices, botNodesL[i], topNodesL[i + 1], strutRadius * 0.85);
      appendStrutSegment(positions, uvs, indices, botNodesR[i], topNodesR[i + 1], strutRadius * 0.85);
    }
    // Lateral bottom cross-tie + X-brace
    appendStrutSegment(positions, uvs, indices, botNodesL[i], botNodesR[i], strutRadius * 0.82);
    appendStrutSegment(positions, uvs, indices, botNodesL[i], botNodesR[i + 1], strutRadius * 0.65);
  }
  appendStrutSegment(positions, uvs, indices, topNodesL[bays], botNodesL[bays], strutRadius * 0.9);
  appendStrutSegment(positions, uvs, indices, topNodesR[bays], botNodesR[bays], strutRadius * 0.9);
  appendStrutSegment(positions, uvs, indices, botNodesL[bays], botNodesR[bays], strutRadius * 0.82);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a merged batch of taut steel suspension stay-cables from [from, to] 3D pairs */
export function buildStayCablesGeo(
  pairs: [THREE.Vector3, THREE.Vector3][],
  radius = 0.042,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const [a, b] of pairs) {
    appendStrutSegment(positions, uvs, indices, a, b, radius, 5);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a deeply fractured, stratified natural rock spire / mountain crag geometry
 * (completely replaces toy smooth cones on Pluto and jagged outcrop worlds).
 */
export function createJaggedCragGeo(
  seed: number,
  baseRadius: number,
  height: number,
): THREE.BufferGeometry {
  const radialSegs = 16;
  const heightSegs = 14;
  const geo = new THREE.CylinderGeometry(baseRadius * 0.12, baseRadius, height, radialSegs, heightSegs, false);
  // Anchor base slightly below y=0 so crag embeds cleanly into icy/rocky terrain
  geo.translate(0, height * 0.44, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const hNorm = Math.max(0, Math.min(1, (y + height * 0.06) / height));
    const ang = Math.atan2(z, x);

    // Three intersecting angular tectonic fault ribs + stepped strata shelves
    const ridge1 = Math.abs(Math.sin(ang * 2.5 + seed + hNorm * 1.15));
    const ridge2 = Math.cos(ang * 4.0 - seed * 1.7 - hNorm * 1.8) * 0.22;
    const strataStep = Math.sin(hNorm * 16.0 + seed) * 0.09 * (1 - hNorm * 0.5);
    const taper = Math.pow(1 - hNorm * 0.86, 0.82);
    const radialMul = (0.64 + ridge1 * 0.44 + ridge2 + strataStep) * (0.75 + 0.25 * taper);

    // Subtle organic shear & chiseled asymmetric peak ridge (never a sharp party-hat tip!)
    const shearX = Math.sin(hNorm * 2.4 + seed) * baseRadius * 0.24 * hNorm;
    const shearZ = Math.cos(hNorm * 1.9 - seed) * baseRadius * 0.18 * hNorm;
    const tipBevel = hNorm > 0.88 ? (x * Math.cos(seed) + z * Math.sin(seed)) * 0.45 : 0;

    pos.setXYZ(i, x * radialMul + shearX, y + tipBevel, z * radialMul + shearZ);
    uv.setXY(i, uv.getX(i) * 2.4, uv.getY(i) * (height / 3.2));
  }

  // Convert to crisp faceted geological planes blended with smooth normals
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a razor-faceted multi-prism crystalline glacier-ice cluster (main blade + 2 angled side crystals)
 * with sharp flat crystal cleavage planes that glint brightly under directional sunlight & HDR IBL.
 */
export function createCrystalClusterGeo(
  seed: number,
  radius: number,
  height: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];

  const emitPrism = (
    ox: number, oz: number,
    rad: number, h: number,
    tiltX: number, tiltZ: number, rotY: number,
  ) => {
    const sides = 6;
    const baseY = -h * 0.12;
    const shoulderY = h * 0.72;
    const tipY = h;
    const euler = new THREE.Euler(tiltX, rotY, tiltZ);
    const m = new THREE.Matrix4().makeRotationFromEuler(euler);
    const xf = (vx: number, vy: number, vz: number): [number, number, number] => {
      const v = new THREE.Vector3(vx, vy, vz).applyMatrix4(m);
      return [v.x + ox, v.y, v.z + oz];
    };

    const ringBot: [number, number, number][] = [];
    const ringTop: [number, number, number][] = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 + seed * 0.3;
      const rVar = rad * (0.86 + 0.24 * Math.abs(Math.sin(a * 1.5 + seed)));
      ringBot.push(xf(Math.cos(a) * rVar, baseY, Math.sin(a) * rVar));
      ringTop.push(xf(Math.cos(a) * rVar * 0.78, shoulderY, Math.sin(a) * rVar * 0.78));
    }
    const tip = xf(rad * 0.12, tipY, -rad * 0.08);

    const pushTri = (
      a: [number, number, number], ua: number, va: number,
      b: [number, number, number], ub: number, vb: number,
      c: [number, number, number], uc: number, vc: number,
    ) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      uvs.push(ua, va, ub, vb, uc, vc);
    };

    for (let i = 0; i < sides; i++) {
      const ni = (i + 1) % sides;
      const u0 = i / sides;
      const u1 = (i + 1) / sides;
      // Side prism facet (2 flat triangles)
      pushTri(ringBot[i], u0, 0, ringBot[ni], u1, 0, ringTop[ni], u1, h * 0.35);
      pushTri(ringBot[i], u0, 0, ringTop[ni], u1, h * 0.35, ringTop[i], u0, h * 0.35);
      // Pyramid chisel cap facet
      pushTri(ringTop[i], u0, h * 0.35, ringTop[ni], u1, h * 0.35, tip, (u0 + u1) * 0.5, h * 0.5);
    }
  };

  emitPrism(0, 0, radius, height, 0.06 * Math.sin(seed), -0.07 * Math.cos(seed), seed);
  emitPrism(radius * 0.72, radius * 0.34, radius * 0.56, height * 0.62, 0.22, -0.26, seed + 1.4);
  emitPrism(-radius * 0.68, -radius * 0.28, radius * 0.48, height * 0.48, -0.18, 0.28, seed + 2.9);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an authentic Giant's Causeway fractured hexagonal basalt column with horizontal
 * cooling-joint step fractures and a cleaved angled top face (sharp flat hexagonal sides).
 */
export function createFracturedBasaltColumnGeo(
  seed: number,
  radius: number,
  height: number,
): THREE.BufferGeometry {
  const baseGeo = new THREE.CylinderGeometry(radius * 0.94, radius * 1.03, height, 6, 7, false);
  const pos = baseGeo.attributes.position as THREE.BufferAttribute;
  const uv = baseGeo.attributes.uv as THREE.BufferAttribute;

  const tiltX = Math.sin(seed * 2.1) * 0.16;
  const tiltZ = Math.cos(seed * 1.7) * 0.14;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const hNorm = (y + height * 0.5) / height;
    // Stepped basalt fracture joints along the shaft
    const joint = 1.0 + Math.sin(hNorm * 14.0 + seed) * 0.035;
    const crownSlope = hNorm > 0.85 ? (x * tiltX + z * tiltZ) * ((hNorm - 0.85) / 0.15) : 0;
    pos.setXYZ(i, x * joint, y + crownSlope, z * joint);
    uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * (height / 2.6));
  }

  // Flat-shade hexagonal column faces so each cooling facet catches crisp sunlight!
  const nonIndexed = baseGeo.toNonIndexed();
  baseGeo.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

/**
 * Low-profile, architecturally grounded survey bollard / deck stanchion with stepped base flange,
 * chamfered metal body, hooded louver cap, and recessed glowing optic strip.
 * Eliminates cartoon "lollipop spheres on sticks" everywhere!
 */
export function ArchitecturalBollard({
  position,
  bodyMat,
  trimMat,
  glowColor,
  emissiveColor,
  height = 1.08,
  rotationY = 0,
}: {
  position: [number, number, number];
  bodyMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  glowColor: string;
  emissiveColor: string;
  height?: number;
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Bolted stepped anchor plinth */}
      <mesh position={[0, 0.07, 0]} material={trimMat} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.14, 0.38]} />
      </mesh>
      {/* Chamfered fluted shaft */}
      <mesh position={[0, height * 0.48, 0]} material={bodyMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.10, 0.13, height * 0.78, 8]} />
      </mesh>
      {/* Recessed optic lens collar */}
      <mesh position={[0, height * 0.86, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.14, 8]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={emissiveColor}
          emissiveIntensity={1.15}
          roughness={0.18}
          metalness={0.2}
        />
      </mesh>
      {/* Overhanging louvered architectural hood cap */}
      <mesh position={[0, height * 0.96, 0]} material={trimMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.17, 0.09, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Multi-tiered engineered floating deck substructure replacing toy spinning-top cones:
 * stepped structural foundation rings + 6 radial angled support buttresses + metallic stabilizer ring.
 */
export function EngineeredDeckKeel({
  radius,
  depth,
  hullMat,
  trimMat,
  glowEmissive,
  sides = 24,
}: {
  radius: number;
  depth: number;
  hullMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  glowEmissive?: string;
  sides?: number;
}) {
  return (
    <group>
      {/* Upper bevel collar */}
      <mesh position={[0, -depth * 0.24, 0]} material={hullMat} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.88, radius * 0.70, depth * 0.38, sides]} />
      </mesh>
      {/* Mid recessed mechanical core */}
      <mesh position={[0, -depth * 0.56, 0]} material={trimMat} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.64, radius * 0.44, depth * 0.32, Math.min(sides, 16)]} />
      </mesh>
      {/* Lower stabilizer bell */}
      <mesh position={[0, -depth * 0.82, 0]} material={hullMat} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.42, radius * 0.18, depth * 0.28, Math.min(sides, 12)]} />
      </mesh>
      {/* 6 Radial Structural Cantilever Ribs */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * radius * 0.58, -depth * 0.40, Math.sin(ang) * radius * 0.58]}
            rotation={[0, -ang, 0.48]}
            material={trimMat}
            castShadow
          >
            <boxGeometry args={[0.24, depth * 0.72, radius * 0.36]} />
          </mesh>
        );
      })}
      {/* Subtle underside thruster/stabilizer light ring */}
      {glowEmissive && (
        <mesh position={[0, -depth * 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 0.45, 0.09, 8, 36]} />
          <meshStandardMaterial
            color="#FFF6E8"
            emissive={glowEmissive}
            emissiveIntensity={0.85}
            roughness={0.22}
          />
        </mesh>
      )}
    </group>
  );
}
