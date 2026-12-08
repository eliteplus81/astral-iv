import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SYSTEM_SCALE } from '../../config/app';
import { ELEMENT_PLAIN } from '../../framework/cosmosConfig';
import type { ZodiacSignDefinition } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { PLANET_UBER_FRAGMENT, PLANET_UBER_VERTEX } from '../shaders/planetUberShader';
import { RING_FRAGMENT, RING_VERTEX } from '../shaders/ringShader';

export type ArchetypeRole = 'exterior' | 'core' | 'internal' | null;

// Shared unit geometries across all 12 worlds (high-segment spheres for smooth close-up planetary limbs)
const SHARED_SPHERE_GEO = new THREE.SphereGeometry(1, 96, 96);
const SHARED_CLOUD_GEO = new THREE.SphereGeometry(1.012, 64, 64);
const SHARED_ATMO_GEO = new THREE.SphereGeometry(1.055, 56, 56);
const SHARED_MOON_GEO = new THREE.SphereGeometry(1, 28, 28);
const SHARED_MOON_ATMO_GEO = new THREE.SphereGeometry(1.08, 24, 24);

const ATMO_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  uniform vec3 uRimColor;
  uniform float uIntensity;
  uniform float uIsStar;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndotv = clamp(-dot(N, V), 0.0, 1.0);
    float halo = pow(ndotv, 3.0) * smoothstep(0.0, 0.44, ndotv);
    vec3 sunDir = normalize(mix(normalize(-vWorldPos + vec3(0.001, 0.04, 0.001)), normalize(vec3(0.42, 0.30, 0.54)), 0.10));
    float daySide = mix(smoothstep(-0.28, 0.42, dot(N, sunDir)), 1.0, uIsStar);
    float twilight = exp(-pow((dot(N, sunDir) + 0.04) * 4.2, 2.0)) * (1.0 - uIsStar);
    vec3 col = mix(uRimColor, vec3(1.0, 0.60, 0.32), twilight * 0.48);
    gl_FragColor = vec4(col * 1.15, halo * uIntensity * (0.03 + 0.78 * daySide));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Raised volumetric parallax cloud deck shader (independent drift & terminator twilight) */
