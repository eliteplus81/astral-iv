import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { PlanetaryRealmDescriptor } from './planetaryTerrain';

/** Shared polar sky-ring shader for Saturn's Cassini sky rings & Uranus's vertical rings */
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

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }
  float n1(float x) {
    float i = floor(x);
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(hash11(i), hash11(i + 1.0), f);
  }

  void main() {
    float dist = length(vLocalPos.xy);
    float r = clamp((dist - uInnerR) / max(0.01, uOuterR - uInnerR), 0.0, 1.0);
    float ang = atan(vLocalPos.y, vLocalPos.x);
    float edge = smoothstep(0.0, 0.10, r) * (1.0 - smoothstep(0.91, 1.0, r));
    // Sharp Cassini Division, Encke Gap & dense sunlit B-ring bands
    float cassini = 1.0 - 0.92 * exp(-pow((r - 0.64) / 0.032, 2.0));
    float encke = 1.0 - 0.74 * exp(-pow((r - 0.85) / 0.012, 2.0));
    float bBoost = 0.72 + 0.44 * smoothstep(0.20, 0.36, r) * (1.0 - smoothstep(0.58, 0.63, r));
    float bands = 0.35 + 0.35 * n1(r * 42.0 + 1.4) + 0.30 * n1(r * 165.0 + 3.8);
    // Analytic planet shadow cutting darkly across one shoulder of Saturn's arching rings
    float shadow = uShadowGap > 0.5
      ? (1.0 - 0.80 * smoothstep(0.92, 1.24, ang) * (1.0 - smoothstep(1.62, 1.92, ang)))
      : 1.0;
    vec3 col = mix(uColorB, uColorA, clamp(bands * 0.76 + bBoost * 0.28, 0.0, 1.0)) * (0.90 + bBoost * 0.32) * shadow;
    float alpha = edge * cassini * encke * uOpacity * (0.45 + 0.55 * bands);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Unified custom shader for sky planets/moons (Earthrise, Charon, Phobos/Deimos, Io/Europa, Titan, Triton) */
const CELESTIAL_BODY_VERTEX = /* glsl */ `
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

const CELESTIAL_BODY_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  uniform int uMode; // 0=Earthrise, 1=Charon, 2=RockyMoon(Phobos/Deimos), 3=Io, 4=Europa, 5=Titan, 6=Triton
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSkyBounce;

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
  float fbm3(vec3 p) {
    float v = 0.54 * vnoise(p);
    p = p * 2.15 + vec3(3.9, -2.7, 4.1);
    v += 0.28 * vnoise(p);
    p = p * 2.18 + vec3(-4.2, 5.1, 2.3);
    return v + 0.18 * vnoise(p);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 P = normalize(vLocalPos);
    // Ensure clean three-quarter crescent/gibbous phase visible from camera
    vec3 L = normalize(uSunDir);
    float ndl = dot(N, L);
    float day = smoothstep(-0.18, 0.28, ndl);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.0);

    vec3 albedo = vec3(0.65);
    vec3 atmoColor = vec3(0.0);
    float atmoStr = 0.0;
    float specAmt = 0.0;

    if (uMode == 0) {
      // Photorealistic Earthrise: deep sapphire oceans, emerald/ochre continents, polar caps, swirling clouds & blue limb!
      float contField = fbm3(P * 2.6 + vec3(1.1, 0.4, -0.7));
      float land = smoothstep(0.50, 0.57, contField);
      float arid = smoothstep(0.42, 0.72, fbm3(P * 5.4 + vec3(-2.3, 1.7, 0.8))) * (1.0 - abs(P.y) * 1.15);
      vec3 ocean = mix(vec3(0.03, 0.14, 0.44), vec3(0.06, 0.28, 0.62), smoothstep(0.30, 0.52, contField));
      vec3 continent = mix(vec3(0.14, 0.38, 0.18), vec3(0.62, 0.50, 0.30), clamp(arid, 0.0, 1.0));
      albedo = mix(ocean, continent, land);
      float ice = smoothstep(0.76, 0.88, abs(P.y) + fbm3(P * 6.0) * 0.09);
      albedo = mix(albedo, vec3(0.92, 0.95, 0.98), ice);
      // Swirling dynamic clouds
      vec3 cp = P * 3.8 + vec3(uTime * 0.015, 0.0, -uTime * 0.01);
      float cWarp = vnoise(cp * 0.9);
      float clouds = smoothstep(0.48, 0.76, fbm3(cp + vec3(cWarp * 0.75, -cWarp * 0.4, cWarp * 0.5)));
      albedo = mix(albedo, vec3(0.96, 0.97, 0.99), clouds * 0.88);
      specAmt = (1.0 - land) * (1.0 - clouds) * 0.55;
      atmoColor = vec3(0.32, 0.68, 1.0);
      atmoStr = 0.95;
    } else if (uMode == 1) {
      // Pluto's binary companion Charon: cratered silver-buff water-ice crust + dark crimson Mordor Macula north pole!
      float c1 = fbm3(P * 4.5 + vec3(0.6, -1.2, 2.1));
      float craters = abs(vnoise(P * 11.5) - 0.5) * 2.0;
      float chasma = exp(-pow((P.y + 0.06 + c1 * 0.14) * 14.0, 2.0));
      albedo = mix(vec3(0.46, 0.44, 0.43), vec3(0.74, 0.71, 0.68), smoothstep(0.28, 0.74, c1));
      albedo = mix(albedo, vec3(0.30, 0.28, 0.27), chasma * 0.55);
      albedo *= (0.86 + 0.24 * craters);
      // Mordor Macula dark reddish-brown tholin polar cap
      float mordor = smoothstep(0.54, 0.78, P.y + c1 * 0.16);
      albedo = mix(albedo, vec3(0.30, 0.13, 0.10), mordor * 0.86);
      atmoColor = vec3(0.54, 0.78, 1.0);
      atmoStr = 0.22;
    } else if (uMode == 2) {
      // Mars moons Phobos & Deimos: grooved warm dusty regolith with Stickney crater contrast
      float g = fbm3(P * 5.2 + vec3(2.1, -0.9, 1.4));
      float stickney = smoothstep(0.42, 0.15, length(P - normalize(vec3(0.55, 0.18, 0.81))));
      albedo = mix(vec3(0.38, 0.31, 0.27), vec3(0.66, 0.56, 0.48), smoothstep(0.25, 0.75, g));
      albedo = mix(albedo, vec3(0.26, 0.21, 0.18), stickney * 0.55);
      atmoColor = vec3(0.86, 0.54, 0.36);
      atmoStr = 0.18;
    } else if (uMode == 3) {
      // Jupiter's Io: mottled sulfurous yellow, ochre & dark volcanic calderas
      float s = fbm3(P * 4.8 + vec3(1.2, 2.4, -0.8));
      float patera = smoothstep(0.70, 0.86, vnoise(P * 10.5));
      albedo = mix(vec3(0.78, 0.52, 0.18), vec3(0.95, 0.86, 0.40), smoothstep(0.28, 0.72, s));
      albedo = mix(albedo, vec3(0.24, 0.14, 0.08), patera * 0.75);
      atmoColor = vec3(0.98, 0.78, 0.38);
      atmoStr = 0.22;
    } else if (uMode == 4) {
      // Jupiter's Europa: luminous water-ice crust crisscrossed by warm amber-rust lineae fractures
      float base = fbm3(P * 3.8);
      float cracks = 1.0 - smoothstep(0.02, 0.14, abs(vnoise(P * 8.5 + vec3(base * 1.4)) - 0.5));
      albedo = mix(vec3(0.78, 0.84, 0.89), vec3(0.94, 0.96, 0.98), smoothstep(0.3, 0.75, base));
      albedo = mix(albedo, vec3(0.54, 0.38, 0.28), cracks * 0.65);
      specAmt = 0.25;
      atmoColor = vec3(0.72, 0.88, 1.0);
      atmoStr = 0.24;
    } else if (uMode == 5) {
      // Saturn's Titan: silky golden-orange organic haze globe with warm atmospheric scatter
      float bands = 0.5 + 0.5 * sin(P.y * 8.0 + fbm3(P * 3.0) * 1.2);
      albedo = mix(vec3(0.76, 0.54, 0.24), vec3(0.95, 0.78, 0.44), bands * 0.65 + 0.2);
      atmoColor = vec3(1.0, 0.78, 0.42);
      atmoStr = 0.58;
    } else {
      // Neptune's Triton: frosted pale rose-ivory nitrogen ice with cantaloupe terrain & nitrogen limb haze
      float c = fbm3(P * 5.6 + vec3(-1.4, 0.7, 2.3));
      float southCap = smoothstep(-0.15, -0.55, P.y + c * 0.14);
      albedo = mix(vec3(0.68, 0.72, 0.78), vec3(0.86, 0.78, 0.74), smoothstep(0.3, 0.75, c));
      albedo = mix(albedo, vec3(0.92, 0.85, 0.82), southCap * 0.72);
      atmoColor = vec3(0.56, 0.80, 1.0);
      atmoStr = 0.42;
    }

    vec3 H = normalize(L + V);
    float spec = pow(max(0.0, dot(N, H)), 38.0) * specAmt * day;
    float diff = max(0.0, ndl) * day;
    // Soft ambient sky scatter so shadow side blends naturally into the planetary sky (especially Titan's thick golden haze!)
    float skyLift = uMode == 5 ? 0.62 : 0.32;
    vec3 lit = albedo * (uSkyBounce * skyLift + diff * 1.45 * vec3(1.0, 0.97, 0.92)) + vec3(1.0, 0.96, 0.88) * spec;
    lit += atmoColor * fresnel * atmoStr * (0.14 + 0.86 * smoothstep(-0.22, 0.45, ndl));

    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Braided animated magnetic solar plasma prominence loop shader (Leo · The Sun) */
const PROMINENCE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PROMINENCE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uPhase;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float core = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 0.75);
    float arcFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
    // Braided magnetic filaments flowing upward along both legs of the loop
    float flow1 = 0.5 + 0.5 * sin(vUv.x * 26.0 - uTime * 1.6 + vUv.y * 12.566 + uPhase);
    float flow2 = 0.5 + 0.5 * cos(vUv.x * 44.0 + uTime * 1.1 - vUv.y * 18.85 + uPhase * 1.7);
    float strands = 0.45 + 0.55 * (flow1 * 0.62 + flow2 * 0.38);
    vec3 outerCol = vec3(1.0, 0.34, 0.05);
    vec3 midCol = vec3(1.0, 0.74, 0.18);
    vec3 hotCol = vec3(1.0, 0.96, 0.76);
    vec3 col = mix(outerCol, midCol, core * 0.85 + strands * 0.25);
    col = mix(col, hotCol, pow(core * strands, 2.2) * 0.85);
    float alpha = clamp(core * arcFade * strands * 0.84, 0.0, 0.88);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col * 1.06, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Soft volumetric cloud wall / billowing bank shader for Jupiter storm canyons & Venus cloud decks */
const CLOUD_BANK_VERTEX = /* glsl */ `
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

const CLOUD_BANK_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uLightningColor;
  uniform float uLightningAmt;
  uniform float uOpacity;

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
      mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);
    float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float billow = vnoise(vWorldPos * 0.065 + vec3(uTime * 0.04, 0.0, -uTime * 0.02)) * 0.65
                 + vnoise(vWorldPos * 0.15 - vec3(uTime * 0.05)) * 0.35;
    float wrap = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
    float silver = pow(max(0.0, dot(-V, L)), 3.0) * pow(1.0 - ndv, 1.8) * 0.45;
    vec3 base = mix(uColorLow, uColorHigh, clamp(vLocalPos.y * 0.42 + 0.48 + (billow - 0.5) * 0.45, 0.0, 1.0));
    vec3 col = base * (0.36 + wrap * 0.88 * uSunColor) + uSunColor * silver;
    if (uLightningAmt > 0.01) {
      float flash = pow(max(0.0, sin(uTime * 2.3 + vWorldPos.z * 0.05) * sin(uTime * 5.7 + 1.4)), 14.0);
      col += uLightningColor * flash * uLightningAmt * smoothstep(0.4, -0.5, vLocalPos.y);
    }
    float alpha = clamp(pow(ndv, 1.55) * smoothstep(0.18, 0.78, billow) * uOpacity, 0.0, 0.88);
    if (alpha < 0.015) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function createBodyMaterial(mode: number, sunDir: THREE.Vector3, skyBounce: string) {
  return new THREE.ShaderMaterial({
    vertexShader: CELESTIAL_BODY_VERTEX,
    fragmentShader: CELESTIAL_BODY_FRAGMENT,
    uniforms: {
      uMode: { value: mode },
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone() },
      uSkyBounce: { value: new THREE.Color(skyBounce) },
    },
  });
}

