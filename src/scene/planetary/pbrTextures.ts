import * as THREE from 'three';

export type PbrSurfaceId =
  | 'marsTerrain'
  | 'venusBasalt'
  | 'lunarRegolith'
  | 'mercuryCrust'
  | 'plutoIce'
  | 'tholinRock'
  | 'carvedStone'
  | 'brushedMetal'
  | 'weatheredIron'
  | 'agedBronze'
  | 'roseMarble'
  | 'frostedGlass'
  | 'sinteredRegolith'
  | 'aerospaceHull'
  | 'carbonHeatShield'
  | 'kaptonFoil'
  | 'solarCellArray'
  | 'litHabitatWindows';

export interface PbrTextureSet {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
}

const TEX_SIZE = 512;

function hash2i(x: number, y: number, period: number, seed: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  let n = Math.imul(px, 374761393) + Math.imul(py, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Seamless tileable periodic value noise on [0, 1) x [0, 1) */
function periodicNoise(u: number, v: number, freq: number, seed: number): number {
  const fx = u * freq;
  const fy = v * freq;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = hash2i(ix, iy, freq, seed);
  const b = hash2i(ix + 1, iy, freq, seed);
  const c = hash2i(ix, iy + 1, freq, seed);
  const d = hash2i(ix + 1, iy + 1, freq, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function periodicFbm(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = baseFreq;
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicNoise(u, v, f, seed + i * 31);
    norm += amp;
    f *= 2;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Seamless tileable Voronoi returning [d1, edgeDist (d2 - d1), cellId] */
function periodicVoronoi(u: number, v: number, cells: number, seed: number): [number, number, number] {
  const gx = u * cells;
  const gy = v * cells;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  let d1 = 9;
  let d2 = 9;
  let id = 0;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const cx = ix + ox;
      const cy = iy + oy;
      const rx = hash2i(cx, cy, cells, seed);
      const ry = hash2i(cx, cy, cells, seed + 17);
      const dx = ox + rx - fx;
      const dy = oy + ry - fy;
      const d = Math.hypot(dx, dy);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        id = rx;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  return [d1, d2 - d1, id];
}

function clampByte(v: number): number {
  const n = Math.round(v * 255);
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t);
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Synthesizes photographic 512x512 seamless PBR Albedo + Sobel Tangent Normal + Roughness maps.
 * Designed around physically authentic modern PBR principles:
 * - Natural restrained albedo contrast (no cartoon black outlines, no leopard spots, no loud Voronoi grids)
 * - Rich micro-surface normal relief (sand grain, porous stone, micro-craters, lathe-brushed alloy)
 * - Nuanced roughness variation so directional sun & HDR IBL create realistic specular micro-glints
 */
function synthesizeSurface(id: PbrSurfaceId): PbrTextureSet {
  const N = TEX_SIZE;
  const height = new Float32Array(N * N);
  const albedo = new Uint8Array(N * N * 4);
  const normal = new Uint8Array(N * N * 4);
  const rough = new Uint8Array(N * N * 4);

  let normalStrength = 2.6;

  for (let y = 0; y < N; y++) {
    const v = y / N;
    for (let x = 0; x < N; x++) {
      const u = x / N;
      const idx = y * N + x;
      const p4 = idx * 4;

      let h = 0.5;
      let r = 0.5;
      let g = 0.5;
      let b = 0.5;
      let rg = 0.85;

      if (id === 'marsTerrain') {
        // NASA Perseverance rover regolith: fine wind-drifted ochre dust ripples + subtle grit & small basalt pebbles
        normalStrength = 3.2;
        const macro = periodicFbm(u, v, 4, 5, 101);
        const fine = periodicFbm(u, v, 16, 4, 137);
        const grit = periodicNoise(u, v, 128, 109);
        const ripples = Math.sin((u * 7 + v * 2 + macro * 2.1) * Math.PI * 2) * 0.5 + 0.5;
        const peb = periodicVoronoi(u, v, 24, 113);
        const tinyStone = smoothstep(0.24, 0.06, peb[0]) * smoothstep(0.68, 0.92, peb[2]);

        h = macro * 0.34 + fine * 0.28 + ripples * 0.16 + grit * 0.12 + tinyStone * 0.14;
        // Restrained natural iron-oxide sand palette (subtle ±14% variation — NO black Voronoi lines!)
        const tVal = macro * 0.52 + fine * 0.30 + ripples * 0.18;
        r = mix(0.58, 0.76, tVal);
        g = mix(0.30, 0.44, tVal);
        b = mix(0.18, 0.28, tVal);
        r = mix(r, 0.38, tinyStone * 0.42) * (0.94 + 0.12 * grit);
        g = mix(g, 0.24, tinyStone * 0.42) * (0.94 + 0.12 * grit);
        b = mix(b, 0.18, tinyStone * 0.42) * (0.94 + 0.12 * grit);
        rg = mix(0.95, 0.72, tinyStone * 0.55 + (1 - ripples) * 0.15);
      } else if (id === 'venusBasalt') {
        // Real Icelandic / Venera volcanic basalt: rough dark charcoal-umber pitted stone with whisper-subtle micro-fractures
        normalStrength = 3.6;
        const macro = periodicFbm(u, v, 4, 5, 201);
        const fine = periodicFbm(u, v, 16, 4, 211);
        const pores = periodicNoise(u, v, 96, 223);
        const [, edge] = periodicVoronoi(u, v, 6, 229);
        const hairlineCrack = smoothstep(0.012, 0.065, edge);
        const pit = smoothstep(0.24, 0.08, periodicNoise(u, v, 48, 241)) * 0.14;

        h = (0.42 + macro * 0.28 + fine * 0.22 + pores * 0.08 - pit) * (0.72 + 0.28 * hairlineCrack);
        // Authentic dark weathered volcanic basalt with faint dusty mineral tone in recesses (NO bright orange chicken-wire!)
        const shade = 0.34 + macro * 0.18 + fine * 0.10 - pit * 0.4;
        r = mix(shade * 0.96, shade * 1.12, hairlineCrack) * (0.93 + 0.14 * pores);
        g = mix(shade * 0.80, shade * 0.92, hairlineCrack) * (0.93 + 0.14 * pores);
        b = mix(shade * 0.56, shade * 0.68, hairlineCrack) * (0.93 + 0.14 * pores);
        rg = mix(0.94, 0.68 + fine * 0.22, hairlineCrack);
      } else if (id === 'lunarRegolith') {
        // NASA Apollo powdery silver-grey regolith with gentle multi-scale micro-craters & fine lunar dust sparkle
        normalStrength = 3.2;
        const macro = periodicFbm(u, v, 4, 5, 307);
        const fine = periodicFbm(u, v, 16, 4, 311);
        const dust = periodicNoise(u, v, 128, 313);
        const cBig = periodicVoronoi(u, v, 5, 331);
        const cMed = periodicVoronoi(u, v, 11, 337);
        const cSm = periodicVoronoi(u, v, 24, 347);
        const crater = (c: [number, number, number], rad: number) => {
          const rn = c[0] / rad;
          const bowl = -smoothstep(1.0, 0.16, rn) * 0.36;
          const rim = Math.exp(-Math.pow((rn - 0.92) / 0.22, 2)) * 0.22;
          return (bowl + rim) * smoothstep(0.35, 0.88, c[2]);
        };
        const cr = crater(cBig, 0.36) * 0.45 + crater(cMed, 0.32) * 0.32 + crater(cSm, 0.28) * 0.20;
        h = 0.52 + macro * 0.24 + fine * 0.18 + cr * 0.44 + dust * 0.10;
        const lum = Math.max(0.34, Math.min(0.84, 0.56 + (macro - 0.5) * 0.18 + (fine - 0.5) * 0.10 + cr * 0.22 + (dust - 0.5) * 0.10));
        r = lum * 0.98;
        g = lum * 0.99;
        b = lum * 1.03;
        rg = 0.92 + (dust - 0.5) * 0.10;
      } else if (id === 'mercuryCrust') {
        // NASA MESSENGER dusty grey-taupe silicate crust: fine powdery ejecta & micro-impact pits (NO black cobblestone cracks!)
        normalStrength = 3.3;
        const macro = periodicFbm(u, v, 4, 5, 401);
        const fine = periodicFbm(u, v, 16, 4, 409);
        const grit = periodicNoise(u, v, 128, 419);
        const c1 = periodicVoronoi(u, v, 7, 421);
        const c2 = periodicVoronoi(u, v, 18, 431);
        const pit1 = (-smoothstep(0.34, 0.08, c1[0]) * 0.28 + Math.exp(-Math.pow((c1[0] - 0.32) / 0.08, 2)) * 0.16) * smoothstep(0.38, 0.85, c1[2]);
        const pit2 = (-smoothstep(0.28, 0.06, c2[0]) * 0.18 + Math.exp(-Math.pow((c2[0] - 0.26) / 0.08, 2)) * 0.10) * smoothstep(0.35, 0.85, c2[2]);

        h = 0.50 + macro * 0.26 + fine * 0.20 + (pit1 + pit2) * 0.42 + grit * 0.10;
        const lum = Math.max(0.30, Math.min(0.80, 0.52 + (macro - 0.5) * 0.22 + (fine - 0.5) * 0.12 + (pit1 + pit2) * 0.20 + (grit - 0.5) * 0.10));
        r = lum * 1.02;
        g = lum * 1.00;
        b = lum * 0.98;
        rg = 0.90 + (grit - 0.5) * 0.12;
      } else if (id === 'plutoIce') {
        // New Horizons Sputnik Planitia: pale frosted ivory-blue nitrogen snow with whisper-soft convection ripples (NO loud cyan hex grout!)
        normalStrength = 2.4;
        const macro = periodicFbm(u, v, 4, 5, 503);
        const fine = periodicFbm(u, v, 16, 4, 521);
        const sparkle = periodicNoise(u, v, 128, 541);
        const [, edge1, cid1] = periodicVoronoi(u, v, 3, 509);
        // Gentle rounded glacier convection cell troughs (subtle frost shading, NOT blue paint lines!)
        const pillow = smoothstep(0.0, 0.22, edge1);
        h = (0.50 + cid1 * 0.08 + macro * 0.20 + fine * 0.14 + sparkle * 0.06) * (0.76 + 0.24 * pillow);

        const bright = 0.78 + macro * 0.12 + fine * 0.06 + (sparkle - 0.5) * 0.06;
        r = mix(bright * 0.76, bright * 0.94, pillow);
        g = mix(bright * 0.86, bright * 0.97, pillow);
        b = mix(bright * 0.96, bright * 1.02, pillow);
        // Glossy wind-scoured nitrogen ice pillows vs slightly frosted snow seams
        rg = mix(0.62, 0.24 + 0.22 * (1 - sparkle), pillow);
      } else if (id === 'tholinRock') {
        // Dark weathered reddish-umber Cthulhu tholin bedrock with layered rocky strata & delicate frost grain
        normalStrength = 4.2;
        const macro = periodicFbm(u, v, 4, 5, 601);
        const strata = periodicFbm(u * 0.5, v * 2.5, 4, 4, 607);
        const fine = periodicFbm(u, v, 20, 4, 613);
        const grit = periodicNoise(u, v, 128, 619);
        const ledge = Math.sin((v * 5 + macro * 1.4) * Math.PI * 2) * 0.5 + 0.5;
        h = macro * 0.30 + strata * 0.28 + fine * 0.22 + ledge * 0.12 + grit * 0.08;
        const frost = smoothstep(0.76, 0.94, ledge * 0.55 + fine * 0.55) * 0.24;
        const base = 0.28 + macro * 0.22 + fine * 0.10;
        r = mix(base * 1.15, 0.76, frost) * (0.93 + 0.14 * grit);
        g = mix(base * 0.62, 0.82, frost) * (0.93 + 0.14 * grit);
        b = mix(base * 0.58, 0.90, frost) * (0.93 + 0.14 * grit);
        rg = mix(0.88, 0.58, frost);
      } else if (id === 'carvedStone') {
        // Honed architectural travertine / limestone ashlar slabs with delicate hairline chamfer seams (NO cartoon black brick lines!)
        normalStrength = 2.4;
        const macro = periodicFbm(u, v, 4, 5, 701);
        const fine = periodicFbm(u, v, 16, 4, 709);
        const grit = periodicNoise(u, v, 128, 727);
        const row = Math.floor(v * 3);
        const bu = (u * 2 + (row % 2) * 0.5) % 1;
        const bv = (v * 3) % 1;
        const seamU = Math.min(bu, 1 - bu);
        const seamV = Math.min(bv, 1 - bv);
        // Fine architectural hairline bevel joint (crisp in normal map, very subtle in albedo!)
        const bevel = smoothstep(0.006, 0.024, seamU) * smoothstep(0.008, 0.032, seamV);
        const blockTint = 0.95 + 0.10 * hash2i(Math.floor(u * 2 + (row % 2) * 0.5), row, 4, 719);
        const microPit = smoothstep(0.20, 0.05, periodicNoise(u, v, 64, 733)) * 0.08;

        h = (0.58 + macro * 0.14 + fine * 0.14 + grit * 0.08 - microPit) * (0.52 + 0.48 * bevel);
        const base = (0.72 + (macro - 0.5) * 0.12 + (fine - 0.5) * 0.08 - microPit * 0.4) * blockTint * (0.82 + 0.18 * bevel);
        r = base * 1.02;
        g = base * 0.99;
        b = base * 0.94;
        rg = mix(0.90, 0.56 + 0.18 * fine + microPit, bevel);
      } else if (id === 'brushedMetal') {
        // Aerospace satin brushed titanium panels with delicate CNC seams & fine directional lathe grain
        normalStrength = 1.8;
        const brush = periodicFbm(u, v * 0.10, 8, 4, 809) * 0.55 + periodicNoise(u * 0.5, v * 2.0, 96, 811) * 0.45;
        const streak = periodicNoise(u * 0.15, v, 48, 821);
        const pu = (u * 2) % 1;
        const pv = (v * 2) % 1;
        const seam = smoothstep(0.006, 0.020, Math.min(pu, 1 - pu)) * smoothstep(0.006, 0.020, Math.min(pv, 1 - pv));
        h = (0.54 + streak * 0.10 + brush * 0.08) * (0.56 + 0.44 * seam);
        const lum = (0.76 + (streak - 0.5) * 0.08 + (brush - 0.5) * 0.06) * (0.82 + 0.18 * seam);
        r = lum * 0.96;
        g = lum * 0.98;
        b = lum * 1.02;
        rg = mix(0.64, 0.24 + 0.14 * (1 - streak), seam);
      } else if (id === 'weatheredIron') {
        // Sleek architectural dark gunmetal / Corten aerospace steel plates (hairline bevels, subtle satin patina — ZERO leopard spots!)
        normalStrength = 2.2;
        const macro = periodicFbm(u, v, 4, 4, 907);
        const brush = periodicNoise(u * 0.25, v, 64, 911);
        const grain = periodicNoise(u, v, 128, 919);
        const pu = (u * 2) % 1;
        const pv = (v * 2) % 1;
        const seam = smoothstep(0.007, 0.022, Math.min(pu, 1 - pu)) * smoothstep(0.007, 0.022, Math.min(pv, 1 - pv));
        const patina = smoothstep(0.45, 0.80, macro) * 0.32;

        h = (0.56 + brush * 0.10 + macro * 0.12 + grain * 0.06) * (0.50 + 0.50 * seam);
        // Clean gunmetal steel subtly warmed by oxidized bronze/iron sheen
        const lum = (0.46 + (macro - 0.5) * 0.10 + (brush - 0.5) * 0.08) * (0.78 + 0.22 * seam);
        r = mix(lum * 1.04, lum * 1.24, patina) * (0.96 + 0.08 * grain);
        g = mix(lum * 0.98, lum * 1.00, patina) * (0.96 + 0.08 * grain);
        b = mix(lum * 0.95, lum * 0.84, patina) * (0.96 + 0.08 * grain);
        rg = mix(0.76, mix(0.36, 0.58, patina) + (grain - 0.5) * 0.06, seam);
      } else if (id === 'agedBronze') {
        // Silky brushed satin champagne-bronze / aerospace gold foil with crisp fine anisotropic sheen
        normalStrength = 1.6;
        const macro = periodicFbm(u, v, 4, 4, 1009);
        const brush = periodicNoise(u * 0.18, v, 64, 1013);
        const fine = periodicNoise(u, v, 128, 1019);
        h = 0.50 + brush * 0.10 + macro * 0.08 + fine * 0.04;
        const patina = smoothstep(0.55, 0.90, macro) * 0.20;
        r = mix(0.86, 0.72, patina) * (0.94 + 0.10 * brush);
        g = mix(0.74, 0.58, patina) * (0.94 + 0.10 * brush);
        b = mix(0.48, 0.36, patina) * (0.94 + 0.10 * brush);
        rg = mix(0.20, 0.38, patina) + (brush - 0.5) * 0.06;
      } else if (id === 'roseMarble') {
        // Honed Carrara/rose-quartz architectural marble with delicate veins & hairline tile joints
        normalStrength = 1.6;
        const warp = periodicFbm(u, v, 4, 5, 1103);
        const vein = 1 - Math.abs(Math.sin((u * 2 + v * 2 + warp * 2.2) * Math.PI * 2));
        const sharpVein = Math.pow(vein, 6.0);
        const pu = (u * 2) % 1;
        const pv = (v * 2) % 1;
        const seam = smoothstep(0.005, 0.018, Math.min(pu, 1 - pu)) * smoothstep(0.005, 0.018, Math.min(pv, 1 - pv));
        h = (0.56 + warp * 0.10 - sharpVein * 0.05) * (0.65 + 0.35 * seam);
        r = mix(0.92, 0.78, sharpVein * 0.55) * (0.86 + 0.14 * seam);
        g = mix(0.85, 0.66, sharpVein * 0.55) * (0.85 + 0.15 * seam);
        b = mix(0.81, 0.64, sharpVein * 0.55) * (0.84 + 0.16 * seam);
        rg = mix(0.48, 0.20 + sharpVein * 0.18 + warp * 0.08, seam);
      } else if (id === 'sinteredRegolith') {
        // NASA laser-sintered interlocking regolith paving blocks & matte mineral aggregate (ZERO stripes!)
        normalStrength = 2.4;
        const macro = periodicFbm(u, v, 4, 4, 1301);
        const micro = periodicFbm(u, v, 16, 3, 1303);
        const grit = periodicNoise(u, v, 128, 1307);
        const row = Math.floor(v * 6);
        const shift = (row % 2) * 0.5;
        const pu = (u * 3 + shift) % 1;
        const pv = (v * 6) % 1;
        const seamU = smoothstep(0.012, 0.036, Math.min(pu, 1 - pu));
        const seamV = smoothstep(0.016, 0.044, Math.min(pv, 1 - pv));
        const tileMask = seamU * seamV;
        const blockTone = 0.94 + 0.12 * hash2i(Math.floor(u * 3 + shift), row, 8, 1319);
        h = (0.50 + macro * 0.14 + micro * 0.10 + grit * 0.08) * (0.62 + 0.38 * tileMask);
        const shade = (0.66 + (macro - 0.5) * 0.12 + (micro - 0.5) * 0.08) * blockTone * (0.82 + 0.18 * tileMask) * (0.94 + 0.12 * grit);
        r = shade * 1.02;
        g = shade * 0.99;
        b = shade * 0.96;
        rg = mix(0.96, 0.86 + 0.09 * grit, tileMask);
      } else if (id === 'aerospaceHull') {
        // Pressurized spacecraft/habitat architectural cladding: matte titanium-ceramic panels, precision chamfer seams & corner fastener dimples
        normalStrength = 2.0;
        const micro = periodicNoise(u, v, 96, 1409);
        const macro = periodicFbm(u, v, 4, 3, 1423);
        const pu = (u * 3) % 1;
        const pv = (v * 2) % 1;
        const su = Math.min(pu, 1 - pu);
        const sv = Math.min(pv, 1 - pv);
        const seam = smoothstep(0.008, 0.024, su) * smoothstep(0.008, 0.024, sv);
        const rivetDist = Math.hypot(Math.min(Math.abs(pu - 0.06), Math.abs(pu - 0.94)), Math.min(Math.abs(pv - 0.08), Math.abs(pv - 0.92)));
        const rivet = smoothstep(0.032, 0.014, rivetDist) * 0.16;
        const panelVar = 0.96 + 0.08 * hash2i(Math.floor(u * 3), Math.floor(v * 2), 6, 1429);
        h = (0.58 + macro * 0.06 + micro * 0.04 - rivet) * (0.45 + 0.55 * seam);
        const lum = (0.82 + (macro - 0.5) * 0.08 - rivet * 0.55) * panelVar * (0.78 + 0.22 * seam);
        r = lum * 0.98;
        g = lum * 0.99;
        b = lum * 1.01;
        rg = mix(0.72, 0.34 + 0.10 * micro, seam);
      } else if (id === 'carbonHeatShield') {
        // Parker Solar Probe / Starship hexagonal carbon-carbon thermal protection tiles
        normalStrength = 2.8;
        const [, edge, cid] = periodicVoronoi(u, v, 8, 1511);
        const tileMask = smoothstep(0.022, 0.065, edge);
        const grain = periodicNoise(u, v, 128, 1523);
        const sheen = 0.90 + 0.18 * cid;
        h = (0.52 + grain * 0.08) * (0.35 + 0.65 * tileMask);
        const lum = (0.20 + 0.06 * cid + (grain - 0.5) * 0.04) * sheen * (0.58 + 0.42 * tileMask);
        r = lum * 1.02;
        g = lum * 1.00;
        b = lum * 1.04;
        rg = mix(0.86, 0.36 + 0.16 * cid, tileMask);
      } else if (id === 'kaptonFoil') {
        // Multi-layer crinkled gold/silver Kapton MLI spacecraft thermal blanket
        normalStrength = 4.4;
        const [, edge1, cid1] = periodicVoronoi(u, v, 10, 1601);
        const [, edge2] = periodicVoronoi(u + 0.37, v + 0.19, 20, 1607);
        const crinkle = periodicFbm(u, v, 12, 4, 1613);
        h = 0.42 + edge1 * 0.30 + edge2 * 0.16 + crinkle * 0.16;
        const facet = 0.84 + 0.28 * cid1 + (crinkle - 0.5) * 0.16;
        r = Math.min(1, 0.94 * facet);
        g = Math.min(1, 0.74 * facet);
        b = Math.min(1, 0.34 * facet);
        rg = 0.16 + 0.18 * (1 - edge1);
      } else if (id === 'solarCellArray') {
        // Aerospace monocrystalline photovoltaic silicon array with crisp silver busbars
        normalStrength = 1.6;
        const cu = (u * 8) % 1;
        const cv = (v * 16) % 1;
        const frame = smoothstep(0.025, 0.06, Math.min(cu, 1 - cu)) * smoothstep(0.03, 0.08, Math.min(cv, 1 - cv));
        const busbar = smoothstep(0.02, 0.006, Math.abs(cu - 0.5));
        const glint = periodicNoise(u, v, 64, 1709);
        h = 0.44 + frame * 0.22 + busbar * 0.08;
        r = mix(0.68, 0.09 + 0.04 * glint, frame);
        g = mix(0.72, 0.16 + 0.05 * glint, frame);
        b = mix(0.78, 0.32 + 0.08 * glint, frame);
        r = mix(r, 0.78, busbar * 0.7);
        g = mix(g, 0.82, busbar * 0.7);
        b = mix(b, 0.86, busbar * 0.7);
        rg = mix(0.42, 0.14 + 0.06 * glint, frame);
      } else if (id === 'litHabitatWindows') {
        // Architectural multi-pane pressurized habitat window facade with dark structural mullions, interior depth & soft workstation silhouettes
        normalStrength = 2.2;
        const wu = (u * 4) % 1;
        const wv = (v * 2) % 1;
        const inGlass = smoothstep(0.08, 0.13, Math.min(wu, 1 - wu)) * smoothstep(0.14, 0.21, Math.min(wv, 1 - wv));
        const subMullion = smoothstep(0.022, 0.045, Math.abs(wu - 0.5));
        const glassOpen = inGlass * subMullion;
        const roomSeed = hash2i(Math.floor(u * 4), Math.floor(v * 2), 8, 1801);
        const isLitRoom = roomSeed > 0.22 ? 1.0 : 0.36;
        const ceilingGlow = (0.62 + 0.48 * Math.pow(wv, 0.75)) * isLitRoom;
        const deskSilhouette = wv < 0.34 ? 0.58 + 0.42 * smoothstep(0.18, 0.34, wv) : 1.0;
        const interiorVar = (0.84 + 0.28 * roomSeed) * ceilingGlow * deskSilhouette;
        h = mix(0.76, 0.24, glassOpen);
        r = mix(0.12, 0.96 * interiorVar, glassOpen);
        g = mix(0.14, 0.82 * interiorVar, glassOpen);
        b = mix(0.18, 0.62 * interiorVar, glassOpen);
        rg = mix(0.56, 0.10, glassOpen);
      } else {
        // frostedGlass: precision etched crystal architectural glass panels
        normalStrength = 1.8;
        const f1 = periodicFbm(u, v, 6, 4, 1201);
        const grain = periodicNoise(u, v, 128, 1213);
        const pu = (u * 2) % 1;
        const pv = (v * 2) % 1;
        const seam = smoothstep(0.006, 0.020, Math.min(pu, 1 - pu)) * smoothstep(0.006, 0.020, Math.min(pv, 1 - pv));
        h = (0.55 + f1 * 0.08 + grain * 0.05) * (0.60 + 0.40 * seam);
        const base = (0.84 + (f1 - 0.5) * 0.08) * (0.82 + 0.18 * seam);
        r = base * 0.90;
        g = base * 0.97;
        b = base * 1.03;
        rg = mix(0.55, 0.16 + 0.14 * grain, seam);
      }

      height[idx] = h;
      albedo[p4 + 0] = clampByte(r);
      albedo[p4 + 1] = clampByte(g);
      albedo[p4 + 2] = clampByte(b);
      albedo[p4 + 3] = 255;

      const rb = clampByte(rg);
      rough[p4 + 0] = rb;
      rough[p4 + 1] = rb;
      rough[p4 + 2] = rb;
      rough[p4 + 3] = 255;
    }
  }

  // Compute crisp wrap-around Sobel tangent-space normal map from 512x512 heightfield
  const sampleH = (xx: number, yy: number) => height[((yy + N) % N) * N + ((xx + N) % N)];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const ri = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const bo = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dx = (tr + 2 * ri + br - (tl + 2 * l + bl)) * normalStrength;
      const dy = (bl + 2 * bo + br - (tl + 2 * t + tr)) * normalStrength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);
      const p4 = (y * N + x) * 4;
      normal[p4 + 0] = clampByte(-dx * invLen * 0.5 + 0.5);
      normal[p4 + 1] = clampByte(-dy * invLen * 0.5 + 0.5);
      normal[p4 + 2] = clampByte(dz * invLen * 0.5 + 0.5);
      normal[p4 + 3] = 255;
    }
  }

  const configure = (data: Uint8Array, isSrgb: boolean) => {
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: configure(albedo, true),
    normalMap: configure(normal, false),
    roughnessMap: configure(rough, false),
  };
}

const baseCache = new Map<PbrSurfaceId, PbrTextureSet>();

export function getBasePbrTextures(id: PbrSurfaceId): PbrTextureSet {
  let entry = baseCache.get(id);
  if (!entry) {
    entry = synthesizeSurface(id);
    baseCache.set(id, entry);
  }
  return entry;
}

/**
 * Creates a lightweight tiled texture handle sharing the exact same underlying GPU image data
 * while allowing per-material repeat scales without duplicating texture memory.
 */
export function createTiledPbrMaps(id: PbrSurfaceId, repeatX: number, repeatY = repeatX) {
  const base = getBasePbrTextures(id);
  const cloneWrap = (src: THREE.DataTexture) => {
    const t = src.clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  return {
    map: cloneWrap(base.map),
    normalMap: cloneWrap(base.normalMap),
    roughnessMap: cloneWrap(base.roughnessMap),
    dispose() {
      this.map.dispose();
      this.normalMap.dispose();
      this.roughnessMap.dispose();
    },
  };
}