const CLOUD_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CLOUD_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform vec3 uCloudColor;
  uniform float uOpacity;
  uniform float uSeed;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i), n100 = hash31(i + vec3(1,0,0));
    float n010 = hash31(i + vec3(0,1,0)), n110 = hash31(i + vec3(1,1,0));
    float n001 = hash31(i + vec3(0,0,1)), n101 = hash31(i + vec3(1,0,1));
    float n011 = hash31(i + vec3(0,1,1)), n111 = hash31(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.54 * vnoise(p);
    p = p * 2.18 + vec3(4.3, -2.7, 3.1);
    v += 0.28 * vnoise(p);
    p = p * 2.22 + vec3(-3.4, 5.1, 1.9);
    return v + 0.18 * vnoise(p);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 P = normalize(vLocalPos);
    vec3 sunDir = normalize(mix(normalize(-vWorldPos + vec3(0.001, 0.04, 0.001)), normalize(vec3(0.42, 0.30, 0.54)), 0.10));

    float shear = sin(P.y * 10.0 + uSeed) * 0.24;
    vec3 q = vec3(P.x * 2.6 + shear + uTime * 0.05, P.y * 5.8, P.z * 2.6 - uTime * 0.04);
    float w = vnoise(q * 1.4 + vec3(uSeed));
    float density = smoothstep(0.42, 0.78, fbm(q + vec3(w * 0.8, w * 0.3, -w * 0.6)));
    float alpha = density * uOpacity;
    if (alpha < 0.015) discard;

    float ndl = dot(N, sunDir);
    float day = smoothstep(-0.16, 0.62, ndl);
    float twilight = exp(-pow((ndl + 0.04) * 5.0, 2.0));
    vec3 col = uCloudColor * (0.025 + day * 1.18 * vec3(1.0, 0.96, 0.90)) + vec3(0.95, 0.52, 0.28) * twilight * 0.22;
    gl_FragColor = vec4(col, alpha * smoothstep(-0.26, 0.14, ndl));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const MOON_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const MOON_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  uniform vec3 uColor;
  uniform float uSeed;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0,0,0)), n100 = hash31(i + vec3(1,0,0));
    float n010 = hash31(i + vec3(0,1,0)), n110 = hash31(i + vec3(1,1,0));
    float n001 = hash31(i + vec3(0,0,1)), n101 = hash31(i + vec3(1,0,1));
    float n011 = hash31(i + vec3(0,1,1)), n111 = hash31(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 N0 = normalize(vNormalWorld);
    vec3 P = normalize(vLocalPos);
    vec3 sp = P * 4.8 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9);
    float maria = vnoise(sp * 0.72) * 0.65 + vnoise(sp * 1.9) * 0.35;
    float crater = abs(vnoise(sp * 3.6) - 0.5) * 2.0;
    float rim = smoothstep(0.18, 0.36, crater) * (1.0 - smoothstep(0.36, 0.55, crater));
    vec3 upRef = abs(N0.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, N0));
    vec3 B = cross(N0, T);
    float h0 = vnoise(sp * 3.4);
    float hx = vnoise((P + T * 0.04) * 4.8 * 3.4 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9));
    float hy = vnoise((P + B * 0.04) * 4.8 * 3.4 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9));
    vec3 N = normalize(N0 - (T * (hx - h0) + B * (hy - h0)) * 0.65);

    vec3 sunDir = normalize(mix(normalize(-vWorldPos + vec3(0.001, 0.04, 0.001)), normalize(vec3(0.42, 0.30, 0.54)), 0.10));
    float diff = max(0.0, dot(N, sunDir)) * smoothstep(-0.14, 0.16, dot(N0, sunDir));

    vec3 regolith = uColor * mix(0.52, 1.14, maria) + vec3(0.10) * rim;
    vec3 lit = regolith * (0.025 + diff * 1.42 * vec3(1.0, 0.96, 0.90));
    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createSolarCoronaSpriteTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, size * 0.18, c, c, c);
  g.addColorStop(0.0, 'rgba(255, 240, 195, 0.85)');
  g.addColorStop(0.28, 'rgba(255, 165, 58, 0.42)');
  g.addColorStop(0.62, 'rgba(220, 88, 22, 0.10)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Refined, minimal astronomical callout sprite (NO OS emoji blocks!) */
function createAstronomicalLabelTexture(
  signName: string,
  rulingPlanet: string,
  eyebrow: string,
  accentHex: string,
  isPrimaryRole: boolean,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle dark obsidian glass hairline pill (cinema observatory aesthetic)
  const x = 36;
  const y = 20;
  const w = canvas.width - 72;
  const h = 98;
  ctx.fillStyle = isPrimaryRole ? 'rgba(6, 9, 18, 0.78)' : 'rgba(6, 9, 18, 0.56)';
  ctx.strokeStyle = isPrimaryRole ? accentHex : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = isPrimaryRole ? 2.0 : 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '600 19px "Barlow Condensed", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(eyebrow.toUpperCase(), canvas.width / 2, 54);

  ctx.fillStyle = '#F7F9FF';
  ctx.font = '500 28px Fahkwang, system-ui, sans-serif';
  ctx.fillText(`${signName}  ·  ${rulingPlanet}`, canvas.width / 2, 95);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface RingMeshProps {
  innerRadius: number;
  outerRadius: number;
  primaryColor: string;
  secondaryColor: string;
  iridescence: number;
  opacity: number;
  rotation: [number, number, number];
  planetPos: [number, number, number];
  planetRadius: number;
  scaleMultRef: React.MutableRefObject<number>;
  focusBoostRef: React.MutableRefObject<number>;
  spinSpeed?: number;
}

function ShaderRing({
  innerRadius,
  outerRadius,
  primaryColor,
  secondaryColor,
  iridescence,
  opacity,
  rotation,
  planetPos,
  planetRadius,
  scaleMultRef,
  focusBoostRef,
  spinSpeed = 0.04,
}: RingMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 128, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: RING_VERTEX,
      fragmentShader: RING_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uInnerRadius: { value: innerRadius },
        uOuterRadius: { value: outerRadius },
        uPrimaryColor: { value: new THREE.Color(primaryColor) },
        uSecondaryColor: { value: new THREE.Color(secondaryColor) },
        uIridescence: { value: iridescence },
        uOpacity: { value: opacity },
        uFocusBoost: { value: 0.5 },
        uPlanetPos: { value: new THREE.Vector3(...planetPos) },
        uPlanetRadius: { value: planetRadius },
      },
    });
    return { geometry: geo, material: mat };
  }, [innerRadius, iridescence, opacity, outerRadius, planetPos, planetRadius, primaryColor, secondaryColor]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    material.uniforms.uTime.value += dt;
    material.uniforms.uFocusBoost.value = focusBoostRef.current;
    material.uniforms.uPlanetRadius.value = planetRadius * scaleMultRef.current;
    if (meshRef.current) {
      meshRef.current.rotation.z += dt * spinSpeed;
    }
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} rotation={rotation} />;
}

