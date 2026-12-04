import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ELEMENT_PLAIN } from '../../framework/cosmosConfig';
import type { ZodiacSignDefinition } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { PLANET_UBER_FRAGMENT, PLANET_UBER_VERTEX } from '../shaders/planetUberShader';
import { RING_FRAGMENT, RING_VERTEX } from '../shaders/ringShader';

export type ArchetypeRole = 'exterior' | 'core' | 'internal' | null;

// Shared unit geometries across all 12 worlds (Safeguard #18 — GPU VRAM hygiene)
const SHARED_SPHERE_GEO = new THREE.SphereGeometry(1, 56, 56);
const SHARED_ATMO_GEO = new THREE.SphereGeometry(1.062, 36, 36);
const SHARED_MOON_GEO = new THREE.SphereGeometry(1, 24, 24);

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
    // BackSide outer atmosphere: softly peaks along planetary horizon, fades smoothly to zero at outer rim
    float ndotv = clamp(-dot(N, V), 0.0, 1.0);
    float halo = pow(ndotv, 3.1) * smoothstep(0.0, 0.42, ndotv);
    // Physically gate Rayleigh limb glow by Central Star (0,0,0) sunlight so night limb stays authentic deep black!
    vec3 sunDir = normalize(mix(normalize(-vWorldPos + vec3(0.001, 0.06, 0.001)), normalize(vec3(0.45, 0.32, 0.55)), 0.14));
    float daySide = mix(smoothstep(-0.32, 0.42, dot(N, sunDir)), 1.0, uIsStar);
    float twilight = exp(-pow((dot(N, sunDir) + 0.05) * 4.0, 2.0)) * (1.0 - uIsStar);
    vec3 col = mix(uRimColor, vec3(1.0, 0.62, 0.34), twilight * 0.45);
    gl_FragColor = vec4(col * 1.15, halo * uIntensity * (0.04 + 0.72 * daySide));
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
    vec3 sp = P * 4.6 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9);
    float maria = vnoise(sp * 0.72) * 0.65 + vnoise(sp * 1.9) * 0.35;
    float crater = abs(vnoise(sp * 3.4) - 0.5) * 2.0;
    float rim = smoothstep(0.18, 0.36, crater) * (1.0 - smoothstep(0.36, 0.55, crater));
    // Cratered regolith bump perturbation
    vec3 upRef = abs(N0.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, N0));
    vec3 B = cross(N0, T);
    float h0 = vnoise(sp * 3.2);
    float hx = vnoise((P + T * 0.04) * 4.6 * 3.2 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9));
    float hy = vnoise((P + B * 0.04) * 4.6 * 3.2 + vec3(uSeed * 2.1, -uSeed * 1.4, uSeed * 0.9));
    vec3 N = normalize(N0 - (T * (hx - h0) + B * (hy - h0)) * 0.55);

    // True directional sunlight from Central Star (0,0,0) giving every moon a sharp crescent shadow
    vec3 sunDir = normalize(mix(normalize(-vWorldPos + vec3(0.001, 0.06, 0.001)), normalize(vec3(0.45, 0.32, 0.55)), 0.14));
    float diff = max(0.0, dot(N, sunDir)) * smoothstep(-0.14, 0.16, dot(N0, sunDir));

    vec3 regolith = uColor * mix(0.56, 1.12, maria) + vec3(0.12) * rim;
    vec3 lit = regolith * (0.032 + diff * 1.38 * vec3(1.0, 0.96, 0.90));
    gl_FragColor = vec4(lit, 1.0);
  }
