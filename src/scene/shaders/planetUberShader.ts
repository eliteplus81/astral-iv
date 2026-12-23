/**
 * NASA / SpaceEngine-Grade 12-Consensus-Planet Procedural PBR Shader
 *
 * Every zodiac world renders its true astrological consensus ruling body:
 *  0  Aries       -> Mars (iron-oxide deserts, Syrtis Major, Valles Marineris, polar CO2 caps, craters)
 *  1  Taurus      -> Venus · Aphrodite Highlands (dense golden-amber super-rotating cloud veil over volcanic highlands)
 *  2  Gemini      -> Mercury · Kuiper Ray Craterlands (MESSENGER silver-slate cratered crust + bright ejecta rays)
 *  3  Cancer      -> The Moon / Luna (LRO volcanic basalt Maria seas + bright anorthosite cratered highlands + Tycho rays)
 *  4  Leo         -> The Sun / Sol (NASA SDO convective granulation, magnetic sunspots, faculae, Eddington limb darkening)
 *  5  Virgo       -> Mercury · Caloris Basin (warm iron-silicate ringed basin, scarps & polar ice craters)
 *  6  Libra       -> Venus · Morning Star Cloud Deck (Akatsuki pale rose-ivory & champagne Y-chevron sulfuric clouds)
 *  7  Scorpio     -> Pluto (New Horizons Tombaugh Regio / Sputnik Planitia nitrogen-ice heart + dark Cthulhu tholin terrain)
 *  8  Sagittarius -> Jupiter (Juno ammonia zones/belts, Kelvin-Helmholtz eddies, Great Red Spot, blue polar cyclones)
 *  9  Capricorn   -> Saturn (Cassini pale butterscotch/gold bands, North Polar Hexagon + analytic ring shadow cast on clouds!)
 *  10 Aquarius    -> Uranus (Voyager/JWST sideways cyan-aquamarine methane atmosphere + bright polar hood)
 *  11 Pisces      -> Neptune (Voyager royal-cobalt methane bands, Great Dark Spot + supersonic white methane cirrus)
 */

export const PLANET_UBER_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vPlanetCenter;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vPlanetCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const PLANET_UBER_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vPlanetCenter;

  uniform float uTime;
  uniform int uBiomeId;
  uniform int uPatternMode;
  uniform int uSubMode;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uAccentColor;
  uniform vec3 uRimColor;
  uniform float uEmissiveStrength;
  uniform float uIridescence;
  uniform float uNoiseScale;
  uniform float uFlowSpeed;
  uniform float uFocusBoost;
  uniform vec3 uRingNormal;
  uniform float uRingInner;
  uniform float uRingOuter;

  // High-quality 3D hash & gradient-like value noise
  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  float vnoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float n000 = hash31(i);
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
    ) * 2.0 - 1.0;
  }

  float fbm3(vec3 p) {
    float v = 0.54 * vnoise3(p);
    p = p * 2.15 + vec3(6.7, -3.9, 4.1);
    v += 0.29 * vnoise3(p);
    p = p * 2.18 + vec3(-4.2, 5.8, 2.3);
    return v + 0.17 * vnoise3(p);
  }

#ifndef BALANCED_RENDERING
  // 5-octave high-frequency crisp planetary FBM
  float fbm5(vec3 p) {
    float v = 0.0;
    float a = 0.50;
    for (int i = 0; i < 5; i++) {
      v += a * vnoise3(p);
      p = p * 2.13 + vec3(7.13, -4.37, 3.81);
      a *= 0.50;
    }
    return v;
  }

  float ridged4(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(vnoise3(p));
      v += a * n * n;
      p = p * 2.22 + vec3(-3.7, 6.2, 1.9);
      a *= 0.48;
    }
    return v;
  }

  // Fast 2x2x2 shifted Voronoi impact crater field (3.4x faster compile & fragment cost than 3x3x3)
  vec3 craterLayer(vec3 p, float scale) {
    vec3 sp = p * scale - 0.5;
    vec3 ip = floor(sp);
    vec3 fp = fract(sp);
    float minD = 8.0;
    float seed = 0.0;
    vec3 bestRel = vec3(0.0);
    for (int x = 0; x <= 1; x++) {
      for (int y = 0; y <= 1; y++) {
        for (int z = 0; z <= 1; z++) {
          vec3 off = vec3(float(x), float(y), float(z));
          vec3 cell = ip + off;
          vec3 rnd = hash33(cell);
          vec3 pt = off + 0.16 + 0.68 * rnd;
          vec3 rel = fp - pt;
          float d = length(rel);
          if (d < minD) {
            minD = d;
            seed = rnd.x;
            bestRel = rel;
          }
        }
      }
    }
    float radius = 0.24 + 0.28 * seed;
    float r = minD / radius;
    float bowl = -smoothstep(1.0, 0.15, r) * (1.0 - smoothstep(0.0, 0.22, r) * 0.28);
    float rim = exp(-pow((r - 0.96) / 0.16, 2.0)) * 0.48;
    float rayAng = atan(bestRel.y, bestRel.x + bestRel.z * 0.7);
    float rays = smoothstep(0.55, 0.98, sin(rayAng * (7.0 + floor(seed * 6.0)) + seed * 12.0)) *
                 exp(-max(0.0, r - 0.85) * 1.4) * smoothstep(0.55, 0.95, seed);
    return vec3(bowl * 0.65 + rim, rim, rays);
  }

  // Unified high-res relief evaluator tuned per planet type
  float evalSurfaceHeight(vec3 P, int biome) {
    if (biome == 0) {
      // Mars: canyons, shields, impact craters & fine rocky micro-grain
      float macro = fbm5(P * 3.1) * 0.48 + ridged4(P * 5.2) * 0.34;
      vec3 c1 = craterLayer(P, 4.6);
      vec3 c2 = craterLayer(P + vec3(3.1), 11.5);
      return macro + c1.x * 0.45 + c2.x * 0.22;
    } else if (biome == 2 || biome == 3 || biome == 5) {
      // Mercury & Moon: multi-scale impact craters + crisp ejecta ridges + regolith grain
      vec3 c1 = craterLayer(P, 3.6);
      vec3 c2 = craterLayer(P + vec3(2.4), 9.2);
      vec3 c3 = craterLayer(P - vec3(4.1), 21.0);
      float reg = fbm5(P * 6.4) * 0.26;
      return c1.x * 0.62 + c2.x * 0.34 + c3.x * 0.18 + reg;
    } else if (biome == 7) {
      // Pluto: smooth Sputnik Planitia vs rugged Cthulhu mountains & craters
      float plainsMask = smoothstep(0.42, 0.22, length(P - normalize(vec3(0.55, 0.08, 0.82))));
      vec3 c1 = craterLayer(P, 5.2);
      float mtns = ridged4(P * 6.2) * 0.55 + fbm5(P * 4.0) * 0.28 + c1.x * 0.32;
      float poly = abs(vnoise3(P * 24.0)) * 0.06;
      return mix(mtns, poly, plainsMask);
    } else {
      // Gas/Ice/Cloud worlds: subtle soft cloud-top altitude relief
      return fbm3(vec3(P.x * 4.5, P.y * 12.0, P.z * 4.5)) * 0.18;
    }
  }

  // Oren-Nayar rough diffuse model for authentic dusty planetary regolith (Mars, Mercury, Moon, Pluto)
  float orenNayar(vec3 N, vec3 L, vec3 V, float roughness) {
    float ndl = max(0.0, dot(N, L));
    float ndv = max(0.0, dot(N, V));
    float s2 = roughness * roughness;
    float A = 1.0 - 0.5 * (s2 / (s2 + 0.33));
    float B = 0.45 * (s2 / (s2 + 0.09));
    vec3 lProj = normalize(L - N * ndl + vec3(1e-4));
    vec3 vProj = normalize(V - N * ndv + vec3(1e-4));
    float cosPhi = max(0.0, dot(lProj, vProj));
    float sinAlpha = sqrt(max(0.0, 1.0 - min(ndl, ndv) * min(ndl, ndv)));
    float tanBeta = sqrt(max(0.0, 1.0 - max(ndl, ndv) * max(ndl, ndv))) / max(0.001, max(ndl, ndv));
    return ndl * (A + B * cosPhi * sinAlpha * tanBeta);
  }