/** Astronomically calibrated natural moons (Charon, Phobos/Deimos, Io/Europa, Titan/Enceladus, Triton) */
function OrbitingMoons({
  count,
  planetRadius,
  colorA,
  colorB,
  scaleA = 0.11,
  scaleB = 0.08,
  atmoA,
  seed,
}: {
  count: number;
  planetRadius: number;
  colorA: string;
  colorB: string;
  scaleA?: number;
  scaleB?: number;
  atmoA?: string;
  seed: number;
}) {
  const groupA = useRef<THREE.Group>(null);
  const groupB = useRef<THREE.Group>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const { matA, matB, atmoMatA } = useMemo(() => {
    const mA = new THREE.ShaderMaterial({
      vertexShader: MOON_VERTEX,
      fragmentShader: MOON_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color(colorA) },
        uSeed: { value: seed * 1.37 },
      },
    });
    const mB = new THREE.ShaderMaterial({
      vertexShader: MOON_VERTEX,
      fragmentShader: MOON_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color(colorB) },
        uSeed: { value: seed * 2.71 + 4.2 },
      },
    });
    const aA = atmoA
      ? new THREE.ShaderMaterial({
          vertexShader: ATMO_VERTEX,
          fragmentShader: ATMO_FRAGMENT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.BackSide,
          uniforms: {
            uRimColor: { value: new THREE.Color(atmoA) },
            uIntensity: { value: 0.72 },
            uIsStar: { value: 0.0 },
          },
        })
      : null;
    return { matA: mA, matB: mB, atmoMatA: aA };
  }, [atmoA, colorA, colorB, seed]);

  useEffect(() => {
    return () => {
      matA.dispose();
      matB.dispose();
      atmoMatA?.dispose();
    };
  }, [atmoMatA, matA, matB]);

  const phaseA = (seed * 1.37) % (Math.PI * 2);
  const phaseB = (seed * 2.41 + 1.9) % (Math.PI * 2);
  // Pluto's Charon orbits closer & larger; Saturn's Titan orbits beyond its rings
  const distA = seed === 8 ? planetRadius * 2.0 : seed === 10 ? planetRadius * 2.72 : planetRadius * 2.05;
  const distB = seed === 10 ? planetRadius * 2.48 : planetRadius * 2.28;
  const radA = Math.max(0.30, planetRadius * scaleA);
  const radB = Math.max(0.22, planetRadius * scaleB);

  useFrame((_, delta) => {
    if (count <= 0) return;
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    if (groupA.current) groupA.current.rotation.y += dt * (0.20 + (seed % 4) * 0.03);
    if (groupB.current) groupB.current.rotation.y -= dt * (0.14 + (seed % 3) * 0.025);
  });

  if (count <= 0) return null;

  return (
    <>
      <group ref={groupA} rotation={[0.18, phaseA, 0.12]}>
        <group position={[distA, 0, 0]}>
          <mesh geometry={SHARED_MOON_GEO} material={matA} scale={radA} />
          {atmoMatA && <mesh geometry={SHARED_MOON_ATMO_GEO} material={atmoMatA} scale={radA} />}
        </group>
      </group>
      {count >= 2 && (
        <group ref={groupB} rotation={[-0.24, phaseB, -0.15]}>
          <mesh geometry={SHARED_MOON_GEO} material={matB} position={[distB, planetRadius * 0.05, 0]} scale={radB} />
        </group>
      )}
    </>
  );
}

interface ZodiacPlanetProps {
  sign: ZodiacSignDefinition;
  role: ArchetypeRole;
  detailedGraphics: boolean;
  chordState?: 'default' | 'four_lit' | 'four_dim' | 'twelve_lit' | 'outer_gap' | 'silence_dim';
}

