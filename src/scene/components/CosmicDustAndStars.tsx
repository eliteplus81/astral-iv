import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SYSTEM_SCALE } from '../../config/app';
import { ELEMENT_PALETTES, ZODIAC_SIGNS, type ZodiacElement } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';

const STARFIELD_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vBright;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDistScale;

  void main() {
    vColor = aColor;
    vTwinkle = 0.86 + 0.14 * sin(uTime * 1.4 + aPhase);
    vBright = smoothstep(2.0, 3.6, aSize);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp((aSize * uPixelRatio * 185.0 * uDistScale) / max(1.0, -mvPos.z), 1.0, 6.2);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STARFIELD_FRAGMENT = /* glsl */ `
  precision mediump float;

  varying vec3 vColor;
  varying float vTwinkle;
  varying float vBright;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    // Razor-sharp photographic star pinpoint core + subtle optical airy halo on bright stars
    float pinpoint = exp(-d * d * 36.0);
    float halo = exp(-d * d * 7.5) * (0.22 + vBright * 0.34);
    // Faint optical diffraction crosshairs strictly on the brightest beacon stars
    float spike = (exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 5.5) + exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 5.5)) * vBright * 0.32;
    float lum = (pinpoint + halo + spike) * vTwinkle;
    gl_FragColor = vec4(vColor * (1.0 + pinpoint * 0.65), clamp(lum, 0.0, 1.0));
  }
`;

/**
 * Infinite-Wrapping Local Parallax Micro-Dust Volume (Blueprint Safeguard #11)
 * Wraps seamlessly around the active camera so flight & camera glides always
 * deliver visceral spatial depth and speed perception.
 */
const LOCAL_DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vFade;

  uniform vec3 uCamPos;
  uniform float uBoxSize;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    float halfBox = uBoxSize * 0.5;
    vec3 drift = vec3(
      sin(uTime * 0.12 + position.y * 0.1) * 1.1,
      cos(uTime * 0.09 + position.x * 0.1) * 0.9,
      sin(uTime * 0.10 + position.z * 0.1) * 1.1
    );
    vec3 wrapped = mod(position + drift - uCamPos + halfBox, uBoxSize) - halfBox;
    vec3 worldPos = uCamPos + wrapped;

    float edgeDist = max(max(abs(wrapped.x), abs(wrapped.y)), abs(wrapped.z)) / halfBox;
    vFade = (1.0 - smoothstep(0.65, 1.0, edgeDist)) * 0.42;
    vColor = aColor;

    vec4 mvPos = viewMatrix * vec4(worldPos, 1.0);
    float depth = max(2.0, -mvPos.z);
    gl_PointSize = clamp((aSize * uPixelRatio * 68.0) / depth, 1.0, 4.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LOCAL_DUST_FRAGMENT = /* glsl */ `
  precision mediump float;

  varying vec3 vColor;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = exp(-d * d * 18.0) * vFade;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function CosmicDustAndStars() {
  const { camera } = useThree();
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const showElementalArms = useUniverseStore((s) => s.cosmos.showElementalArms);

  const starCount = qualityTier === 'ultra' ? 6200 : 3600;
  const localDustCount = qualityTier === 'ultra' ? 520 : 300;
  const boxSize = 150;

  // 1. Deep Astronomical Spectral Starfield (O/B/A/F/G/K/M) with Milky Way Galactic Band clustering
  const deepStars = useMemo(() => {
    const rand = seeded(4207);
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);

    // Authentic blackbody stellar spectral classes (O/B blue-white -> A diamond -> F ivory -> G solar -> K amber -> M deep orange)
    const palette = [
      new THREE.Color('#A8C4FF'),
      new THREE.Color('#DCE8FF'),
      new THREE.Color('#F8FAFF'),
      new THREE.Color('#FFF4E0'),
      new THREE.Color('#FFD9A8'),
      new THREE.Color('#FFB278'),
    ];

    // Basis vectors matching steeply inclined diagonal Milky Way galactic plane in nebulaSkybox.ts
    const galNormal = new THREE.Vector3(0.56, 0.62, -0.55).normalize();
    const galTangentA = new THREE.Vector3(1, 0, 0).cross(galNormal).normalize();
    const galTangentB = galNormal.clone().cross(galTangentA).normalize();
    const dir = new THREE.Vector3();

    for (let i = 0; i < starCount; i++) {
      const r = 8500 + Math.pow(rand(), 0.72) * 14000;
      const inMilkyWay = rand() < 0.44;

      if (inMilkyWay) {
        const az = rand() * Math.PI * 2;
        const lat = (rand() + rand() - 1.0) * 0.20;
        dir
          .copy(galTangentA)
          .multiplyScalar(Math.cos(az) * Math.cos(lat))
          .addScaledVector(galTangentB, Math.sin(az) * Math.cos(lat))
          .addScaledVector(galNormal, Math.sin(lat))
          .normalize();
      } else {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        dir.set(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      }

      positions[i * 3] = dir.x * r;
      positions[i * 3 + 1] = dir.y * r;
      positions[i * 3 + 2] = dir.z * r;

      const c = palette[Math.floor(rand() * palette.length)];
      // True astronomical magnitude power-law: many crisp faint pinpoints, rare bright beacon stars
      const magRoll = rand();
      const isBeacon = magRoll > 0.965;
      const brightness = isBeacon ? 1.15 + rand() * 0.35 : 0.42 + Math.pow(rand(), 1.6) * 0.72;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;

      sizes[i] = isBeacon ? 2.8 + rand() * 1.6 : 0.65 + Math.pow(rand(), 1.8) * 1.45;
      phases[i] = rand() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX,
      fragmentShader: STARFIELD_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uDistScale: { value: 24.0 },
      },
    });

    return { geometry, material };
  }, [starCount]);

  // 2. Infinite-Wrapping Local Parallax Space-Dust Volume (Balanced Polychromatic Starlight)
  const localDust = useMemo(() => {
    const rand = seeded(8891);
    const positions = new Float32Array(localDustCount * 3);
    const colors = new Float32Array(localDustCount * 3);
    const sizes = new Float32Array(localDustCount);

    const palette = [
      new THREE.Color('#FFE49E'),
      new THREE.Color('#7DD3FC'),
      new THREE.Color('#F9A8D4'),
      new THREE.Color('#C4B5FD'),
      new THREE.Color('#6EE7B7'),
    ];

    for (let i = 0; i < localDustCount; i++) {
      positions[i * 3] = (rand() - 0.5) * boxSize;
      positions[i * 3 + 1] = (rand() - 0.5) * boxSize;
      positions[i * 3 + 2] = (rand() - 0.5) * boxSize;

      const c = palette[Math.floor(rand() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 0.7 + rand() * 1.5;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: LOCAL_DUST_VERTEX,
      fragmentShader: LOCAL_DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uCamPos: { value: new THREE.Vector3() },
        uBoxSize: { value: boxSize },
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
      },
    });

    return { geometry, material };
  }, [localDustCount]);

  // 3. Four Elemental Stardust Streams sweeping across the zodiac ring
  const elementalStreams = useMemo(() => {
    const rand = seeded(9931);
    const perElement = qualityTier === 'ultra' ? 300 : 180;
    const total = perElement * 4;
    const positions = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const phases = new Float32Array(total);

    const elements: ZodiacElement[] = ['Fire', 'Earth', 'Air', 'Water'];
    let write = 0;

    elements.forEach((el, elIdx) => {
      const signIndices = [elIdx, elIdx + 4, elIdx + 8];
      const curvePts = signIndices.map((idx) => new THREE.Vector3(...ZODIAC_SIGNS[idx].position));
      const curve = new THREE.CatmullRomCurve3(curvePts, true, 'catmullrom', 0.6);
      const cA = new THREE.Color(ELEMENT_PALETTES[el].primary);
      const cB = new THREE.Color(ELEMENT_PALETTES[el].secondary);
      const temp = new THREE.Color();

      for (let i = 0; i < perElement; i++) {
        const u = rand();
        const pt = curve.getPoint(u);
        const scatter = (4.2 + rand() * 13.5) * SYSTEM_SCALE;
        positions[write * 3] = pt.x + (rand() - 0.5) * scatter;
        positions[write * 3 + 1] = pt.y + (rand() - 0.5) * scatter * 0.65;
        positions[write * 3 + 2] = pt.z + (rand() - 0.5) * scatter;

        temp.copy(cA).lerp(cB, rand());
        colors[write * 3] = temp.r * 0.86;
        colors[write * 3 + 1] = temp.g * 0.86;
        colors[write * 3 + 2] = temp.b * 0.86;
        sizes[write] = 1.15 + rand() * 2.25;
        phases[write] = rand() * Math.PI * 2;
        write++;
      }
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERTEX,
      fragmentShader: STARFIELD_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uDistScale: { value: 14.0 },
      },
    });

    return { geometry, material };
  }, [qualityTier]);

  useEffect(() => {
    return () => {
      deepStars.geometry.dispose();
      deepStars.material.dispose();
      localDust.geometry.dispose();
      localDust.material.dispose();
      elementalStreams.geometry.dispose();
      elementalStreams.material.dispose();
    };
  }, [deepStars, elementalStreams, localDust]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    deepStars.material.uniforms.uTime.value += dt;
    localDust.material.uniforms.uTime.value += dt;
    (localDust.material.uniforms.uCamPos.value as THREE.Vector3).copy(camera.position);
    elementalStreams.material.uniforms.uTime.value += dt * 0.7;
  });

  return (
    <group name="cosmic-dust-and-stars">
      <points geometry={deepStars.geometry} material={deepStars.material} frustumCulled={false} />
      <points geometry={localDust.geometry} material={localDust.material} frustumCulled={false} />
      {showElementalArms && (
        <points geometry={elementalStreams.geometry} material={elementalStreams.material} />
      )}
    </group>
  );
}
