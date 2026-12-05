import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ZODIAC_SIGNS } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { PLANETARY_REALMS, samplePlanetTerrainHeight } from './planetaryTerrain';

const SKY_DOME_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_DOME_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vDir;

  uniform float uTime;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uNadir;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunSize;
  uniform float uStarVis;
  uniform float uCloudStrength;
  uniform float uIsSolar;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i), hash31(i+vec3(1,0,0)), f.x), mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x), mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }
  float fbm(vec3 p) {
    float v = 0.54 * vnoise(p);
    p = p * 2.18 + vec3(4.2, -3.1, 2.7);
    v += 0.28 * vnoise(p);
    p = p * 2.15 + vec3(-3.7, 5.4, 1.9);
    return v + 0.18 * vnoise(p);
  }

  void main() {
    vec3 d = normalize(vDir);
    float y = d.y;

    // Physically plausible atmospheric sky gradient
    vec3 sky = y >= 0.0
      ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.52))
      : mix(uHorizon, uNadir, pow(clamp(-y, 0.0, 1.0), 0.45));

    // Mie forward scattering aureole + crisp solar disk
    float sunDot = dot(d, normalize(uSunDir));
    float ang = acos(clamp(sunDot, -1.0, 1.0));
    float sunDisk = smoothstep(uSunSize * 1.15, uSunSize * 0.72, ang);
    float sunCorona = exp(-ang * mix(8.5, 3.2, clamp(uSunSize * 10.0, 0.0, 1.0))) * 0.85;
    float mieHorizon = pow(max(0.0, sunDot), 5.0) * exp(-abs(y) * 5.0) * 0.45;
    sky += uSunColor * (sunDisk * 2.4 + sunCorona * 0.65 + mieHorizon);

    // High-altitude drifting clouds / sulfuric veil / supersonic cirrus
    if (uCloudStrength > 0.01 && y > -0.05) {
      vec3 cp = vec3(d.x / (max(0.14, y + 0.12)) * 1.8 + uTime * 0.035, y * 4.5, d.z / (max(0.14, y + 0.12)) * 1.8);
#ifdef BALANCED_RENDERING
      float c = smoothstep(0.42, 0.82, vnoise(cp));
#else
      float c = smoothstep(0.42, 0.82, fbm(cp));
#endif
      float cloudSun = pow(max(0.0, sunDot), 3.0) * 0.55 + 0.45;
      vec3 cloudCol = mix(uHorizon * 1.15, uSunColor * 1.1, cloudSun * 0.55);
      float mask = smoothstep(-0.02, 0.22, y) * (1.0 - smoothstep(0.72, 0.98, y) * 0.45);
      sky = mix(sky, cloudCol, c * uCloudStrength * mask);
    }

    // Crisp pinpoint stars gleaming through thin/airless skies (Moon, Mercury, Pluto, high zenith)
    if (uStarVis > 0.01 && y > 0.0) {
      vec3 cell = floor(d * 210.0);
      float h = hash31(cell);
      if (h > 0.992) {
        vec3 center = normalize(cell + 0.5);
        float sd = length(d - center) * 210.0;
        float star = exp(-sd * sd * 14.0) * (0.45 + 0.75 * fract(h * 173.3));
        float vis = uStarVis * smoothstep(0.0, 0.28, y) * (1.0 - sunCorona * 0.8);
        sky += vec3(0.92, 0.96, 1.0) * star * vis;
      }
    }

    // Solar chromosphere plasma glow along horizon for Leo · Sol
    if (uIsSolar > 0.5) {
      float band = exp(-abs(y) * 6.5);
      vec3 flarePosition = vec3(d.x * 6.0 + uTime * 0.12, d.y * 8.0, d.z * 6.0);
#ifdef BALANCED_RENDERING
      float flare = vnoise(flarePosition);
#else
      float flare = fbm(flarePosition);
#endif
      sky += vec3(1.0, 0.52, 0.12) * band * (0.35 + 0.65 * flare);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

const TERRAIN_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vHeight;

  void main() {
    vHeight = position.y;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vHeight;

  uniform float uTime;
  uniform vec3 uColLow;
  uniform vec3 uColMid;
  uniform vec3 uColHigh;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbient;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uRoughness;
  uniform float uIsCloudSea;
  uniform float uIsSolar;
  uniform float uIsGlacier;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.52 * vnoise(p);
    p = p * 2.15 + vec2(3.7, -2.4);
    v += 0.28 * vnoise(p);
    p = p * 2.18 + vec2(-4.1, 5.2);
    return v + 0.20 * vnoise(p);
  }

  void main() {
    vec3 N0 = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    vec2 uv = vWorldPos.xz;
    vec2 flowUv = uIsCloudSea > 0.5 || uIsSolar > 0.5 ? uv * 0.045 + vec2(uTime * 0.06, -uTime * 0.03) : uv * 0.14;
#ifdef BALANCED_RENDERING
    float macro = vnoise(flowUv);
    float micro = vnoise(uv * 0.85);
    vec3 N = N0;
#else
    float macro = fbm(flowUv);
    float micro = fbm(uv * 0.85);

    // Procedural rock/ice/cloud micro-normal perturbation
    float eps = 0.22;
    float hx = fbm((uv + vec2(eps, 0.0)) * 0.55);
    float hz = fbm((uv + vec2(0.0, eps)) * 0.55);
    float h0 = fbm(uv * 0.55);
    vec3 N = normalize(N0 + vec3((h0 - hx) * 0.65, 0.0, (h0 - hz) * 0.65));
#endif
    float strata = sin(vHeight * 1.4 + macro * 3.0) * 0.5 + 0.5;

    float slope = 1.0 - clamp(N0.y, 0.0, 1.0);
    float hNorm = clamp((vHeight + 14.0) / 36.0, 0.0, 1.0);

    vec3 col;
    if (uIsSolar > 0.5) {
      // Roiling blazing solar plasma sea beneath Helios Sanctuary!
      float cells = fbm(flowUv * 2.4 + vec2(macro * 1.4));
      float ridges = 1.0 - abs(vnoise(flowUv * 5.2 + vec2(uTime * 0.12)) * 2.0 - 1.0);
      col = mix(uColLow, uColMid, smoothstep(0.25, 0.72, cells));
      col = mix(col, uColHigh, pow(ridges, 2.5) * 0.75);
      col *= 1.35;
    } else {
      col = mix(uColLow, uColMid, smoothstep(0.15, 0.65, hNorm * 0.6 + macro * 0.4));
      col = mix(col, uColHigh, smoothstep(0.45, 0.92, hNorm * 0.55 + strata * 0.25 + micro * 0.2));
      // Exposed steep cliff faces show darker bedrock strata
      col = mix(col, uColLow * 0.82, smoothstep(0.22, 0.58, slope) * (1.0 - uIsCloudSea));

      if (uIsGlacier > 0.5) {
        // Polygonal nitrogen-ice glacier frost sheen on Pluto's Sputnik Planitia
        float cracks = smoothstep(0.06, 0.22, abs(vnoise(uv * 0.18) - 0.5));
        col = mix(uColMid * 0.72, col, cracks);
      }

      col *= (0.82 + 0.34 * micro);

      float ndl = max(0.0, dot(N, L));
      vec3 H = normalize(L + V);
      float spec = pow(max(0.0, dot(N, H)), mix(44.0, 8.0, uRoughness)) * (1.0 - uRoughness * 0.85);
      float hemi = N.y * 0.5 + 0.5;
      vec3 amb = mix(uAmbient * 0.22, uAmbient * 0.52, hemi);
      col = col * (amb + ndl * uSunColor * 1.25) + uSunColor * spec * 0.42;
    }

    // Distance atmospheric perspective fog blending cleanly into the sky dome horizon
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 1.55));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 0.94));

    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Iconic polar sky ring shader for Saturn's massive sky-arching rings & Uranus's vertical rings */