export function ZodiacPlanet({ sign, role, detailedGraphics, chordState = 'default' }: ZodiacPlanetProps) {
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const cloudMeshRef = useRef<THREE.Mesh>(null);
  const scaleGroupRef = useRef<THREE.Group>(null);
  const tiltGroupRef = useRef<THREE.Group>(null);
  const focusBoostRef = useRef<number>(role ? 1.0 : 0.25);
  const scaleMultRef = useRef<number>(1.0);

  const focusedPlanetIndex = useUniverseStore((s) => s.focusedPlanetIndex);
  const hoveredPlanetIndex = useUniverseStore((s) => s.hoveredPlanetIndex);
  const nearbyPlanetIndex = useUniverseStore((s) => s.nearbyPlanetIndex);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const showFourSignGeometry = useUniverseStore((s) => s.showFourSignGeometry);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const hudHidden = useUniverseStore((s) => s.hudHidden);
  const cosmos = useUniverseStore((s) => s.cosmos);
  const focusPlanet = useUniverseStore((s) => s.focusPlanet);
  const setHoveredPlanet = useUniverseStore((s) => s.setHoveredPlanet);

  const isFocused = focusedPlanetIndex === sign.index;
  const isHovered = hoveredPlanetIndex === sign.index;
  const isNearby = nearbyPlanetIndex === sign.index;
  const isHighlighted = role !== null || isFocused || isHovered || isNearby;
  const targetScaleMult = cosmos.planetScale === 'grand' ? 1.18 : 1.0;

  const v = sign.visual;
  const r = v.radius;

  // Compute authentic world ring plane normal for Saturn & Uranus ring shadow projection
  const ringMeta = useMemo(() => {
    const e = new THREE.Euler(v.axialTilt, 0, v.axialRoll ?? v.axialTilt * 0.35);
    const ringNormal = new THREE.Vector3(0, 1, 0).applyEuler(e).normalize();
    if (v.ringStyle === 'saturnCassini') {
      return { normal: ringNormal, inner: r * 1.26, outer: r * 2.38 };
    }
    if (v.ringStyle === 'uranusVertical') {
      return { normal: ringNormal, inner: r * 1.46, outer: r * 1.94 };
    }
    return { normal: new THREE.Vector3(0, 1, 0), inner: 0, outer: 0 };
  }, [r, v.axialRoll, v.axialTilt, v.ringStyle]);

  const surfaceMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      defines: detailedGraphics ? {} : { BALANCED_RENDERING: 1 },
      vertexShader: PLANET_UBER_VERTEX,
      fragmentShader: PLANET_UBER_FRAGMENT,
      uniforms: {
        uTime: { value: sign.index * 1.7 },
        uBiomeId: { value: v.biomeId },
        uPatternMode: { value: v.patternMode },
        uSubMode: { value: v.subMode },
        uPrimaryColor: { value: new THREE.Color(v.primaryColor) },
        uSecondaryColor: { value: new THREE.Color(v.secondaryColor) },
        uAccentColor: { value: new THREE.Color(v.accentColor) },
        uRimColor: { value: new THREE.Color(v.rimColor) },
        uEmissiveStrength: { value: v.emissiveStrength },
        uIridescence: { value: v.iridescence },
        uNoiseScale: { value: v.noiseScale },
        uFlowSpeed: { value: v.flowSpeed },
        uFocusBoost: { value: 0.5 },
        uRingNormal: { value: ringMeta.normal.clone() },
        uRingInner: { value: ringMeta.inner },
        uRingOuter: { value: ringMeta.outer },
      },
    });
  }, [detailedGraphics, ringMeta, sign.index, v]);

  const cloudMaterial = useMemo(() => {
    if (!v.hasClouds) return null;
    return new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERTEX,
      fragmentShader: CLOUD_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: sign.index * 2.3 },
        uCloudColor: { value: new THREE.Color(v.cloudColor ?? '#FFFFFF') },
        uOpacity: { value: v.cloudOpacity ?? 0.35 },
        uSeed: { value: sign.index * 1.91 },
      },
    });
  }, [sign.index, v.cloudColor, v.cloudOpacity, v.hasClouds]);

  const atmoMaterial = useMemo(() => {
    const isAirless = v.biomeId === 2 || v.biomeId === 3 || v.biomeId === 5;
    return new THREE.ShaderMaterial({
      vertexShader: ATMO_VERTEX,
      fragmentShader: ATMO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uRimColor: { value: new THREE.Color(v.rimColor) },
        uIntensity: { value: isAirless ? 0.14 : 0.72 },
        uIsStar: { value: v.isStar ? 1.0 : 0.0 },
      },
    });
  }, [v.biomeId, v.isStar, v.rimColor]);

  const coronaTex = useMemo(() => (v.isStar ? createSolarCoronaSpriteTexture() : null), [v.isStar]);

  // Refined astronomical 3D callout labels (Sign · Consensus Planet)
  const badgeTexture = useMemo(() => {
    if (cosmos.labelMode === 'off') return null;

    if (showFourSignGeometry && role) {
      const roleLabel =
        role === 'exterior'
          ? 'Outward Style · +4 Steps'
          : role === 'core'
            ? 'Inner Engine · Birth'
            : 'Balance Scale · ±3 Steps';
      const accent =
        role === 'exterior' ? '#FFFFFF' : role === 'core' ? '#FFE46B' : '#C4B5FD';
      return {
        texture: createAstronomicalLabelTexture(sign.name, sign.rulingPlanet, roleLabel, accent, true),
        isRole: true,
      };
    }

    if (isHovered || isNearby || cosmos.labelMode === 'all') {
      const elInfo = ELEMENT_PLAIN[sign.element];
      const eyebrow = isNearby ? 'Press E · Enter World' : `${sign.element} · ${sign.modality}`;
      return {
        texture: createAstronomicalLabelTexture(
          sign.name,
          sign.rulingPlanet,
          eyebrow,
          isNearby ? '#FFE46B' : elInfo.color,
          isNearby || isHovered,
        ),
        isRole: isNearby,
      };
    }

    return null;
  }, [
    cosmos.labelMode,
    isHovered,
    isNearby,
    role,
    showFourSignGeometry,
    sign.element,
    sign.modality,
    sign.name,
    sign.rulingPlanet,
  ]);

  useEffect(() => {
    return () => {
      badgeTexture?.texture?.dispose();
    };
  }, [badgeTexture]);

  useEffect(() => {
    return () => {
      surfaceMaterial.dispose();
      cloudMaterial?.dispose();
      atmoMaterial.dispose();
      coronaTex?.dispose();
    };
  }, [atmoMaterial, cloudMaterial, coronaTex, surfaceMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const motionFactor = reducedMotion ? 0.2 : 1.0;

    const chordTarget =
      chordState === 'four_lit'
        ? 1.18
        : chordState === 'four_dim' || chordState === 'outer_gap' || chordState === 'silence_dim'
          ? 0.12
          : chordState === 'twelve_lit'
            ? 1.02
            : null;
    const targetBoost =
      isFocused || isHovered || isNearby
        ? 1.18
        : chordTarget !== null
          ? chordTarget
          : role !== null
            ? 0.92
            : 0.28;
    focusBoostRef.current = THREE.MathUtils.lerp(focusBoostRef.current, targetBoost, dt * 3.5);
    scaleMultRef.current = THREE.MathUtils.lerp(scaleMultRef.current, targetScaleMult, dt * 4.5);

    if (scaleGroupRef.current) {
      scaleGroupRef.current.scale.setScalar(scaleMultRef.current);
    }

    surfaceMaterial.uniforms.uTime.value += dt * motionFactor;
    surfaceMaterial.uniforms.uFocusBoost.value = focusBoostRef.current;
    surfaceMaterial.uniforms.uRingInner.value = ringMeta.inner * scaleMultRef.current;
    surfaceMaterial.uniforms.uRingOuter.value = ringMeta.outer * scaleMultRef.current;

    if (cloudMaterial) {
      cloudMaterial.uniforms.uTime.value += dt * motionFactor;
    }

    const isAirless = v.biomeId === 2 || v.biomeId === 3 || v.biomeId === 5;
    const baseAtmo = isAirless ? 0.10 : 0.44;
    const maxAtmo = isAirless ? 0.22 : 0.88;
    atmoMaterial.uniforms.uIntensity.value = THREE.MathUtils.lerp(baseAtmo, maxAtmo, focusBoostRef.current);

    if (planetMeshRef.current) {
      planetMeshRef.current.rotation.y += dt * v.rotationSpeed * motionFactor;
    }
    if (cloudMeshRef.current) {
      cloudMeshRef.current.rotation.y += dt * (v.cloudSpeed ?? v.rotationSpeed * 1.25) * motionFactor;
    }
  });

  return (
    <group position={sign.position} name={`planet-${sign.name.toLowerCase()}`}>
      <group ref={scaleGroupRef}>
        {/* Authentic axial obliquity container (including Uranus's 98° sideways roll) */}
        <group ref={tiltGroupRef} rotation={[v.axialTilt, 0, v.axialRoll ?? v.axialTilt * 0.35]}>
          {/* Photorealistic planet body */}
          <mesh
            ref={planetMeshRef}
            geometry={SHARED_SPHERE_GEO}
            material={surfaceMaterial}
            scale={r}
            onClick={(e) => {
              e.stopPropagation();
              focusPlanet(sign.index);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredPlanet(sign.index);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredPlanet(null);
              document.body.style.cursor = 'default';
            }}
          />

          {/* Separate raised 3D parallax cloud sphere on atmospheric planets */}
          {cloudMaterial && (
            <mesh
              ref={cloudMeshRef}
              geometry={SHARED_CLOUD_GEO}
              material={cloudMaterial}
              scale={r}
            />
          )}

          {/* Atmospheric Rayleigh / Solar chromosphere halo shell */}
          <mesh geometry={SHARED_ATMO_GEO} material={atmoMaterial} scale={r} />

          {/* Authentic Solar Corona Billboard ONLY for Leo · The Sun */}
          {v.isStar && coronaTex && (
            <sprite scale={[r * 4.4, r * 4.4, 1]}>
              <spriteMaterial
                map={coronaTex}
                transparent
                opacity={0.78}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          )}

          {/* Authentic Planetary Ring Systems (Saturn Cassini, Uranus vertical, Jupiter gossamer, Neptune arcs) */}
          {v.ringStyle === 'saturnCassini' && (
            <ShaderRing
              innerRadius={r * 1.26}
              outerRadius={r * 2.38}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.04}
              opacity={0.92}
              rotation={[Math.PI * 0.5, 0, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.025}
            />
          )}

          {v.ringStyle === 'uranusVertical' && (
            <ShaderRing
              innerRadius={r * 1.46}
              outerRadius={r * 1.94}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.05}
              opacity={0.44}
              rotation={[Math.PI * 0.5, 0, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.03}
            />
          )}

          {v.ringStyle === 'jupiterGossamer' && (
            <ShaderRing
              innerRadius={r * 1.32}
              outerRadius={r * 1.65}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.02}
              opacity={0.14}
              rotation={[Math.PI * 0.5, 0, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.02}
            />
          )}

          {v.ringStyle === 'neptuneArcs' && (
            <ShaderRing
              innerRadius={r * 1.44}
              outerRadius={r * 1.84}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.04}
              opacity={0.20}
              rotation={[Math.PI * 0.5, 0, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.025}
            />
          )}
        </group>

        {/* Natural orbiting moons (Phobos/Deimos, Charon, Io/Europa, Titan/Enceladus, Titania/Miranda, Triton) */}
        <OrbitingMoons
          count={v.moonCount}
          planetRadius={r}
          colorA={v.moonColorA}
          colorB={v.moonColorB}
          scaleA={v.moonScaleA}
          scaleB={v.moonScaleB}
          atmoA={v.moonAtmoA}
          seed={sign.index + 1}
        />
      </group>

      {/* Clean astronomical callout pill (shown in Whole Map overview & distant planets, hidden up close in flight/atelier!) */}
      {badgeTexture?.texture && !hudHidden && !isFocused && !arrivalOpen && cameraMode === 'overview' && (
        <sprite
          position={[0, r * targetScaleMult + (badgeTexture.isRole ? 5.6 : 4.6) * SYSTEM_SCALE, 0]}
          scale={
            badgeTexture.isRole
              ? [17.6 * SYSTEM_SCALE, 4.4 * SYSTEM_SCALE, 1]
              : [14.0 * SYSTEM_SCALE, 3.5 * SYSTEM_SCALE, 1]
          }
        >
          <spriteMaterial
            map={badgeTexture.texture}
            transparent
            depthTest={false}
            depthWrite={false}
            opacity={badgeTexture.isRole ? (isHighlighted ? 0.94 : 0.80) : 0.72}
          />
        </sprite>
      )}
    </group>
  );
}
