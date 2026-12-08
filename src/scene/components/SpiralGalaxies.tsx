import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ELEMENT_PALETTES, type ZodiacElement } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';

/**
 * Photorealistic Hubble / JWST Spiral Galaxy Disk Shader
 * - Warm golden-ivory unresolved stellar bulge
 * - Turbulent multi-arm logarithmic spiral structure with genuine physical dark dust absorption lanes
 *   (rendered with NormalBlending so dark brown-black interstellar dust actually occludes background!)
 * - Delicate H-II star-forming knots & element-harmonized outer blue-white star arms
 */
const GALAXY_DISK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GALAXY_DISK_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uCoreColor;
  uniform vec3 uArmColor;
  uniform vec3 uKnotColor;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.54;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.15 + vec2(3.1, -1.7);
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float logR = log(max(0.024, r));

    // Organic turbulent distortion along logarithmic spiral coordinates
    float nMacro = fbm3(p * 3.6 + vec2(uSeed * 2.3, -uSeed * 1.7));
    float nFine = fbm3(p * 10.5 + vec2(nMacro * 1.5, -nMacro * 1.3) + vec2(uSeed));

    // Authentic 2-major + 2-minor logarithmic spiral arms (Andromeda M31 / Whirlpool M51 structure)
    float spiralPhase = ang * 2.0 - logR * 3.8 + (nMacro - 0.5) * 1.75;
    float majorArms = pow(0.5 + 0.5 * cos(spiralPhase), 2.2);
    float minorArms = pow(0.5 + 0.5 * cos(spiralPhase * 2.0 + 1.4 + nFine * 1.1), 2.8) * 0.42;
    float armDensity = clamp(majorArms + minorArms, 0.0, 1.0);

    // Dark brown-black interstellar dust absorption lanes winding tightly inside the spiral edge!
    float dustPhase = ang * 2.0 - logR * 3.8 - 0.55 + (nMacro - 0.5) * 2.0;
    float dustLane = pow(0.5 + 0.5 * cos(dustPhase), 3.8) * smoothstep(0.07, 0.24, r) * (1.0 - smoothstep(0.62, 0.92, r));
    float dustClump = smoothstep(0.28, 0.78, nFine);
    float dustStrength = dustLane * dustClump;
    float absorption = 1.0 - dustStrength * 0.88;

    // Luminous elliptical galactic bulge + extended starry spiral disk + soft outer feather
    float bulge = exp(-r * 8.8) * 1.48 + exp(-r * 3.6) * 0.34;
    float disk = exp(-r * 2.25) * smoothstep(1.0, 0.30, r) * (0.14 + 0.86 * armDensity) * (0.48 + 0.78 * nFine);
    // Tiny luminous H-II star-forming knots embedded inside the bright spiral arms
    float knots = pow(smoothstep(0.60, 0.90, fbm3(p * 19.0 + vec2(uSeed * 5.1))), 2.2) * majorArms * smoothstep(0.14, 0.30, r) * (1.0 - smoothstep(0.62, 0.90, r));

    vec3 warmBulge = mix(uCoreColor, vec3(1.0, 0.89, 0.70), 0.68);
    vec3 outerArms = mix(vec3(0.72, 0.84, 1.0), uArmColor, 0.44);
    vec3 col = warmBulge * bulge + outerArms * disk * absorption * 0.82 + uKnotColor * knots * 1.25;

    // Warm dark-sienna dust-lane rim scattering (authentic Hubble M31/M51 dust-lane silhouette!)
    vec3 darkDustCol = vec3(0.04, 0.018, 0.010);
    col = mix(col, darkDustCol, dustStrength * smoothstep(0.08, 0.24, r) * 0.68);
    col += vec3(0.32, 0.14, 0.06) * dustStrength * exp(-r * 2.4) * 0.16;

    // Feather smoothly to zero well before quad edge (zero box artifacts!)
    float edgeMask = smoothstep(1.0, 0.46, r);
    float alpha = clamp((bulge * 0.62 + disk * 0.48 + dustStrength * 0.24 + knots * 0.34) * edgeMask * 0.52, 0.0, 0.58);
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(col * 0.72, alpha);
  }
`;

/** Ultra-fine pinprick foreground cluster stars embedded around each distant spiral galaxy */
const CLUSTER_STAR_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  varying vec3 vColor;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPos.z);
    gl_PointSize = clamp((aScale * uPixelRatio * 3400.0) / dist, 1.0, 3.6);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CLUSTER_STAR_FRAGMENT = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = pow(1.0 - d * 2.0, 3.6);
    gl_FragColor = vec4(vColor, core * 0.84);
  }
`;

