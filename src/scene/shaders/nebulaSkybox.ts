/**
 * Photorealistic Deep-Space Astrophotography Skybox Shader
 * - Authentic velvety pitch-black Hubble/ESO void (eliminating muddy blotchy fog!)
 * - Crisp, high-frequency Milky Way galactic star-cloud river with dark molecular Great Rift dust lanes
 * - Restrained subtle deep-space dust wisps & resolved unresolved-starlight shimmer
 */

export const NEBULA_SKYBOX_VERTEX = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const NEBULA_SKYBOX_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec3 vWorldDir;

  uniform float uTime;
  uniform vec3 uVoidDeep;
  uniform vec3 uVoidZenith;
  uniform vec3 uMilkyWay;
  uniform vec3 uFireNeb;
  uniform vec3 uEarthNeb;
  uniform vec3 uAirNeb;
  uniform vec3 uWaterNeb;
  uniform vec3 uActiveTint;
  uniform float uNebulaIntensity;
  uniform float uMilkyWayIntensity;
  uniform float uShowArms;
  uniform float uMotionScale;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float t = uTime * 0.0018 * uMotionScale;

    // Deep pitch-black astronomical void (true space photography contrast)
    vec3 color = mix(uVoidDeep, uVoidZenith, smoothstep(-0.6, 0.7, dir.y)) * 0.24;

    // Steeply inclined Milky Way Galactic Plane + warm Sagittarius bulge + crisp dark Great Rift
    vec3 galNormal = normalize(vec3(0.56, 0.62, -0.55));
    vec3 galCoreDir = normalize(vec3(0.46, 0.16, -0.87));
    float galLat = abs(dot(dir, galNormal));
    float coreProx = pow(max(0.0, dot(dir, galCoreDir)), 3.2);

    float mwWide = exp(-galLat * galLat * 34.0);
    float mwCore = exp(-galLat * galLat * 125.0);

    float wA = vnoise(dir * 3.4 + vec3(t, -t * 0.3, 1.3));
    float wB = vnoise(dir * 3.7 + vec3(-2.7, t * 0.4, 4.1));
    vec3 warp = vec3(wA - 0.5, wB - 0.5, (wA - wB) * 0.7);

    float nMacro = vnoise(dir * 5.8 + warp * 0.95);
    float nMid   = vnoise(dir * 13.5 + warp * 1.25 + vec3(5.3, -3.1, 2.7));
    float nFine  = vnoise(dir * 29.0 - warp * 0.90 + vec3(-4.1, 6.2, 1.8));
    float nMicro = vnoise(dir * 62.0 + vec3(2.1, -4.3, 1.5));

    float cloudFbm = 0.48 * nMacro + 0.30 * nMid + 0.15 * nFine + 0.07 * nMicro;
    float ridgeMid = 1.0 - abs(nMid * 2.0 - 1.0);
    float ridgeFin = 1.0 - abs(nFine * 2.0 - 1.0);
    float filaments = pow(clamp(0.58 * ridgeMid * ridgeMid + 0.42 * ridgeFin * ridgeFin, 0.0, 1.0), 2.5);

    // Crisp unresolved starlight shimmer inside Milky Way clouds
    float microStars = pow(smoothstep(0.68, 0.96, nMicro), 3.0) * mwWide;

    // Dark molecular Great Rift silhouette lanes carving through the galactic equator
    float darkDust = smoothstep(0.36, 0.72, 0.52 * nMid + 0.48 * nFine);
    float dustOcclusion = 1.0 - mwCore * darkDust * 0.94;

    vec3 mwCool = uMilkyWay * vec3(0.76, 0.86, 1.05);
    vec3 mwWarm = uMilkyWay * vec3(1.16, 0.92, 0.68);
    vec3 mwTint = mix(mwCool, mwWarm, coreProx * 0.82);

    float mwLuma =
      (mwWide * (0.14 + 0.86 * smoothstep(0.32, 0.80, cloudFbm)) * 0.36 +
       mwCore * (0.34 + 0.66 * filaments) * (0.48 + coreProx * 1.45) +
       microStars * 0.55) *
      dustOcclusion;
    color += mwTint * mwLuma * uMilkyWayIntensity * 0.078 * uShowArms;

    // Ultra-restrained deep-space nebula accents strictly hugging the galactic band (ZERO red/purple void fog!)
    float nebField = 0.58 * nMacro + 0.42 * nMid;
    float bandTight = exp(-galLat * galLat * 18.0);
    float dustMask = 1.0 - smoothstep(0.46, 0.80, darkDust) * 0.72;
    float mWarm = pow(smoothstep(0.52, 0.84, nebField), 2.6) * smoothstep(0.25, 0.85, coreProx);
    float mCool = pow(smoothstep(0.54, 0.86, 1.0 - nebField), 2.6) * (1.0 - coreProx * 0.6);

    float armAmt = uNebulaIntensity * uShowArms * dustMask * bandTight;
    color += (uFireNeb * mWarm * 0.08 + uAirNeb * mCool * 0.07 + uWaterNeb * mCool * 0.05) * armAmt * (0.35 + 1.25 * filaments);

    // Whisper-faint zodiacal plane dust scatter
    float zodiacal = exp(-abs(dir.y) * 18.0);
    color += vec3(0.55, 0.56, 0.62) * zodiacal * 0.0022;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