`;

/** Creates a crisp high-DPI canvas sprite texture for active 4-sign role labels */
function createRoleBadgeTexture(signName: string, glyph: string, roleLabel: string, accentHex: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 152;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const rx = 22;
  const x = 24;
  const y = 20;
  const w = canvas.width - 48;
  const h = 110;
  ctx.fillStyle = 'rgba(7, 10, 22, 0.84)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rx);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(roleLabel.toUpperCase(), canvas.width / 2, 58);

  ctx.fillStyle = '#F7F9FF';
  ctx.font = '600 35px "Space Grotesk", sans-serif';
  ctx.fillText(`${glyph}  ${signName}`, canvas.width / 2, 104);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Creates a subtle compact world pill when Label Mode = 'All 12 Worlds' */
function createMiniWorldLabelTexture(
  signName: string,
  glyph: string,
  elementTag: string,
  accentHex: string,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 116;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(7, 10, 22, 0.72)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(24, 16, canvas.width - 48, 84, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F5F7FF';
  ctx.font = '600 28px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${glyph}  ${signName}`, canvas.width / 2, 54);

  ctx.fillStyle = accentHex;
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(elementTag.toUpperCase(), canvas.width / 2, 82);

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
  spinSpeed = 0.08,
}: RingMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 96, 2);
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

/** Photorealistic cratered rocky & icy orbiting moons with Central-Star crescent shadows */
function OrbitingMoons({
  count,
  planetRadius,
  colorA,
  colorB,
  seed,
}: {
  count: number;
  planetRadius: number;
  colorA: string;
  colorB: string;
  seed: number;
}) {
  const groupA = useRef<THREE.Group>(null);
  const groupB = useRef<THREE.Group>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const { matA, matB } = useMemo(() => {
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
    return { matA: mA, matB: mB };
  }, [colorA, colorB, seed]);

  useEffect(() => {
    return () => {
      matA.dispose();
      matB.dispose();
    };
  }, [matA, matB]);

  const phaseA = (seed * 1.37) % (Math.PI * 2);
  const phaseB = (seed * 2.41 + 1.9) % (Math.PI * 2);
  const distA = planetRadius * 2.18;
  const distB = planetRadius * 2.76;
  const radA = Math.max(0.46, planetRadius * 0.135);
  const radB = Math.max(0.32, planetRadius * 0.095);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    if (groupA.current) groupA.current.rotation.y += dt * (0.24 + (seed % 4) * 0.035);
    if (groupB.current) groupB.current.rotation.y -= dt * (0.16 + (seed % 3) * 0.03);
  });

  return (
    <>
      <group ref={groupA} rotation={[0.24, phaseA, 0.16]}>
        <mesh geometry={SHARED_MOON_GEO} material={matA} position={[distA, 0, 0]} scale={radA} />
      </group>
      {count >= 2 && (
        <group ref={groupB} rotation={[-0.30, phaseB, -0.20]}>
          <mesh geometry={SHARED_MOON_GEO} material={matB} position={[distB, 0.35, 0]} scale={radB} />
        </group>
      )}
    </>
  );
}

interface ZodiacPlanetProps {
  sign: ZodiacSignDefinition;
  role: ArchetypeRole;
}

