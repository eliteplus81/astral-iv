/**
 * Photorealistic Cassini-Grade Planetary Ring Shader
 * - Authentic multi-scale optical-depth silicate/ice ringlets (ZERO neon rainbow stripes)
 * - Sharp Cassini & Encke translucent dark orbital divisions
 * - Deep physical analytic umbra + penumbra planet shadow cast from Central Star (0,0,0)
 * - Subtle Mie forward/back-scattering solar illumination
 */

export const RING_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const RING_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  uniform float uTime;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uIridescence;
  uniform float uOpacity;
  uniform float uFocusBoost;
  uniform vec3 uPlanetPos;
  uniform float uPlanetRadius;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float ringNoise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash11(i), hash11(i + 1.0), u);
  }

  void main() {
    float r = length(vLocalPos.xy);
    float radial = clamp((r - uInnerRadius) / max(0.001, uOuterRadius - uInnerRadius), 0.0, 1.0);

    // Natural inner C-ring translucent fade + crisp outer A-ring edge
    float innerFade = smoothstep(0.0, 0.16, radial);
    float outerFade = 1.0 - smoothstep(0.90, 1.0, radial);
    float edgeFade = innerFade * outerFade;

    // Authentic Saturnian Cassini Division (0.64) + narrower Encke Gap (0.84) + Maxwell Gap (0.28)
    float cassiniGap = 1.0 - 0.90 * exp(-pow((radial - 0.64) / 0.036, 2.0));
    float enckeGap = 1.0 - 0.72 * exp(-pow((radial - 0.84) / 0.014, 2.0));
    float maxwellGap = 1.0 - 0.45 * exp(-pow((radial - 0.28) / 0.015, 2.0));
    float divisions = cassiniGap * enckeGap * maxwellGap;

    // High-resolution multi-scale concentric ice & silicate ringlet optical depth
    float nMacro = ringNoise(radial * 18.0 + 1.7);
    float nMeso = ringNoise(radial * 68.0 + 4.3);
    float nMicro = ringNoise(radial * 210.0 + 9.1);
    float density = clamp(0.28 + nMacro * 0.48 + nMeso * 0.28 + nMicro * 0.18, 0.0, 1.0);
    // Brighter dense B-ring region between 0.30 and 0.60
    float bRingBoost = 0.65 + 0.55 * smoothstep(0.22, 0.36, radial) * (1.0 - smoothstep(0.58, 0.64, radial));

    // Delicate azimuthal ice-crystal glint as ring particles orbit
    float angle = atan(vLocalPos.y, vLocalPos.x);
    float shimmer = 0.90 + 0.10 * sin(angle * 3.0 - uTime * 0.18 + radial * 12.0);

    // Razor-sharp physical analytic umbra + penumbra planet shadow cast from Central Star (0,0,0)
    float shadowFactor = 1.0;
    vec3 sunDir = normalize(-uPlanetPos + vec3(0.001, 0.06, 0.001));
    if (uPlanetRadius > 0.1) {
      vec3 rel = vWorldPos - uPlanetPos;
      float proj = dot(rel, sunDir);
      if (proj < 0.0) {
        float perp = length(rel - sunDir * proj);
        shadowFactor = mix(0.035, 1.0, smoothstep(uPlanetRadius * 0.94, uPlanetRadius * 1.06, perp));
      }
    }

    // Subtle Mie forward-scattering when camera looks back toward Central Star
    vec3 V = normalize(cameraPosition - vWorldPos);
    float mieForward = pow(max(0.0, dot(-V, sunDir)), 3.0) * 0.35;

    // Natural mineral & ice color banding (warm dusty ivory / silicate ochre / frozen methane silver)
    vec3 baseCol = mix(uSecondaryColor, uPrimaryColor, clamp(nMacro * 0.72 + bRingBoost * 0.25, 0.0, 1.0));
    baseCol *= (0.78 + nMicro * 0.34);

    vec3 sunTint = vec3(1.0, 0.96, 0.90);
    vec3 finalCol = baseCol * sunTint * (0.85 + bRingBoost * 0.32 + mieForward) * shimmer * shadowFactor;
    float alpha = edgeFade * divisions * uOpacity * density * (0.62 + bRingBoost * 0.35);

    if (alpha < 0.008) discard;
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.92));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
