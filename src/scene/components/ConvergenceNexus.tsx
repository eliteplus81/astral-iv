import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../../config/app';
import { ELEMENT_PALETTES, ZODIAC_SIGNS, type ZodiacElement } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';

/**
 * Photorealistic Blazing Central Main-Sequence Star Shader
 * - Convective solar plasma granulation + Eddington limb darkening + bright hot core
 * - Replaces the low-poly octahedron crystal with a realistic solar star heart
 */
const CENTRAL_STAR_VERTEX = /* glsl */ `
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

const CENTRAL_STAR_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  uniform float uTime;

  vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0 / 7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x), p1 = vec3(a0.zw, h.y), p2 = vec3(a1.xy, h.z), p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 P = normalize(vLocalPos);
    float t = uTime * 0.12;
    float g1 = snoise(P * 5.2 + vec3(t, -t * 0.6, t * 0.4));
    float g2 = snoise(P * 11.4 + vec3(-t * 0.8, t * 0.9, 1.7));
    float cells = 0.55 * g1 + 0.45 * g2;
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float limb = mix(0.58, 1.38, pow(ndotv, 0.52));
    vec3 col = mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.88, 0.58), smoothstep(-0.4, 0.4, cells));
    col = mix(col, vec3(1.0, 0.98, 0.92), smoothstep(0.25, 0.85, cells) * 0.72 + pow(ndotv, 1.4) * 0.45);
    col = col * limb + vec3(1.0, 0.68, 0.28) * pow(1.0 - ndotv, 2.8) * 0.85;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Creates a procedural optical lens flare + solar corona sprite texture (zero external image files!) */
function createSolarFlareTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;

  // Multi-exponential Mie solar corona radial glow
  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, cx);
  grad.addColorStop(0.0, 'rgba(255, 253, 244, 0.98)');
  grad.addColorStop(0.11, 'rgba(255, 232, 168, 0.66)');
  grad.addColorStop(0.28, 'rgba(255, 178, 86, 0.24)');
  grad.addColorStop(0.58, 'rgba(218, 122, 48, 0.06)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal anamorphic optical streak (Interstellar / cinema lens signature)
  const hGrad = ctx.createLinearGradient(0, cy, size, cy);
  hGrad.addColorStop(0.0, 'rgba(255, 224, 168, 0.0)');
  hGrad.addColorStop(0.22, 'rgba(255, 212, 148, 0.14)');
  hGrad.addColorStop(0.42, 'rgba(255, 240, 206, 0.38)');
  hGrad.addColorStop(0.5, 'rgba(255, 252, 240, 0.62)');
  hGrad.addColorStop(0.58, 'rgba(255, 240, 206, 0.38)');
  hGrad.addColorStop(0.78, 'rgba(255, 212, 148, 0.14)');
  hGrad.addColorStop(1.0, 'rgba(255, 224, 168, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, cy - 1.8, size, 3.6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Central Convergence Solar Heart & Observatory Ecliptic Compass Disk
 * - Photorealistic animated G-type Main-Sequence Central Star lighting all 12 planets
 * - Subtle brushed-brass observatory armillary rings & fine translucent 12-House Ecliptic Compass
 */
export function ConvergenceNexus() {
  const starMeshRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const showOrbitGuides = useUniverseStore((s) => s.cosmos.showOrbitGuides);
  const focusNexus = useUniverseStore((s) => s.focusNexus);

  const starMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CENTRAL_STAR_VERTEX,
        fragmentShader: CENTRAL_STAR_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
        },
      }),
    [],
  );

  const flareTex = useMemo(() => createSolarFlareTexture(), []);

  const ringMatBrass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#BFA26B'),
        emissive: new THREE.Color('#806233'),
        emissiveIntensity: 0.25,
        roughness: 0.34,
        metalness: 0.88,
        transparent: true,
        opacity: 0.65,
      }),
    [],
  );

  const ringMatSilver = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#A8B8CC'),
        emissive: new THREE.Color('#4B5E78'),
        emissiveIntensity: 0.18,
        roughness: 0.28,
        metalness: 0.82,
        transparent: true,
        opacity: 0.45,
      }),
    [],
  );

  // Subtle astronomical observatory 12-House Ecliptic Compass Disk
  const compassGeometries = useMemo(() => {
    const spokePositions: number[] = [];
    const spokeColors: number[] = [];
    const triPositions: number[] = [];
    const triColors: number[] = [];

    const innerR = 16.5;
    const outerR = UNIVERSE_SCALE.ringRadius * 0.96;

    ZODIAC_SIGNS.forEach((s) => {
      const c = new THREE.Color(ELEMENT_PALETTES[s.element].primary);
      const dir = new THREE.Vector3(s.position[0], 0, s.position[2]).normalize();
      spokePositions.push(dir.x * innerR, -1.6, dir.z * innerR);
      spokePositions.push(dir.x * outerR, -1.6, dir.z * outerR);
      spokeColors.push(c.r * 0.65, c.g * 0.65, c.b * 0.65, c.r * 0.22, c.g * 0.22, c.b * 0.22);
    });

    const elements: ZodiacElement[] = ['Fire', 'Earth', 'Air', 'Water'];
    elements.forEach((el, elIdx) => {
      const c = new THREE.Color(ELEMENT_PALETTES[el].primary);
      const indices = [elIdx, elIdx + 4, elIdx + 8];
      for (let i = 0; i < 3; i++) {
        const a = ZODIAC_SIGNS[indices[i]].position;
        const b = ZODIAC_SIGNS[indices[(i + 1) % 3]].position;
        triPositions.push(a[0] * 0.82, -1.7, a[2] * 0.82);
        triPositions.push(b[0] * 0.82, -1.7, b[2] * 0.82);
        triColors.push(c.r * 0.72, c.g * 0.72, c.b * 0.72, c.r * 0.72, c.g * 0.72, c.b * 0.72);
      }
    });

    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.Float32BufferAttribute(spokePositions, 3));
    spokeGeo.setAttribute('color', new THREE.Float32BufferAttribute(spokeColors, 3));

    const triGeo = new THREE.BufferGeometry();
    triGeo.setAttribute('position', new THREE.Float32BufferAttribute(triPositions, 3));
    triGeo.setAttribute('color', new THREE.Float32BufferAttribute(triColors, 3));

    return { spokeGeo, triGeo };
  }, []);

  useEffect(() => {
    return () => {
      starMat.dispose();
      flareTex?.dispose();
      ringMatBrass.dispose();
      ringMatSilver.dispose();
      compassGeometries.spokeGeo.dispose();
      compassGeometries.triGeo.dispose();
    };
  }, [compassGeometries, flareTex, ringMatBrass, ringMatSilver, starMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = reducedMotion ? 0.18 : 1.0;
    starMat.uniforms.uTime.value += dt * speed;

    if (starMeshRef.current) {
      starMeshRef.current.rotation.y += dt * 0.08 * speed;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.08 * speed;
      outerRingRef.current.rotation.x += dt * 0.04 * speed;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y -= dt * 0.12 * speed;
      midRingRef.current.rotation.z -= dt * 0.06 * speed;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= dt * 0.15 * speed;
      innerRingRef.current.rotation.y += dt * 0.10 * speed;
    }
  });

  return (
    <group
      position={UNIVERSE_SCALE.nexusPosition}
      name="central-convergence-nexus"
      onClick={(e) => {
        e.stopPropagation();
        focusNexus();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      {/* Photorealistic Blazing Central Main-Sequence Star */}
      <mesh ref={starMeshRef} material={starMat}>
        <sphereGeometry args={[4.4, 40, 40]} />
      </mesh>

      {/* Smooth multi-exponential Mie solar corona & subtle anamorphic cinema lens flare */}
      {flareTex && (
        <sprite scale={[38, 38, 1]}>
          <spriteMaterial
            map={flareTex}
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Ultra-fine observatory brushed-brass armillary gimbal rings */}
      <mesh ref={innerRingRef} material={ringMatSilver} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[7.4, 0.042, 10, 96]} />
      </mesh>
      <mesh ref={midRingRef} material={ringMatBrass} rotation={[Math.PI / 2.2, -0.35, 0.4]}>
        <torusGeometry args={[10.4, 0.058, 10, 112]} />
      </mesh>
      <mesh ref={outerRingRef} material={ringMatSilver} rotation={[0.32, 0.8, Math.PI / 5]}>
        <torusGeometry args={[13.6, 0.038, 10, 128]} />
      </mesh>

      {/* Whisper-clean Astronomical 12-House Ecliptic Compass Disk */}
      {showOrbitGuides && (
        <group name="ecliptic-compass-disk">
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
            <ringGeometry args={[24.0, 24.16, 96]} />
            <meshBasicMaterial
              color="#D4B876"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
            <ringGeometry args={[48.0, 48.14, 128]} />
            <meshBasicMaterial
              color="#A8C2E0"
              transparent
              opacity={0.09}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <lineSegments geometry={compassGeometries.spokeGeo}>
            <lineBasicMaterial
              vertexColors
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </lineSegments>
          <lineSegments geometry={compassGeometries.triGeo}>
            <lineBasicMaterial
              vertexColors
              transparent
              opacity={0.12}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </lineSegments>
        </group>
      )}
    </group>
  );
}
