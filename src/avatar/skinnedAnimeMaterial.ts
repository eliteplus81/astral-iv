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

vec3 thinFilm(float p) {
  return 0.5 + 0.5 * cos(6.28318 * (p + vec3(0.0, 0.31, 0.64)));
}

vec3 sampleCosmicEnv(vec3 R, vec3 extC) {
  float up = R.y * 0.5 + 0.5;
  vec3 nadir = vec3(0.04, 0.12, 0.16);
  vec3 horiz = mix(vec3(0.28, 0.52, 0.58), extC * 0.85 + vec3(0.22), 0.45);
  vec3 zenith = vec3(0.62, 0.88, 0.96);
  vec3 env = mix(nadir, horiz, smoothstep(0.0, 0.52, up));
  env = mix(env, zenith, smoothstep(0.48, 1.0, up));
  float band = pow(max(0.0, 1.0 - abs(R.y - 0.12) * 3.2), 3.0);
  float keyBox = pow(max(0.0, dot(R, normalize(vec3(0.45, 0.62, 0.64)))), 14.0);
  float rimBox = pow(max(0.0, dot(R, normalize(vec3(-0.62, 0.34, -0.70)))), 10.0);
  return env + extC * band * 0.55 + vec3(1.45, 1.38, 1.24) * keyBox + mix(extC, vec3(0.85, 1.0, 0.98), 0.4) * rimBox * 0.85;
}