export function ZodiacPlanet({ sign, role }: ZodiacPlanetProps) {
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const scaleGroupRef = useRef<THREE.Group>(null);
  const relayGroupRef = useRef<THREE.Group>(null);
  const focusBoostRef = useRef<number>(role ? 1.0 : 0.2);
  const scaleMultRef = useRef<number>(1.0);

  const focusedPlanetIndex = useUniverseStore((s) => s.focusedPlanetIndex);
  const hoveredPlanetIndex = useUniverseStore((s) => s.hoveredPlanetIndex);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const showFourSignGeometry = useUniverseStore((s) => s.showFourSignGeometry);
  const arrivalOpen = useUniverseStore((s) => s.arrivalOpen);
  const cosmos = useUniverseStore((s) => s.cosmos);
  const focusPlanet = useUniverseStore((s) => s.focusPlanet);
  const setHoveredPlanet = useUniverseStore((s) => s.setHoveredPlanet);

  const isFocused = focusedPlanetIndex === sign.index;
  const isHovered = hoveredPlanetIndex === sign.index;
  const isHighlighted = role !== null || isFocused || isHovered;
  const targetScaleMult = cosmos.planetScale === 'grand' ? 1.24 : 1.0;

  const { v } = useMemo(() => ({ v: sign.visual }), [sign.visual]);

  // 12-Biome Parameterized Uber-Shader instance
  const surfaceMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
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
      },
    });
  }, [sign.index, v]);

  const atmoMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: ATMO_VERTEX,
      fragmentShader: ATMO_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uRimColor: { value: new THREE.Color(v.rimColor) },
        uIntensity: { value: 0.65 },
        uIsStar: { value: v.biomeId === 4 ? 1.0 : 0.0 },
      },
    });
  }, [v.biomeId, v.rimColor]);

  // Beginner-friendly 3D sprite label honoring cosmos.labelMode ('roles' | 'all' | 'off')
  const badgeTexture = useMemo(() => {
    if (cosmos.labelMode === 'off') return null;

    if (showFourSignGeometry && role) {
      const roleLabel =
        role === 'exterior'
          ? 'Outer Style · +4 Steps'
          : role === 'core'
            ? 'Inner Engine · Birth'
            : 'Inner Balance · ±3 Steps';
      const accent =
        role === 'exterior' ? '#FFFFFF' : role === 'core' ? '#FFE46B' : '#C4B5FD';
      return {
        texture: createRoleBadgeTexture(sign.name, sign.glyph, roleLabel, accent),
        isRole: true,
      };
    }

    if (cosmos.labelMode === 'all') {
      const elInfo = ELEMENT_PLAIN[sign.element];
      return {
        texture: createMiniWorldLabelTexture(
          sign.name,
          sign.glyph,
          `${sign.element} · ${elInfo.shortTag}`,
          elInfo.color,
        ),
        isRole: false,
      };
    }

    return null;
  }, [cosmos.labelMode, role, showFourSignGeometry, sign.element, sign.glyph, sign.name]);

  useEffect(() => {
    return () => {
      badgeTexture?.texture?.dispose();
    };
  }, [badgeTexture]);

  useEffect(() => {
    return () => {
      surfaceMaterial.dispose();
      atmoMaterial.dispose();
    };
  }, [atmoMaterial, surfaceMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const motionFactor = reducedMotion ? 0.2 : 1.0;

    // Active-Focus Chromatic Spotlight interpolation
    const targetBoost = isFocused || isHovered ? 1.15 : role !== null ? 0.96 : 0.24;
    focusBoostRef.current = THREE.MathUtils.lerp(focusBoostRef.current, targetBoost, dt * 3.5);
    scaleMultRef.current = THREE.MathUtils.lerp(scaleMultRef.current, targetScaleMult, dt * 4.5);

    if (scaleGroupRef.current) {
      scaleGroupRef.current.scale.setScalar(scaleMultRef.current);
    }

    surfaceMaterial.uniforms.uTime.value += dt * motionFactor;
    surfaceMaterial.uniforms.uFocusBoost.value = focusBoostRef.current;
    atmoMaterial.uniforms.uIntensity.value = THREE.MathUtils.lerp(0.38, 0.86, focusBoostRef.current);

    if (planetMeshRef.current) {
      planetMeshRef.current.rotation.y += dt * v.rotationSpeed * motionFactor;
    }
    if (relayGroupRef.current) {
      relayGroupRef.current.rotation.y -= dt * 0.22 * motionFactor;
      relayGroupRef.current.rotation.x += dt * 0.14 * motionFactor;
    }
  });

  const r = v.radius;

  return (
    <group position={sign.position} name={`planet-${sign.name.toLowerCase()}`}>
      <group ref={scaleGroupRef}>
        {/* Axial tilt container */}
        <group rotation={[v.axialTilt, 0, v.axialTilt * 0.45]}>
          {/* Sculptural planet sphere */}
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

          {/* Atmospheric Fresnel halo shell */}
          <mesh geometry={SHARED_ATMO_GEO} material={atmoMaterial} scale={r} />

          {/* Bespoke sculptural planetary rings with Cassini gap & planet shadow */}
          {v.ringStyle === 'twinGlass' && (
            <>
              <ShaderRing
                innerRadius={r * 1.38}
                outerRadius={r * 1.94}
                primaryColor={v.ringPrimary}
                secondaryColor={v.ringSecondary}
                iridescence={0.92}
                opacity={0.80}
                rotation={[Math.PI * 0.42, 0.28, 0]}
                planetPos={sign.position}
                planetRadius={r}
                scaleMultRef={scaleMultRef}
                focusBoostRef={focusBoostRef}
                spinSpeed={0.12}
              />
              <ShaderRing
                innerRadius={r * 1.48}
                outerRadius={r * 1.84}
                primaryColor={v.ringSecondary}
                secondaryColor={v.accentColor}
                iridescence={0.82}
                opacity={0.58}
                rotation={[Math.PI * 0.58, -0.32, 0.15]}
                planetPos={sign.position}
                planetRadius={r}
                scaleMultRef={scaleMultRef}
                focusBoostRef={focusBoostRef}
                spinSpeed={-0.1}
              />
            </>
          )}

          {v.ringStyle === 'crystalWide' && (
            <ShaderRing
              innerRadius={r * 1.28}
              outerRadius={r * 2.38}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.08}
              opacity={0.86}
              rotation={[Math.PI * 0.44, 0.16, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.04}
            />
          )}

          {v.ringStyle === 'brassStepped' && (
            <ShaderRing
              innerRadius={r * 1.32}
              outerRadius={r * 1.88}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.06}
              opacity={0.56}
              rotation={[Math.PI * 0.46, 0.14, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.03}
            />
          )}

          {v.ringStyle === 'relayMulti' && (
            <ShaderRing
              innerRadius={r * 1.48}
              outerRadius={r * 1.92}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.05}
              opacity={0.38}
              rotation={[Math.PI * 0.32, 0.24, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.05}
            />
          )}

          {v.ringStyle === 'solarCorona' && (
            <ShaderRing
              innerRadius={r * 1.26}
              outerRadius={r * 2.02}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.05}
              opacity={0.52}
              rotation={[Math.PI * 0.45, -0.18, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.04}
            />
          )}

          {v.ringStyle === 'tideHalo' && (
            <ShaderRing
              innerRadius={r * 1.44}
              outerRadius={r * 1.86}
              primaryColor={v.ringPrimary}
              secondaryColor={v.ringSecondary}
              iridescence={0.08}
              opacity={0.30}
              rotation={[Math.PI * 0.46, 0.28, 0]}
              planetPos={sign.position}
              planetRadius={r}
              scaleMultRef={scaleMultRef}
              focusBoostRef={focusBoostRef}
              spinSpeed={0.03}
            />
          )}
        </group>

        {/* Natural orbiting moons giving every planet living scale & parallax */}
        <OrbitingMoons
          count={v.moonCount}
          planetRadius={r}
          colorA={v.moonColorA}
          colorB={v.moonColorB}
          seed={sign.index + 1}
        />
      </group>

      {/* Lightweight 3D sprite badges honoring cosmos.labelMode ('roles' | 'all' | 'off'), hidden on Welcome */}
      {badgeTexture?.texture && !isFocused && !arrivalOpen && (
        <sprite
          position={[0, r * targetScaleMult + (badgeTexture.isRole ? 4.8 : 3.9), 0]}
          scale={badgeTexture.isRole ? [15.4, 4.2, 1] : [11.6, 3.05, 1]}
        >
          <spriteMaterial
            map={badgeTexture.texture}
            transparent
            depthTest={false}
            depthWrite={false}
            opacity={badgeTexture.isRole ? (isHighlighted ? 0.96 : 0.84) : 0.78}
          />
        </sprite>
      )}
    </group>
  );
}
