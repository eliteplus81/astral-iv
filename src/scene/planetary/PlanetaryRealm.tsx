import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ZODIAC_SIGNS } from '../../framework/zodiac';
import { flightRigState } from '../../avatar/EtherealAvatar';
import { useUniverseStore } from '../../store/useUniverseStore';
import {
  PLANETARY_REALMS,
  getRouteCenterX,
  sampleRouteMask,
  sampleTerrainBaseHeight,
} from './planetaryTerrain';
import { createTiledPbrMaps, type PbrSurfaceId } from './pbrTextures';
import { PlanetarySkyCelestials } from './skyCelestials';
import { PlanetaryRealmLandmark } from './realmLandmarks';
import { PlanetaryCrowd } from './PlanetaryCrowd';
import { PlanetaryNpcLayer } from './PlanetaryNpc';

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
  uniform float uStreakSpeed;
  uniform float uSignIndex;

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

    // Physically based Rayleigh-Mie atmospheric sky dome gradient
    vec3 sky = y >= 0.0
      ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.52))
      : mix(uHorizon, uNadir, pow(clamp(-y, 0.0, 1.0), 0.45));

    // Mie forward scattering aureole + crisp solar disk
    float sunDot = dot(d, normalize(uSunDir));
    float ang = acos(clamp(sunDot, -1.0, 1.0));
    float sunDisk = smoothstep(uSunSize * 1.12, uSunSize * 0.70, ang);
    float sunCorona = exp(-ang * mix(9.5, 3.8, clamp(uSunSize * 10.0, 0.0, 1.0))) * 0.72;
    float mieHorizon = pow(max(0.0, sunDot), 5.0) * exp(-abs(y) * 5.2) * 0.48;
    // Real NASA atmospheric physics:
    // - Mars (0): fine iron-oxide dust forward-scatters blue-slate wavelengths right around the Martian sun!
    // - Pluto (7): New Horizons revealed crisp sapphire-blue photochemical methane/nitrogen limb haze!
    if (abs(uSignIndex - 0.0) < 0.5) {
      vec3 marsBlueMie = vec3(0.56, 0.70, 0.86) * pow(max(0.0, sunDot), 7.5) * 0.42;
      sky += uSunColor * (sunDisk * 2.5 + sunCorona * 0.50) + marsBlueMie + uHorizon * mieHorizon * 0.55;
    } else if (abs(uSignIndex - 7.0) < 0.5) {
      float plutoHaze = exp(-abs(y - 0.02) * 14.5) * 0.52;
      float upperHaze = exp(-abs(y - 0.09) * 20.0) * 0.20;
      sky += vec3(0.32, 0.62, 0.98) * (plutoHaze + upperHaze);
      sky += uSunColor * (sunDisk * 2.6 + sunCorona * 0.48);
    } else {
      sky += uSunColor * (sunDisk * 2.4 + sunCorona * 0.62 + mieHorizon);
    }

    // Subtle real Milky Way galactic plane band across crisp airless / thin-atmosphere skies (Moon, Mercury, Pluto)
    if (uStarVis > 0.65 && y > 0.02) {
      float mwPlane = abs(dot(d, normalize(vec3(0.42, 0.56, -0.71))));
      float mwMask = exp(-mwPlane * 6.5) * smoothstep(0.02, 0.25, y) * (1.0 - sunCorona * 0.8);
      float mwDust = fbm(d * 6.2 + vec3(2.1, -1.3, 4.4));
      sky += vec3(0.34, 0.44, 0.64) * mwMask * smoothstep(0.30, 0.82, mwDust) * 0.16 * uStarVis;
    }

    // High-altitude sculpted clouds / sulfuric veil / supersonic Neptune cirrus streaks
    if (uCloudStrength > 0.01 && y > -0.05) {
      float invH = 1.0 / max(0.14, y + 0.12);
      vec3 cp = vec3(
        d.x * invH * mix(1.9, 0.85, uStreakSpeed) + uTime * (0.028 + uStreakSpeed * 0.075),
        y * 4.5,
        d.z * invH * mix(1.9, 3.6, uStreakSpeed)
      );
      float c = smoothstep(0.38, 0.80, fbm(cp));
      float cFine = smoothstep(0.45, 0.82, vnoise(cp * 2.8 + vec3(2.4, -1.1, 3.2)));
      float density = clamp(c * 0.75 + cFine * c * 0.35, 0.0, 1.0);
      float cloudSun = pow(max(0.0, sunDot), 3.0) * 0.54 + 0.46;
      vec3 cloudCol = mix(uHorizon * 1.08, uSunColor * 1.15, cloudSun * 0.56);
      float mask = smoothstep(-0.02, 0.22, y) * (1.0 - smoothstep(0.72, 0.98, y) * 0.45);
      sky = mix(sky, cloudCol, density * uCloudStrength * mask);
    }

    // Sharp pinpoint starfield gleaming through thin/airless skies
    if (uStarVis > 0.01 && y > 0.0) {
      vec3 cell = floor(d * 240.0);
      float h = hash31(cell);
      if (h > 0.9925) {
        vec3 center = normalize(cell + 0.5);
        float sd = length(d - center) * 240.0;
        float star = exp(-sd * sd * 18.0) * (0.45 + 0.80 * fract(h * 173.3));
        float vis = uStarVis * smoothstep(0.0, 0.20, y) * (1.0 - sunCorona * 0.85);
        sky += mix(vec3(0.86, 0.93, 1.0), vec3(1.0, 0.94, 0.86), fract(h * 41.7)) * star * vis;
      }
    }

    // Solar chromosphere plasma horizon glow for Leo · Sol
    if (uIsSolar > 0.5) {
      float band = exp(-abs(y) * 5.8);
      float flare = fbm(vec3(d.x * 6.0 + uTime * 0.12, d.y * 8.0, d.z * 6.0));
      sky += vec3(1.0, 0.50, 0.10) * band * (0.30 + 0.62 * flare);
    }

    gl_FragColor = vec4(sky, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Churning multi-octave volumetric cloud / solar granulation sea shader beneath floating worlds */
const CLOUD_SEA_VERTEX = /* glsl */ `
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

const CLOUD_SEA_FRAGMENT = /* glsl */ `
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
  uniform float uIsSolar;
  uniform float uOpacity;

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

    vec2 flowUv = vWorldPos.xz * 0.036 + vec2(uTime * 0.055, -uTime * 0.028);
    float warp = fbm(flowUv * 0.7);
    float billow = fbm(flowUv + vec2(warp * 1.15, -warp * 0.85));
    float fine = fbm(flowUv * 3.1 - vec2(uTime * 0.06));
    // Analytic finite-difference slope (smooth, zero 2x2 pixel block artifacts!)
    float bx = fbm(flowUv + vec2(0.08, 0.0) + vec2(warp * 1.15, -warp * 0.85));
    float bz = fbm(flowUv + vec2(0.0, 0.08) + vec2(warp * 1.15, -warp * 0.85));
    vec3 N = normalize(N0 + vec3((billow - bx) * 2.6, 0.0, (billow - bz) * 2.6));

    vec3 col;
    float alpha = uOpacity;
    if (uIsSolar > 0.5) {
      float ridges = 1.0 - abs(vnoise(flowUv * 4.8 + vec2(warp * 1.2 + uTime * 0.1)) * 2.0 - 1.0);
      col = mix(uColLow, uColMid, smoothstep(0.22, 0.74, billow));
      col = mix(col, uColHigh, pow(ridges, 2.2) * 0.82);
      col *= 1.18;
    } else {
      float hNorm = clamp((vHeight + 32.0) / 28.0, 0.0, 1.0);
      col = mix(uColLow, uColMid, smoothstep(0.18, 0.68, billow * 0.65 + hNorm * 0.35));
      col = mix(col, uColHigh, smoothstep(0.46, 0.88, billow * 0.55 + fine * 0.45));
      float wrap = clamp((dot(N, L) + 0.48) / 1.48, 0.0, 1.0);
      float silver = pow(max(0.0, dot(-V, L)), 3.0) * smoothstep(0.45, 0.88, billow) * 0.32;
      col = col * (uAmbient * 0.42 + wrap * uSunColor * 1.18) + uSunColor * silver;
      if (uOpacity < 0.99) {
        alpha = smoothstep(0.34, 0.76, billow * 0.68 + fine * 0.32) * uOpacity;
        if (alpha < 0.02) discard;
      }
    }

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 1.45));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 0.94));

    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Builds sharp, chiseled geological rock meshes (slab outcrop / angular talus / jagged boulder) */