function createIrregularMoonGeo(seed: number): THREE.BufferGeometry {
  // Use indexed SphereGeometry so shared vertices get silky smooth normals (zero jagged facet seams!)
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * 3.1 + seed) * Math.cos(y * 2.8 - seed) * 0.11 +
      Math.sin(z * 5.2 + x * 4.0) * 0.045;
    // Stickney crater smooth indentation on one face
    const dStickney = Math.hypot(x - 0.55, y - 0.18, z - 0.81);
    const dent = dStickney < 0.45 ? -Math.pow((0.45 - dStickney) / 0.45, 2) * 0.22 : 0;
    const s = 1.0 + n + dent;
    pos.setXYZ(i, x * s * 1.22, y * s * 0.92, z * s * 1.04);
  }
  geo.computeVertexNormals();
  return geo;
}

const JUPITER_CLOUD_BANKS: readonly { pos: [number, number, number]; scale: [number, number, number] }[] = [
  { pos: [-56, -4, -18], scale: [34, 24, 38] },
  { pos: [-66, 8, -56], scale: [44, 34, 46] },
  { pos: [-48, -10, 22], scale: [30, 20, 32] },
  { pos: [58, -2, -22], scale: [36, 26, 40] },
  { pos: [68, 10, -60], scale: [46, 36, 48] },
  { pos: [50, -12, 18], scale: [30, 18, 34] },
  { pos: [-18, -14, -92], scale: [48, 22, 34] },
  { pos: [26, -12, -96], scale: [50, 24, 36] },
];