void main() {
  vec4 t = texture2D(uTex, vUv);
  if (uAlphaCut > 0.01 && t.a < uAlphaCut) discard;

  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  vec3 R = reflect(-V, N);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndv, 3.4);
  float tightRim = pow(1.0 - ndv, 4.4);

  // View-adaptive 3-point studio portrait lighting
  vec3 camR = normalize(cross(vec3(0.0, 1.0, 0.0), V) + vec3(0.0001, 0.0, 0.0));
  vec3 Lkey = normalize(V * 0.68 + camR * 0.44 + vec3(0.0, 0.56, 0.0));
  vec3 Lfill = normalize(V * 0.48 - camR * 0.72 + vec3(0.0, 0.14, 0.0));
  vec3 Lrim = normalize(-V * 0.70 - camR * 0.42 + vec3(0.0, 0.58, 0.0));
  vec3 H = normalize(Lkey + V);
  float ndl = dot(N, Lkey);
  float wrapKey = smoothstep(-0.24, 0.85, ndl);
  float animeFaceRamp = smoothstep(-0.34, 0.48, ndl);
  float fillL = max(0.0, dot(N, Lfill)) * 0.24;
  float camFill = pow(ndv, 1.4) * 0.10;
  float rimL = pow(max(0.0, dot(N, Lrim)), 2.2) * tightRim;
  float hemi = N.y * 0.5 + 0.5;
  float spec = pow(max(0.0, dot(N, H)), 48.0);
  vec3 envC = sampleCosmicEnv(R, uExt);
  vec3 spectrum = thinFilm(fresnel * 1.15 + vW.y * 0.55 + uTime * 0.06);
  float skinLum = dot(uSkin, vec3(0.299, 0.587, 0.114));

  vec3 col = vec3(0.0);
  float outA = (uAlphaCut > 0.01) ? 1.0 : t.a;

  if (uMatType < 0.5) {
    // 0: Studio Stylized Face Skin (melanin-accurate warm SSS across Deep Ebony to Porcelain)
    vec3 tLin = pow(max(t.rgb, vec3(0.001)), vec3(1.85)) / 0.85;
    vec3 alb = uSkin * mix(vec3(1.0), tLin, 0.94);
    float term = exp(-pow(ndl * 2.4, 2.0));
    vec3 sssTint = mix(vec3(0.82, 0.26, 0.16), vec3(1.0, 0.36, 0.28), smoothstep(0.04, 0.42, skinLum));
    vec3 sss = sssTint * term * 0.24;
    vec3 amb = alb * mix(vec3(0.24, 0.22, 0.26), vec3(0.42, 0.41, 0.42), hemi);
    vec3 dif = alb * (animeFaceRamp * 0.68 + fillL * 0.45 + camFill * 0.40) * vec3(1.03, 0.99, 0.95);
    vec3 rimTint = mix(uSkin * 1.55 + vec3(0.14, 0.11, 0.09), mix(uExt, vec3(0.95, 1.0, 0.98), 0.3), clamp(uSheen * 1.35, 0.0, 0.92));
    vec3 rim = rimTint * (tightRim * (0.20 + uSheen * 0.65) + rimL * 0.45);
    col = amb + dif + alb * sss + rim + vec3(1.0, 0.97, 0.94) * spec * 0.04;
    outA = 1.0;
  } else if (uMatType < 1.5) {
    // 1: Anatomical Human Skin (Realist uMatBoost > 0.5 includes melanin-adaptive natural lip shader via inverted alpha mask!)
    vec3 tLin = pow(max(t.rgb, vec3(0.001)), vec3(1.85)) / 0.86;
    vec3 alb = uSkin * mix(vec3(1.0), tLin, 0.90);
    float lipMask = 0.0;
    if (uMatBoost > 0.5) {
      lipMask = clamp((1.0 - t.a) / 0.80, 0.0, 1.0);
      vec3 lipTint = mix(
        uSkin * vec3(0.76, 0.48, 0.46) + vec3(0.010, 0.004, 0.004),
        uSkin * vec3(0.95, 0.65, 0.62),
        smoothstep(0.05, 0.46, skinLum)
      );
      alb = mix(alb, lipTint * (0.48 + 0.62 * tLin.r), lipMask * 0.84);
      outA = 1.0;
    }
    float term = exp(-pow(ndl * 2.5, 2.0));
    vec3 sssTint = mix(vec3(0.80, 0.25, 0.15), vec3(1.0, 0.34, 0.26), smoothstep(0.04, 0.42, skinLum));
    vec3 sss = sssTint * term * 0.28;
    vec3 amb = alb * mix(vec3(0.18, 0.17, 0.22), vec3(0.36, 0.36, 0.38), hemi);
    vec3 dif = alb * (wrapKey * 0.76 + fillL * 0.45 + camFill * 0.32) * vec3(1.03, 0.99, 0.95);
    vec3 rimTint = mix(uSkin * 1.65 + vec3(0.16, 0.12, 0.10), mix(uExt, spectrum, 0.25), clamp(uSheen * 1.35, 0.0, 0.92));
    vec3 rim = rimTint * (tightRim * (0.24 + uSheen * 0.72) + rimL * 0.55);
    col = amb + dif + alb * sss + rim + vec3(1.0, 0.98, 0.95) * spec * (0.08 + lipMask * 0.09);
  } else if (uMatType < 2.5) {
    // 2: Deep Velvet Haute-Couture Gown, Tunic & Boots
    float foldLum = t.r;
    float secMask = smoothstep(0.22, 0.76, t.g);
    float metalMask = smoothstep(0.18, 0.72, t.b);
    vec3 baseCloth = mix(uGar1, uGar2, secMask * 0.92) * (0.24 + 0.92 * foldLum);
    vec3 silkAmb = baseCloth * mix(vec3(0.14, 0.18, 0.24), vec3(0.32, 0.35, 0.40), hemi);
    vec3 silkDif = baseCloth * (wrapKey * 0.84 + fillL * 0.48 + camFill * 0.20);
    vec3 sheenCol = mix(mix(uGar2, uExt, 0.28), spectrum, uIrid * 0.32);
    vec3 silkSheen = sheenCol * (fresnel * 0.42 + rimL * 0.65);
    vec3 laceGlow = uGar2 * secMask * (0.26 + foldLum * 0.42);
    vec3 silkCol = silkAmb + silkDif + silkSheen + laceGlow + vec3(0.96, 1.0, 0.98) * spec * 0.18;
    vec3 metalCol = uTrim * envC * 1.15 + mix(uTrim, spectrum, 0.22) * fresnel * 0.65 + vec3(1.35, 1.30, 1.18) * pow(max(0.0, dot(N, H)), 64.0) * 1.10;
    col = mix(silkCol, metalCol, metalMask);
  } else if (uMatType < 3.5) {
    if (uMatBoost > 0.5) {
      // 3B: Sculpted Natural Human Hair (true-to-swatch melanin pigment, crisp coil/braid/strand depth, warm sheen)
      float strand = 0.38 + 0.72 * t.r;
      float tipOmbre = t.g;
      vec3 hairBase = mix(uHair, mix(uHair, uExt, 0.08), tipOmbre * 0.12);
      vec3 T = normalize(cross(N, vec3(1.0, 0.0, 0.0)) + vec3(0.0, 0.001, 0.0));
      vec3 H1 = normalize(Lkey + V);
      vec3 H2 = normalize(Lkey + V + N * 0.24);
      float th1 = dot(T, H1);
      float th2 = dot(T, H2);
      float aniso1 = pow(sqrt(max(0.0, 1.0 - th1 * th1)), 76.0);
      float aniso2 = pow(sqrt(max(0.0, 1.0 - th2 * th2)), 18.0);
      vec3 amb = hairBase * mix(vec3(0.14, 0.13, 0.15), vec3(0.29, 0.28, 0.30), hemi);
      vec3 dif = hairBase * (wrapKey * 0.84 + fillL * 0.42 + camFill * 0.20) * strand;
      vec3 specTint = mix(uHair * 1.7 + vec3(0.10, 0.09, 0.08), vec3(1.0, 0.96, 0.92), 0.24);
      vec3 hi = specTint * aniso1 * 0.18 * strand + mix(uHair * 1.30, uExt, 0.08) * aniso2 * 0.09;
      vec3 rim = mix(uHair * 1.40 + vec3(0.06, 0.055, 0.05), uExt, 0.14) * (tightRim * 0.18 + rimL * 0.28);
      col = amb + dif + hi + rim;
    } else {
      // 3A: Kajiya-Kay Dual-Band Anisotropic Stylized Silk Hair
      float strand = 0.52 + 0.62 * t.r;
      float tipOmbre = t.g;
      vec3 hairBase = mix(uHair, mix(uHair, uExt, 0.48), tipOmbre * 0.52);
      vec3 T = normalize(cross(N, vec3(1.0, 0.0, 0.0)) + vec3(0.0, 0.001, 0.0));
      vec3 H1 = normalize(Lkey + V);
      vec3 H2 = normalize(Lkey + V + N * 0.24);
      float th1 = dot(T, H1);
      float th2 = dot(T, H2);
      float aniso1 = pow(sqrt(max(0.0, 1.0 - th1 * th1)), 92.0);
      float aniso2 = pow(sqrt(max(0.0, 1.0 - th2 * th2)), 20.0);
      vec3 amb = hairBase * mix(vec3(0.16, 0.20, 0.26), vec3(0.36, 0.40, 0.45), hemi);
      vec3 dif = hairBase * (wrapKey * 0.78 + fillL * 0.44 + camFill * 0.22) * strand;
      vec3 hi = vec3(1.12, 1.12, 1.18) * aniso1 * 0.30 * strand + mix(uHair, uExt, 0.45) * aniso2 * 0.18;
      vec3 rim = mix(uExt, vec3(0.95, 1.0, 0.98), 0.30) * (tightRim * 0.52 + rimL * 0.62);
      col = amb + dif + hi + rim + uExt * tipOmbre * 0.09;
    }
  } else if (uMatType < 4.5) {
    // 4: Luminous Celestial Hair Ribbon
    vec3 ribBase = mix(uGar2, uTrim, 0.32);
    col = ribBase * (0.48 + 0.62 * wrapKey) + mix(uGar2, spectrum, 0.36) * (fresnel * 0.72 + 0.22) + envC * 0.12;
  } else if (uMatType < 5.5) {
    if (uMatBoost > 0.5) {
      // 5B: Photorealistic Sculpted Human Spherical Eye driven by chosen natural eye pigment uEye
      float lum = t.r;
      float irisMask = smoothstep(0.08, 0.28, t.g);
      float pupilMask = 1.0 - smoothstep(0.08, 0.22, lum);
      vec3 sclera = vec3(0.46, 0.45, 0.46) * (0.40 + 0.60 * lum) * (0.42 + 0.58 * animeFaceRamp);
      vec3 irisOuter = mix(vec3(0.002, 0.002, 0.003), uEye * 0.14, 0.35);
      vec3 irisInner = mix(uEye * 0.22 + vec3(0.015, 0.009, 0.006), vec3(0.044, 0.028, 0.016), 0.14);
      vec3 irisCol = mix(irisOuter, irisInner, smoothstep(0.18, 0.85, lum)) * (0.64 + 0.52 * animeFaceRamp);
      vec3 eyeBase = mix(sclera, irisCol, irisMask);
      eyeBase = mix(eyeBase, vec3(0.0010, 0.0010, 0.0015), pupilMask);
      vec3 corneaSpec = vec3(1.15, 1.18, 1.24) * pow(max(0.0, dot(N, H)), 180.0) * 1.10 + envC * 0.05 * tightRim;
      col = eyeBase + corneaSpec;
      outA = 1.0;
    } else {
      // 5A: Soulful Stylized Gemstone Iris driven by chosen natural eye pigment uEye
      float lum = t.r;
      float glowM = pow(t.g, 1.7);
      vec3 irisDark = mix(vec3(0.0020, 0.0020, 0.0038), uEye * 0.10, 0.35);
      vec3 irisDeep = uEye * 0.34 + vec3(0.012, 0.008, 0.007);
      vec3 irisMid = uEye * 0.72 + vec3(0.040, 0.030, 0.022);
      vec3 baseI = mix(irisDark, irisDeep, smoothstep(0.14, 0.42, lum));
      baseI = mix(baseI, irisMid, smoothstep(0.38, 0.82, lum));
      vec3 crescent = (uEye * 0.62 + uExt * 0.14 + vec3(0.08, 0.07, 0.06)) * glowM * 0.62;
      vec3 cornea = envC * 0.08 * tightRim;
      col = baseI * (0.86 + 0.26 * animeFaceRamp) + crescent + cornea;
    }
  } else {
    // 6: Razor-Crisp Facial Details (catchlights, sclera, lashes, hair-matched brows, melanin-adaptive mouth)
    if (uMatBoost > 0.5) {
      col = pow(t.rgb, vec3(1.1)) * vec3(1.22, 1.26, 1.38);
      outA = clamp(t.a * 1.35, 0.0, 1.0);
    } else if (uMatBoost > -0.5) {
      vec3 sc = pow(t.rgb, vec3(1.65));
      col = sc * (0.62 + 0.28 * animeFaceRamp);
      outA = 1.0;
    } else if (uMatBoost > -1.5) {
      col = vec3(0.0018, 0.0015, 0.0032);
      outA = clamp(t.a * 1.55, 0.0, 1.0);
    } else if (uMatBoost > -2.5) {
      col = mix(uHair * 0.16, vec3(0.0035, 0.0028, 0.0045), 0.55);
      outA = clamp(t.a * 1.45, 0.0, 1.0);
    } else {
      vec3 lipCol = mix(
        uSkin * vec3(0.74, 0.45, 0.45) + vec3(0.012, 0.004, 0.004),
        uSkin * vec3(0.95, 0.64, 0.62),
        smoothstep(0.05, 0.46, skinLum)
      );
      col = pow(t.rgb, vec3(1.8)) * lipCol * (0.55 + 0.45 * animeFaceRamp);
      outA = 1.0;
    }
  }

  // Output linear HDR directly into R3F EffectComposer (Bloom + AgX ToneMapping)
  gl_FragColor = vec4(col, outA);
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
  // Celestial Realist Masculine slots (100% CC0 MakeHuman / MPFB2 — 6 Global Heritages + 5 Hairstyles)
  r_m_eyes: { matType: 5, matBoost: 1, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  r_m_body: { matType: 1, matBoost: 1, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  r_m_tunic: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_m_pants: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_m_boots: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  r_m_hair_short: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_swept: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_coils: { matType: 3, matBoost: 1, alphaCut: 0.24, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_bob: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_hair_braids: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_m_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },

  // Celestial Realist Feminine slots (100% CC0 MakeHuman / MPFB2 — 6 Global Heritages + 5 Hairstyles)
  r_f_eyes: { matType: 5, matBoost: 1, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  r_f_body: { matType: 1, matBoost: 1, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  r_f_dress: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  r_f_boots: { matType: 2, matBoost: 0, alphaCut: 0, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
  r_f_hair_long: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_swept: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_coils: { matType: 3, matBoost: 1, alphaCut: 0.24, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_bob: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_hair_braids: { matType: 3, matBoost: 1, alphaCut: 0.36, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 7 },
  r_f_lash: { matType: 6, matBoost: -1, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 13 },
  r_f_brow: { matType: 6, matBoost: -2, alphaCut: 0, doubleSided: true, transparent: true, depthWrite: false, renderOrder: 14 },

  // Stylized Feminine slots (CC0 VRoid + CC0 Inclusive Coils & Crown Braid)
  face_mouth: { matType: 6, matBoost: -3, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 0 },
  eye_white: { matType: 6, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  eye_iris: { matType: 5, matBoost: 0, alphaCut: 0.35, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 2 },
  body_skin: { matType: 1, matBoost: 0, alphaCut: 0.45, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  face_skin: { matType: 0, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 4 },
  dress: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  shoes: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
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

  // Stylized Masculine slots (CC0 VRoid HairSample_Male + CC0 Inclusive Coils & Crown Braid)
  m_face_mouth: { matType: 6, matBoost: -3, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 0 },
  m_eye_white: { matType: 6, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 1 },
  m_eye_iris: { matType: 5, matBoost: 0, alphaCut: 0.35, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 2 },
  m_body_skin: { matType: 1, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 3 },
  m_face_skin: { matType: 0, matBoost: 0, alphaCut: 0, doubleSided: false, transparent: false, depthWrite: true, renderOrder: 4 },
  m_tops: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  m_bottoms: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 5 },
  m_shoes: { matType: 2, matBoost: 0, alphaCut: 0.42, doubleSided: true, transparent: false, depthWrite: true, renderOrder: 6 },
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
    toneMapped: false,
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
    },
  });
}
