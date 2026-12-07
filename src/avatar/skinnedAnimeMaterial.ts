import * as THREE from 'three';

const SKINNED_ANIME_VERTEX = /* glsl */ `
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>

varying vec3 vN;
varying vec3 vW;
varying vec2 vUv;

void main() {
  vUv = uv;
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>

  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>

  vec4 worldPos4 = modelMatrix * vec4(transformed, 1.0);
  vW = worldPos4.xyz;
  vN = normalize(mat3(modelMatrix) * objectNormal);
  gl_Position = projectionMatrix * viewMatrix * worldPos4;
}
`;

/**
 * Cinema-Grade Physically Based Human Avatar Shader
 * - Cotangent-frame screen-space derivative procedural micro-normals (dermal pores, fabric twill, pebble leather, hair strands)
 * - Dual-lobe GGX specular + wavelength-dependent RGB Burley/wrap Subsurface Scattering calibrated across all skin tones
 * - Realistic wet-cornea fibrous human eyes with crisp solar & cosmic IBL catchlights
 * - Matte woven textile BRDF with Charlie microfiber grazing sheen & brushed metallic embroidery (zero latex glare / zero neon glow)
 * - World-space dynamic solar key + planetary bounce + sky hemisphere lighting (reacts live in space & inside all 12 planets!)
 */