const ELEMENTS: readonly ZodiacElement[] = ['Fire', 'Earth', 'Air', 'Water'];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SingleGalaxyProps {
  element: ZodiacElement;
  seed: number;
  starCount: number;
}

function ElementalSpiralGalaxy({ element, seed, starCount }: SingleGalaxyProps) {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const palette = ELEMENT_PALETTES[element];

  const { diskMat, starGeo, starMat } = useMemo(() => {
    const dMat = new THREE.ShaderMaterial({
      vertexShader: GALAXY_DISK_VERTEX,
      fragmentShader: GALAXY_DISK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: (seed % 100) * 0.37 },
        uCoreColor: { value: new THREE.Color('#FFF0D2') },
        uArmColor: { value: new THREE.Color(palette.primary) },
        uKnotColor: { value: new THREE.Color(palette.secondary) },
      },
    });

    const rand = mulberry32(seed);
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const scales = new Float32Array(starCount);
    const cArm = new THREE.Color(palette.primary).lerp(new THREE.Color('#DCEBFF'), 0.62);
    const cCore = new THREE.Color('#FFF4DC');
    const tmp = new THREE.Color();

    const radius = 2150;
    for (let i = 0; i < starCount; i++) {
      const rNorm = Math.pow(rand(), 1.65);
      const r = rNorm * radius;
      const arm = (i % 2) * Math.PI;
      const twist = Math.log(Math.max(0.05, rNorm)) * 3.8;
      const jitter = (rand() - 0.5) * (0.24 + rNorm * 0.85) * 350;
      const ang = arm + twist;
      positions[i * 3] = Math.cos(ang) * r + jitter;
      positions[i * 3 + 1] = (rand() - 0.5) * (1.0 - rNorm * 0.6) * 110;
      positions[i * 3 + 2] = Math.sin(ang) * r + jitter;

      tmp.copy(cCore).lerp(cArm, Math.min(1, rNorm * 1.4));
      const b = 0.55 + rand() * 0.65;
      colors[i * 3] = tmp.r * b;
      colors[i * 3 + 1] = tmp.g * b;
      colors[i * 3 + 2] = tmp.b * b;
      scales[i] = rand() < 0.08 ? 2.1 + rand() * 1.4 : 0.65 + rand() * 0.95;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    sGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

    const sMat = new THREE.ShaderMaterial({
      vertexShader: CLUSTER_STAR_VERTEX,
      fragmentShader: CLUSTER_STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      },
    });

    return { diskMat: dMat, starGeo: sGeo, starMat: sMat };
  }, [palette.primary, palette.secondary, seed, starCount]);

  useEffect(() => {
    return () => {
      diskMat.dispose();
      starGeo.dispose();
      starMat.dispose();
    };
  }, [diskMat, starGeo, starMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = reducedMotion ? 0.004 : 0.015;
    diskMat.uniforms.uTime.value += dt;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * speed;
    }
  });

  const deepPos: [number, number, number] = [
    palette.galaxyPosition[0] * 56,
    palette.galaxyPosition[1] * 45 + 1400,
    palette.galaxyPosition[2] * 56,
  ];

  return (
    <group
      ref={groupRef}
      position={deepPos}
      rotation={palette.galaxyRotation}
      name={`spiral-galaxy-${element.toLowerCase()}`}
    >
      {/* Distant deep-field Hubble spiral galaxy disk (subtle scale in deep background) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={diskMat}>
        <planeGeometry args={[3850, 3850, 1, 1]} />
      </mesh>
      {/* Ultra-fine pinprick foreground resolved cluster stars */}
      <points geometry={starGeo} material={starMat} />
    </group>
  );
}

export function SpiralGalaxies() {
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const showElementalArms = useUniverseStore((s) => s.cosmos.showElementalArms);
  const starCount = qualityTier === 'ultra' ? 380 : 220;

  if (!showElementalArms) return null;

  return (
    <group name="four-elemental-galaxies">
      {ELEMENTS.map((el, idx) => (
        <ElementalSpiralGalaxy
          key={el}
          element={el}
          seed={1100 + idx * 337}
          starCount={starCount}
        />
      ))}
    </group>
  );
}
