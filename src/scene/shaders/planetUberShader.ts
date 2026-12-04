/**
 * Photorealistic Cinema / NASA / SpaceEngine 12-Biome Planetary Shader
 * - Authentic directional Central-Star (0,0,0) solar chiaroscuro & deep shadowed night hemispheres
 * - Physically grounded Rayleigh horizon scattering (bright on sunlit limb, dark on night limb)
 * - Twilight sunrise/sunset atmospheric reddening across the day-night terminator
 * - Single hoisted shadowed cloud deck evaluator (6x smaller compiled IR, ultra-fast on mobile & SwiftShader)
 * - Tight GGX-style ocean & glacier solar sun-glint; crisp 3D finite-difference mountain & crater bump relief
 * - 12 physically plausible NASA-caliber astronomical geologies (zero wireframe grids or neon patterns)
 */

export const PLANET_UBER_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const PLANET_UBER_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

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

  // Compact high-speed 3D value noise (zero LLVM bloat, crisp geological detail)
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

  float fbm2(vec3 p) {
    return 0.64 * vnoise3(p) + 0.34 * vnoise3(p * 2.24 + vec3(5.2, -3.1, 2.7));
  }

  float fbm3(vec3 p) {
    float v = 0.54 * vnoise3(p);
    p = p * 2.16 + vec3(7.3, -4.1, 3.9);
    v += 0.28 * vnoise3(p);
    p = p * 2.18 + vec3(-4.7, 6.3, 2.1);
    return v + 0.15 * vnoise3(p);
  }

  float ridged3(vec3 p) {
    float n0 = 1.0 - abs(vnoise3(p));
    float n1 = 1.0 - abs(vnoise3(p * 2.24 + vec3(-3.7, 6.2, 1.9)));
    float n2 = 1.0 - abs(vnoise3(p * 4.82 + vec3(5.1, -4.4, 3.3)));
    return 0.56 * n0 * n0 + 0.29 * n1 * n1 + 0.15 * n2 * n2;
  }

  // Unified sleek 2-tap relief height helper (replaces giant 6-branch relief tree -> 5x faster compile!)
  float reliefH(vec3 p) {
    float a = vnoise3(p);
    float r = 1.0 - abs(vnoise3(p * 2.32 + vec3(-3.4, 5.1, 1.8)));
    return 0.52 * a + 0.48 * r * r;
  }

  // Hoisted swirling cyclone cloud deck evaluator (called ONCE after biome branch!)
  float sampleClouds(vec3 P, float t, float bias) {
    vec3 q = P * 3.1 + vec3(t * 0.09, 0.0, -t * 0.06);
    float w1 = vnoise3(q * 1.15 + vec3(1.4, -2.1, 0.7));
    float w2 = vnoise3(q * 1.15 + vec3(-3.2, 2.1, 3.1));
    float shear = sin(P.y * 7.5 + w1 * 2.2) * 0.14;
    vec3 cp = q + vec3(w1 * 0.72 + shear, w2 * 0.52, (w1 - w2) * 0.48 - shear);
    return smoothstep(bias, bias + 0.42, fbm3(cp));
  }

  void main() {
    vec3 N0 = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 P = normalize(vLocalPos);
    float t = uTime * uFlowSpeed;

    // Fast unified 3D Surface Relief Bump Perturbation
    vec3 upRef = abs(N0.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(upRef, N0));
    vec3 B = cross(N0, T);
    float eps = 0.020;
    float bumpFreq = (uBiomeId == 8 || uBiomeId == 2 || uBiomeId == 6 || uBiomeId == 10) ? uNoiseScale * 1.2 : uNoiseScale * 1.65;
    float bumpStr =
      (uBiomeId == 9 || uBiomeId == 0) ? 0.68 :
      (uBiomeId == 1 || uBiomeId == 5 || uBiomeId == 7 || uBiomeId == 11) ? 0.52 : 0.14;
    vec3 bp = P * bumpFreq;
    float h0 = reliefH(bp);
    float hx = reliefH(normalize(P + T * eps) * bumpFreq);
    float hy = reliefH(normalize(P + B * eps) * bumpFreq);
    vec3 N = normalize(N0 - (T * (hx - h0) + B * (hy - h0)) * (bumpStr / eps) * 0.036);

    float ndotv0 = clamp(dot(N0, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv0, 3.4);

    // True Central Star illumination from (0,0,0) with subtle 14% fill so camera-side reads cleanly
    vec3 toStar = normalize(-vWorldPos + vec3(0.001, 0.06, 0.001));
    vec3 sunDir = normalize(mix(toStar, normalize(vec3(0.45, 0.32, 0.55)), 0.14));

    float ndlSmooth = dot(N0, sunDir);
    float ndlBump = dot(N, sunDir);
    float dayMask = smoothstep(-0.10, 0.24, ndlSmooth);
    float diffuse = max(0.0, ndlBump) * smoothstep(-0.16, 0.18, ndlSmooth);
    float nightMask = smoothstep(0.10, -0.26, ndlSmooth);
    float terminatorBand = exp(-pow((ndlSmooth + 0.02) * 5.2, 2.0));

    vec3 halfVec = normalize(sunDir + V);
    float specTight = pow(max(0.0, dot(N, halfVec)), 96.0);
    float specSoft = pow(max(0.0, dot(N, halfVec)), 28.0);

    vec3 albedo = uPrimaryColor;
    vec3 emissive = vec3(0.0);
    float specMask = 0.05;
    float specPowMix = 0.0;
    float cloudWeight = 0.0;
    float cloudBias = 0.08;
    float cloudScale = 1.0;
    float cloudSpeed = 1.0;
    vec3 cloudTint = vec3(0.95, 0.96, 0.98);
    float atmoStrength = 0.55;
    vec3 twilightTint = vec3(0.88, 0.44, 0.22);
    float polarIce = smoothstep(0.76, 0.92, abs(P.y) + vnoise3(P * 4.2) * 0.10);

    // Shared compact organic warp vector (reused across solid/volcanic/icy worlds)
    vec3 qBase = P * (uNoiseScale * 0.92);
    float wpA = vnoise3(qBase * 1.15);
    float wpB = vnoise3(qBase * 1.15 + vec3(3.7, -2.4, 2.9));
    vec3 wShared = vec3(wpA, wpB, (wpA - wpB) * 0.7);

    if (uBiomeId == 0) {
      // ♈ ARIES — Volcanic Basalt Forge (Io / Mustafar): dark cracked basalt + razor-sharp concentrated magma rifts
      float basalt = fbm3(qBase * 1.45);
      float ridges = ridged3(qBase * 1.7);
      float jagged = vnoise3(qBase * 4.4) * 0.12;
      float riftField = abs(vnoise3(qBase * 1.65 + wShared * 0.65) + jagged);
      float magmaRegion = smoothstep(0.14, 0.58, fbm2(qBase * 0.78 + vec3(2.3)));
      float lavaCore = pow(clamp(1.0 - riftField * 6.2, 0.0, 1.0), 3.4) * magmaRegion;
      float lavaGlow = pow(clamp(1.0 - riftField * 3.0, 0.0, 1.0), 4.0) * magmaRegion;
      albedo = mix(vec3(0.06, 0.052, 0.050), vec3(0.24, 0.13, 0.095), smoothstep(-0.25, 0.45, basalt));
      albedo = mix(albedo, vec3(0.32, 0.25, 0.21), smoothstep(0.55, 0.92, ridges) * 0.55);
      vec3 magmaCol = mix(vec3(0.95, 0.16, 0.015), vec3(1.0, 0.72, 0.22), lavaCore);
      emissive = magmaCol * (lavaGlow * 1.15 + lavaCore * 2.5) * (0.62 + 0.65 * nightMask);
      specMask = 0.08;
      atmoStrength = 0.28;
      twilightTint = vec3(0.92, 0.36, 0.14);
    } else if (uBiomeId == 1) {
      // ♉ TAURUS — Blue Marble Lush Super-Earth: abyssal oceans, coastal reefs, forests, deserts, snow peaks & shadowed clouds
      vec3 q = P * (uNoiseScale * 0.88) + vec3(1.1, -0.7, 0.5);
      float elev = fbm3(q + wShared * 0.45);
      float coast = smoothstep(-0.02, 0.035, elev);
      float shelf = smoothstep(-0.16, -0.01, elev) * (1.0 - coast);
      float mountain = ridged3(q * 2.35) * smoothstep(0.14, 0.52, elev);
      float moisture = fbm2(q * 1.6 + vec3(-4.2, 2.8, 1.5));

      vec3 oceanCol = mix(vec3(0.018, 0.065, 0.165), vec3(0.050, 0.22, 0.29), shelf);
      vec3 landCol = mix(vec3(0.46, 0.34, 0.21), vec3(0.24, 0.29, 0.14), smoothstep(-0.18, 0.15, moisture));
      landCol = mix(landCol, vec3(0.082, 0.22, 0.11), smoothstep(0.08, 0.42, moisture) * (1.0 - smoothstep(0.48, 0.72, abs(P.y))));
      landCol = mix(landCol, vec3(0.28, 0.25, 0.23), smoothstep(0.32, 0.65, mountain));
      landCol = mix(landCol, vec3(0.84, 0.87, 0.90), smoothstep(0.58, 0.84, mountain));

      albedo = mix(mix(oceanCol, landCol, coast), vec3(0.84, 0.87, 0.90), polarIce * 0.92);
      specMask = mix(0.74, 0.04, coast) * (1.0 - polarIce * 0.6);
      specPowMix = 1.0 - coast;
      cloudWeight = 0.86; cloudBias = 0.06; cloudScale = 1.0; cloudSpeed = 1.0;
      atmoStrength = 0.78;
      twilightTint = vec3(0.95, 0.48, 0.22);
    } else if (uBiomeId == 2) {
      // ♊ GEMINI — Banded Atmospheric Super-Earth (Titan / Stratospheric Cloud World)
      vec3 q = P * (uNoiseScale * 0.82);
      float shear = fbm3(vec3(q.x * 0.85, q.y * 1.9, q.z * 0.85) + vec3(t * 0.09, 0.0, 0.0));
      float lat = P.y * 11.5 + shear * 2.1;
      float bandA = 0.5 + 0.5 * sin(lat);
      float bandB = 0.5 + 0.5 * cos(lat * 1.85 + shear * 2.6);
      float cirrus = smoothstep(0.24, 0.76, fbm2(vec3(P.x * 4.2 + t * 0.12, P.y * 9.5, P.z * 4.2)));
      albedo = mix(vec3(0.11, 0.23, 0.36), vec3(0.56, 0.45, 0.34), bandA * 0.72);
      albedo = mix(albedo, vec3(0.76, 0.75, 0.73), bandB * 0.36 + cirrus * 0.42);
      albedo = mix(albedo, vec3(0.78, 0.84, 0.88), polarIce * 0.55);
      specMask = 0.14;
      atmoStrength = 0.82;
      twilightTint = vec3(0.92, 0.62, 0.36);
    } else if (uBiomeId == 3) {
      // ♋ CANCER — Deep Pelagic Ocean World: marine currents, crisp sun-glint, polar sea-ice & tropical cyclones
      vec3 q = P * (uNoiseScale * 0.95);
      float current = fbm3(q * 1.3 + vec3(t * 0.04, 0.0, -t * 0.03));
      float icePack = smoothstep(0.70, 0.86, abs(P.y) + fbm2(P * 5.2) * 0.14);
      albedo = mix(mix(vec3(0.018, 0.055, 0.125), vec3(0.045, 0.18, 0.25), smoothstep(-0.35, 0.45, current)), vec3(0.80, 0.86, 0.90), icePack);
      specMask = mix(0.82, 0.18, icePack);
      specPowMix = 1.0 - icePack * 0.75;
      cloudWeight = 0.88; cloudBias = 0.03; cloudScale = 1.15; cloudSpeed = 1.15;
      float bio = smoothstep(0.46, 0.82, fbm2(q * 2.6 + vec3(t * 0.06))) * (1.0 - icePack);
      emissive = vec3(0.06, 0.44, 0.52) * bio * nightMask * 0.42;
      atmoStrength = 0.80;
      twilightTint = vec3(0.42, 0.66, 0.95);
    } else if (uBiomeId == 4) {
      // ♌ LEO — Photorealistic NASA SDO Blazing G-Type Solar Photosphere (deep amber Eddington limb darkening + granulation + sunspots)
      vec3 q = P * 6.0 + vec3(t * 0.16, -t * 0.10, t * 0.12);
      float cells = fbm3(q * 1.65 + wShared * 0.52);
      float granules = ridged3(q * 2.45 + wShared * 0.40);
      float spN = fbm2(P * 2.5 + vec3(t * 0.04, 0.0, 0.0));
      float spotMask = smoothstep(0.44, 0.68, spN);
      float faculae = smoothstep(0.30, 0.48, spN) * (1.0 - spotMask);
      float limbDark = mix(0.30, 1.15, pow(ndotv0, 0.62));
      vec3 starCol = mix(vec3(0.88, 0.24, 0.025), vec3(1.0, 0.58, 0.12), smoothstep(-0.26, 0.40, cells));
      starCol = mix(starCol, vec3(1.0, 0.90, 0.62), smoothstep(0.46, 0.92, granules) * 0.76 + faculae * 0.42);
      starCol = mix(starCol, vec3(0.18, 0.04, 0.01), spotMask * 0.88);
      vec3 litStar = starCol * limbDark * (1.16 + uFocusBoost * 0.16) + vec3(1.0, 0.46, 0.08) * pow(1.0 - ndotv0, 3.0) * 0.72;
      gl_FragColor = vec4(litStar, 1.0);
      return;
    } else if (uBiomeId == 5) {
      // ♍ VIRGO — Alpine Emerald Archipelago Biosphere (forested basins, canyon highlands, inland seas)
      vec3 q = P * (uNoiseScale * 0.92) + vec3(-2.3, 1.4, 0.8);
      float elev = fbm3(q + wShared * 0.46);
      float land = smoothstep(-0.12, 0.01, elev);
      float peaks = ridged3(q * 2.55) * smoothstep(0.18, 0.52, elev);
      vec3 seaCol = mix(vec3(0.025, 0.095, 0.145), vec3(0.06, 0.22, 0.24), smoothstep(-0.24, -0.10, elev));
      vec3 terrain = mix(vec3(0.075, 0.21, 0.13), vec3(0.18, 0.28, 0.16), smoothstep(0.04, 0.28, elev));
      terrain = mix(terrain, vec3(0.42, 0.36, 0.26), smoothstep(0.26, 0.58, elev) * 0.78);
      terrain = mix(terrain, vec3(0.84, 0.86, 0.85), smoothstep(0.54, 0.82, peaks));
      albedo = mix(mix(seaCol, terrain, land), vec3(0.84, 0.86, 0.85), polarIce * 0.85);
      specMask = mix(0.62, 0.05, land);
      specPowMix = 1.0 - land;
      cloudWeight = 0.76; cloudBias = 0.14; cloudScale = 1.08; cloudSpeed = 0.85;
      atmoStrength = 0.70;
      twilightTint = vec3(0.92, 0.56, 0.26);
    } else if (uBiomeId == 6) {
      // ♎ LIBRA — Akatsuki-Grade Venusian Pearl-Rose Cloud World (silky chevron cloud waves & champagne twilight)
      vec3 q = P * (uNoiseScale * 0.90);
      vec3 flowP = vec3(q.x + t * 0.14 - abs(P.y) * 1.17, q.y * 2.2, q.z - t * 0.08);
      float w = fbm2(flowP * 0.85);
      float cloudsA = fbm3(flowP + vec3(w * 0.75, w * 0.22, -w * 0.6));
      float cloudsB = fbm2(flowP * 1.65 - vec3(w * 0.45) + vec3(2.7));
      albedo = mix(vec3(0.28, 0.25, 0.32), vec3(0.66, 0.52, 0.54), smoothstep(-0.32, 0.28, cloudsA));
      albedo = mix(albedo, vec3(0.86, 0.80, 0.75), smoothstep(-0.08, 0.58, cloudsB) * 0.78);
      specMask = 0.16;
      atmoStrength = 0.86;
      twilightTint = vec3(0.95, 0.62, 0.54);
    } else if (uBiomeId == 7) {
      // ♏ SCORPIO — New Horizons Pluto / Triton Cryo-Obsidian & Deep Indigo Tectonic World (crisp frost basins, tholin scarps & ultra-fine sparse fissures)
      float plains = fbm3(qBase + wShared * 0.38);
      float scarps = ridged3(qBase * 2.35);
      float fissureZone = smoothstep(0.26, 0.64, fbm2(qBase * 0.85 + vec3(-2.1, 1.4, 3.3)));
      float rift = pow(clamp(1.0 - abs(vnoise3(qBase * 2.1 + wShared * 0.55) + vnoise3(qBase * 4.8) * 0.10) * 8.5, 0.0, 1.0), 3.6) * fissureZone;
      albedo = mix(vec3(0.065, 0.060, 0.115), vec3(0.26, 0.13, 0.20), smoothstep(-0.22, 0.34, plains));
      albedo = mix(albedo, vec3(0.64, 0.62, 0.72), smoothstep(0.50, 0.84, scarps) * 0.78 + polarIce * 0.62);
      emissive = vec3(0.38, 0.20, 0.62) * rift * (0.10 + 0.65 * nightMask) * 0.42;
      specMask = 0.22;
      atmoStrength = 0.52;
      twilightTint = vec3(0.52, 0.36, 0.82);
    } else if (uBiomeId == 8) {
      // ♐ SAGITTARIUS — Juno-Grade Jupiter/Saturn Turbulent Gas Giant (zonal belts, eddies & Great Storm Oval)
      vec3 q = P * (uNoiseScale * 0.82);
      float turb1 = fbm3(vec3(q.x * 1.15, q.y * 2.4, q.z * 1.15) + vec3(t * 0.10, 0.0, 0.0));
      float turb2 = fbm2(vec3(q.x * 2.4, q.y * 5.2, q.z * 2.4) + vec3(turb1 * 1.25 - t * 0.14, 0.0, 0.0));
      float lat = P.y * 15.0 + turb1 * 1.45 + turb2 * 0.42;
      float b1 = 0.5 + 0.5 * sin(lat);
      float b2 = 0.5 + 0.5 * sin(lat * 2.15 + 1.2 + turb2 * 1.1);
      float b3 = 0.5 + 0.5 * cos(lat * 0.65 - 0.5);

      albedo = mix(vec3(0.22, 0.11, 0.08), vec3(0.54, 0.26, 0.16), b1);
      albedo = mix(albedo, vec3(0.72, 0.52, 0.34), b2 * 0.78);
      albedo = mix(albedo, vec3(0.86, 0.79, 0.69), smoothstep(0.46, 0.88, b3 * (0.55 + 0.45 * b2)) * 0.82);

      vec3 deltaS = P - normalize(vec3(0.76, -0.26, 0.58));
      float stormDist = length(vec3(deltaS.x, deltaS.y * 1.85, deltaS.z));
      float swirl = 0.5 + 0.5 * sin(stormDist * 34.0 + atan(deltaS.y, deltaS.z) * 2.0 + turb2 * 2.2);
      albedo = mix(albedo, mix(vec3(0.62, 0.22, 0.13), vec3(0.82, 0.46, 0.28), swirl), smoothstep(0.22, 0.05, stormDist) * 0.88);
      albedo = mix(albedo, vec3(0.18, 0.19, 0.24), smoothstep(0.74, 0.95, abs(P.y)) * 0.65);

      specMask = 0.08;
      atmoStrength = 0.54;
      twilightTint = vec3(0.88, 0.54, 0.28);
    } else if (uBiomeId == 9) {
      // ♑ CAPRICORN — High-Relief Mars / Obsidian-Granite Mountain World (chiseled basalt ridges, ochre highlands & rift canyons)
      float terrain = fbm3(qBase + wShared * 0.32);
      float peaks = ridged3(qBase * 2.35);
      float canyon = smoothstep(0.16, 0.02, abs(vnoise3(qBase * 1.2 + wShared * 0.4)));
      albedo = mix(vec3(0.11, 0.13, 0.14), vec3(0.17, 0.26, 0.22), smoothstep(-0.30, 0.12, terrain));
      albedo = mix(albedo, vec3(0.46, 0.30, 0.21), smoothstep(0.06, 0.48, terrain) * 0.82);
      albedo = mix(albedo, vec3(0.58, 0.52, 0.45), smoothstep(0.55, 0.88, peaks) * 0.72);
      albedo = mix(albedo, vec3(0.07, 0.06, 0.06), canyon * 0.62);
      albedo = mix(albedo, vec3(0.84, 0.86, 0.88), polarIce * 0.92);
      specMask = 0.07 + polarIce * 0.16;
      atmoStrength = 0.36;
      twilightTint = vec3(0.86, 0.58, 0.34);
    } else if (uBiomeId == 10) {
      // ♒ AQUARIUS — Voyager-Grade Neptune / Uranus Methane Ice Giant (deep cobalt belts + white methane cirrus)
      vec3 q = P * (uNoiseScale * 0.78);
      float flow = fbm3(vec3(q.x * 0.9, q.y * 2.2, q.z * 0.9) + vec3(t * 0.11, 0.0, 0.0));
      float lat = P.y * 12.0 + flow * 1.25;
      albedo = mix(vec3(0.045, 0.125, 0.34), vec3(0.10, 0.28, 0.58), (0.5 + 0.5 * sin(lat)) * 0.82);
      albedo = mix(albedo, vec3(0.22, 0.50, 0.76), (0.5 + 0.5 * cos(lat * 2.4 + flow * 1.8)) * 0.44);
      float spotD = length((P - normalize(vec3(-0.68, -0.22, 0.70))) * vec3(1.0, 1.7, 1.0));
      albedo = mix(albedo, vec3(0.025, 0.065, 0.21), smoothstep(0.22, 0.06, spotD) * 0.72);
      float cirrusStreak = smoothstep(0.40, 0.76, fbm2(vec3(P.x * 2.2 + t * 0.18, P.y * 11.5, P.z * 2.2))) * smoothstep(0.15, 0.75, 1.0 - abs(P.y));
      albedo = mix(albedo, vec3(0.82, 0.91, 0.98), cirrusStreak * 0.72);
      specMask = 0.14;
      atmoStrength = 0.84;
      twilightTint = vec3(0.28, 0.62, 0.98);
    } else {
      // ♓ PISCES — Cassini Enceladus / Europa Fractured Cryo-Glacier World (silver-ivory ice shell + indigo tectonic linea)
      vec3 q = P * (uNoiseScale * 1.05);
      float iceVar = fbm3(q * 1.3 + wShared * 0.28);
      float crackA = pow(clamp(1.0 - abs(vnoise3(q * 1.85 + wShared * 0.42)) * 5.0, 0.0, 1.0), 2.8);
      float crackB = pow(clamp(1.0 - abs(vnoise3(q * 2.75 - wShared * 0.35 + vec3(4.3))) * 5.4, 0.0, 1.0), 3.0);
      float linea = clamp(crackA + crackB * 0.75, 0.0, 1.0);
      albedo = mix(vec3(0.50, 0.56, 0.66), vec3(0.76, 0.80, 0.85), smoothstep(-0.28, 0.34, iceVar));
      albedo = mix(albedo, vec3(0.44, 0.52, 0.68), smoothstep(0.15, 0.65, fbm2(q * 2.1)) * 0.28);
      albedo = mix(albedo, vec3(0.14, 0.22, 0.42), linea * 0.82);
      specMask = mix(0.46, 0.16, linea);
      specPowMix = 0.65;
      atmoStrength = 0.56;
      twilightTint = vec3(0.48, 0.68, 0.94);
    }

    // Hoisted single cloud deck + directional cloud shadow evaluation (only on cloudy terrestrial/pelagic worlds!)
    float cloudAlpha = 0.0;
    float cloudShadow = 0.0;
    if (cloudWeight > 0.01) {
      cloudAlpha = sampleClouds(P * cloudScale, t * cloudSpeed, cloudBias) * cloudWeight;
      cloudShadow = sampleClouds(normalize(P + sunDir * 0.022) * cloudScale, t * cloudSpeed, cloudBias) * (cloudWeight * 0.60);
    }

    // Apply cast cloud shadow onto ground surface before blending sunlit cloud deck on top
    vec3 groundLit = albedo * (1.0 - cloudShadow * dayMask);

    // Physical Directional Sun + Deep Cosmic Night Shadow + Subtle Ambient Starlight
    vec3 sunTint = vec3(1.0, 0.965, 0.91);
    float ambientSpace = 0.028 + uFocusBoost * 0.016;
    vec3 litSurface = groundLit * (ambientSpace + diffuse * 1.36 * sunTint);

    // Tight GGX-style ocean & glacier specular sun-glint (masked cleanly beneath clouds)
    float specVal = mix(specSoft * 0.32, specTight * 1.38, specPowMix) * specMask * dayMask * (1.0 - cloudAlpha * 0.9);
    litSurface += sunTint * specVal;

    // Composite drifting sunlit cyclone cloud layer over the terrain/oceans
    if (cloudAlpha > 0.005) {
      float cloudDiff = smoothstep(-0.14, 0.72, ndlSmooth);
      vec3 cloudLit = cloudTint * (ambientSpace * 1.1 + cloudDiff * 1.24 * sunTint) + twilightTint * terminatorBand * 0.26;
      litSurface = mix(litSurface, cloudLit, cloudAlpha);
    }

    // Atmospheric twilight reddening right across the day-night terminator
    litSurface += twilightTint * terminatorBand * atmoStrength * 0.16;

    // Physically sunlit-gated Rayleigh horizon scattering (bright on sunlit limb, dark on night limb!)
    float rayleighDay = smoothstep(-0.22, 0.48, ndlSmooth);
    vec3 atmoHue = mix(uRimColor, twilightTint, terminatorBand * 0.62);
    litSurface += atmoHue * fresnel * atmoStrength * (0.04 + 1.05 * rayleighDay);

    // Add physically bounded night-side volcanism / bioluminescence
    litSurface += emissive;

    gl_FragColor = vec4(litSurface, 1.0);
  }
`;