const SKINNED_ANIME_FRAGMENT = /* glsl */ `
precision highp float;

varying vec3 vN;
varying vec3 vW;
varying vec2 vUv;

uniform sampler2D uTex;
uniform float uTime;
uniform float uMatType;
uniform float uMatBoost;
uniform float uAlphaCut;
uniform vec3 uSkin;
uniform vec3 uHair;
uniform vec3 uGar1;
uniform vec3 uGar2;
uniform vec3 uTrim;
uniform vec3 uExt;
uniform vec3 uEye;
uniform float uSheen;
uniform float uIrid;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uBounceColor;

const float PI = 3.14159265;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// Construct orthonormal world-space cotangent frame for high-frequency micro-normal bump mapping
mat3 cotangentFrame(vec3 N, vec3 p, vec2 uv) {
  vec3 dp1 = dFdx(p);
  vec3 dp2 = dFdy(p);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-8);
  return mat3(T * invmax, B * invmax, N);
}

vec3 perturbFromHeight(vec3 N, vec3 p, vec2 uv, float h, float hx, float hy, float strength) {
  mat3 TBN = cotangentFrame(N, p, uv);
  vec3 mapN = normalize(vec3((h - hx) * strength, (h - hy) * strength, 1.0));
  return normalize(TBN * mapN);
}

// GGX Microfacet Specular BRDF
float D_GGX(float ndh, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndh * a2 - ndh) * ndh + 1.0;
  return a2 / (PI * d * d + 1e-5);
}

float V_SmithGGX(float ndv, float ndl, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float ggxV = ndl * sqrt(ndv * ndv * (1.0 - a2) + a2);
  float ggxL = ndv * sqrt(ndl * ndl * (1.0 - a2) + a2);
  return 0.5 / (ggxV + ggxL + 1e-5);
}

vec3 F_Schlick(float u, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - u, 0.0, 1.0), 5.0);
}

// Charlie / Estevez-Kulla cloth microfiber sheen distribution
float D_Charlie(float rough, float ndh) {
  float invR = 1.0 / max(0.05, rough * rough);
  float cos2h = ndh * ndh;
  float sin2h = max(1.0 - cos2h, 0.0078125);
  return (2.0 + invR) * pow(sin2h, invR * 0.5) / (2.0 * PI);
}

vec3 samplePhysicalEnv(vec3 R, vec3 skyC, vec3 bounceC, vec3 sunD, vec3 sunC, float rough) {
  float up = R.y * 0.5 + 0.5;
  vec3 nadir = bounceC * 0.35 + vec3(0.02, 0.025, 0.035);
  vec3 horiz = mix(skyC * 0.65, bounceC * 0.72, 0.45) + vec3(0.05, 0.06, 0.08);
  vec3 zenith = skyC * 0.95 + vec3(0.08, 0.11, 0.16);
  vec3 env = mix(nadir, horiz, smoothstep(0.0, 0.50, up));
  env = mix(env, zenith, smoothstep(0.46, 1.0, up));
  float specExp = mix(120.0, 6.0, rough * rough);
  float sunSpec = pow(max(0.0, dot(R, sunD)), specExp) * mix(1.4, 0.22, rough);
  float fillSpec = pow(max(0.0, dot(R, normalize(vec3(-sunD.x, 0.35, -sunD.z)))), 8.0) * 0.22;
  return env + sunC * sunSpec + skyC * fillSpec;
}

vec3 ggxSpecular(vec3 N, vec3 V, vec3 L, float rough, vec3 F0) {
  vec3 H = normalize(L + V);
  float ndl = max(0.0, dot(N, L));
  float ndv = max(0.001, dot(N, V));
  float ndh = max(0.0, dot(N, H));
  float vdh = max(0.0, dot(V, H));
  float D = D_GGX(ndh, rough);
  float Vis = V_SmithGGX(ndv, ndl, rough);
  vec3 F = F_Schlick(vdh, F0);
  return D * Vis * F * ndl;
}

void main() {
  vec4 t = texture2D(uTex, vUv);
  if (uAlphaCut > 0.01 && t.a < uAlphaCut) discard;

  vec3 N0 = normalize(vN);
  if (!gl_FrontFacing) N0 = -N0;
  vec3 V = normalize(cameraPosition - vW);
  float ndv0 = clamp(dot(N0, V), 0.001, 1.0);
  float hemi = N0.y * 0.5 + 0.5;

  // World-space primary solar key light + soft camera-side studio bounce so facial features read naturally
  vec3 Lkey = normalize(uSunDir);
  vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), V) + vec3(0.0001, 0.0, 0.0));
  vec3 Lfill = normalize(mix(-Lkey, V * 0.65 - camRight * 0.55 + vec3(0.0, 0.32, 0.0), 0.55));
  vec3 Lrim = normalize(-V * 0.45 - Lkey * 0.55 + vec3(0.0, 0.52, 0.0));

  float skinLum = dot(uSkin, vec3(0.299, 0.587, 0.114));
  vec3 col = vec3(0.0);
  float outA = (uAlphaCut > 0.01) ? 1.0 : t.a;

  if (uMatType < 0.5) {
    // 0: Stylized Face Skin (clean soft portrait PBR)
    vec3 tLin = pow(max(t.rgb, vec3(0.001)), vec3(1.85)) / 0.85;
    vec3 alb = uSkin * mix(vec3(1.0), tLin, 0.92);
    float ndl = dot(N0, Lkey);
    vec3 wrap = clamp((vec3(ndl) + vec3(0.42, 0.22, 0.14)) / (1.0 + vec3(0.42, 0.22, 0.14)), 0.0, 1.0);
    float fill = max(0.0, dot(N0, Lfill)) * 0.34;
    vec3 amb = alb * mix(uBounceColor * 0.24 + vec3(0.05), uSkyColor * 0.34 + vec3(0.09), hemi);
    vec3 dif = alb * (wrap * uSunColor * 0.92 + fill * (uSkyColor * 0.45 + vec3(0.45)));
    vec3 spec = ggxSpecular(N0, V, Lkey, 0.46, vec3(0.028)) * uSunColor * 0.45;
    col = amb + dif + spec;
    outA = 1.0;
  } else if (uMatType < 1.5) {
    // 1: Photorealistic Anatomical Human Skin (Micro-pore bump + RGB Burley SSS + Dual-Lobe GGX!)
    vec2 poreUv = vUv * 260.0;
    float p0 = vnoise2(poreUv) * 0.65 + vnoise2(poreUv * 2.3 + vec2(4.1, 2.7)) * 0.35;
    float px = vnoise2(poreUv + vec2(0.45, 0.0)) * 0.65 + vnoise2((poreUv + vec2(0.45, 0.0)) * 2.3 + vec2(4.1, 2.7)) * 0.35;
    float py = vnoise2(poreUv + vec2(0.0, 0.45)) * 0.65 + vnoise2((poreUv + vec2(0.0, 0.45)) * 2.3 + vec2(4.1, 2.7)) * 0.35;
    vec3 N = perturbFromHeight(N0, vW, vUv, p0, px, py, 0.28);

    vec3 tLin = pow(max(t.rgb, vec3(0.001)), vec3(1.95)) / 0.84;
    float cavityAO = clamp(0.32 + 0.78 * dot(tLin, vec3(0.333)), 0.22, 1.06);
    vec3 alb = uSkin * mix(vec3(1.0), tLin, 0.94);

    float lipMask = 0.0;
    if (uMatBoost > 0.5) {
      lipMask = clamp((1.0 - t.a) / 0.80, 0.0, 1.0);
      vec3 lipTint = mix(
        uSkin * vec3(0.74, 0.44, 0.42) + vec3(0.012, 0.004, 0.004),
        uSkin * vec3(0.92, 0.58, 0.55),
        smoothstep(0.05, 0.48, skinLum)
      );
      alb = mix(alb, lipTint * (0.52 + 0.56 * tLin.r), lipMask * 0.86);
      outA = 1.0;
    }

    // Wavelength-dependent RGB Subsurface Scattering (deeper red dermal scatter across terminator)
    float ndl = dot(N, Lkey);
    float ndl0 = dot(N0, Lkey);
    vec3 sssRadius = mix(vec3(0.34, 0.14, 0.08), vec3(0.56, 0.24, 0.14), smoothstep(0.04, 0.45, skinLum));
    vec3 sssWrap = clamp((vec3(ndl) + sssRadius) / (1.0 + sssRadius), 0.0, 1.0);
    // Warm capillary blood scatter band right at the shadow terminator
    float termBand = exp(-pow((ndl0 + 0.04) * 3.0, 2.0));
    vec3 dermalTint = mix(vec3(0.66, 0.16, 0.07), vec3(0.96, 0.28, 0.16), smoothstep(0.04, 0.45, skinLum));
    vec3 sssGlow = alb * dermalTint * termBand * 0.44;
    // Backlit ear/finger thin translucency
    float backScatter = pow(clamp(dot(-V, Lkey), 0.0, 1.0), 3.0) * pow(1.0 - ndv0, 2.0);
    vec3 translucency = dermalTint * alb * backScatter * 0.42;

    // Soft hemisphere sky + planetary ground bounce ambient
    vec3 ambLight = mix(uBounceColor * 0.28 + vec3(0.045, 0.042, 0.048), uSkyColor * 0.34 + vec3(0.085, 0.09, 0.105), hemi);
    float fillKey = max(0.0, dot(N, Lfill)) * 0.32;
    vec3 dif = alb * (ambLight * cavityAO + sssWrap * uSunColor * 1.04 + fillKey * (uSkyColor * 0.35 + vec3(0.38, 0.39, 0.42)));

    // Dual-Lobe GGX Human Skin Specular (tight skin oil + broad matte epidermis; moist lips tighter)
    float rTight = mix(0.36, 0.24, lipMask);
    float rBroad = mix(0.68, 0.48, lipMask);
    vec3 specKey = (ggxSpecular(N, V, Lkey, rTight, vec3(0.028)) * 0.32 +
                    ggxSpecular(N, V, Lkey, rBroad, vec3(0.028)) * 0.68) * uSunColor * mix(0.85, 1.35, lipMask);
    vec3 specFill = ggxSpecular(N, V, Lfill, 0.56, vec3(0.024)) * (uSkyColor * 0.3 + vec3(0.35)) * 0.32;

    // Subtle grazing IBL skin sheen + optional celestial sheen (0.04 default -> realistic!)
    vec3 R = reflect(-V, N);
    vec3 envSpec = samplePhysicalEnv(R, uSkyColor, uBounceColor, Lkey, uSunColor, rTight) *
                   F_Schlick(ndv0, vec3(0.026)) * 0.32 * cavityAO;
    float rim = pow(1.0 - ndv0, 4.2) * max(0.0, dot(N0, Lrim) * 0.5 + 0.5);
    vec3 subtleRim = mix(uSkyColor * 0.38 + vec3(0.14), uExt * 0.55, clamp(uSheen, 0.0, 0.65)) * rim * (0.14 + uSheen * 0.45);

    col = dif + sssGlow + translucency + specKey + specFill + envSpec + subtleRim;
  } else if (uMatType < 2.5) {
    // 2: Tailored Matte Woven Textile (tunic/dress/pants) OR Grained Leather Boots (uMatBoost > 1.5) + Brushed Metal Hardware
    float foldLum = clamp(t.r, 0.0, 1.0);
    float secMask = smoothstep(0.28, 0.78, t.g);
    float metalMask = smoothstep(0.24, 0.76, t.b);
    float isLeather = step(1.5, uMatBoost);

    // High-frequency procedural micro-normal (fine wool/herringbone twill vs grained oiled leather)
    vec2 wUv = vUv * mix(220.0, 150.0, isLeather);
    float macroFold = vnoise2(vUv * 18.0 + vec2(0.0, vUv.x * 3.5));
    float h0, hx, hy;
    if (isLeather > 0.5) {
      h0 = vnoise2(wUv) * 0.65 + vnoise2(wUv * 2.2 + vec2(3.1)) * 0.35;
      hx = vnoise2(wUv + vec2(0.4, 0.0)) * 0.65 + vnoise2((wUv + vec2(0.4, 0.0)) * 2.2 + vec2(3.1)) * 0.35;
      hy = vnoise2(wUv + vec2(0.0, 0.4)) * 0.65 + vnoise2((wUv + vec2(0.0, 0.4)) * 2.2 + vec2(3.1)) * 0.35;
    } else {
      float diag0 = sin((wUv.x + wUv.y) * 1.45) * 0.5 + 0.5;
      float cross0 = sin((wUv.x - wUv.y) * 1.45) * 0.5 + 0.5;
      h0 = mix(diag0, cross0, 0.45) * 0.62 + vnoise2(wUv * 0.32) * 0.28 + macroFold * 0.10;
      vec2 wX = wUv + vec2(0.45, 0.0);
      hx = mix(sin((wX.x + wX.y) * 1.45) * 0.5 + 0.5, sin((wX.x - wX.y) * 1.45) * 0.5 + 0.5, 0.45) * 0.62 + vnoise2(wX * 0.32) * 0.28 + vnoise2((vUv + vec2(0.002, 0.0)) * 18.0) * 0.10;
      vec2 wY = wUv + vec2(0.0, 0.45);
      hy = mix(sin((wY.x + wY.y) * 1.45) * 0.5 + 0.5, sin((wY.x - wY.y) * 1.45) * 0.5 + 0.5, 0.45) * 0.62 + vnoise2(wY * 0.32) * 0.28 + vnoise2((vUv + vec2(0.0, 0.002)) * 18.0) * 0.10;
    }
    vec3 N = perturbFromHeight(N0, vW, vUv, h0, hx, hy, mix(0.62, 0.72, isLeather));

    // Tailored dark oiled-espresso leather boots vs sleek matte-wool modern explorer techwear
    // Tone down medieval hem/collar secMask stripes into refined tone-on-tone tailored panel seams
    float scuff = vnoise2(vUv * 42.0);
    vec3 leatherBase = mix(vec3(0.018, 0.012, 0.010), vec3(0.056, 0.036, 0.025), clamp(foldLum * 0.78 + scuff * 0.22, 0.0, 1.0));
    vec3 subtleTrim = mix(uGar1 * 1.18, uGar2 * 0.72, 0.34);
    vec3 wovenBase = mix(uGar1, subtleTrim, secMask * 0.65) * (0.40 + 0.74 * foldLum) * (0.91 + 0.18 * macroFold);
    vec3 baseCol = mix(wovenBase, leatherBase, isLeather);

    float ndl = max(0.0, dot(N, Lkey));
    float fill = max(0.0, dot(N, Lfill)) * 0.22;
    vec3 ambLight = mix(uBounceColor * 0.26 + vec3(0.032, 0.036, 0.044), uSkyColor * 0.36 + vec3(0.072, 0.080, 0.098), hemi);

    // Cloth Charlie microfiber velvet grazing sheen vs oiled-leather crisp GGX specular highlights
    vec3 H = normalize(Lkey + V);
    float ndh = max(0.0, dot(N, H));
    float clothRough = mix(0.74, 0.44, secMask * 0.5);
    float sheenTerm = D_Charlie(clothRough, ndh) * (0.28 + 0.22 * (1.0 - ndv0)) * (ndl * 0.74 + 0.26);
    vec3 clothSpec = mix(baseCol * 1.45 + vec3(0.11), uGar2 * 0.75 + vec3(0.14), secMask) * sheenTerm * 0.36;
    float leatherRough = mix(0.20, 0.34, scuff);
    vec3 leatherSpec = ggxSpecular(N, V, Lkey, leatherRough, vec3(0.056)) * uSunColor * 1.35;
    vec3 R = reflect(-V, N);
    vec3 envRefl = samplePhysicalEnv(R, uSkyColor, uBounceColor, Lkey, uSunColor, mix(0.70, leatherRough, isLeather)) *
                   F_Schlick(ndv0, vec3(mix(0.044, 0.062, isLeather))) * mix(0.28, 0.88, isLeather);
    float clothRim = pow(1.0 - ndv0, 3.0) * (0.35 + 0.65 * max(0.0, dot(N0, Lrim) * 0.5 + 0.5));
    vec3 atmoRim = (uSkyColor * 0.48 + uSunColor * 0.34) * clothRim * 0.44;

    vec3 clothOrLeather = baseCol * (ambLight + ndl * uSunColor * 1.44 + fill * (uSkyColor * 0.32 + vec3(0.30))) +
                          mix(clothSpec, leatherSpec, isLeather) + envRefl + atmoRim;

    // Brushed metallic hardware / embroidery thread (real metallic PBR reflections!)
    vec3 metalF0 = uTrim;
    vec3 metalEnv = samplePhysicalEnv(R, uSkyColor, uBounceColor, Lkey, uSunColor, 0.28) * F_Schlick(ndv0, metalF0);
    vec3 metalSpec = ggxSpecular(N, V, Lkey, 0.28, metalF0) * uSunColor * 1.35 +
                     ggxSpecular(N, V, Lfill, 0.36, metalF0) * (uSkyColor * 0.4 + vec3(0.35)) * 0.45;
    vec3 metalCol = metalEnv * 0.85 + metalSpec + uTrim * ambLight * 0.18;

    col = mix(clothOrLeather, metalCol, metalMask);
  } else if (uMatType < 3.5) {
    // 3: Natural Anisotropic Human Hair (Marschner Dual-Lobe R + TRT + Fine Strand Micro-Normal)
    vec2 sUv = vec2(vUv.x * 420.0, vUv.y * 64.0);
    float s0 = vnoise2(sUv);
    float sx = vnoise2(sUv + vec2(0.5, 0.0));
    float sy = vnoise2(sUv + vec2(0.0, 0.5));
    vec3 N = perturbFromHeight(N0, vW, vUv, s0, sx, sy, 0.45);

    float strand = 0.44 + 0.68 * t.r * (0.85 + 0.30 * s0);
    float rootAO = clamp(0.45 + 0.58 * t.r, 0.32, 1.05);
    vec3 hairBase = uHair * strand;

    // Smooth meridian hair tangent avoiding pole/seam flip artifacts on crown & back of skull
    vec3 upAxis = abs(N.y) < 0.94 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
    vec3 B = normalize(upAxis - N * dot(upAxis, N));
    vec3 H = normalize(Lkey + V);
    // Marschner R lobe (subtle colorless sheen) & TRT melanin-tinted internal lobe
    vec3 T1 = normalize(B + N * 0.14);
    vec3 T2 = normalize(B - N * 0.18);
    float th1 = dot(T1, H);
    float th2 = dot(T2, H);
    float sin1 = sqrt(max(0.0, 1.0 - th1 * th1));
    float sin2 = sqrt(max(0.0, 1.0 - th2 * th2));
    float ndlKey = max(0.0, dot(N0, Lkey));
    float specR = pow(sin1, 46.0) * 0.24 * smoothstep(-0.08, 0.42, ndlKey);
    float specTRT = pow(sin2, 16.0) * 0.28 * smoothstep(-0.12, 0.35, ndlKey);

    float ndl = clamp(dot(N, Lkey) * 0.72 + 0.28, 0.0, 1.0);
    float fill = max(0.0, dot(N, Lfill)) * 0.28;
    vec3 ambLight = mix(uBounceColor * 0.22 + vec3(0.032), uSkyColor * 0.30 + vec3(0.068), hemi);
    vec3 dif = hairBase * (ambLight * rootAO + ndl * uSunColor * 0.92 + fill * (uSkyColor * 0.30 + vec3(0.32)));
    vec3 hiCol1 = mix(vec3(0.96, 0.94, 0.90), uHair * 1.5 + vec3(0.10), 0.46);
    vec3 hiCol2 = uHair * 1.85 + vec3(0.08, 0.056, 0.042);
    float rim = pow(1.0 - ndv0, 3.6) * max(0.0, dot(N0, Lrim) * 0.5 + 0.5);
    vec3 rimCol = (uHair * 1.3 + uSkyColor * 0.32 + uSunColor * 0.20) * rim * 0.34;

    col = dif + (hiCol1 * specR + hiCol2 * specTRT) * uSunColor * strand + rimCol;
  } else if (uMatType < 4.5) {
    // 4: Refined Silk Hair Ribbon
    float ndl = max(0.0, dot(N0, Lkey));
    vec3 ribBase = mix(uGar2, uTrim, 0.28);
    col = ribBase * (0.24 + 0.78 * ndl * uSunColor) + ggxSpecular(N0, V, Lkey, 0.38, vec3(0.04)) * uSunColor * 0.5;
  } else if (uMatType < 5.5) {
    if (uMatBoost > 0.5) {
      // 5B: Photorealistic Wet-Cornea Fibrous Human Spherical Eye
      float lum = t.r;
      float irisMask = smoothstep(0.08, 0.28, t.g);
      float pupilMask = 1.0 - smoothstep(0.08, 0.20, lum);
      float limbalRing = irisMask * smoothstep(0.28, 0.08, t.g) * 0.65;

      // Procedural fine radial iris stroma fibers
      vec2 irisCentered = vUv * 2.0 - 1.0;
      float irisAng = atan(irisCentered.y, irisCentered.x);
      float fibers = 0.78 + 0.22 * vnoise2(vec2(irisAng * 14.0, length(irisCentered) * 28.0));

      float ndl = clamp(dot(N0, Lkey) * 0.78 + 0.22, 0.0, 1.0);
      float fill = max(0.0, dot(N0, Lfill)) * 0.28;
      // Subtle upper eyelid ambient occlusion shadow across top of eyeball
      float lidAO = smoothstep(0.62, 0.15, N0.y);
      vec3 sclera = vec3(0.76, 0.74, 0.73) * (0.58 + 0.42 * lum) * (0.28 + 0.72 * ndl * uSunColor + fill * 0.32) * (0.68 + 0.32 * lidAO);
      vec3 irisOuter = uEye * 0.26;
      vec3 irisInner = uEye * 0.74 + vec3(0.045, 0.030, 0.016);
      vec3 irisCol = mix(irisOuter, irisInner, smoothstep(0.16, 0.84, lum)) * fibers * (1.0 - limbalRing * 0.58);
      irisCol *= (0.34 + 0.78 * ndl * uSunColor + fill * 0.35);

      vec3 eyeBase = mix(sclera, irisCol, irisMask);
      eyeBase = mix(eyeBase, vec3(0.004, 0.004, 0.006), pupilMask);

      // Wet Cornea sharp dual catchlight + crisp environment reflection
      vec3 R = reflect(-V, N0);
      vec3 corneaSun = ggxSpecular(N0, V, Lkey, 0.045, vec3(0.045)) * uSunColor * 1.45;
      vec3 corneaFill = ggxSpecular(N0, V, normalize(V + camRight * 0.35 + vec3(0.0, 0.45, 0.0)), 0.065, vec3(0.032)) * 0.45;
      vec3 corneaEnv = samplePhysicalEnv(R, uSkyColor, uBounceColor, Lkey, uSunColor, 0.05) * F_Schlick(ndv0, vec3(0.038)) * 0.55;
      col = eyeBase + corneaSun + corneaFill + corneaEnv;
      outA = 1.0;
    } else {
      // 5A: Stylized Gemstone Iris
      float lum = t.r;
      float glowM = pow(t.g, 1.7);
      float ndl = clamp(dot(N0, Lkey) * 0.7 + 0.3, 0.0, 1.0);
      vec3 irisDark = mix(vec3(0.004, 0.004, 0.008), uEye * 0.14, 0.38);
      vec3 irisDeep = uEye * 0.38 + vec3(0.015, 0.010, 0.008);
      vec3 irisMid = uEye * 0.78 + vec3(0.042, 0.030, 0.022);
      vec3 baseI = mix(irisDark, irisDeep, smoothstep(0.14, 0.42, lum));
      baseI = mix(baseI, irisMid, smoothstep(0.38, 0.82, lum));
      vec3 crescent = (uEye * 0.60 + uExt * 0.14 + vec3(0.08)) * glowM * 0.55;
      vec3 cornea = ggxSpecular(N0, V, Lkey, 0.06, vec3(0.04)) * uSunColor * 0.9;
      col = baseI * (0.65 + 0.42 * ndl) + crescent + cornea;
    }
  } else {
    // 6: Facial Details (catchlights, sclera, lashes, hair-matched brows, mouth)
    float ndl = clamp(dot(N0, Lkey) * 0.72 + 0.28, 0.0, 1.0);
    if (uMatBoost > 0.5) {
      col = pow(t.rgb, vec3(1.1)) * vec3(1.15, 1.18, 1.24);
      outA = clamp(t.a * 1.30, 0.0, 1.0);
    } else if (uMatBoost > -0.5) {
      vec3 sc = pow(t.rgb, vec3(1.65));
      col = sc * (0.55 + 0.42 * ndl);
      outA = 1.0;
    } else if (uMatBoost > -1.5) {
      col = vec3(0.012, 0.010, 0.012) * (0.5 + 0.5 * ndl);
      outA = clamp(t.a * 1.45, 0.0, 1.0);
    } else if (uMatBoost > -2.5) {
      col = mix(uHair * 0.28, vec3(0.015, 0.012, 0.012), 0.42) * (0.45 + 0.55 * ndl);
      outA = clamp(t.a * 1.38, 0.0, 1.0);
    } else {
      vec3 lipCol = mix(
        uSkin * vec3(0.74, 0.44, 0.42) + vec3(0.012, 0.004, 0.004),
        uSkin * vec3(0.92, 0.58, 0.56),
        smoothstep(0.05, 0.46, skinLum)
      );
      col = pow(t.rgb, vec3(1.8)) * lipCol * (0.45 + 0.55 * ndl);
      outA = 1.0;
    }
  }

  gl_FragColor = vec4(col, outA);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export interface SkinnedAnimePaletteUniforms {
  uTime: { value: number };
  uSkin: { value: THREE.Color };
  uHair: { value: THREE.Color };
  uGar1: { value: THREE.Color };
  uGar2: { value: THREE.Color };
  uTrim: { value: THREE.Color };
  uExt: { value: THREE.Color };
  uEye: { value: THREE.Color };
  uSheen: { value: number };
  uIrid: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uSkyColor: { value: THREE.Color };
  uBounceColor: { value: THREE.Color };
}

export interface PartMaterialConfig {
  matType: number;
  matBoost: number;
  alphaCut: number;
  doubleSided: boolean;
  transparent: boolean;
  depthWrite: boolean;
  renderOrder: number;
}

export const ANIME_PART_CONFIGS: Record<string, PartMaterialConfig> = {
  // Celestial Realist Masculine slots (MakeHuman / MPFB2 — 6 Global Heritages + 5 Hairstyles)
  r_m_eyes: { matType: 5, matBoost: 1, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  r_m_body: { matType: 1, matBoost: 1, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  r_m_tunic: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_m_pants: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_m_boots: { matType: 2, matBoost: 2, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  r_m_hair_short: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_swept: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_coils: { matType: 3, matBoost: 1, alphaCut: 0.24, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_bob: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_braids: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },

  // Celestial Realist Feminine slots (MakeHuman / MPFB2 — 6 Global Heritages + 5 Hairstyles)
  r_f_eyes: { matType: 5, matBoost: 1, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  r_f_body: { matType: 1, matBoost: 1, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  r_f_dress: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_f_boots: { matType: 2, matBoost: 2, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  r_f_hair_long: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_swept: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_coils: { matType: 3, matBoost: 1, alphaCut: 0.24, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_bob: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_braids: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_lash: { matType: 6, matBoost: -1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 13 },
  r_f_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },

  // Stylized Feminine slots
  face_mouth: { matType: 6, matBoost: -3, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 0 },
  eye_white: { matType: 6, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  eye_iris: { matType: 5, matBoost: 0, alphaCut: 0.35, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 2 },
  body_skin: { matType: 1, matBoost: 0, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  face_skin: { matType: 0, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 4 },
  dress: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  shoes: { matType: 2, matBoost: 2, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  hair_flowing: { matType: 3, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  hair_ribbon: { matType: 4, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 8 },
  hair_swept: { matType: 3, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  hair_bob: { matType: 3, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  hair_seraph: { matType: 3, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  s_hair_coils: { matType: 3, matBoost: 1, alphaCut: 0.24, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  s_hair_braids: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  hair_back: { matType: 3, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: true, depthWrite: false, renderOrder: 10 },
  eye_hi: { matType: 6, matBoost: 1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 11 },
  eye_line: { matType: 6, matBoost: -1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 12 },
  eye_lash: { matType: 6, matBoost: -1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 13 },
  face_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },

  // Stylized Masculine slots
  m_face_mouth: { matType: 6, matBoost: -3, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 0 },
  m_eye_white: { matType: 6, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  m_eye_iris: { matType: 5, matBoost: 0, alphaCut: 0.35, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 2 },
  m_body_skin: { matType: 1, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  m_face_skin: { matType: 0, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 4 },
  m_tops: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  m_bottoms: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  m_shoes: { matType: 2, matBoost: 2, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  m_hair_layered: { matType: 3, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  m_eye_hi: { matType: 6, matBoost: 1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 11 },
  m_eye_line: { matType: 6, matBoost: -1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 12 },
  m_face_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },
};

export function createSkinnedAnimeMaterial(
  tex: THREE.Texture | null,
  cfg: PartMaterialConfig,
  sharedUniforms: SkinnedAnimePaletteUniforms,
): THREE.ShaderMaterial {
  if (tex) {
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
  }
  return new THREE.ShaderMaterial({
    vertexShader: SKINNED_ANIME_VERTEX,
    fragmentShader: SKINNED_ANIME_FRAGMENT,
    side: cfg.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    transparent: cfg.transparent,
    depthWrite: cfg.depthWrite,
    toneMapped: true,
    uniforms: {
      uTex: { value: tex },
      uTime: sharedUniforms.uTime,
      uMatType: { value: cfg.matType },
      uMatBoost: { value: cfg.matBoost },
      uAlphaCut: { value: cfg.alphaCut },
      uSkin: sharedUniforms.uSkin,
      uHair: sharedUniforms.uHair,
      uGar1: sharedUniforms.uGar1,
      uGar2: sharedUniforms.uGar2,
      uTrim: sharedUniforms.uTrim,
      uExt: sharedUniforms.uExt,
      uEye: sharedUniforms.uEye,
      uSheen: sharedUniforms.uSheen,
      uIrid: sharedUniforms.uIrid,
      uSunDir: sharedUniforms.uSunDir,
      uSunColor: sharedUniforms.uSunColor,
      uSkyColor: sharedUniforms.uSkyColor,
      uBounceColor: sharedUniforms.uBounceColor,
    },
  });
}