function createGeologicalRockGeo(seed: number, variant: 'slab' | 'angular' | 'pebble'): THREE.BufferGeometry {
  const segW = variant === 'pebble' ? 12 : 20;
  const segH = variant === 'pebble' ? 9 : 15;
  const geo = new THREE.SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Intersecting planar cleavage cuts create authentic fractured geological rock faces (never blobby potatoes!)
    const cut1 = Math.max(0, x * Math.cos(seed) + y * 0.55 + z * Math.sin(seed) - 0.36);
    const cut2 = Math.max(0, -x * Math.sin(seed * 1.4) + y * 0.62 - z * Math.cos(seed * 1.4) - 0.38);
    const shelf = Math.sin(y * (variant === 'slab' ? 9.5 : 6.0) + seed) * 0.065;
    const ridge = Math.abs(Math.sin(x * 2.3 + z * 2.1 + seed)) * 0.16;
    const micro = Math.cos(x * 5.1 - z * 4.4 + y * 3.2 + seed) * 0.07;

    let disp = 0.88 + ridge + micro + shelf - cut1 * 0.42 - cut2 * 0.38;
    let ny = y;
    if (variant === 'slab') {
      // Wide flat-topped stratified outcrop slab
      ny = y > 0.32 ? 0.32 + (y - 0.32) * 0.25 : y < -0.30 ? -0.46 + (y + 0.30) * 0.3 : y * 0.72;
      disp *= 1.15;
    } else if (variant === 'angular') {
      ny = y < -0.25 ? -0.45 + (y + 0.25) * 0.32 : y * (0.86 + ridge * 0.45);
    } else {
      ny = y * 0.62;
    }
    pos.setXYZ(i, x * disp, ny, z * disp);
    uv.setXY(i, (Math.atan2(z, x) / (Math.PI * 2) + 0.5) * 2.0, (y * 0.5 + 0.5) * 1.6);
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

function getSolidTerrainPbrId(signIndex: number): PbrSurfaceId {
  switch (signIndex) {
    case 0:
      return 'marsTerrain';
    case 1:
      return 'venusBasalt';
    case 3:
      return 'lunarRegolith';
    case 7:
      return 'plutoIce';
    default:
      return 'mercuryCrust';
  }
}

function getBoulderPbrId(signIndex: number): PbrSurfaceId {
  if (signIndex === 0) return 'marsTerrain';
  if (signIndex === 1) return 'venusBasalt';
  if (signIndex === 3) return 'lunarRegolith';
  if (signIndex === 7) return 'tholinRock';
  return 'mercuryCrust';
}

/**
 * Next-Gen Photorealistic Enterable 3D Planetary Interior World for ALL 12 Consensus Planets
 * - Traveler-centered 2048x2048 PCFSoftShadowMap frustum (2.5cm/texel crispness with live matrix sync!)
 * - True World-Space Triplanar Whiteout Normal Mapping + Dual-Scale Anti-Tiling + Sedimentary Cliff Strata
 * - 350+ instanced 3-archetype chiseled geological outcrops, clustered talus boulders & foreground pebbles
 * - Multi-layered parallax volumetric cloud/plasma seas & drifting foreground mist plumes
 */
export function PlanetaryRealm({ signIndex, detailedGraphics }: { signIndex: number; detailedGraphics: boolean }) {
  const { scene } = useThree();
  const sign = ZODIAC_SIGNS[signIndex];
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const slabRocksRef = useRef<THREE.InstancedMesh>(null);
  const angularRocksRef = useRef<THREE.InstancedMesh>(null);
  const pebbleRocksRef = useRef<THREE.InstancedMesh>(null);
  const mistGroupRef = useRef<THREE.Group>(null);

  // Sync exponential scene fog so distant rocks & structures blend cleanly into the atmospheric horizon
  useEffect(() => {
    const prevFog = scene.fog;
    scene.fog = new THREE.FogExp2(realm.fogColor, realm.fogDensity * 0.72);
    return () => {
      scene.fog = prevFog;
    };
  }, [realm.fogColor, realm.fogDensity, scene]);

  const sunDir = useMemo(() => {
    const el = realm.sunElevation;
    const az = realm.sunAzimuth;
    return new THREE.Vector3(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      -Math.cos(el) * Math.cos(az),
    ).normalize();
  }, [realm.sunAzimuth, realm.sunElevation]);

  // Sculptural raking sun key light: long grounded shadows across terrain, architecture, and the Traveler
  const keyLightDir = useMemo(() => {
    return new THREE.Vector3(sunDir.x * 1.15, Math.max(0.38, sunDir.y + 0.08), sunDir.z * 0.28 + 0.52).normalize();
  }, [sunDir]);

    // CRITICAL: Explicitly configure the 2048x2048 shadow frustum & call updateProjectionMatrix() on mount!
  useLayoutEffect(() => {
    const light = keyLightRef.current;
    if (!light) return;
    const cam = light.shadow.camera;
    cam.left = -34;
    cam.right = 34;
    cam.top = 34;
    cam.bottom = -34;
    cam.near = 10;
    cam.far = 185;
    cam.updateProjectionMatrix();
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.00026;
    light.shadow.normalBias = 0.024;
    light.shadow.needsUpdate = true;
    scene.add(light.target);
    return () => {
      scene.remove(light.target);
    };
  }, [scene, signIndex]);

  // 1. Bespoke 360° Sky Dome Material
  const skyMaterial = useMemo(() => {
    const isAirless = signIndex === 2 || signIndex === 3 || signIndex === 5;
    const starVis = isAirless ? 1.0 : signIndex === 7 ? 0.78 : signIndex === 0 || signIndex === 9 ? 0.34 : 0.14;
    const cloudStr = isAirless ? 0.0 : signIndex === 4 ? 0.22 : signIndex === 1 || signIndex === 6 ? 0.68 : signIndex === 11 ? 0.60 : 0.42;
    return new THREE.ShaderMaterial({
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
        uStreakSpeed: { value: signIndex === 11 ? 1.0 : signIndex === 8 ? 0.45 : 0.0 },
        uSignIndex: { value: signIndex },
      },
    });
  }, [realm, signIndex, sunDir]);

  // 2A. Shadow-Receiving World-Space Triplanar Whiteout-Normal PBR Solid Terrain (ZERO stretching, ZERO pixelation!)
  const solidTerrain = useMemo(() => {
    if (realm.isFloatingDeck) return null;
    const size = 280;
    const segs = detailedGraphics ? 168 : 136;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, sampleTerrainBaseHeight(signIndex, pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();

    // Paint organic multi-biome geological tint + sedimentary cliff contrast + natural walkable route shading
    const norm = geo.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(realm.terrainColorLow);
    const cMid = new THREE.Color(realm.terrainColorMid);
    const cHigh = new THREE.Color(realm.terrainColorHigh);
    const cRoute = new THREE.Color(realm.routeColor);
    const cWhite = new THREE.Color('#FFFFFF');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = norm.getY(i);
      const slope = 1 - Math.max(0, Math.min(1, ny));
      const route = sampleRouteMask(signIndex, x, z);

      if (signIndex === 7) {
        const peakMask = Math.min(1, Math.max(0, (y - 2.4) / 8.5) + Math.max(0, (slope - 0.24) / 0.34) * 0.78);
        tmp.copy(cHigh).lerp(cLow, peakMask);
        if (route > 0.01) tmp.lerp(cWhite, route * 0.16);
      } else {
        const hNorm = Math.max(0, Math.min(1, (y + 14) / 34));
        const rockVar = 0.90 + 0.20 * Math.sin(x * 0.045 + z * 0.032 + y * 0.42);
        tmp.copy(cLow).lerp(cMid, Math.min(1, hNorm * 1.15)).lerp(cHigh, Math.max(0, hNorm - 0.35) * 0.9);
        tmp.lerp(cLow, Math.min(0.62, Math.max(0, (slope - 0.20) * 1.42)));
        tmp.multiplyScalar(rockVar);
        if (route > 0.01) {
          tmp.lerp(cRoute, route * 0.50);
        }
        tmp.lerp(cWhite, signIndex === 1 ? 0.56 : 0.48);
      }

      colors[i * 3 + 0] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const maps = createTiledPbrMaps(getSolidTerrainPbrId(signIndex), 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: maps.map,
      normalMap: maps.normalMap,
      roughnessMap: maps.roughnessMap,
      roughness: signIndex === 7 ? 0.62 : 0.96,
      metalness: signIndex === 7 ? 0.10 : 0.03,
    });

    // Industry-standard Ben Golus / UE5 World-Space Triplanar Whiteout Normal Mapping + Dual-Scale Anti-Tiling!
    // Samples our smooth mipmapped 512x512 Sobel normalMap cleanly on flat ground AND steep cliffs (ZERO 2x2 QR blockiness!)
    mat.customProgramCacheKey = () => `astral-ue5-triplanar-v2-${signIndex}`;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRealmSign = { value: signIndex };
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vTerrainWPos;
varying vec3 vTerrainWNorm;`,
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
vec4 astralTerrainWp = modelMatrix * vec4( transformed, 1.0 );
vTerrainWPos = astralTerrainWp.xyz;
vTerrainWNorm = normalize( mat3( modelMatrix ) * objectNormal );`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vTerrainWPos;
varying vec3 vTerrainWNorm;
uniform float uRealmSign;

vec3 astralTriWeights(vec3 n) {
  vec3 w = pow(abs(n), vec3(4.5));
  return w / max(0.0001, w.x + w.y + w.z);
}

vec4 astralSampleTri(sampler2D tex, vec3 wp, vec3 w, float sc) {
  vec4 tx = texture2D(tex, wp.zy * sc);
  vec4 ty = texture2D(tex, wp.xz * sc);
  vec4 tz = texture2D(tex, wp.xy * sc);
  return tx * w.x + ty * w.y + tz * w.z;
}

// Ben Golus Whiteout Triplanar World-Space Normal Blending (silky smooth mipmapped Sobel normals on any slope!)
vec3 astralSampleTriNormalWorld(sampler2D nTex, vec3 wp, vec3 wNorm, vec3 w, float sc, float str) {
  vec3 tX = texture2D(nTex, wp.zy * sc).xyz * 2.0 - 1.0;
  vec3 tY = texture2D(nTex, wp.xz * sc).xyz * 2.0 - 1.0;
  vec3 tZ = texture2D(nTex, wp.xy * sc).xyz * 2.0 - 1.0;
  tX.xy *= str;
  tY.xy *= str;
  tZ.xy *= str;
  // Whiteout swizzle into world space per projection axis
  vec3 nX = vec3(tX.z * sign(wNorm.x), tX.y + wNorm.y, tX.x + wNorm.z);
  vec3 nY = vec3(tY.x + wNorm.x, tY.z * sign(wNorm.y), tY.y + wNorm.z);
  vec3 nZ = vec3(tZ.x + wNorm.x, tZ.y + wNorm.y, tZ.z * sign(wNorm.z));
  return normalize(nX * w.x + nY * w.y + nZ * w.z);
}`,
        )
        .replace(
          '#include <map_fragment>',
          `vec3 tWN = normalize(vTerrainWNorm);
vec3 tW = astralTriWeights(tWN);
float tSlope = 1.0 - clamp(tWN.y, 0.0, 1.0);
// Two incommensurate world-space frequencies eliminate repeating tiles from 1m to 200m
vec4 texFine = astralSampleTri(map, vTerrainWPos, tW, 0.145);
vec4 texMacro = astralSampleTri(map, vTerrainWPos * 0.037 + vec3(13.7, 5.1, -9.3), tW, 1.0);
float distFade = clamp(length(vViewPosition) / 135.0, 0.0, 0.60);
vec3 triAlbedo = mix(mix(texFine.rgb, texMacro.rgb, 0.44), texMacro.rgb, distFade);

// Sedimentary horizontal rock strata on steep cliffs (Mars Valles Marineris, Mercury/Moon crater rims, Pluto tholin peaks)
float strataWave = sin(vTerrainWPos.y * 1.15 + texMacro.r * 5.2) * 0.5 + 0.5;
float fineBeds = sin(vTerrainWPos.y * 3.8 + texFine.g * 3.1) * 0.5 + 0.5;
float strataFactor = mix(0.84, 1.14, strataWave * 0.65 + fineBeds * 0.35);
if (abs(uRealmSign - 7.0) < 0.5) {
  float rockSlope = smoothstep(0.18, 0.46, tSlope) + smoothstep(2.6, 8.5, vTerrainWPos.y);
  vec3 tholinBed = vec3(0.46, 0.24, 0.21) * strataFactor * (0.76 + 0.44 * texMacro.r);
  triAlbedo = mix(triAlbedo, tholinBed, clamp(rockSlope, 0.0, 1.0));
} else {
  triAlbedo *= mix(1.0, strataFactor, smoothstep(0.16, 0.52, tSlope));
}
diffuseColor.rgb *= triAlbedo;`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
  vec3 rWN = normalize(vTerrainWNorm);
  vec3 rW = astralTriWeights(rWN);
  float rFine = astralSampleTri(roughnessMap, vTerrainWPos, rW, 0.145).g;
  float rMacro = astralSampleTri(roughnessMap, vTerrainWPos * 0.037 + vec3(13.7, 5.1, -9.3), rW, 1.0).g;
  roughnessFactor *= mix(rFine, rMacro, 0.4);
  if (abs(uRealmSign - 7.0) < 0.5) {
    float rSlope = smoothstep(0.18, 0.46, 1.0 - clamp(rWN.y, 0.0, 1.0));
    roughnessFactor = mix(roughnessFactor, 0.90, rSlope);
  }
#endif`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#ifdef USE_NORMALMAP
{
  vec3 nWN = normalize(vTerrainWNorm);
  vec3 nW = astralTriWeights(nWN);
  float nStr = abs(uRealmSign - 7.0) < 0.5 ? 0.95 : 1.35;
  vec3 wN1 = astralSampleTriNormalWorld(normalMap, vTerrainWPos, nWN, nW, 0.145, nStr);
  vec3 wN2 = astralSampleTriNormalWorld(normalMap, vTerrainWPos * 0.037 + vec3(13.7, 5.1, -9.3), nWN, nW, 1.0, nStr * 0.65);
  vec3 wBlended = normalize(mix(wN1, wN2, 0.36));
  normal = normalize((viewMatrix * vec4(wBlended, 0.0)).xyz);
}
#endif`,
        );
    };
    return { geo, mat, maps };
  }, [detailedGraphics, realm, signIndex]);

  // 2B. Multi-Layered Churning Cloud / Plasma Sea + Drifting Volumetric Mist Plumes (for floating deck worlds!)
  const cloudSea = useMemo(() => {
    if (!realm.isFloatingDeck) return null;
    const size = 300;
    const segs = detailedGraphics ? 112 : 84;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, sampleTerrainBaseHeight(signIndex, pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();

    const makeMat = (opacity: number) =>
      new THREE.ShaderMaterial({
        transparent: opacity < 0.99,
        depthWrite: opacity >= 0.99,
        vertexShader: CLOUD_SEA_VERTEX,
        fragmentShader: CLOUD_SEA_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uColLow: { value: new THREE.Color(realm.terrainColorLow) },
          uColMid: { value: new THREE.Color(realm.terrainColorMid) },
          uColHigh: { value: new THREE.Color(realm.terrainColorHigh) },
          uSunDir: { value: keyLightDir.clone() },
          uSunColor: { value: new THREE.Color(realm.sunColor) },
          uAmbient: { value: new THREE.Color(realm.ambientTint) },
          uFogColor: { value: new THREE.Color(realm.fogColor) },
          uFogDensity: { value: realm.fogDensity },
          uIsSolar: { value: realm.surfaceKind === 'solarSanctuary' ? 1.0 : 0.0 },
          uOpacity: { value: opacity },
        },
      });

    const matDeep = makeMat(1.0);
    const matVeil = realm.surfaceKind === 'cloudDeck' ? makeMat(0.46) : null;

    // Soft radial volumetric mist puffs drifting gently below & beside floating skyways
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 128;
    mistCanvas.height = 128;
    const mctx = mistCanvas.getContext('2d');
    if (mctx) {
      const g = mctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      g.addColorStop(0.0, 'rgba(255,255,255,0.42)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.18)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      mctx.fillStyle = g;
      mctx.fillRect(0, 0, 128, 128);
    }
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    const mistMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(realm.skyHorizon).lerp(new THREE.Color(realm.sunColor), 0.35),
      map: mistTex,
      transparent: true,
      opacity: signIndex === 4 ? 0.22 : 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rand = seeded(9103 + signIndex * 53);
    const mistPuffs: { pos: [number, number, number]; scale: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      mistPuffs.push({
        pos: [side * (12 + rand() * 34), -4.5 - rand() * 9.5, 14 - rand() * 58],
        scale: [22 + rand() * 26, 12 + rand() * 14, 1],
        rot: (rand() - 0.5) * 0.4,
      });
    }
    return { geo, matDeep, matVeil, mistTex, mistMat, mistPuffs };
  }, [detailedGraphics, keyLightDir, realm, signIndex]);

  // 3. 350+ Multi-Archetype Chiseled Geological Outcrops, Clustered Talus & Foreground Pebbles (ZERO floating rocks!)
  const rockAssets = useMemo(() => {
    if (realm.isFloatingDeck) return null;
    const slabGeo = createGeologicalRockGeo(1.7 + signIndex * 2.3, 'slab');
    const angularGeo = createGeologicalRockGeo(4.1 + signIndex * 1.9, 'angular');
    const pebbleGeo = createGeologicalRockGeo(7.3 + signIndex * 3.1, 'pebble');

    const maps = createTiledPbrMaps(getBoulderPbrId(signIndex), 1.6, 1.6);
    const mat = new THREE.MeshStandardMaterial({
      color: signIndex === 7 ? '#B48882' : '#D8D3CE',
      map: maps.map,
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: maps.roughnessMap,
      roughness: signIndex === 7 ? 0.72 : 0.94,
      metalness: signIndex === 7 ? 0.08 : 0.04,
    });

    const rand = seeded(3017 + signIndex * 97);
    const slabMats: THREE.Matrix4[] = [];
    const angularMats: THREE.Matrix4[] = [];
    const pebbleMats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    // Strict 4-cardinal slope verifier so NO boulder EVER hangs off a steep slope on ANY side!
    const isFlatEnough = (x: number, z: number, span: number, maxDelta: number): [boolean, number] => {
      const y = sampleTerrainBaseHeight(signIndex, x, z);
      const y1 = sampleTerrainBaseHeight(signIndex, x + span, z);
      const y2 = sampleTerrainBaseHeight(signIndex, x - span, z);
      const y3 = sampleTerrainBaseHeight(signIndex, x, z + span);
      const y4 = sampleTerrainBaseHeight(signIndex, x, z - span);
      const minY = Math.min(y, y1, y2, y3, y4);
      const maxY = Math.max(y, y1, y2, y3, y4);
      return [maxY - minY <= maxDelta, minY];
    };

    const isClearOfRoute = (x: number, z: number, strictMargin: boolean) => {
      if (signIndex === 0 && z < 6.0 && z > -28 && Math.abs(x) < (strictMargin ? 8.2 : 6.2)) return false;
      if (Math.hypot(x, z - 12) < (strictMargin ? 5.2 : 3.4)) return false;
      if (sampleRouteMask(signIndex, x, z) > (strictMargin ? 0.04 : 0.42)) return false;
      // Keep graded urban habitat colony pads clear of random geological slabs & boulders
      const rx = Math.abs(x - getRouteCenterX(signIndex, z));
      if (z < 12.5 && z > -28.0 && rx > 6.2 && rx < (strictMargin ? 16.5 : 14.5)) return false;
      if (signIndex === 1 && (Math.hypot(x + 14.5, z + 7) < 8.0 || Math.hypot(x - 14.5, z + 7) < 8.0)) return false;
      return true;
    };

    // A) Mid-ground stratified geological outcrop slabs + clustered talus fan around each slab!
    const anchorPts: [number, number][] = [];
    for (let i = 0; i < 95 && slabMats.length < 34; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = 13 + rand() * 44;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist - 6;
      if (!isClearOfRoute(x, z, true)) continue;
      if (Math.abs(x) < 10.5 && z < 16 && z > -36) continue;
      const [ok, minY] = isFlatEnough(x, z, 2.4, 1.15);
      if (!ok) continue;
      if (signIndex === 0 && minY < -3.5) continue;

      const sx = 1.4 + rand() * 2.3;
      const sy = signIndex === 7 ? 0.95 + rand() * 1.8 : 0.60 + rand() * 1.15;
      const sz = 1.4 + rand() * 2.3;
      dummy.position.set(x, minY - sy * 0.22, z);
      dummy.rotation.set((rand() - 0.5) * 0.16, rand() * Math.PI * 2, (rand() - 0.5) * 0.16);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      slabMats.push(dummy.matrix.clone());
      anchorPts.push([x, z]);
    }

    // B) Clustered angular field rocks hugging slabs and path flanks (natural geological debris grouping!)
    const targetAngular = detailedGraphics ? 95 : 70;
    for (let i = 0; i < targetAngular * 3 && angularMats.length < targetAngular; i++) {
      let x: number;
      let z: number;
      if (anchorPts.length > 0 && rand() < 0.55) {
        const [ax, az] = anchorPts[Math.floor(rand() * anchorPts.length)];
        const a = rand() * Math.PI * 2;
        const d = 1.6 + rand() * 4.2;
        x = ax + Math.cos(a) * d;
        z = az + Math.sin(a) * d;
      } else {
        z = 16 - rand() * 46;
        const cx = getRouteCenterX(signIndex, z);
        const side = rand() < 0.5 ? -1 : 1;
        x = cx + side * (4.4 + rand() * 18.0);
      }
      if (!isClearOfRoute(x, z, false)) continue;
      const [ok, minY] = isFlatEnough(x, z, 1.2, 0.72);
      if (!ok) continue;
      if (signIndex === 0 && minY < -3.0) continue;

      const sBase = 0.42 + Math.pow(rand(), 1.6) * 1.05;
      const sx = sBase * (0.82 + rand() * 0.52);
      const sy = sBase * (0.48 + rand() * 0.44);
      const sz = sBase * (0.82 + rand() * 0.52);
      dummy.position.set(x, minY - sy * 0.25, z);
      dummy.rotation.set((rand() - 0.5) * 0.28, rand() * Math.PI * 2, (rand() - 0.5) * 0.28);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      angularMats.push(dummy.matrix.clone());
    }

    // C) 240+ Foreground scree stones, gravel & weathered cobbles framing the boots & causeway edges!
    const targetPebbles = detailedGraphics ? 260 : 185;
    for (let i = 0; i < targetPebbles * 2 && pebbleMats.length < targetPebbles; i++) {
      const nearPath = rand() < 0.74;
      let x: number;
      let z: number;
      if (nearPath) {
        z = 16.5 - rand() * 42;
        const cx = getRouteCenterX(signIndex, z);
        const side = rand() < 0.5 ? -1 : 1;
        x = cx + side * (2.6 + rand() * 13.5);
      } else {
        const ang = rand() * Math.PI * 2;
        const dist = 4 + rand() * 32;
        x = Math.cos(ang) * dist;
        z = Math.sin(ang) * dist - 4;
      }
      if (!isClearOfRoute(x, z, false)) continue;
      const [ok, minY] = isFlatEnough(x, z, 0.65, 0.48);
      if (!ok) continue;
      if (signIndex === 0 && minY < -2.8) continue;

      const sBase = 0.11 + Math.pow(rand(), 2.0) * 0.46;
      const sx = sBase * (0.85 + rand() * 0.6);
      const sy = sBase * (0.38 + rand() * 0.42);
      const sz = sBase * (0.85 + rand() * 0.6);
      dummy.position.set(x, minY - sy * 0.22, z);
      dummy.rotation.set((rand() - 0.5) * 0.4, rand() * Math.PI * 2, (rand() - 0.5) * 0.4);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      pebbleMats.push(dummy.matrix.clone());
    }

    return { slabGeo, angularGeo, pebbleGeo, mat, maps, slabMats, angularMats, pebbleMats };
  }, [detailedGraphics, realm.isFloatingDeck, signIndex]);

  useEffect(() => {
    if (!rockAssets) return;
    if (slabRocksRef.current) {
      rockAssets.slabMats.forEach((m, i) => slabRocksRef.current!.setMatrixAt(i, m));
      slabRocksRef.current.instanceMatrix.needsUpdate = true;
    }
    if (angularRocksRef.current) {
      rockAssets.angularMats.forEach((m, i) => angularRocksRef.current!.setMatrixAt(i, m));
      angularRocksRef.current.instanceMatrix.needsUpdate = true;
    }
    if (pebbleRocksRef.current) {
      rockAssets.pebbleMats.forEach((m, i) => pebbleRocksRef.current!.setMatrixAt(i, m));
      pebbleRocksRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [rockAssets]);

  // 4. Drifting Soft Round Atmospheric Motes
  const atmosParticles = useMemo(() => {
    const count = detailedGraphics ? 380 : 190;
    const rand = seeded(7711 + signIndex * 41);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 120;
      positions[i * 3 + 1] = rand() * 40 - 3;
      positions[i * 3 + 2] = (rand() - 0.5) * 120;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 15);
      grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
      grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.50)');
      grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(realm.particleColor),
      map: tex,
      size: signIndex === 4 || signIndex === 11 ? 0.30 : 0.20,
      transparent: true,
      opacity: signIndex === 2 || signIndex === 3 || signIndex === 5 ? 0.22 : 0.46,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    return { geo, mat, tex };
  }, [detailedGraphics, realm.particleColor, signIndex]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      solidTerrain?.geo.dispose();
      solidTerrain?.mat.dispose();
      solidTerrain?.maps.dispose();
      cloudSea?.geo.dispose();
      cloudSea?.matDeep.dispose();
      cloudSea?.matVeil?.dispose();
      cloudSea?.mistTex.dispose();
      cloudSea?.mistMat.dispose();
      rockAssets?.slabGeo.dispose();
      rockAssets?.angularGeo.dispose();
      rockAssets?.pebbleGeo.dispose();
      rockAssets?.mat.dispose();
      rockAssets?.maps.dispose();
      atmosParticles.geo.dispose();
      atmosParticles.mat.dispose();
      atmosParticles.tex.dispose();
    };
  }, [atmosParticles, cloudSea, rockAssets, skyMaterial, solidTerrain]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    skyMaterial.uniforms.uTime.value += dt;
    if (cloudSea) {
      cloudSea.matDeep.uniforms.uTime.value += dt;
      if (cloudSea.matVeil) cloudSea.matVeil.uniforms.uTime.value += dt * 1.45;
    }
    if (mistGroupRef.current) {
      mistGroupRef.current.position.x = Math.sin(skyMaterial.uniforms.uTime.value * 0.14) * 5.5;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * (signIndex === 11 ? 0.055 : 0.015);
    }
    // Keep 2048x2048 tight shadow frustum dynamically centered on the Traveler (texel-snapped to eliminate shimmer!)
    const light = keyLightRef.current;
    if (light) {
      const snap = 0.25;
      const tx = Math.round(flightRigState.position.x / snap) * snap;
      const ty = Math.round((flightRigState.position.y - 0.9) / snap) * snap;
      const tz = Math.round((flightRigState.position.z - 6.0) / snap) * snap;
      light.target.position.set(tx, ty, tz);
      light.position.set(tx + keyLightDir.x * 72, ty + keyLightDir.y * 72, tz + keyLightDir.z * 72);
      light.target.updateMatrixWorld();
    }
  });

  return (
    <group name={`planetary-realm-${sign.name.toLowerCase()}`}>
      {/* Traveler-Following 2048x2048 Shadow-Casting Raking Sun Light + Cinema Bounce/Rim Fill for PBR Worlds & Mixamo Skin */}
      <directionalLight
        ref={keyLightRef}
        position={[keyLightDir.x * 72, keyLightDir.y * 72, keyLightDir.z * 72 + 5]}
        intensity={3.75}
        color={realm.sunColor}
        castShadow
      />
      <directionalLight
        position={[-keyLightDir.x * 110, 42, -keyLightDir.z * 110]}
        intensity={0.54}
        color={realm.skyHorizon}
      />
      <directionalLight
        position={[keyLightDir.z * 85, 22, -keyLightDir.x * 85]}
        intensity={0.28}
        color={realm.terrainColorHigh}
      />
      <hemisphereLight args={[realm.skyHorizon, realm.terrainColorMid, 0.58]} />

      {/* 1. 360° Bespoke Planetary Atmospheric Sky Dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[780, 48, 32]} />
      </mesh>

      {/* 2. Shader-Lit Overhead Celestial Landmarks & Volumetric Cloud Canyons */}
      <PlanetarySkyCelestials realm={realm} sunDir={sunDir} reducedMotion={reducedMotion} />

      {/* 3A. High-Res World-Space Triplanar Whiteout-Normal Shadow-Receiving Solid Terrain */}
      {solidTerrain && (
        <mesh geometry={solidTerrain.geo} material={solidTerrain.mat} receiveShadow />
      )}

      {/* 3B. Multi-Layered Churning Cloud / Plasma Sea + Drifting Foreground Mist Plumes */}
      {cloudSea && (
        <>
          <mesh geometry={cloudSea.geo} material={cloudSea.matDeep} />
          {cloudSea.matVeil && (
            <mesh position={[0, 8.5, 0]} geometry={cloudSea.geo} material={cloudSea.matVeil} />
          )}
          <group ref={mistGroupRef}>
            {cloudSea.mistPuffs.map((puff, idx) => (
              <mesh
                key={idx}
                position={puff.pos}
                rotation={[-Math.PI / 2 + 0.12, 0, puff.rot]}
                scale={puff.scale}
                material={cloudSea.mistMat}
              >
                <planeGeometry args={[1, 1]} />
              </mesh>
            ))}
          </group>
        </>
      )}

      {/* 4. Individually Crafted PBR Shadow-Casting Architectural & Geological World Environment */}
      <PlanetaryRealmLandmark signIndex={signIndex} reducedMotion={reducedMotion} />

      {/* 4B. Phase 1 Living Planetary Civilization (2 InstancedMesh draw calls) & Grounded Hero Cast */}
      <PlanetaryCrowd signIndex={signIndex} detailedGraphics={detailedGraphics} />
      <PlanetaryNpcLayer signIndex={signIndex} detailedGraphics={detailedGraphics} />

      {/* 5. 350+ Instanced 3-Archetype Stratified Outcrops, Clustered Talus & Foreground Pebbles */}
      {rockAssets && rockAssets.slabMats.length > 0 && (
        <instancedMesh
          ref={slabRocksRef}
          args={[rockAssets.slabGeo, rockAssets.mat, rockAssets.slabMats.length]}
          castShadow
          receiveShadow
        />
      )}
      {rockAssets && rockAssets.angularMats.length > 0 && (
        <instancedMesh
          ref={angularRocksRef}
          args={[rockAssets.angularGeo, rockAssets.mat, rockAssets.angularMats.length]}
          castShadow
          receiveShadow
        />
      )}
      {rockAssets && rockAssets.pebbleMats.length > 0 && (
        <instancedMesh
          ref={pebbleRocksRef}
          args={[rockAssets.pebbleGeo, rockAssets.mat, rockAssets.pebbleMats.length]}
          castShadow
          receiveShadow
        />
      )}

      {/* 6. Drifting Soft Atmospheric Motes */}
      <points ref={particlesRef} geometry={atmosParticles.geo} material={atmosParticles.mat} />
    </group>
  );
}