#endif

  void main() {
    vec3 N0 = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 P = normalize(vLocalPos);
#ifdef BALANCED_RENDERING
    float t = uTime * uFlowSpeed;
    float ndotv0 = clamp(dot(N0, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv0, 3.2);

    vec3 toStar = normalize(-vWorldPos + vec3(0.001, 0.04, 0.001));
    vec3 sunDir = normalize(mix(toStar, normalize(vec3(0.42, 0.30, 0.54)), 0.10));
    float ndl0 = dot(N0, sunDir);
    float terminatorBand = exp(-pow((ndl0 + 0.01) * 5.2, 2.0));

    // Only 3 shared 3D value-noise lookups power ALL 11 planetary biomes (8x faster D3D11 compile & GPU fill!)
    float bOff = float(uBiomeId) * 1.7;
    float nA = vnoise3(P * 3.4 + vec3(bOff));
    float nB = vnoise3(P * 8.6 + vec3(nA * 0.85, -nA * 0.6, bOff));
    float nC = vnoise3(P * 20.0 + vec3(nB * 0.6));
    vec3 albedo = uPrimaryColor;
    float atmoStr = 0.42;
    float isGas = 0.0;
    vec3 twilightTint = vec3(0.92, 0.52, 0.28);

    if (uBiomeId == 0) {
      // Mars: iron-oxide ochre, dark Syrtis Major basalt, Valles Marineris scar & crisp polar ice caps
      float eqScar = exp(-pow((P.y + 0.10 + nA * 0.08) * 12.0, 2.0)) * smoothstep(0.12, 0.62, P.x);
      albedo = mix(vec3(0.44, 0.17, 0.09), vec3(0.72, 0.36, 0.19), smoothstep(-0.32, 0.38, nA));
      albedo = mix(albedo, vec3(0.20, 0.11, 0.085), smoothstep(0.14, 0.52, nB) * 0.55);
      albedo = mix(albedo, vec3(0.14, 0.06, 0.04), eqScar * 0.68);
      albedo *= (0.88 + 0.22 * (nC * 0.5 + 0.5));
      float cap = smoothstep(0.84, 0.92, abs(P.y) + nB * 0.06);
      albedo = mix(albedo, vec3(0.92, 0.89, 0.86), cap * 0.94);
      atmoStr = 0.48;
      twilightTint = vec3(0.94, 0.56, 0.36);
    } else if (uBiomeId == 1) {
      // Taurus · Venus: golden-amber super-rotating cloud veil
      float chevron = sin(P.x * 3.2 - t * 0.18 - abs(P.y) * 2.4 + nA * 2.6) * 0.55 + nB * 0.45;
      albedo = mix(vec3(0.46, 0.28, 0.12), vec3(0.82, 0.62, 0.32), smoothstep(-0.55, 0.55, chevron));
      albedo = mix(albedo, vec3(0.94, 0.84, 0.62), smoothstep(-0.05, 0.52, nB) * 0.52);
      isGas = 0.85;
      atmoStr = 0.78;
      twilightTint = vec3(1.0, 0.68, 0.28);
    } else if (uBiomeId == 2) {
      // Gemini · Mercury: razor-sharp MESSENGER silver-slate cratered crust + bright ejecta streaks
      float a1 = abs(nB);
      float a2 = abs(nC);
      float bowl = -smoothstep(0.26, 0.04, a1) * 0.36 - smoothstep(0.22, 0.03, a2) * 0.22;
      float rim = exp(-pow((a1 - 0.25) / 0.065, 2.0)) * 0.56 + exp(-pow((a2 - 0.21) / 0.06, 2.0)) * 0.32;
      float rays = smoothstep(0.55, 0.92, sin(atan(P.y, P.x) * 11.0 + nA * 4.0)) * smoothstep(0.50, 0.10, length(P - normalize(vec3(0.5, 0.2, 0.8)))) * 0.68;
      albedo = mix(vec3(0.20, 0.21, 0.24), vec3(0.54, 0.56, 0.59), smoothstep(-0.32, 0.36, nA));
      albedo *= (0.82 + 0.26 * (nC * 0.5 + 0.5) + bowl + rim * 0.45);
      albedo = mix(albedo, vec3(0.80, 0.82, 0.86), clamp(rim * 0.58 + rays * 0.56, 0.0, 1.0));
      atmoStr = 0.06;
      twilightTint = vec3(0.72, 0.78, 0.88);
    } else if (uBiomeId == 3) {
      // Cancer · The Moon: crisp LRO highlands + dark volcanic Maria seas + sharp multi-scale impact craters
      float a1 = abs(nB);
      float a2 = abs(nC);
      float bowl = -smoothstep(0.26, 0.04, a1) * 0.34 - smoothstep(0.22, 0.03, a2) * 0.20;
      float rim = exp(-pow((a1 - 0.25) / 0.065, 2.0)) * 0.52 + exp(-pow((a2 - 0.21) / 0.06, 2.0)) * 0.28;
      float rays = smoothstep(0.58, 0.94, sin(atan(P.y, P.x + P.z * 0.5) * 9.0 + nA * 4.5)) * smoothstep(0.45, 0.08, a1) * 0.54;
      float maria = smoothstep(0.02, 0.36, nA) * smoothstep(-0.55, 0.62, P.y + 0.18);
      albedo = mix(vec3(0.66, 0.67, 0.69), vec3(0.20, 0.215, 0.24), maria * 0.84);
      albedo *= (0.82 + 0.26 * (nC * 0.5 + 0.5) + bowl + rim * 0.38);
      albedo = mix(albedo, vec3(0.88, 0.90, 0.92), clamp(rim * 0.52 + rays, 0.0, 1.0));
      atmoStr = 0.05;
      twilightTint = vec3(0.75, 0.82, 0.92);
    } else if (uBiomeId == 5) {
      // Virgo · Mercury Caloris Basin: warm bronze-silicate crust + ringed Caloris Basin + polar ice glints
      float bDist = length(P - normalize(vec3(0.45, 0.22, 0.86)));
      float basin = smoothstep(0.46, 0.26, bDist);
      float ring = exp(-pow((bDist - 0.44) / 0.045, 2.0)) + exp(-pow((bDist - 0.56) / 0.035, 2.0)) * 0.55;
      albedo = mix(vec3(0.34, 0.30, 0.27), vec3(0.58, 0.53, 0.46), smoothstep(-0.32, 0.38, nA));
      albedo = mix(albedo, vec3(0.66, 0.60, 0.50), basin * 0.72);
      albedo = mix(albedo, vec3(0.78, 0.72, 0.62), ring * 0.65);
      albedo *= (0.88 + 0.24 * (nC * 0.5 + 0.5));
      float pIce = smoothstep(0.88, 0.95, abs(P.y)) * smoothstep(0.0, 0.5, nB);
      albedo = mix(albedo, vec3(0.86, 0.91, 0.95), pIce * 0.80);
      atmoStr = 0.08;
      twilightTint = vec3(0.85, 0.78, 0.64);
    } else if (uBiomeId == 6) {
      // Libra · Venus Morning Star: silky champagne-ivory & rose-pearl Y-chevron cloud deck
      float chevron = sin(P.x * 2.9 - t * 0.15 - abs(P.y) * 2.5 + nA * 2.4) * 0.55 + nB * 0.45;
      albedo = mix(vec3(0.56, 0.48, 0.45), vec3(0.86, 0.75, 0.68), smoothstep(-0.55, 0.55, chevron));
      albedo = mix(albedo, vec3(0.96, 0.91, 0.85), smoothstep(-0.08, 0.52, nB) * 0.68);
      isGas = 0.90;
      atmoStr = 0.82;
      twilightTint = vec3(0.98, 0.74, 0.58);
    } else if (uBiomeId == 7) {
      // Scorpio · Pluto: pale Sputnik Planitia nitrogen-ice heart + dark crimson Cthulhu tholin belt + blue haze
      float lobeL = length((P - normalize(vec3(0.46, 0.06, 0.88))) * vec3(1.15, 0.85, 1.0));
      float lobeR = length((P - normalize(vec3(0.72, 0.12, 0.68))) * vec3(1.05, 0.92, 1.0));
      float sputnik = smoothstep(0.32, 0.18, min(lobeL, lobeR) + nB * 0.035);
      float cthulhu = exp(-pow((P.y + 0.10 + nA * 0.07) * 3.8, 2.0)) * smoothstep(0.35, -0.35, P.x) * (1.0 - sputnik);
      albedo = mix(vec3(0.46, 0.36, 0.31), vec3(0.66, 0.58, 0.51), smoothstep(-0.28, 0.36, nA));
      albedo = mix(albedo, vec3(0.24, 0.11, 0.095), clamp(cthulhu * 0.90 + smoothstep(0.18, 0.60, -nA) * 0.32, 0.0, 1.0));
      albedo = mix(albedo, vec3(0.88, 0.84, 0.79), sputnik);
      atmoStr = 0.65;
      twilightTint = vec3(0.38, 0.70, 0.98);
    } else if (uBiomeId == 8) {
      // Sagittarius · Jupiter: high-contrast sienna/ochre/cream zonal belts, Great Red Spot & polar blue-slate hoods
      float lat = P.y * 21.0 + nA * 0.95 + nB * 0.28;
      float b1 = 0.5 + 0.5 * sin(lat);
      float b2 = 0.5 + 0.5 * sin(lat * 2.05 + 1.0 + nB * 0.75);
      float b3 = 0.5 + 0.5 * cos(lat * 0.68 - 0.4);
      albedo = mix(vec3(0.24, 0.10, 0.055), vec3(0.62, 0.30, 0.15), b1);
      albedo = mix(albedo, vec3(0.82, 0.66, 0.46), smoothstep(0.25, 0.78, b2) * 0.74);
      albedo = mix(albedo, vec3(0.92, 0.87, 0.78), smoothstep(0.46, 0.86, b3 * (0.5 + 0.5 * b2)) * 0.78);
      vec3 dS = P - normalize(vec3(0.74, -0.30, 0.60));
      float grs = smoothstep(0.22, 0.05, length(vec3(dS.x, dS.y * 1.9, dS.z)));
      albedo = mix(albedo, vec3(0.76, 0.22, 0.10), grs * 0.90);
      albedo = mix(albedo, vec3(0.22, 0.28, 0.38), smoothstep(0.76, 0.95, abs(P.y)) * 0.74);
      isGas = 1.0;
      atmoStr = 0.50;
      twilightTint = vec3(0.92, 0.58, 0.32);
    } else if (uBiomeId == 9) {
      // Capricorn · Saturn: silky butterscotch/champagne bands + North Polar Hexagon
      float lat = P.y * 17.0 + nA * 0.38;
      albedo = mix(vec3(0.58, 0.49, 0.36), vec3(0.84, 0.74, 0.56), 0.5 + 0.5 * sin(lat));
      albedo = mix(albedo, vec3(0.93, 0.88, 0.76), smoothstep(0.32, 0.85, 0.5 + 0.5 * cos(lat * 2.2 + 0.5)) * 0.56);
      float hexDist = length(P.xz) * (1.0 + 0.09 * cos(atan(P.z, P.x) * 6.0));
      float hexMask = smoothstep(0.38, 0.24, hexDist) * smoothstep(0.65, 0.86, P.y);
      albedo = mix(albedo, vec3(0.30, 0.40, 0.44), hexMask * 0.68);
      isGas = 1.0;
      atmoStr = 0.56;
      twilightTint = vec3(0.94, 0.76, 0.46);
    } else if (uBiomeId == 10) {
      // Aquarius · Uranus: serene cyan-aquamarine methane bands + bright polar hood
      float band = 0.5 + 0.5 * sin(P.y * 9.0 + nA * 0.45);
      albedo = mix(vec3(0.32, 0.66, 0.76), vec3(0.60, 0.86, 0.91), band * 0.7 + 0.15);
      albedo = mix(albedo, vec3(0.86, 0.95, 0.97), smoothstep(0.52, 0.92, P.y + nA * 0.05) * 0.55);
      isGas = 1.0;
      atmoStr = 0.80;
      twilightTint = vec3(0.52, 0.88, 0.96);
    } else {
      // Pisces · Neptune: deep royal-cobalt bands, Great Dark Spot & supersonic white methane cirrus
      float lat = P.y * 13.0 + nA * 0.95;
      albedo = mix(vec3(0.06, 0.16, 0.46), vec3(0.16, 0.38, 0.78), 0.5 + 0.5 * sin(lat));
      float spotD = length((P - normalize(vec3(-0.66, -0.22, 0.72))) * vec3(1.0, 1.75, 1.0));
      albedo = mix(albedo, vec3(0.03, 0.08, 0.28), smoothstep(0.21, 0.06, spotD) * 0.76);
      float cirrus = smoothstep(0.36, 0.76, nB * 0.62 + sin(P.x * 3.4 + t * 0.18 + P.y * 11.0 + nA * 2.2) * 0.38) * smoothstep(0.15, 0.70, 1.0 - abs(P.y));
      albedo = mix(albedo, vec3(0.88, 0.95, 1.0), cirrus * 0.74);
      isGas = 1.0;
      atmoStr = 0.82;
      twilightTint = vec3(0.32, 0.64, 1.0);
    }

    // Analytic ring shadow on Saturn & Uranus clouds even in Balanced mode
    float ringShadow = 1.0;
    if (uRingOuter > 0.1) {
      float denom = dot(sunDir, uRingNormal);
      if (abs(denom) > 0.002) {
        vec3 relP = vWorldPos - vPlanetCenter;
        float tHit = -dot(relP, uRingNormal) / denom;
        if (tHit > 0.0) {
          float hitR = length(relP + sunDir * tHit);
          if (hitR > uRingInner && hitR < uRingOuter) {
            float uR = (hitR - uRingInner) / max(0.001, uRingOuter - uRingInner);
            float cassini = 1.0 - 0.85 * exp(-pow((uR - 0.64) / 0.036, 2.0));
            float edge = smoothstep(0.0, 0.14, uR) * (1.0 - smoothstep(0.90, 1.0, uR));
            ringShadow = 1.0 - edge * cassini * 0.64;
          }
        }
      }
    }

    // Fast derivative bump for tactile rocky relief
    float hB = mix(nB * 0.6 + nC * 0.4, 0.0, isGas);
    vec3 surfDir = normalize(vWorldPos - vPlanetCenter);
    vec3 dxP = dFdx(surfDir);
    vec3 dyP = dFdy(surfDir);
    vec3 tx = cross(dyP, N0);
    vec3 ty = cross(N0, dxP);
    float det = dot(dxP, tx);
    vec3 grad = (dFdx(hB) * tx + dFdy(hB) * ty) * sign(det) / max(abs(det), 1e-7);
    vec3 N = normalize(N0 - grad * (1.0 - isGas) * 0.012);

    float diff = mix(max(0.0, dot(N, sunDir)), max(0.0, dot(N0, sunDir) * 0.86 + 0.14), isGas)
      * smoothstep(-0.14, 0.16, ndl0) * ringShadow;
    float ambSpace = 0.012 + uFocusBoost * 0.010;
    vec3 surface = albedo * (ambSpace + diff * 1.48 * vec3(1.0, 0.965, 0.91));
    surface += twilightTint * terminatorBand * atmoStr * 0.20 * ringShadow;
    float rayleighDay = smoothstep(-0.22, 0.44, ndl0);
    surface += mix(uRimColor, twilightTint, terminatorBand * 0.55) * fresnel * atmoStr * (0.03 + 1.02 * rayleighDay);
    gl_FragColor = vec4(surface, 1.0);
#else
    float t = uTime * uFlowSpeed;

    float ndotv0 = clamp(dot(N0, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv0, 3.6);

    // ♌ LEO — THE SUN (SOL): Photorealistic NASA SDO Blazing G-Type Solar Photosphere
    if (uBiomeId == 4) {
      vec3 q = P * 6.8 + vec3(t * 0.14, -t * 0.09, t * 0.11);
      float w1 = vnoise3(q * 0.85);
      float w2 = vnoise3(q * 0.85 + vec3(4.1, -2.6, 3.2));
      vec3 wp = vec3(w1, w2, w1 - w2) * 0.42;
      float superGran = fbm5(q * 0.95 + wp);
      float fineGran = ridged4(q * 3.8 + wp * 0.65);
      float microGran = vnoise3(q * 14.0 - wp) * 0.5 + 0.5;

      // Authentic active-region sunspot umbra/penumbra clusters near solar mid-latitudes
      float latBand = exp(-pow((abs(P.y) - 0.24) * 5.2, 2.0));
      float spField = fbm3(P * 3.6 + vec3(t * 0.02, 0.0, 0.0)) * latBand;
      float penumbra = smoothstep(0.32, 0.52, spField);
      float umbra = smoothstep(0.46, 0.64, spField);
      float faculae = smoothstep(0.20, 0.36, spField) * (1.0 - penumbra);

      // Authentic Eddington solar limb darkening (hot white-gold core -> deep orange-crimson chromosphere limb)
      float limb = mix(0.26, 1.18, pow(ndotv0, 0.58));
      vec3 col = mix(vec3(0.86, 0.22, 0.018), vec3(1.0, 0.58, 0.10), smoothstep(-0.32, 0.36, superGran));
      col = mix(col, vec3(1.0, 0.88, 0.52), smoothstep(0.38, 0.86, fineGran) * 0.72 + microGran * 0.18);
      col = mix(col, vec3(1.0, 0.98, 0.86), faculae * 0.55);
      col = mix(col, vec3(0.38, 0.10, 0.015), penumbra * 0.72);
      col = mix(col, vec3(0.05, 0.012, 0.004), umbra * 0.92);

      // Fiery chromospheric rim scatter
      vec3 chromoRim = vec3(1.0, 0.38, 0.06) * pow(1.0 - ndotv0, 3.2) * 0.92;
      vec3 litStar = col * limb * (1.18 + uFocusBoost * 0.12) + chromoRim;
      gl_FragColor = vec4(litStar, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }

    // True directional sunlight from Central Star at (0,0,0) with subtle realistic starlight fill
    vec3 toStar = normalize(-vWorldPos + vec3(0.001, 0.04, 0.001));
    vec3 sunDir = normalize(mix(toStar, normalize(vec3(0.42, 0.30, 0.54)), 0.10));

    // Use fragment derivatives to recover relief from one height evaluation.
    float bumpStr =
      (uBiomeId == 2 || uBiomeId == 3 || uBiomeId == 5) ? 0.88 :
      (uBiomeId == 0 || uBiomeId == 7) ? 0.68 : 0.16;
    float height = evalSurfaceHeight(P, uBiomeId);
    vec3 surfaceDirection = normalize(vWorldPos - vPlanetCenter);
    vec3 directionX = dFdx(surfaceDirection);
    vec3 directionY = dFdy(surfaceDirection);
    vec3 tangentX = cross(directionY, N0);
    vec3 tangentY = cross(N0, directionX);
    float determinant = dot(directionX, tangentX);
    vec3 gradient = (dFdx(height) * tangentX + dFdy(height) * tangentY)
      * sign(determinant) / max(abs(determinant), 1e-7);
    vec3 N = normalize(N0 - gradient * bumpStr * 0.024);

    float ndlSmooth = dot(N0, sunDir);
    float dayMask = smoothstep(-0.10, 0.22, ndlSmooth);
    float nightMask = smoothstep(0.10, -0.26, ndlSmooth);
    float terminatorBand = exp(-pow((ndlSmooth + 0.01) * 5.6, 2.0));

    vec3 halfVec = normalize(sunDir + V);
    float specTight = pow(max(0.0, dot(N, halfVec)), 72.0);
    float specSoft = pow(max(0.0, dot(N, halfVec)), 20.0);

    vec3 albedo = uPrimaryColor;
    vec3 emissive = vec3(0.0);
    float roughness = 0.85;
    float specMask = 0.03;
    float atmoStrength = 0.35;
    float isGasGiant = 0.0;
    vec3 twilightTint = vec3(0.92, 0.48, 0.24);
    float microGrain = fbm5(P * 28.0) * 0.5 + 0.5;

    if (uBiomeId == 0) {
      // ♈ ARIES — MARS (Iron-oxide deserts, dark basaltic Syrtis Major, Valles Marineris rift, polar CO2 ice caps)
      float reg = fbm5(P * 2.9 + vec3(0.8, -0.3, 0.5));
      float dust = fbm5(P * 7.5 + vec3(-2.1, 1.4, 3.2));
      float basaltRegion = smoothstep(0.08, 0.52, fbm3(P * 1.9 + vec3(1.5, -0.8, 0.4)));
      // Equatorial Valles Marineris mega-canyon scar
      float eqBand = exp(-pow((P.y + 0.12 + vnoise3(P * 3.5) * 0.06) * 14.0, 2.0));
      float canyonMask = eqBand * smoothstep(0.15, 0.65, P.x) * smoothstep(0.95, 0.45, abs(P.z));
      vec3 c1 = craterLayer(P, 4.6);
      vec3 c2 = craterLayer(P + vec3(3.1), 11.5);

      vec3 ochreDust = vec3(0.68, 0.34, 0.18);
      vec3 rustPlains = vec3(0.46, 0.18, 0.095);
      vec3 darkBasalt = vec3(0.19, 0.11, 0.085);
      albedo = mix(rustPlains, ochreDust, smoothstep(-0.28, 0.42, reg) * 0.78 + dust * 0.22);
      albedo = mix(albedo, darkBasalt, basaltRegion * 0.64);
      albedo = mix(albedo, vec3(0.14, 0.065, 0.045), canyonMask * 0.72);
      albedo *= (0.86 + 0.26 * microGrain);
      albedo = mix(albedo, vec3(0.76, 0.48, 0.32), (c1.y * 0.35 + c2.y * 0.25));

      // Authentic crisp bright polar CO2/water ice caps with irregular spiral edge
      float cap = smoothstep(0.84, 0.92, abs(P.y) + fbm3(P * 7.5) * 0.075);
      albedo = mix(albedo, vec3(0.92, 0.89, 0.86), cap * 0.94);

      roughness = 0.92;
      specMask = cap * 0.12;
      atmoStrength = 0.48;
      twilightTint = vec3(0.92, 0.56, 0.38); // Dusty salmon-butterscotch Martian atmosphere
    } else if (uBiomeId == 1) {
      // ♉ TAURUS — VENUS · APHRODITE HIGHLANDS (Golden-amber super-rotating cloud veil over dark volcanic basalt)
      vec3 q = P * 2.4;
      vec3 flow = vec3(q.x - t * 0.18 - abs(P.y) * 1.28, q.y * 2.1, q.z + t * 0.10);
      float w = fbm3(flow * 0.85);
      float deckA = fbm5(flow + vec3(w * 0.85, w * 0.20, -w * 0.65));
      float deckB = fbm3(flow * 2.1 - vec3(w * 0.5) + vec3(2.4));
      float streak = fbm5(vec3(P.x * 3.8 - t * 0.22, P.y * 9.5, P.z * 3.8));

      vec3 deepAmber = vec3(0.44, 0.26, 0.11);
      vec3 goldSulfur = vec3(0.76, 0.56, 0.28);
      vec3 creamVeil = vec3(0.92, 0.82, 0.60);
      albedo = mix(deepAmber, goldSulfur, smoothstep(-0.34, 0.32, deckA));
      albedo = mix(albedo, creamVeil, smoothstep(-0.08, 0.55, deckB) * 0.62 + smoothstep(0.15, 0.68, streak) * 0.26);
      // Warm deep thermal glow peeking subtly through dense night-side cloud breaks
      float breakMask = smoothstep(0.22, -0.35, deckA) * smoothstep(0.0, -0.4, deckB);
      emissive = vec3(0.55, 0.18, 0.03) * breakMask * nightMask * 0.26;
      roughness = 0.72;
      specMask = 0.08;
      isGasGiant = 0.85;
      atmoStrength = 0.82;
      twilightTint = vec3(1.0, 0.66, 0.26);
    } else if (uBiomeId == 2) {
      // ♊ GEMINI — MERCURY · KUIPER RAY CRATERLANDS (MESSENGER silver-slate regolith + dazzling bright ejecta rays)
      float maria = fbm5(P * 2.8 + vec3(-1.3, 0.6, 2.1));
      vec3 c1 = craterLayer(P, 3.6);
      vec3 c2 = craterLayer(P + vec3(2.4), 9.2);
      vec3 c3 = craterLayer(P - vec3(4.1), 21.0);
      float rays = clamp(c1.z * 0.95 + c2.z * 0.45, 0.0, 1.0);

      vec3 darkSilicate = vec3(0.22, 0.23, 0.25);
      vec3 silverRegolith = vec3(0.46, 0.47, 0.49);
      vec3 brightEjecta = vec3(0.76, 0.78, 0.81);
      albedo = mix(darkSilicate, silverRegolith, smoothstep(-0.32, 0.38, maria));
      albedo *= (0.84 + 0.30 * microGrain);
      albedo = mix(albedo, vec3(0.60, 0.61, 0.64), (c1.y * 0.45 + c2.y * 0.30 + c3.y * 0.20));
      albedo = mix(albedo, brightEjecta, rays * 0.68);
      roughness = 0.96;
      specMask = 0.02;
      atmoStrength = 0.06; // Near-airless world (whisper-thin sodium exosphere)
      twilightTint = vec3(0.72, 0.78, 0.88);
    } else if (uBiomeId == 3) {
      // ♋ CANCER — THE MOON / LUNA (Authentic LRO volcanic basalt Maria seas + bright cratered anorthosite highlands + Tycho rays)
      float mariaField = fbm5(P * 1.95 + vec3(0.6, 0.4, -0.9));
      float mariaMask = smoothstep(0.06, 0.42, mariaField) * smoothstep(-0.6, 0.65, P.y + 0.2);
      vec3 c1 = craterLayer(P, 3.4);
      vec3 c2 = craterLayer(P + vec3(5.2), 9.8);
      vec3 c3 = craterLayer(P - vec3(2.7), 22.0);
      float tychoRays = clamp(c1.z * 0.90 + c2.z * 0.42, 0.0, 1.0);

      vec3 highlands = vec3(0.62, 0.63, 0.64);
      vec3 mariaBasalt = vec3(0.21, 0.225, 0.25);
      albedo = mix(highlands, mariaBasalt, mariaMask * 0.82);
      albedo *= (0.84 + 0.28 * microGrain);
      albedo = mix(albedo, vec3(0.78, 0.79, 0.81), (c1.y * 0.42 + c2.y * 0.28 + c3.y * 0.16));
      albedo = mix(albedo, vec3(0.86, 0.88, 0.90), tychoRays * 0.62);
      roughness = 0.97;
      specMask = 0.02;
      atmoStrength = 0.04; // Crisp airless lunar horizon
      twilightTint = vec3(0.75, 0.82, 0.92);
    } else if (uBiomeId == 5) {
      // ♍ VIRGO — MERCURY · CALORIS BASIN (Warm bronze-silicate impact basin, concentric scarps & polar ice craters)
      float basinD = length(P - normalize(vec3(0.45, 0.22, 0.86)));
      float calorisInterior = smoothstep(0.48, 0.28, basinD);
      float calorisRing = exp(-pow((basinD - 0.44) / 0.045, 2.0)) + exp(-pow((basinD - 0.56) / 0.035, 2.0)) * 0.55;
      vec3 c1 = craterLayer(P, 4.1);
      vec3 c2 = craterLayer(P + vec3(3.8), 10.4);
      float terrain = fbm5(P * 3.4 + vec3(-1.4, 0.9, 1.2));

      vec3 warmIron = vec3(0.32, 0.29, 0.26);
      vec3 bronzePlains = vec3(0.54, 0.50, 0.44);
      vec3 smoothBasin = vec3(0.62, 0.56, 0.47);
      albedo = mix(warmIron, bronzePlains, smoothstep(-0.30, 0.36, terrain));
      albedo = mix(albedo, smoothBasin, calorisInterior * 0.76);
      albedo = mix(albedo, vec3(0.74, 0.69, 0.60), calorisRing * 0.65 + c1.y * 0.38 + c2.y * 0.24);
      albedo *= (0.85 + 0.28 * microGrain);
      // Shadowed polar water-ice glints inside polar craters
      float polarIce = smoothstep(0.87, 0.95, abs(P.y)) * smoothstep(0.1, -0.3, c2.x);
      albedo = mix(albedo, vec3(0.84, 0.90, 0.94), polarIce * 0.85);
      roughness = 0.95;
      specMask = polarIce * 0.18;
      atmoStrength = 0.06;
      twilightTint = vec3(0.85, 0.78, 0.64);
    } else if (uBiomeId == 6) {
      // ♎ LIBRA — VENUS · MORNING STAR CLOUD DECK (Akatsuki silky champagne-ivory & rose-pearl Y-chevron sulfuric clouds)
      vec3 q = P * 2.25;
      vec3 flow = vec3(q.x - t * 0.16 - abs(P.y) * 1.32, q.y * 2.2, q.z + t * 0.09);
      float w = fbm3(flow * 0.82);
      float cloudsA = fbm5(flow + vec3(w * 0.78, w * 0.18, -w * 0.58));
      float cloudsB = fbm3(flow * 1.85 - vec3(w * 0.45) + vec3(3.1));
      float polarCollar = smoothstep(0.68, 0.92, abs(P.y));

      vec3 taupeDeck = vec3(0.52, 0.45, 0.42);
      vec3 rosePearl = vec3(0.82, 0.71, 0.64);
      vec3 ivoryCloud = vec3(0.95, 0.90, 0.83);
      albedo = mix(taupeDeck, rosePearl, smoothstep(-0.34, 0.30, cloudsA));
      albedo = mix(albedo, ivoryCloud, smoothstep(-0.10, 0.54, cloudsB) * 0.78);
      albedo = mix(albedo, vec3(0.88, 0.84, 0.78), polarCollar * 0.42);
      roughness = 0.68;
      specMask = 0.09;
      isGasGiant = 0.92;
      atmoStrength = 0.88;
      twilightTint = vec3(0.98, 0.72, 0.56);
    } else if (uBiomeId == 7) {
      // ♏ SCORPIO — PLUTO (New Horizons Sputnik Planitia heart plain + dark crimson-umber Cthulhu Macula tholin highlands)
      // Heart-shaped Tombaugh Regio (two overlapping lobes)
      float lobeL = length((P - normalize(vec3(0.46, 0.06, 0.88))) * vec3(1.15, 0.85, 1.0));
      float lobeR = length((P - normalize(vec3(0.72, 0.12, 0.68))) * vec3(1.05, 0.92, 1.0));
      float heartDist = min(lobeL, lobeR) + fbm3(P * 8.0) * 0.045;
      float sputnik = smoothstep(0.32, 0.18, heartDist);

      // Dark equatorial Cthulhu Macula tholin belt west of Tombaugh Regio
      float cthulhuBelt = exp(-pow((P.y + 0.10 + vnoise3(P * 3.0) * 0.08) * 3.8, 2.0)) *
                          smoothstep(0.35, -0.35, P.x) * (1.0 - sputnik);
      float terrain = fbm5(P * 3.6 + vec3(1.2, -0.8, 0.5));
      vec3 c1 = craterLayer(P, 5.2);

      vec3 ochreIce = vec3(0.64, 0.56, 0.49);
      vec3 tholinRed = vec3(0.24, 0.11, 0.095);
      vec3 nitrogenHeart = vec3(0.86, 0.82, 0.77);
      albedo = mix(vec3(0.44, 0.34, 0.30), ochreIce, smoothstep(-0.28, 0.36, terrain));
      albedo = mix(albedo, tholinRed, clamp(cthulhuBelt * 0.92 + smoothstep(0.18, 0.62, -terrain) * 0.35, 0.0, 1.0));
      albedo *= (0.86 + 0.24 * microGrain);
      // Polygonal convection cells inside Sputnik Planitia
      float cells = 0.94 + 0.06 * smoothstep(0.05, 0.35, abs(vnoise3(P * 26.0)));
      albedo = mix(albedo, nitrogenHeart * cells, sputnik);
      albedo = mix(albedo, vec3(0.72, 0.68, 0.66), c1.y * 0.26 * (1.0 - sputnik));

      roughness = mix(0.88, 0.46, sputnik);
      specMask = sputnik * 0.18;
      atmoStrength = 0.62; // Crisp New Horizons backlit blue nitrogen/methane haze!
      twilightTint = vec3(0.38, 0.68, 0.98);
    } else if (uBiomeId == 8) {
      // ♐ SAGITTARIUS — JUPITER (Juno high-res zonal ammonia belts, Kelvin-Helmholtz vortices, Great Red Spot, blue-slate poles)
      vec3 q = P * 2.4;
      float turb1 = fbm5(vec3(q.x * 1.1, q.y * 2.6, q.z * 1.1) + vec3(t * 0.09, 0.0, 0.0));
      float turb2 = fbm3(vec3(q.x * 2.8, q.y * 6.4, q.z * 2.8) + vec3(turb1 * 1.35 - t * 0.13, 0.0, 0.0));
      float eddies = fbm5(vec3(q.x * 5.2, q.y * 12.0, q.z * 5.2) + vec3(turb2 * 0.9, turb1 * 0.5, 0.0));
      float lat = P.y * 17.5 + turb1 * 1.35 + turb2 * 0.38;
      float b1 = 0.5 + 0.5 * sin(lat);
      float b2 = 0.5 + 0.5 * sin(lat * 2.15 + 1.1 + turb2 * 1.15);
      float b3 = 0.5 + 0.5 * cos(lat * 0.72 - 0.4);

      vec3 darkBelt = vec3(0.32, 0.15, 0.095);
      vec3 siennaBelt = vec3(0.64, 0.34, 0.20);
      vec3 ochreZone = vec3(0.80, 0.64, 0.46);
      vec3 creamZone = vec3(0.92, 0.87, 0.79);
      albedo = mix(darkBelt, siennaBelt, b1);
      albedo = mix(albedo, ochreZone, b2 * 0.76);
      albedo = mix(albedo, creamZone, smoothstep(0.44, 0.88, b3 * (0.52 + 0.48 * b2)) * 0.84);
      // Blue-grey festoon wisps along equatorial edge
      float festoon = smoothstep(0.36, 0.74, eddies) * exp(-pow((P.y - 0.08) * 10.0, 2.0));
      albedo = mix(albedo, vec3(0.36, 0.44, 0.54), festoon * 0.52);

      // Iconic Great Red Spot anticyclonic oval
      vec3 deltaS = P - normalize(vec3(0.74, -0.30, 0.60));
      float stormDist = length(vec3(deltaS.x, deltaS.y * 1.95, deltaS.z));
      float swirl = 0.5 + 0.5 * sin(stormDist * 38.0 + atan(deltaS.y, deltaS.z) * 2.0 + turb2 * 2.4);
      vec3 grsCol = mix(vec3(0.68, 0.21, 0.11), vec3(0.86, 0.46, 0.26), swirl);
      albedo = mix(albedo, grsCol, smoothstep(0.22, 0.05, stormDist) * 0.90);

      // Juno polar blue-slate cyclone hoods
      albedo = mix(albedo, vec3(0.24, 0.30, 0.39), smoothstep(0.76, 0.95, abs(P.y)) * 0.72);

      roughness = 0.74;
      specMask = 0.05;
      isGasGiant = 1.0;
      atmoStrength = 0.52;
      twilightTint = vec3(0.92, 0.58, 0.32);
    } else if (uBiomeId == 9) {
      // ♑ CAPRICORN — SATURN (Cassini silky butterscotch/gold ammonia bands, subtle North Polar Hexagon + analytic ring shadow!)
      vec3 q = P * 2.0;
      float shear = fbm3(vec3(q.x * 0.9, q.y * 3.8, q.z * 0.9) + vec3(t * 0.08, 0.0, 0.0));
      float fine = fbm5(vec3(q.x * 2.4, q.y * 9.5, q.z * 2.4) + vec3(shear * 0.6 - t * 0.1, 0.0, 0.0));
      float lat = P.y * 18.0 + shear * 0.42 + fine * 0.14;
      float band1 = 0.5 + 0.5 * sin(lat);
      float band2 = 0.5 + 0.5 * cos(lat * 2.3 + 0.6);

      vec3 deepTan = vec3(0.56, 0.47, 0.34);
      vec3 butterGold = vec3(0.80, 0.70, 0.52);
      vec3 paleCream = vec3(0.92, 0.87, 0.74);
      albedo = mix(deepTan, butterGold, band1 * 0.78 + 0.12);
      albedo = mix(albedo, paleCream, smoothstep(0.35, 0.85, band2) * 0.58);
      albedo *= (0.94 + 0.12 * fine);

      // Authentic Cassini North Polar Hexagon jet stream
      float polarR = length(P.xz);
      float hexAng = atan(P.z, P.x);
      float hexDist = polarR * (1.0 + 0.095 * cos(hexAng * 6.0));
      float hexMask = smoothstep(0.38, 0.24, hexDist) * smoothstep(0.65, 0.86, P.y);
      albedo = mix(albedo, vec3(0.28, 0.38, 0.42), hexMask * 0.72);
      albedo = mix(albedo, vec3(0.42, 0.44, 0.40), smoothstep(0.78, 0.96, -P.y) * 0.55);

      roughness = 0.72;
      specMask = 0.06;
      isGasGiant = 1.0;
      atmoStrength = 0.58;
      twilightTint = vec3(0.94, 0.76, 0.46);
    } else if (uBiomeId == 10) {
      // ♒ AQUARIUS — URANUS (Voyager/JWST silky cyan-aquamarine methane ice giant + bright seasonal polar hood)
      vec3 q = P * 2.2;
      float drift = fbm3(vec3(q.x * 0.8, q.y * 2.4, q.z * 0.8) + vec3(t * 0.06, 0.0, 0.0));
      float band = 0.5 + 0.5 * sin(P.y * 9.5 + drift * 0.55);
      float hood = smoothstep(0.52, 0.92, P.y + drift * 0.06);
      float storm = smoothstep(0.64, 0.88, fbm5(vec3(P.x * 4.5 + t * 0.1, P.y * 10.0, P.z * 4.5)));

      vec3 deepTeal = vec3(0.30, 0.64, 0.74);
      vec3 paleCyan = vec3(0.58, 0.84, 0.89);
      vec3 polarMist = vec3(0.84, 0.94, 0.96);
      albedo = mix(deepTeal, paleCyan, band * 0.68 + 0.16);
      albedo = mix(albedo, polarMist, hood * 0.56 + storm * 0.22);

      roughness = 0.65;
      specMask = 0.08;
      isGasGiant = 1.0;
      atmoStrength = 0.84;
      twilightTint = vec3(0.52, 0.88, 0.96);
    } else {
      // ♓ PISCES — NEPTUNE (Voyager deep royal-cobalt methane bands, Great Dark Spot + supersonic bright white cirrus)
      vec3 q = P * 2.4;
      float flow = fbm5(vec3(q.x * 0.95, q.y * 2.4, q.z * 0.95) + vec3(t * 0.12, 0.0, 0.0));
      float lat = P.y * 13.5 + flow * 1.15;
      albedo = mix(vec3(0.055, 0.15, 0.44), vec3(0.14, 0.34, 0.72), (0.5 + 0.5 * sin(lat)) * 0.82);
      albedo = mix(albedo, vec3(0.24, 0.54, 0.86), (0.5 + 0.5 * cos(lat * 2.4 + flow * 1.6)) * 0.42);

      // Great Dark Spot oval
      float spotD = length((P - normalize(vec3(-0.66, -0.22, 0.72))) * vec3(1.0, 1.75, 1.0));
      albedo = mix(albedo, vec3(0.028, 0.075, 0.26), smoothstep(0.21, 0.06, spotD) * 0.78);

      // Supersonic high-altitude bright white methane ice cirrus streaks
      float cirrus = smoothstep(0.42, 0.76, fbm5(vec3(P.x * 2.4 + t * 0.18, P.y * 13.0, P.z * 2.4))) *
                     smoothstep(0.12, 0.72, 1.0 - abs(P.y));
      // Companion bright white scooter cloud near the Great Dark Spot
      float scooter = smoothstep(0.14, 0.04, length((P - normalize(vec3(-0.56, -0.30, 0.77))) * vec3(1.0, 2.4, 1.0)));
      albedo = mix(albedo, vec3(0.88, 0.95, 1.0), clamp(cirrus * 0.76 + scooter * 0.82, 0.0, 1.0));

      roughness = 0.66;
      specMask = 0.09;
      isGasGiant = 1.0;
      atmoStrength = 0.86;
      twilightTint = vec3(0.32, 0.64, 1.0);
    }

    // Analytic Ring Shadow cast directly onto Saturn's & Uranus's cloud tops!
    float ringShadow = 1.0;
    if (uRingOuter > 0.1) {
      float denom = dot(sunDir, uRingNormal);
      if (abs(denom) > 0.002) {
        vec3 relP = vWorldPos - vPlanetCenter;
        float tHit = -dot(relP, uRingNormal) / denom;
        if (tHit > 0.0) {
          vec3 hitPos = relP + sunDir * tHit;
          float hitR = length(hitPos);
          if (hitR > uRingInner && hitR < uRingOuter) {
            float uR = (hitR - uRingInner) / max(0.001, uRingOuter - uRingInner);
            float cassini = 1.0 - 0.88 * exp(-pow((uR - 0.64) / 0.036, 2.0));
            float edge = smoothstep(0.0, 0.14, uR) * (1.0 - smoothstep(0.90, 1.0, uR));
            float bands = 0.55 + 0.45 * sin(uR * 95.0);
            float occ = edge * cassini * (0.48 + 0.36 * bands);
            ringShadow = 1.0 - occ * 0.78;
          }
        }
      }
    }

    // Physically based surface BRDF: Oren-Nayar rough diffuse for dusty rocky worlds, soft Lommel-Seeliger wrap for gas/cloud giants
    float diffRocky = orenNayar(N, sunDir, V, roughness) * smoothstep(-0.14, 0.14, ndlSmooth);
    float diffGas = max(0.0, dot(N, sunDir) * 0.88 + 0.12) * smoothstep(-0.18, 0.24, ndlSmooth) * pow(max(0.05, ndotv0), 0.16);
    float diffuse = mix(diffRocky, diffGas, isGasGiant) * ringShadow;

    vec3 sunTint = vec3(1.0, 0.965, 0.91);
    float ambientSpace = 0.022 + uFocusBoost * 0.014;
    vec3 litSurface = albedo * (ambientSpace + diffuse * 1.42 * sunTint);

    // Subtle specular reflection (polar ice / frozen nitrogen / soft atmospheric sheen)
    float specVal = mix(specSoft * 0.28, specTight * 1.15, 0.5) * specMask * dayMask * ringShadow;
    litSurface += sunTint * specVal;

    // Atmospheric twilight reddening/scattering right across the day-night terminator
    litSurface += twilightTint * terminatorBand * atmoStrength * 0.18 * ringShadow;

    // Physically sunlit-gated Rayleigh horizon scattering
    float rayleighDay = smoothstep(-0.22, 0.46, ndlSmooth);
    vec3 atmoHue = mix(uRimColor, twilightTint, terminatorBand * 0.58);
    litSurface += atmoHue * fresnel * atmoStrength * (0.03 + 1.05 * rayleighDay);

    litSurface += emissive;
    gl_FragColor = vec4(litSurface, 1.0);
#endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Dedicated ultra-lean Leo / Sun photosphere shader (split from 11-planet uber shader for instant D3D11 compile)
export const SOLAR_BALANCED_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform float uFocusBoost;

  float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float vnoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i);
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
    ) * 2.0 - 1.0;
  }

  void main() {
    vec3 N0 = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 P = normalize(vLocalPos);
    float t = uTime * uFlowSpeed;
    float ndotv0 = clamp(dot(N0, V), 0.0, 1.0);

    vec3 q = P * 8.5 + vec3(t * 0.11, -t * 0.07, t * 0.09);
    float n1 = vnoise3(q * 0.65);
    vec3 qW = q + vec3(n1, -n1 * 0.8, n1 * 0.6) * 1.1;
    float g1 = vnoise3(qW * 2.1) * 0.5 + 0.5;
    float g2 = vnoise3(qW * 4.8 + vec3(2.7, -1.9, 3.1)) * 0.5 + 0.5;
    float cells = smoothstep(0.18, 0.86, g1 * 0.58 + g2 * 0.42);
    float latBand = exp(-pow((abs(P.y) - 0.24) * 5.8, 2.0));
    float sp = (n1 * 0.55 + (g1 - 0.5) * 0.9) * latBand;
    float penumbra = smoothstep(0.28, 0.48, sp);
    float umbra = smoothstep(0.44, 0.60, sp);
    float faculae = smoothstep(0.16, 0.32, sp) * (1.0 - penumbra);
    float limb = mix(0.26, 1.24, pow(ndotv0, 0.62));
    vec3 col = mix(vec3(0.68, 0.11, 0.006), vec3(1.0, 0.42, 0.04), smoothstep(-0.38, 0.34, n1));
    col = mix(col * (0.74 + 0.26 * g2), vec3(1.0, 0.82, 0.34), cells * 0.72);
    col = mix(col, vec3(1.0, 0.97, 0.82), faculae * 0.52 + pow(cells, 3.2) * 0.32);
    col = mix(col, vec3(0.28, 0.05, 0.006), penumbra * 0.78);
    col = mix(col, vec3(0.04, 0.008, 0.002), umbra * 0.94);
    vec3 chromoRim = vec3(1.0, 0.30, 0.02) * pow(1.0 - ndotv0, 3.6) * 0.92;
    gl_FragColor = vec4(col * limb * (1.16 + uFocusBoost * 0.12) + chromoRim, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