const SKY_RING_VERTEX = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_RING_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vLocalPos;
  uniform float uInnerR;
  uniform float uOuterR;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uShadowGap;

  void main() {
    float dist = length(vLocalPos.xy);
    float r = clamp((dist - uInnerR) / max(0.01, uOuterR - uInnerR), 0.0, 1.0);
    float ang = atan(vLocalPos.y, vLocalPos.x);
    float edge = smoothstep(0.0, 0.10, r) * (1.0 - smoothstep(0.90, 1.0, r));
    // Authentic Saturnian Cassini Division, Encke Gap & dense sunlit B-ring bands
    float cassini = 1.0 - 0.90 * exp(-pow((r - 0.64) / 0.036, 2.0));
    float encke = 1.0 - 0.72 * exp(-pow((r - 0.85) / 0.014, 2.0));
    float bBoost = 0.72 + 0.42 * smoothstep(0.20, 0.36, r) * (1.0 - smoothstep(0.58, 0.63, r));
    float bands = 0.52 + 0.28 * sin(r * 86.0) + 0.20 * cos(r * 230.0);
    // Analytic planet shadow cutting darkly across one side of Saturn's arching sky rings
    float shadow = uShadowGap > 0.5
      ? (1.0 - 0.84 * smoothstep(0.95, 1.25, ang) * (1.0 - smoothstep(1.65, 1.95, ang)))
      : 1.0;
    vec3 col = mix(uColorB, uColorA, clamp(bands * 0.78 + bBoost * 0.25, 0.0, 1.0)) * (0.95 + bBoost * 0.32) * shadow;
    float alpha = edge * cassini * encke * uOpacity * (0.48 + 0.52 * bands);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`;

/** Builds a craggy, weathered procedural geological boulder geometry (never smooth cones/eggs!) */
function createCraggyRockGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 - seed) * Math.sin(z * 3.4 + seed * 0.5);
    const n2 = Math.sin(x * 7.3 - z * 6.1 + seed * 1.7) * 0.5 + Math.cos(y * 8.2 + x * 5.4) * 0.5;
    // Flatten bottom naturally & roughen rocky ridges
    const disp = 0.84 + n1 * 0.22 + n2 * 0.11;
    const ny = y < -0.3 ? -0.35 + (y + 0.3) * 0.35 : y * disp;
    pos.setXYZ(i, x * disp, ny, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Photorealistic Enterable 3D Planetary Interior World for ALL 12 Consensus Planets
 * - Deterministic terrain mesh matched to TpsFlightController walking/landing collision
 * - Bespoke sky dome + authentic celestial landmarks overhead (Saturn sky rings, Earthrise, Charon, Phobos, Solar flares!)
 * - Floating architectural observatory sanctuary on gas/ice/solar worlds
 * - Ambient drifting atmospheric motes & planetary archetype resonance monolith
 */
export function PlanetaryRealm({ signIndex, detailedGraphics }: { signIndex: number; detailedGraphics: boolean }) {
  const sign = ZODIAC_SIGNS[signIndex];
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const particlesRef = useRef<THREE.Points>(null);
  const monolithRingRef = useRef<THREE.Mesh>(null);
  const flareGroupRef = useRef<THREE.Group>(null);

  const sunDir = useMemo(() => {
    const el = realm.sunElevation;
    const az = realm.sunAzimuth;
    return new THREE.Vector3(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      -Math.cos(el) * Math.cos(az),
    ).normalize();
  }, [realm.sunAzimuth, realm.sunElevation]);

  // 1. Bespoke 360° Sky Dome Material
  const skyMaterial = useMemo(() => {
    const isAirless = signIndex === 2 || signIndex === 3 || signIndex === 5;
    const starVis = isAirless ? 1.0 : signIndex === 7 ? 0.72 : signIndex === 0 || signIndex === 9 ? 0.36 : 0.14;
    const cloudStr = isAirless ? 0.0 : signIndex === 4 ? 0.18 : signIndex === 1 || signIndex === 6 ? 0.65 : 0.42;
    return new THREE.ShaderMaterial({
      defines: detailedGraphics ? {} : { BALANCED_RENDERING: 1 },
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: SKY_DOME_VERTEX,
      fragmentShader: SKY_DOME_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uZenith: { value: new THREE.Color(realm.skyZenith) },
        uHorizon: { value: new THREE.Color(realm.skyHorizon) },
        uNadir: { value: new THREE.Color(realm.skyNadir) },
        uSunDir: { value: sunDir.clone() },
        uSunColor: { value: new THREE.Color(realm.sunColor) },
        uSunSize: { value: realm.sunAngularSize },
        uStarVis: { value: starVis },
        uCloudStrength: { value: cloudStr },
        uIsSolar: { value: signIndex === 4 ? 1.0 : 0.0 },
      },
    });
  }, [detailedGraphics, realm, signIndex, sunDir]);

  // 2. High-Resolution Displaced Terrain / Cloud Sea Geometry + PBR Shader
  const { terrainGeo, terrainMat } = useMemo(() => {
    const size = 280;
    const segs = detailedGraphics ? 128 : 96;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let y = samplePlanetTerrainHeight(signIndex, x, z);
      // For floating deck worlds, render the churning cloud/plasma sea smoothly below the sanctuary platform!
      if (realm.isFloatingDeck) {
        const wave =
          Math.sin(x * 0.035 + signIndex) * Math.cos(z * 0.035) * 6.5 +
          Math.sin((x + z) * 0.018) * 9.0;
        y = -22.0 + wave;
      }
      pos.setY(i, y);
    }
    geo.computeVertexNormals();

    const mat = new THREE.ShaderMaterial({
      defines: detailedGraphics ? {} : { BALANCED_RENDERING: 1 },
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uColLow: { value: new THREE.Color(realm.terrainColorLow) },
        uColMid: { value: new THREE.Color(realm.terrainColorMid) },
        uColHigh: { value: new THREE.Color(realm.terrainColorHigh) },
        uSunDir: { value: sunDir.clone() },
        uSunColor: { value: new THREE.Color(realm.sunColor) },
        uAmbient: { value: new THREE.Color(realm.ambientTint) },
        uFogColor: { value: new THREE.Color(realm.fogColor) },
        uFogDensity: { value: realm.fogDensity },
        uRoughness: { value: realm.terrainRoughness },
        uIsCloudSea: { value: realm.surfaceKind === 'cloudDeck' ? 1.0 : 0.0 },
        uIsSolar: { value: realm.surfaceKind === 'solarSanctuary' ? 1.0 : 0.0 },
        uIsGlacier: { value: realm.surfaceKind === 'glacier' ? 1.0 : 0.0 },
      },
    });
    return { terrainGeo: geo, terrainMat: mat };
  }, [detailedGraphics, realm, signIndex, sunDir]);

  // 3. Polar Sky Ring Shader for Saturn & Uranus interiors + craggy rock geometry
  const skyRingMat = useMemo(() => {
    if (realm.skyFeature !== 'saturnSkyRings' && realm.skyFeature !== 'uranusVerticalRings') return null;
    const isSaturn = realm.skyFeature === 'saturnSkyRings';
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: SKY_RING_VERTEX,
      fragmentShader: SKY_RING_FRAGMENT,
      uniforms: {
        uInnerR: { value: isSaturn ? 220 : 200 },
        uOuterR: { value: isSaturn ? 430 : 340 },
        uColorA: { value: new THREE.Color(isSaturn ? '#FFF1D4' : '#D6F5FF') },
        uColorB: { value: new THREE.Color(isSaturn ? '#A68E68' : '#5EA4B8') },
        uOpacity: { value: isSaturn ? 0.92 : 0.52 },
        uShadowGap: { value: isSaturn ? 1.0 : 0.0 },
      },
    });
  }, [realm.skyFeature]);

  const rockGeo = useMemo(() => createCraggyRockGeometry(1.7 + signIndex * 2.3), [signIndex]);

  // 4. Sculpted Natural Geological Rock Outcrops & Glacial Ridges (deterministic, clear of arrival path & monolith!)
  const formations = useMemo(() => {
    if (realm.isFloatingDeck) return [];
    const rand = seeded(3017 + signIndex * 97);
    const items: { pos: [number, number, number]; scale: [number, number, number]; rotY: number }[] = [];
    for (let i = 0; i < 36; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 24 + rand() * 88;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      // Keep direct corridor behind monolith clear for dramatic horizon vista
      if (Math.abs(x) < 11 && z < 8 && z > -46) continue;
      const y = samplePlanetTerrainHeight(signIndex, x, z);
      const sx = 1.8 + rand() * 4.4;
      const sy = realm.surfaceKind === 'glacier' ? 2.4 + rand() * 6.5 : 0.9 + rand() * 2.6;
      const sz = 1.8 + rand() * 4.4;
      items.push({ pos: [x, y + sy * 0.25, z], scale: [sx, sy, sz], rotY: rand() * Math.PI * 2 });
    }
    return items;
  }, [realm.isFloatingDeck, realm.surfaceKind, signIndex]);

  // 5. Drifting Atmospheric Motes (dust, nitrogen snow, diamond rain, solar embers)
  const atmosParticles = useMemo(() => {
    const count = detailedGraphics ? 420 : 180;
    const rand = seeded(7711 + signIndex * 41);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 140;
      positions[i * 3 + 1] = rand() * 52;
      positions[i * 3 + 2] = (rand() - 0.5) * 140;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(realm.particleColor),
      size: signIndex === 4 || signIndex === 11 ? 0.24 : 0.16,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { geo, mat };
  }, [detailedGraphics, realm.particleColor, signIndex]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      skyRingMat?.dispose();
      rockGeo.dispose();
      atmosParticles.geo.dispose();
      atmosParticles.mat.dispose();
    };
  }, [atmosParticles, rockGeo, skyMaterial, skyRingMat, terrainGeo, terrainMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    skyMaterial.uniforms.uTime.value += dt;
    terrainMat.uniforms.uTime.value += dt;
    if (monolithRingRef.current) {
      monolithRingRef.current.rotation.y += dt * 0.35;
      monolithRingRef.current.rotation.z += dt * 0.14;
    }
    if (flareGroupRef.current) {
      flareGroupRef.current.rotation.y += dt * 0.04;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.015;
    }
  });

  const monolithZ = realm.isFloatingDeck ? -9.5 : -14;
  const monolithY = samplePlanetTerrainHeight(signIndex, 0, monolithZ);

  return (
    <group name={`planetary-realm-${sign.name.toLowerCase()}`}>
      {/* Planetary Direct Sunlight + Sky/Ground Hemisphere Fill */}
      <directionalLight
        position={[sunDir.x * 160, sunDir.y * 160, sunDir.z * 160]}
        intensity={2.4}
        color={realm.sunColor}
      />
      <hemisphereLight args={[realm.skyHorizon, realm.terrainColorLow, 0.65]} />

      {/* 1. 360° Bespoke Planetary Atmospheric Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[780, 48, 32]} />
      </mesh>

      {/* 2. Iconic Overhead Celestial Landmarks Specific to Each Consensus Planet */}
      {realm.skyFeature === 'saturnSkyRings' && skyRingMat && (
        <mesh position={[0, -145, -310]} rotation={[0.46, 0.24, -0.32]} material={skyRingMat}>
          <ringGeometry args={[220, 430, 160, 1]} />
        </mesh>
      )}

      {realm.skyFeature === 'uranusVerticalRings' && skyRingMat && (
        <mesh position={[30, -40, -280]} rotation={[0.16, 0.18, 1.44]} material={skyRingMat}>
          <ringGeometry args={[200, 340, 128, 1]} />
        </mesh>
      )}

      {realm.skyFeature === 'earthrise' && (
        <group position={[110, 135, -360]}>
          <mesh>
            <sphereGeometry args={[34, 40, 40]} />
            <meshStandardMaterial color="#2A6AC8" roughness={0.62} metalness={0.08} emissive="#0B2248" emissiveIntensity={0.35} />
          </mesh>
          <mesh scale={1.03}>
            <sphereGeometry args={[34, 32, 32]} />
            <meshBasicMaterial color="#7EC4FF" transparent opacity={0.18} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      )}

      {realm.skyFeature === 'plutoCharon' && (
        <mesh position={[85, 140, -320]}>
          <sphereGeometry args={[48, 36, 36]} />
          <meshStandardMaterial color="#8E8680" roughness={0.95} metalness={0.02} />
        </mesh>
      )}

      {realm.skyFeature === 'marsMoons' && (
        <>
          <mesh position={[-90, 155, -280]} scale={[1.25, 0.92, 1.05]}>
            <dodecahedronGeometry args={[12, 2]} />
            <meshStandardMaterial color="#8C7B70" roughness={0.96} />
          </mesh>
          <mesh position={[140, 110, -340]} scale={[1.1, 0.85, 0.9]}>
            <dodecahedronGeometry args={[5.5, 2]} />
            <meshStandardMaterial color="#9C8D82" roughness={0.96} />
          </mesh>
        </>
      )}

      {realm.skyFeature === 'neptuneTriton' && (
        <mesh position={[-115, 115, -330]}>
          <sphereGeometry args={[22, 32, 32]} />
          <meshStandardMaterial color="#D4C6C0" roughness={0.82} />
        </mesh>
      )}

      {realm.skyFeature === 'jupiterStorms' && (
        <>
          <mesh position={[-130, 120, -320]}>
            <sphereGeometry args={[14, 28, 28]} />
            <meshStandardMaterial color="#E0C872" roughness={0.85} />
          </mesh>
          <mesh position={[120, 160, -360]}>
            <sphereGeometry args={[11, 28, 28]} />
            <meshStandardMaterial color="#D6E2EC" roughness={0.65} />
          </mesh>
        </>
      )}

      {realm.skyFeature === 'solarProminences' && (
        <group ref={flareGroupRef}>
          {[0, 1.8, 3.7].map((ang, k) => (
            <mesh
              key={k}
              position={[Math.sin(ang) * 95, -18, Math.cos(ang) * 95]}
              rotation={[0, ang, 0]}
            >
              <torusGeometry args={[58 + k * 14, 2.2, 14, 64, Math.PI]} />
              <meshBasicMaterial
                color={k % 2 === 0 ? '#FF8C24' : '#FFD470'}
                transparent
                opacity={0.72}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* 3. Procedural 3D Planetary Terrain OR Churning Cloud/Plasma Sea */}
      <mesh geometry={terrainGeo} material={terrainMat} receiveShadow />

      {/* 4. Floating Architectural Observatory Terrace (for Gas Giants, Sun & Libra Cloud Deck) */}
      {realm.isFloatingDeck && (
        <group position={[0, -0.5, 0]} name="floating-cloud-sanctuary">
          {/* Sleek dark basalt-obsidian deck */}
          <mesh receiveShadow>
            <cylinderGeometry args={[14.5, 12.6, 1.0, 64]} />
            <meshStandardMaterial
              color="#141822"
              roughness={0.56}
              metalness={0.38}
            />
          </mesh>
          {/* Stepped inner architectural slate plinth */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[9.8, 10.4, 0.92, 48]} />
            <meshStandardMaterial color="#1C212E" roughness={0.48} metalness={0.45} />
          </mesh>
          {/* Chamfered architectural brass perimeter ring */}
          <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[14.45, 0.14, 12, 96]} />
            <meshStandardMaterial color="#D6B676" metalness={0.90} roughness={0.24} />
          </mesh>
          {/* Inner inlaid celestial compass ring */}
          <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[9.75, 10.05, 72]} />
            <meshStandardMaterial
              color={sign.visual.secondaryColor}
              emissive={sign.visual.secondaryColor}
              emissiveIntensity={0.45}
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
          {/* Sculpted perimeter brass light bollards */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const ang = (idx / 8) * Math.PI * 2 + Math.PI / 8;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 13.9, 1.05, Math.sin(ang) * 13.9]}
              >
                <cylinderGeometry args={[0.10, 0.14, 1.15, 8]} />
                <meshStandardMaterial
                  color="#C8A96B"
                  emissive={sign.visual.accentColor}
                  emissiveIntensity={0.22}
                  metalness={0.86}
                  roughness={0.26}
                />
              </mesh>
            );
          })}
          {/* Under-deck stabilizer pylon */}
          <mesh position={[0, -4.0, 0]}>
            <coneGeometry args={[8.4, 7.2, 32]} />
            <meshStandardMaterial color="#11151E" metalness={0.78} roughness={0.34} />
          </mesh>
        </group>
      )}

      {/* 5. Craggy Weathered Geological Rock / Ice Outcrops on Solid Worlds */}
      {formations.map((f, idx) => (
        <mesh
          key={idx}
          geometry={rockGeo}
          position={f.pos}
          scale={f.scale}
          rotation={[0, f.rotY, 0]}
        >
          <meshStandardMaterial
            color={idx % 2 === 0 ? realm.terrainColorMid : realm.terrainColorLow}
            roughness={realm.terrainRoughness}
            metalness={realm.surfaceKind === 'glacier' ? 0.14 : 0.03}
          />
        </mesh>
      ))}

      {/* 6. Central Planetary Archetype Resonance Monolith & Astrolabe Landmark */}
      <group position={[0, monolithY, monolithZ]} name="planetary-sanctuary-monolith">
        {/* Stepped stone/obsidian pedestal */}
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[3.4, 4.1, 0.7, 32]} />
          <meshStandardMaterial color="#1D222E" roughness={0.46} metalness={0.48} />
        </mesh>
        {/* Sculpted obelisk stele */}
        <mesh position={[0, 3.8, 0]}>
          <cylinderGeometry args={[0.55, 1.15, 6.4, 6]} />
          <meshStandardMaterial
            color="#151923"
            roughness={0.28}
            metalness={0.72}
          />
        </mesh>
        {/* Slowly orbiting brass armillary ring crowning the monolith */}
        <mesh ref={monolithRingRef} position={[0, 7.8, 0]} rotation={[0.4, 0, 0.25]}>
          <torusGeometry args={[1.65, 0.055, 12, 64]} />
          <meshStandardMaterial
            color="#E2C482"
            emissive={sign.visual.secondaryColor}
            emissiveIntensity={0.35}
            metalness={0.92}
            roughness={0.20}
          />
        </mesh>
        {/* Luminous core beacon orb */}
        <mesh position={[0, 7.8, 0]}>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial
            color={sign.visual.accentColor}
            emissive={sign.visual.secondaryColor}
            emissiveIntensity={1.25}
            roughness={0.18}
            metalness={0.2}
          />
        </mesh>
        <pointLight
          position={[0, 7.8, 0]}
          color={sign.visual.accentColor}
          intensity={14}
          distance={34}
          decay={2}
        />
      </group>

      {/* 7. Drifting Atmospheric Micro-Particles */}
      <points ref={particlesRef} geometry={atmosParticles.geo} material={atmosParticles.mat} />
    </group>
  );
}