const LIBRA_CLOUD_BANKS: readonly { pos: [number, number, number]; scale: [number, number, number] }[] = [
  { pos: [-46, -13, -12], scale: [34, 13, 30] },
  { pos: [48, -12, -16], scale: [36, 14, 32] },
  { pos: [-34, -14, -64], scale: [44, 15, 34] },
  { pos: [36, -13, -68], scale: [46, 16, 36] },
  { pos: [0, -16, -84], scale: [52, 14, 30] },
  { pos: [-52, -14, 24], scale: [32, 12, 28] },
  { pos: [52, -14, 22], scale: [32, 12, 28] },
];

const SOLAR_PROMINENCES: readonly { pos: [number, number, number]; rotY: number; radius: number; tube: number }[] = [
  { pos: [-62, -20, -68], rotY: 0.42, radius: 50, tube: 2.5 },
  { pos: [58, -19, -74], rotY: -0.48, radius: 56, tube: 2.8 },
  { pos: [4, -22, -118], rotY: 0.08, radius: 70, tube: 3.2 },
  { pos: [-92, -18, -14], rotY: 1.25, radius: 48, tube: 2.4 },
  { pos: [92, -18, -10], rotY: -1.18, radius: 50, tube: 2.4 },
];

export function PlanetarySkyCelestials({
  realm,
  sunDir,
  reducedMotion,
}: {
  realm: PlanetaryRealmDescriptor;
  sunDir: THREE.Vector3;
  reducedMotion: boolean;
}) {
  const animatedMatsRef = useRef<THREE.ShaderMaterial[]>([]);
  const flareGroupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Mesh>(null);

  // Three-quarter sunlit lighting vector for overhead sky bodies so they always display rich crescent/gibbous volume
  const bodyLightDir = useMemo(() => {
    return sunDir
      .clone()
      .add(new THREE.Vector3(sunDir.x >= 0 ? 0.35 : -0.35, 0.32, 0.58))
      .normalize();
  }, [sunDir]);

  const resources = useMemo(() => {
    const mats: THREE.ShaderMaterial[] = [];
    const geos: THREE.BufferGeometry[] = [];
    const animated: THREE.ShaderMaterial[] = [];

    let skyRingMat: THREE.ShaderMaterial | null = null;
    if (realm.skyFeature === 'saturnSkyRings' || realm.skyFeature === 'uranusVerticalRings') {
      const isSaturn = realm.skyFeature === 'saturnSkyRings';
      skyRingMat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        vertexShader: SKY_RING_VERTEX,
        fragmentShader: SKY_RING_FRAGMENT,
        uniforms: {
          uInnerR: { value: isSaturn ? 210 : 195 },
          uOuterR: { value: isSaturn ? 430 : 335 },
          uColorA: { value: new THREE.Color(isSaturn ? '#FFF3D8' : '#DCF7FF') },
          uColorB: { value: new THREE.Color(isSaturn ? '#AD946B' : '#64ACC0') },
          uOpacity: { value: isSaturn ? 0.94 : 0.58 },
          uShadowGap: { value: isSaturn ? 1.0 : 0.0 },
        },
      });
      mats.push(skyRingMat);
    }

    let primaryBodyMat: THREE.ShaderMaterial | null = null;
    let secondaryBodyMat: THREE.ShaderMaterial | null = null;
    let phobosGeo: THREE.BufferGeometry | null = null;
    let deimosGeo: THREE.BufferGeometry | null = null;

    if (realm.skyFeature === 'earthrise') {
      primaryBodyMat = createBodyMaterial(0, bodyLightDir, '#1B3A6B');
      mats.push(primaryBodyMat);
      animated.push(primaryBodyMat);
    } else if (realm.skyFeature === 'plutoCharon') {
      primaryBodyMat = createBodyMaterial(1, bodyLightDir, realm.skyHorizon);
      mats.push(primaryBodyMat);
    } else if (realm.skyFeature === 'marsMoons') {
      primaryBodyMat = createBodyMaterial(2, bodyLightDir, realm.skyHorizon);
      phobosGeo = createIrregularMoonGeo(1.3);
      deimosGeo = createIrregularMoonGeo(4.7);
      mats.push(primaryBodyMat);
      geos.push(phobosGeo, deimosGeo);
    } else if (realm.skyFeature === 'jupiterStorms') {
      primaryBodyMat = createBodyMaterial(3, bodyLightDir, realm.skyHorizon); // Io
      secondaryBodyMat = createBodyMaterial(4, bodyLightDir, realm.skyHorizon); // Europa
      mats.push(primaryBodyMat, secondaryBodyMat);
    } else if (realm.skyFeature === 'saturnSkyRings') {
      primaryBodyMat = createBodyMaterial(5, bodyLightDir, realm.skyHorizon); // Titan
      secondaryBodyMat = createBodyMaterial(4, bodyLightDir, realm.skyHorizon); // Enceladus
      mats.push(primaryBodyMat, secondaryBodyMat);
    } else if (realm.skyFeature === 'uranusVerticalRings') {
      primaryBodyMat = createBodyMaterial(4, bodyLightDir, realm.skyHorizon); // Titania
      mats.push(primaryBodyMat);
    } else if (realm.skyFeature === 'neptuneTriton') {
      primaryBodyMat = createBodyMaterial(6, bodyLightDir, realm.skyHorizon); // Triton
      mats.push(primaryBodyMat);
    }

    let prominenceMats: THREE.ShaderMaterial[] = [];
    if (realm.skyFeature === 'solarProminences') {
      prominenceMats = SOLAR_PROMINENCES.map((_, idx) => {
        const m = new THREE.ShaderMaterial({
          vertexShader: PROMINENCE_VERTEX,
          fragmentShader: PROMINENCE_FRAGMENT,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: { value: 0 },
            uPhase: { value: idx * 1.47 },
          },
        });
        mats.push(m);
        animated.push(m);
        return m;
      });
    }

    let cloudBankMat: THREE.ShaderMaterial | null = null;
    if (realm.skyFeature === 'jupiterStorms' || realm.skyFeature === 'venusRoseClouds') {
      const isJup = realm.skyFeature === 'jupiterStorms';
      cloudBankMat = new THREE.ShaderMaterial({
        vertexShader: CLOUD_BANK_VERTEX,
        fragmentShader: CLOUD_BANK_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColorLow: { value: new THREE.Color(isJup ? '#7A301B' : '#B68C86') },
          uColorHigh: { value: new THREE.Color(isJup ? '#F0CCA4' : '#FCECE2') },
          uSunDir: { value: bodyLightDir.clone() },
          uSunColor: { value: new THREE.Color(realm.sunColor) },
          uLightningColor: { value: new THREE.Color('#FFD9A0') },
          uLightningAmt: { value: isJup ? 0.95 : 0.0 },
          uOpacity: { value: isJup ? 0.88 : 0.82 },
        },
      });
      mats.push(cloudBankMat);
      animated.push(cloudBankMat);
    }

    return {
      mats,
      geos,
      animated,
      skyRingMat,
      primaryBodyMat,
      secondaryBodyMat,
      phobosGeo,
      deimosGeo,
      prominenceMats,
      cloudBankMat,
    };
  }, [bodyLightDir, realm.skyFeature, realm.skyHorizon, realm.sunColor]);

  useEffect(() => {
    animatedMatsRef.current = resources.animated;
  }, [resources.animated]);

  useEffect(() => {
    return () => {
      resources.mats.forEach((m) => m.dispose());
      resources.geos.forEach((g) => g.dispose());
    };
  }, [resources]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) * (reducedMotion ? 0.2 : 1.0);
    const list = animatedMatsRef.current;
    for (let i = 0; i < list.length; i++) {
      if (list[i].uniforms.uTime) {
        list[i].uniforms.uTime.value += dt;
      }
    }
    if (earthRef.current) {
      earthRef.current.rotation.y += dt * 0.015;
    }
    if (flareGroupRef.current) {
      flareGroupRef.current.rotation.y += dt * 0.012;
    }
  });

  return (
    <group name={`sky-celestials-${realm.skyFeature}`}>
      {/* Saturn Cassini Sky Rings + Hazy Golden Titan & Icy Enceladus */}
      {realm.skyFeature === 'saturnSkyRings' && resources.skyRingMat && (
        <>
          <mesh position={[12, -135, -295]} rotation={[0.45, 0.22, -0.30]} material={resources.skyRingMat}>
            <ringGeometry args={[210, 430, 160, 1]} />
          </mesh>
          {resources.primaryBodyMat && (
            <group position={[104, 92, -305]}>
              <mesh material={resources.primaryBodyMat}>
                <sphereGeometry args={[16, 32, 32]} />
              </mesh>
              <mesh scale={1.045}>
                <sphereGeometry args={[16, 24, 24]} />
                <meshBasicMaterial
                  color="#F5C06A"
                  transparent
                  opacity={0.10}
                  side={THREE.BackSide}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  fog={false}
                />
              </mesh>
            </group>
          )}
          {resources.secondaryBodyMat && (
            <mesh position={[-94, 82, -290]} material={resources.secondaryBodyMat}>
              <sphereGeometry args={[6.8, 24, 24]} />
            </mesh>
          )}
        </>
      )}

      {/* Uranus Shimmering Vertical Rings + Frosted Titania */}
      {realm.skyFeature === 'uranusVerticalRings' && resources.skyRingMat && (
        <>
          <mesh position={[28, -36, -270]} rotation={[0.15, 0.16, 1.46]} material={resources.skyRingMat}>
            <ringGeometry args={[195, 335, 128, 1]} />
          </mesh>
          {resources.primaryBodyMat && (
            <mesh position={[-92, 92, -285]} material={resources.primaryBodyMat}>
              <sphereGeometry args={[12.5, 28, 28]} />
            </mesh>
          )}
        </>
      )}

      {/* Cancer · The Moon: Photorealistic Earthrise positioned cleanly in open upper-right sky below toolbar */}
      {realm.skyFeature === 'earthrise' && resources.primaryBodyMat && (
        <group position={[56, 54, -295]}>
          <mesh ref={earthRef} rotation={[0.28, -0.8, 0.14]} material={resources.primaryBodyMat}>
            <sphereGeometry args={[30, 48, 48]} />
          </mesh>
          <mesh scale={1.045}>
            <sphereGeometry args={[30, 32, 32]} />
            <meshBasicMaterial
              color="#68B8FF"
              transparent
              opacity={0.22}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        </group>
      )}

      {/* Scorpio · Pluto: Giant Binary Companion Charon with Mordor Macula prominently framed above the glacier */}
      {realm.skyFeature === 'plutoCharon' && resources.primaryBodyMat && (
        <mesh position={[34, 62, -265]} rotation={[0.18, -0.35, 0.14]} material={resources.primaryBodyMat}>
          <sphereGeometry args={[34, 44, 44]} />
        </mesh>
      )}

      {/* Aries · Mars: Sculpted Smooth-Normal Sunlit Phobos & Deimos cleanly visible in sky frame */}
      {realm.skyFeature === 'marsMoons' && resources.primaryBodyMat && resources.phobosGeo && resources.deimosGeo && (
        <>
          <mesh
            position={[-64, 96, -265]}
            rotation={[0.25, 0.65, -0.18]}
            scale={6.8}
            geometry={resources.phobosGeo}
            material={resources.primaryBodyMat}
          />
          <mesh
            position={[76, 68, -295]}
            rotation={[-0.2, -0.5, 0.3]}
            scale={4.2}
            geometry={resources.deimosGeo}
            material={resources.primaryBodyMat}
          />
        </>
      )}

      {/* Pisces · Neptune: Frosted Salmon-Ivory Triton cleanly framed in open upper-left sky */}
      {realm.skyFeature === 'neptuneTriton' && resources.primaryBodyMat && (
        <group position={[-62, 68, -285]}>
          <mesh rotation={[0.2, 0.5, -0.1]} material={resources.primaryBodyMat}>
            <sphereGeometry args={[21, 36, 36]} />
          </mesh>
          <mesh scale={1.06}>
            <sphereGeometry args={[21, 24, 24]} />
            <meshBasicMaterial
              color="#7CC0FF"
              transparent
              opacity={0.14}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        </group>
      )}

      {/* Sagittarius · Jupiter: Volcanic Io, Icy Europa & Towering Storm Canyon Thunderhead Cloud Walls! */}
      {realm.skyFeature === 'jupiterStorms' && (
        <>
          {resources.primaryBodyMat && (
            <mesh position={[-66, 68, -280]} material={resources.primaryBodyMat}>
              <sphereGeometry args={[14.5, 32, 32]} />
            </mesh>
          )}
          {resources.secondaryBodyMat && (
            <mesh position={[78, 76, -300]} material={resources.secondaryBodyMat}>
              <sphereGeometry args={[11.5, 32, 32]} />
            </mesh>
          )}
          {resources.cloudBankMat && (() => {
            const bankMat = resources.cloudBankMat;
            return JUPITER_CLOUD_BANKS.map((bank, idx) => (
              <mesh
                key={idx}
                position={bank.pos}
                scale={bank.scale}
                material={bankMat}
              >
                <sphereGeometry args={[1, 28, 20]} />
              </mesh>
            ));
          })()}
        </>
      )}

      {/* Libra · Venus: Billowing Pearlescent Rose-Gold Cumulus Cloud Banks Framing the Sky Promenade */}
      {realm.skyFeature === 'venusRoseClouds' && resources.cloudBankMat && (() => {
        const bankMat = resources.cloudBankMat;
        return LIBRA_CLOUD_BANKS.map((bank, idx) => (
          <mesh
            key={idx}
            position={bank.pos}
            scale={bank.scale}
            material={bankMat}
          >
            <icosahedronGeometry args={[1, 2]} />
          </mesh>
        ));
      })()}

      {/* Leo · The Sun: Braided Animated Magnetic Plasma Prominence Loops */}
      {realm.skyFeature === 'solarProminences' && (
        <group ref={flareGroupRef}>
          {SOLAR_PROMINENCES.map((p, idx) => (
            <mesh
              key={idx}
              position={p.pos}
              rotation={[0, p.rotY, 0]}
              material={resources.prominenceMats[idx]}
            >
              <torusGeometry args={[p.radius, p.tube, 14, 72, Math.PI]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
