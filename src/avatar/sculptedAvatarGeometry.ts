import * as THREE from 'three';

export type ProfileRing = readonly [y: number, rx: number, rz: number, zOff?: number];

/**
 * Parametric Sculpted Organic Lathe Mesh Builder (CCW outward-wound, smooth analytic normals)
 * Produces seamless ~7.8-head high-fashion ethereal sculptures with zero stick-figure or Wii/Mii DNA.
 */
export function buildLatheProfileGeo(rings: readonly ProfileRing[], segs: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const R = rings.length;

  for (let r = 0; r < R; r++) {
    const [y, rx, rz, zOff = 0] = rings[r];
    const prev = rings[Math.max(0, r - 1)];
    const next = rings[Math.min(R - 1, r + 1)];
    const isPole = rx < 1e-4 && rz < 1e-4;
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      positions.push(c * rx, y, sn * rz + zOff);
      if (isPole) {
        normals.push(0, r === 0 ? 1 : -1, 0);
      } else {
        const px = c * prev[1];
        const py = prev[0];
        const pz = sn * prev[2] + (prev[3] ?? 0);
        const qx = c * next[1];
        const qy = next[0];
        const qz = sn * next[2] + (next[3] ?? 0);
        const bx = qx - px;
        const by = qy - py;
        const bz = qz - pz;
        const tx = -sn * rx;
        const tz = c * rz;
        const nx = -tz * by;
        const ny = tz * bx - tx * bz;
        const nz = tx * by;
        const nl = Math.hypot(nx, ny, nz) || 1;
        normals.push(nx / nl, ny / nl, nz / nl);
      }
    }
  }

  for (let r = 0; r < R - 1; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * (segs + 1) + s;
      const b = a + segs + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

const HEAD_RINGS: readonly ProfileRing[] = [
  [0.15, 0.0, 0.0, 0.006],
  [0.142, 0.056, 0.064, 0.008],
  [0.12, 0.094, 0.106, 0.008],
  [0.088, 0.112, 0.124, 0.006],
  [0.052, 0.118, 0.13, 0.002],
  [0.018, 0.115, 0.128, -0.002],
  [-0.014, 0.106, 0.12, -0.006],
  [-0.046, 0.086, 0.104, -0.012],
  [-0.076, 0.058, 0.078, -0.018],
  [-0.1, 0.03, 0.046, -0.024],
  [-0.114, 0.012, 0.02, -0.026],
  [-0.12, 0.0, 0.0, -0.024],
];

function sampleHeadPoint(tY: number, th: number): [number, number, number] {
  const f = Math.max(0, Math.min(1, tY)) * (HEAD_RINGS.length - 1);
  const i0 = Math.min(HEAD_RINGS.length - 2, Math.floor(f));
  const a = f - i0;
  const r0 = HEAD_RINGS[i0];
  const r1 = HEAD_RINGS[i0 + 1];
  const y = r0[0] + (r1[0] - r0[0]) * a;
  const rx = r0[1] + (r1[1] - r0[1]) * a;
  const rz = r0[2] + (r1[2] - r0[2]) * a;
  const zOff = (r0[3] ?? 0) + ((r1[3] ?? 0) - (r0[3] ?? 0)) * a;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  let x = c * rx;
  let z = sn * rz + zOff;
  const front = Math.max(0, -sn);
  if (front > 0.01 && rx > 0.004) {
    const ax = Math.abs(x);
    const brow = Math.exp(-Math.pow((y - 0.038) / 0.016, 2)) * Math.exp(-Math.pow(ax / 0.072, 2)) * 0.005;
    const orbit = -Math.exp(-Math.pow((ax - 0.04) / 0.021, 2) - Math.pow((y - 0.013) / 0.015, 2)) * 0.006;
    const noseBridge = Math.exp(-Math.pow(ax / 0.01, 2) - Math.pow((y + 0.002) / 0.024, 2)) * 0.0085;
    const noseTip = Math.exp(-Math.pow(ax / 0.012, 2) - Math.pow((y + 0.026) / 0.012, 2)) * 0.0125;
    const cheek = Math.exp(-Math.pow((ax - 0.062) / 0.028, 2) - Math.pow((y + 0.018) / 0.024, 2)) * 0.0055;
    const lip = Math.exp(-Math.pow(ax / 0.022, 2) - Math.pow((y + 0.06) / 0.009, 2)) * 0.0042;
    const chin = Math.exp(-Math.pow(ax / 0.024, 2) - Math.pow((y + 0.098) / 0.016, 2)) * 0.004;
    const relief = (brow + orbit + noseBridge + noseTip + cheek + lip + chin) * front * front;
    z -= relief;
    x += Math.sign(x) * cheek * 0.45 * front;
  }
  return [x, y, z];
}

function sampleHeadNormal(tY: number, th: number): [number, number, number] {
  const epsT = 0.004;
  const epsA = 0.015;
  const pT0 = sampleHeadPoint(Math.max(0, tY - epsT), th);
  const pT1 = sampleHeadPoint(Math.min(1, tY + epsT), th);
  const pA0 = sampleHeadPoint(tY, th - epsA);
  const pA1 = sampleHeadPoint(tY, th + epsA);
  const tx = pA1[0] - pA0[0];
  const ty = pA1[1] - pA0[1];
  const tz = pA1[2] - pA0[2];
  const bx = pT1[0] - pT0[0];
  const by = pT1[1] - pT0[1];
  const bz = pT1[2] - pT0[2];
  const nx = ty * bz - tz * by;
  const ny = tz * bx - tx * bz;
  const nz = tx * by - ty * bx;
  const nl = Math.hypot(nx, ny, nz) || 1;
  return [nx / nl, ny / nl, nz / nl];
}

function yToHeadT(yTarget: number): number {
  for (let i = 0; i < HEAD_RINGS.length - 1; i++) {
    const y0 = HEAD_RINGS[i][0];
    const y1 = HEAD_RINGS[i + 1][0];
    if (yTarget <= y0 && yTarget >= y1) {
      return (i + (y0 - yTarget) / (y0 - y1)) / (HEAD_RINGS.length - 1);
    }
  }
  return 0.5;
}

export function buildSculptedHeadGeo(rings = 28, segs = 36): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const idx: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const tY = r / rings;
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const pt = sampleHeadPoint(tY, th);
      pos.push(pt[0], pt[1], pt[2]);
      if (r === 0) norm.push(0, 1, 0);
      else if (r === rings) norm.push(0, -1, 0);
      else {
        const nm = sampleHeadNormal(tY, th);
        norm.push(nm[0], nm[1], nm[2]);
      }
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * (segs + 1) + s;
      const b = a + segs + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setIndex(idx);
  return geo;
}

export function buildFaceRibbonPairGeo(
  segs: number,
  offset: number,
  curveFn: (u: number) => { phi: number; y: number; hw: number },
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const idx: number[] = [];
  ([-1, 1] as const).forEach((side) => {
    const base = pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const { phi, y, hw } = curveFn(u);
      const th = Math.PI * 1.5 + side * phi;
      const tTop = yToHeadT(y + hw);
      const tBot = yToHeadT(y - hw);
      const pT = sampleHeadPoint(tTop, th);
      const nT = sampleHeadNormal(tTop, th);
      const pB = sampleHeadPoint(tBot, th);
      const nB = sampleHeadNormal(tBot, th);
      pos.push(pT[0] + nT[0] * offset, pT[1] + nT[1] * offset, pT[2] + nT[2] * offset);
      norm.push(nT[0], nT[1], nT[2]);
      pos.push(pB[0] + nB[0] * offset, pB[1] + nB[1] * offset, pB[2] + nB[2] * offset);
      norm.push(nB[0], nB[1], nB[2]);
    }
    for (let i = 0; i < segs; i++) {
      const a = base + i * 2;
      const b = a + 2;
      if (side > 0) idx.push(a, b, a + 1, a + 1, b, b + 1);
      else idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setIndex(idx);
  return geo;
}

export function buildBladeGeo(
  segs: number,
  fn: (t: number) => { p: [number, number, number]; w: number; d: [number, number, number] },
  ridge = 0.35,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = fn(t);
    const b = fn(Math.min(1, t + 0.01));
    const c = fn(Math.max(0, t - 0.01));
    let tx = b.p[0] - c.p[0];
    let ty = b.p[1] - c.p[1];
    let tz = b.p[2] - c.p[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    const [dx, dy, dz] = a.d;
    let nx = ty * dz - tz * dy;
    let ny = tz * dx - tx * dz;
    let nz = tx * dy - ty * dx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;
    for (let k = 0; k <= 2; k++) {
      const s = k - 1;
      const bulge = (1 - Math.abs(s)) * a.w * ridge;
      pos.push(
        a.p[0] + dx * a.w * s + nx * bulge,
        a.p[1] + dy * a.w * s + ny * bulge,
        a.p[2] + dz * a.w * s + nz * bulge,
      );
      const sn = s * 0.55;
      const mx = nx - dx * sn;
      const my = ny - dy * sn;
      const mz = nz - dz * sn;
      const ml = Math.hypot(mx, my, mz) || 1;
      norm.push(mx / ml, my / ml, mz / ml);
      uvs.push(k * 0.5, 1 - t);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let k = 0; k < 2; k++) {
      const a = i * 3 + k;
      const b = a + 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export function buildPleatedSkirtGeo(
  topR: number,
  botR: number,
  h: number,
  pleats: number,
  pleatAmp: number,
  segX = 36,
  segY = 18,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const drape = 1 - v;
    const y = -drape * h;
    const radBase = topR + (botR - topR) * Math.pow(drape, 0.84);
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const th = u * Math.PI * 2;
      const flute = Math.sin(th * pleats) * pleatAmp * drape * drape;
      const rx = (radBase + flute) * 1.04;
      const rz = radBase * 0.9 + flute;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      pos.push(c * rx, y, sn * rz + drape * drape * 0.03);
      const nl = Math.hypot(c, 0.22, sn) || 1;
      norm.push(c / nl, 0.22 / nl, sn / nl);
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + segX + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export function buildPetalOverskirtGeo(
  topR: number,
  botR: number,
  h: number,
  petals: number,
  gap: number,
  segX = 48,
  segY = 18,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const th0 = Math.PI * 1.5 - 0.36 + gap * 0.5;
  const span = Math.PI * 2 - gap;
  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const drape = 1 - v;
    for (let ix = 0; ix <= segX; ix++) {
      const s = ix / segX;
      const th = th0 + s * span;
      const pf = (s * petals) % 1;
      const scallop = 0.82 + 0.18 * Math.pow(Math.sin(pf * Math.PI), 0.65);
      const train = 1 + 0.32 * Math.max(0, Math.sin(th));
      const openCut = 0.66 + 0.34 * Math.min(1, Math.min(s, 1 - s) * 5.0);
      const L = scallop * train * openCut;
      const y = -drape * h * L;
      const rad = topR + (botR - topR) * Math.pow(drape, 0.8) * (0.92 + 0.08 * train);
      const flute = Math.sin(pf * Math.PI * 2) * 0.018 * drape;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      pos.push(c * (rad + flute) * 1.05, y, sn * (rad + flute) * 0.92 + drape * drape * 0.03);
      const nl = Math.hypot(c, 0.24, sn) || 1;
      norm.push(c / nl, 0.24 / nl, sn / nl);
      uvs.push(th / (Math.PI * 2), v);
    }
  }
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + segX + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export function buildSplitCapeGeo(
  topW: number,
  botW: number,
  h: number,
  segX = 18,
  segY = 26,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const drape = 1 - v;
    const y = (v - 0.5) * h;
    const rowW = topW + (botW - topW) * Math.pow(drape, 0.72);
    const spineCurve = Math.sin(drape * 1.45) * 0.14;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const xNorm = (u - 0.5) * 2;
      const x = xNorm * rowW * 0.5;
      const shoulderWrap = -(1 - xNorm * xNorm) * 0.055 * (1 - drape * 0.65);
      pos.push(x, y, spineCurve - shoulderWrap);
      norm.push(xNorm * 0.25, 0, 1);
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + segX + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export function buildWingSleeveGeo(len = 0.25, drop = 0.54, segX = 12, segY = 16): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const drape = 1 - v;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const y = -u * len - drape * drop * (0.28 + 0.72 * Math.sin(u * Math.PI * 0.85));
      const z = 0.025 + drape * (0.08 + u * 0.16);
      const x = Math.sin(u * Math.PI) * 0.028 * drape;
      pos.push(x, y, z);
      norm.push(0.2, 0.1, 0.97);
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + segX + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export function buildHairCurtainGeo(
  rTop: number,
  flareBot: number,
  len: number,
  wrapArc: number,
  segX = 24,
  segY = 22,
): THREE.BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const drape = 1 - v;
    const domeT = Math.min(1, drape / 0.16);
    const hangT = Math.max(0, (drape - 0.14) / 0.86);
    const y = 0.118 * (1 - domeT * domeT) - hangT * len;
    const r = rTop * (0.48 + 0.52 * Math.sin(domeT * Math.PI * 0.5)) + flareBot * Math.pow(hangT, 0.85);
    const sCurve = Math.sin(hangT * 3.14) * 0.032;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const ang = (u - 0.5) * wrapArc;
      const waveLock = Math.sin(u * Math.PI * 9) * 0.011 * hangT;
      const sn = Math.sin(ang);
      const cs = Math.cos(ang);
      pos.push(sn * (r + waveLock), y, cs * (r + waveLock) + sCurve + hangT * 0.036);
      norm.push(sn, 0.24 * (1 - domeT) + 0.14, cs);
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + segX + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  return geo;
}

export interface SharedAvatarGeometries {
  head: THREE.BufferGeometry;
  lashPair: THREE.BufferGeometry;
  irisPair: THREE.BufferGeometry;
  browPair: THREE.BufferGeometry;
  neck: THREE.BufferGeometry;
  torsoUpper: THREE.BufferGeometry;
  pelvis: THREE.BufferGeometry;
  armUpper: THREE.BufferGeometry;
  armLower: THREE.BufferGeometry;
  hand: THREE.BufferGeometry;
  thigh: THREE.BufferGeometry;
  calf: THREE.BufferGeometry;
  foot: THREE.BufferGeometry;
  hairCap: THREE.BufferGeometry;
  chignon: THREE.BufferGeometry;
  lockTemple: THREE.BufferGeometry;
  lockLong: THREE.BufferGeometry;
  lockFringe: THREE.BufferGeometry;
  wingFin: THREE.BufferGeometry;
  frontPetal: THREE.BufferGeometry;
  skirtTunic: THREE.BufferGeometry;
  skirtMantle: THREE.BufferGeometry;
  overskirtTunic: THREE.BufferGeometry;
  overskirtMantle: THREE.BufferGeometry;
  capeTunic: THREE.BufferGeometry;
  capeCloak: THREE.BufferGeometry;
  wingSleeve: THREE.BufferGeometry;
  hairLong: THREE.BufferGeometry;
  hairMid: THREE.BufferGeometry;
  hairSwept: THREE.BufferGeometry;
}

let _cachedGeos: SharedAvatarGeometries | null = null;

export function getSharedAvatarGeometries(): SharedAvatarGeometries {
  if (_cachedGeos) return _cachedGeos;
  _cachedGeos = {
    head: buildSculptedHeadGeo(28, 36),
    lashPair: buildFaceRibbonPairGeo(18, 0.0042, (u) => {
      const phi = 0.16 + u * 0.44;
      const arch = Math.sin(u * Math.PI) * 0.0095 + Math.pow(u, 2.6) * 0.0055;
      return { phi, y: 0.0145 + arch, hw: 0.0042 * Math.sin(Math.pow(u, 0.85) * Math.PI) + 0.0008 };
    }),
    irisPair: buildFaceRibbonPairGeo(16, 0.0032, (u) => {
      const phi = 0.21 + u * 0.3;
      return { phi, y: 0.0112 + Math.sin(u * Math.PI) * 0.003, hw: 0.0076 * Math.sin(u * Math.PI) + 0.0006 };
    }),
    browPair: buildFaceRibbonPairGeo(14, 0.003, (u) => {
      const phi = 0.15 + u * 0.43;
      return {
        phi,
        y: 0.0365 + Math.sin(u * Math.PI * 0.88) * 0.0085,
        hw: 0.0022 * Math.sin(Math.min(1, u * 0.92 + 0.04) * Math.PI) + 0.0005,
      };
    }),
    neck: buildLatheProfileGeo(
      [
        [0.144, 0.038, 0.042, 0.002],
        [0.092, 0.034, 0.036, 0.0],
        [0.036, 0.039, 0.042, 0.0],
        [-0.008, 0.07, 0.06, 0.002],
        [-0.032, 0.088, 0.07, 0.002],
      ],
      18,
    ),
    torsoUpper: buildLatheProfileGeo(
      [
        [0.432, 0.0, 0.0, 0.0],
        [0.422, 0.074, 0.062, 0.002],
        [0.392, 0.162, 0.088, 0.004],
        [0.352, 0.172, 0.102, -0.002],
        [0.285, 0.152, 0.11, -0.012],
        [0.205, 0.124, 0.096, -0.006],
        [0.115, 0.094, 0.078, 0.0],
        [0.035, 0.086, 0.07, 0.002],
        [-0.015, 0.092, 0.074, 0.002],
      ],
      30,
    ),
    pelvis: buildLatheProfileGeo(
      [
        [0.08, 0.092, 0.074, 0.002],
        [0.025, 0.122, 0.09, 0.004],
        [-0.035, 0.148, 0.106, 0.008],
        [-0.095, 0.142, 0.102, 0.006],
        [-0.14, 0.092, 0.076, 0.0],
        [-0.156, 0.0, 0.0, 0.0],
      ],
      24,
    ),
    armUpper: buildLatheProfileGeo(
      [
        [0.046, 0.0, 0.0, 0.0],
        [0.04, 0.023, 0.023, 0.0],
        [0.024, 0.039, 0.039, 0.0],
        [0.0, 0.046, 0.046, 0.0],
        [-0.038, 0.047, 0.046, 0.001],
        [-0.12, 0.041, 0.04, 0.0],
        [-0.205, 0.036, 0.036, 0.0],
        [-0.258, 0.035, 0.035, 0.0],
        [-0.275, 0.03, 0.03, 0.0],
        [-0.288, 0.017, 0.017, 0.0],
        [-0.293, 0.0, 0.0, 0.0],
      ],
      20,
    ),
    armLower: buildLatheProfileGeo(
      [
        [0.035, 0.0, 0.0, 0.0],
        [0.03, 0.017, 0.017, 0.0],
        [0.017, 0.03, 0.03, 0.0],
        [0.0, 0.035, 0.035, 0.0],
        [-0.056, 0.037, 0.036, -0.001],
        [-0.145, 0.03, 0.029, -0.001],
        [-0.228, 0.022, 0.02, 0.0],
        [-0.252, 0.021, 0.019, 0.0],
        [-0.266, 0.013, 0.012, 0.0],
        [-0.272, 0.0, 0.0, 0.0],
      ],
      18,
    ),
    hand: buildLatheProfileGeo(
      [
        [0.014, 0.0, 0.0, 0.0],
        [0.0, 0.021, 0.017, 0.0],
        [-0.042, 0.028, 0.014, -0.004],
        [-0.088, 0.023, 0.01, -0.012],
        [-0.126, 0.013, 0.007, -0.02],
        [-0.142, 0.0, 0.0, -0.022],
      ],
      14,
    ),
    thigh: buildLatheProfileGeo(
      [
        [0.058, 0.0, 0.0, 0.0],
        [0.048, 0.036, 0.036, 0.0],
        [0.026, 0.058, 0.058, 0.0],
        [0.0, 0.064, 0.064, 0.0],
        [-0.06, 0.065, 0.067, -0.003],
        [-0.175, 0.056, 0.058, -0.003],
        [-0.298, 0.046, 0.047, -0.001],
        [-0.376, 0.041, 0.041, 0.0],
        [-0.397, 0.035, 0.035, 0.0],
        [-0.412, 0.02, 0.02, 0.0],
        [-0.417, 0.0, 0.0, 0.0],
      ],
      22,
    ),
    calf: buildLatheProfileGeo(
      [
        [0.041, 0.0, 0.0, 0.0],
        [0.035, 0.02, 0.02, 0.0],
        [0.02, 0.035, 0.035, 0.0],
        [0.0, 0.041, 0.041, 0.0],
        [-0.088, 0.045, 0.048, 0.006],
        [-0.198, 0.038, 0.041, 0.005],
        [-0.305, 0.028, 0.03, 0.002],
        [-0.374, 0.024, 0.025, 0.0],
        [-0.392, 0.014, 0.015, 0.0],
        [-0.398, 0.0, 0.0, 0.0],
      ],
      20,
    ),
    foot: buildLatheProfileGeo(
      [
        [0.016, 0.0, 0.0, 0.0],
        [0.0, 0.025, 0.027, 0.004],
        [-0.052, 0.026, 0.031, -0.018],
        [-0.112, 0.022, 0.024, -0.046],
        [-0.154, 0.012, 0.014, -0.064],
        [-0.168, 0.0, 0.0, -0.068],
      ],
      16,
    ),
    hairCap: buildLatheProfileGeo(
      [
        [0.168, 0.0, 0.0, 0.01],
        [0.152, 0.082, 0.092, 0.014],
        [0.11, 0.124, 0.136, 0.016],
        [0.052, 0.134, 0.144, 0.018],
        [-0.006, 0.128, 0.136, 0.024],
        [-0.054, 0.106, 0.116, 0.034],
        [-0.086, 0.054, 0.066, 0.044],
      ],
      26,
    ),
    chignon: buildLatheProfileGeo(
      [
        [0.15, 0.0, 0.0, 0],
        [0.128, 0.04, 0.04, 0],
        [0.082, 0.07, 0.066, 0],
        [0.03, 0.074, 0.07, 0],
        [-0.02, 0.052, 0.05, 0],
        [-0.05, 0.0, 0.0, 0],
      ],
      20,
    ),
    lockTemple: buildBladeGeo(16, (t) => ({
      p: [0.008 + Math.sin(t * Math.PI * 0.85) * 0.036 + t * 0.018, -t * 0.28, -0.014 * Math.sin(t * Math.PI) + t * t * 0.055],
      w: 0.022 * Math.pow(1 - t, 0.65) + 0.003,
      d: [0.28, 0, 0.96],
    })),
    lockLong: buildBladeGeo(18, (t) => ({
      p: [0.016 + Math.sin(t * Math.PI * 1.15) * 0.034, -t * 0.52, 0.02 + t * 0.08 + Math.sin(t * Math.PI) * 0.03],
      w: 0.032 * Math.pow(1 - t, 0.6) + 0.003,
      d: [1, 0, 0.22],
    })),
    lockFringe: buildBladeGeo(
      18,
      (t) => {
        const ang = 1.05 - t * 2.15;
        const y = 0.134 - t * 0.072 - Math.sin(t * Math.PI) * 0.006;
        const sh = 1.07 + (1 - t) * 0.04;
        return {
          p: [Math.sin(ang) * 0.118 * sh, y, -Math.cos(ang) * 0.128 * sh],
          w: 0.026 * Math.sin(Math.min(1, t * 1.25 + 0.06) * Math.PI) + 0.004,
          d: [Math.sin(ang) * 0.35, 1, -Math.cos(ang) * 0.35],
        };
      },
      0.24,
    ),
    wingFin: buildBladeGeo(
      20,
      (t) => ({
        p: [0.02 + t * 0.36, 0.02 + Math.sin(t * Math.PI * 0.78) * 0.32 - t * t * 0.05, 0.04 + t * 0.24],
        w: 0.082 * Math.pow(Math.sin(Math.min(1, t * 1.04 + 0.02) * Math.PI), 0.85) + 0.003,
        d: [-0.28, 0.28, 0.92],
      }),
      0.18,
    ),
    frontPetal: buildBladeGeo(
      16,
      (t) => ({
        p: [0, -t * 0.44, -0.095 - Math.sin(t * Math.PI * 0.75) * 0.042 - t * 0.025],
        w: 0.088 * Math.pow(1 - t * 0.88, 0.55) * (0.72 + 0.28 * Math.sin(t * Math.PI * 0.65)),
        d: [1, 0, 0],
      }),
      0.22,
    ),
    skirtTunic: buildPleatedSkirtGeo(0.098, 0.44, 0.78, 10, 0.03, 36, 18),
    skirtMantle: buildPleatedSkirtGeo(0.102, 0.54, 0.92, 12, 0.036, 40, 20),
    overskirtTunic: buildPetalOverskirtGeo(0.104, 0.48, 0.84, 5, 0.72, 48, 18),
    overskirtMantle: buildPetalOverskirtGeo(0.108, 0.58, 0.98, 6, 0.62, 52, 20),
    capeTunic: buildSplitCapeGeo(0.36, 1.46, 1.62, 18, 26),
    capeCloak: buildSplitCapeGeo(0.44, 1.68, 1.8, 20, 28),
    wingSleeve: buildWingSleeveGeo(0.25, 0.54, 12, 16),
    hairLong: buildHairCurtainGeo(0.134, 0.2, 0.78, Math.PI * 1.42, 24, 22),
    hairMid: buildHairCurtainGeo(0.136, 0.13, 0.4, Math.PI * 1.46, 22, 16),
    hairSwept: buildHairCurtainGeo(0.132, 0.14, 0.44, Math.PI * 1.18, 18, 16),
  };
  return _cachedGeos;
}

export const ETHEREAL_SURFACE_VERTEX = /* glsl */ `
  varying vec3 vN;
  varying vec3 vW;
  varying vec3 vL;
  void main() {
    vL = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ETHEREAL_SURFACE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vN;
  varying vec3 vW;
  varying vec3 vL;
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uSheenColor;
  uniform vec3 uSkin;
  uniform float uIrid;
  uniform float uRough;
  uniform float uGlow;
  uniform float uPattern;

  vec3 thinFilm(float p) { return 0.5 + 0.5 * cos(6.28318 * (p + vec3(0.0, 0.31, 0.64))); }
  float lineAA(float d, float w) { return 1.0 - smoothstep(w * 0.35, w, abs(d)); }

  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(cameraPosition - vW);
    if (!gl_FrontFacing) N = -N;
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.5);

    vec3 rightV = normalize(cross(vec3(0.0, 1.0, 0.0), V) + vec3(0.0001));
    vec3 keyDir = normalize(V * 0.44 + vec3(0.0, 0.72, 0.0) + rightV * 0.54);
    vec3 rimDir = normalize(-V * 0.55 + vec3(0.0, 0.44, 0.0) - rightV * 0.68);
    float ndl = dot(N, keyDir);
    float wrapKey = clamp((ndl + 0.54) / 1.54, 0.0, 1.0);
    float rimLight = pow(max(0.0, dot(N, rimDir)), 1.7);
    float hemi = 0.5 + 0.5 * N.y;
    vec3 H = normalize(keyDir + V);
    float specPow = mix(72.0, 10.0, uRough);
    float spec = pow(max(0.0, dot(N, H)), specPow);
    vec3 spectrum = thinFilm(fresnel * 1.15 + uTime * 0.05 + vW.y * 0.32);

    vec3 albedo = mix(uBaseColor, mix(uBaseColor, uSheenColor, 0.24), fresnel * uIrid * 0.55);
    vec3 col;
    int pat = int(uPattern + 0.5);
    float necklineTrim = 0.0;
    float faceSigil = 0.0;

    if (pat == 4) {
      float frontW = 1.0 - smoothstep(-0.03, 0.04, vL.z);
      float heartDip = 0.258 + 0.072 * smoothstep(0.0, 0.115, abs(vL.x)) - 0.018 * smoothstep(0.115, 0.175, abs(vL.x));
      float yn = mix(0.268, heartDip, frontW);
      necklineTrim = lineAA(vL.y - yn, 0.0075);
      if (vL.y > yn) { pat = 0; albedo = uSkin; }
      else { pat = 1; }
    }

    if (pat == 6) {
      float fade = smoothstep(-0.02, -0.22, vL.y);
      float ang = atan(vL.x, vL.z);
      float spiral = lineAA(sin(ang * 3.0 + vL.y * 22.0), 0.10) * fade;
      float ankleBand = lineAA(vL.y + 0.34, 0.014);
      vec3 silkCol = mix(uSkin, mix(uBaseColor, uSheenColor, 0.35), fade * 0.72);
      float term = exp(-pow(ndl * 2.5, 2.0));
      vec3 sss = vec3(1.0, 0.38, 0.30) * term * 0.28 * (1.0 - fade * 0.6);
      vec3 amb = silkCol * mix(vec3(0.14, 0.20, 0.24), vec3(0.32, 0.37, 0.41), hemi);
      vec3 dif = silkCol * wrapKey * vec3(1.01, 0.98, 0.95) * 0.90;
      vec3 sheen = mix(uSheenColor, spectrum, 0.28) * (fresnel * (0.45 + fade * 0.85) + rimLight * 0.55);
      col = amb + dif + silkCol * sss + sheen + uSheenColor * (spiral * 0.42 + ankleBand * 0.45) + vec3(1.0) * spec * 0.12;
    } else if (pat == 0 || pat == 5) {
      vec3 skinAlb = albedo;
      if (pat == 5 && vL.z < -0.02) {
        float frontF = smoothstep(-0.02, -0.09, vL.z);
        float eyeHollow = exp(-pow((abs(vL.x) - 0.038) / 0.024, 2.0) - pow((vL.y - 0.014) / 0.016, 2.0));
        float blush = exp(-pow((abs(vL.x) - 0.056) / 0.026, 2.0) - pow((vL.y + 0.018) / 0.022, 2.0));
        float noseHilite = exp(-pow(vL.x / 0.009, 2.0) - pow((vL.y + 0.008) / 0.032, 2.0));
        float lipMask = exp(-pow(vL.x / 0.019, 2.0) - pow((vL.y + 0.060) / 0.0075, 2.0));
        float starD = abs(vL.x) * 1.45 + abs(vL.y - 0.058) * 0.95;
        faceSigil = (1.0 - smoothstep(0.005, 0.013, starD)) * frontF;
        skinAlb = mix(skinAlb, skinAlb * vec3(0.84, 0.80, 0.88), eyeHollow * 0.34 * frontF);
        skinAlb = mix(skinAlb, skinAlb * vec3(1.06, 0.91, 0.90), blush * 0.32 * frontF);
        skinAlb = mix(skinAlb, skinAlb * vec3(0.88, 0.62, 0.62), lipMask * 0.38 * frontF);
        skinAlb += vec3(0.06, 0.05, 0.04) * noseHilite * frontF;
      }
      float term = exp(-pow(ndl * 2.5, 2.0));
      vec3 sss = vec3(1.0, 0.36, 0.28) * term * 0.32 + vec3(1.0, 0.72, 0.46) * (1.0 - wrapKey) * 0.09;
      vec3 amb = skinAlb * mix(vec3(0.15, 0.21, 0.25), vec3(0.35, 0.39, 0.43), hemi);
      vec3 dif = skinAlb * wrapKey * vec3(1.02, 0.98, 0.94) * 0.92;
      vec3 sheen = mix(uSheenColor, spectrum, 0.24) * (fresnel * (0.38 + uIrid * 0.82) + rimLight * 0.50);
      col = amb + dif + skinAlb * sss + sheen + vec3(1.0, 0.98, 0.95) * spec * 0.09 + mix(uSheenColor, vec3(1.0, 0.96, 0.82), 0.5) * faceSigil * 0.95;
    } else if (pat == 1) {
      float ang = atan(vL.x, -vL.z);
      float ribWave = sin(ang * 6.0 + sin(vL.y * 10.5) * 0.55);
      float ribs = lineAA(ribWave, 0.085) * 0.58;
      float centerV = lineAA(abs(vL.x) - max(0.0, (vL.y - 0.05) * 0.32), 0.0055) * smoothstep(0.02, 0.26, vL.y) * smoothstep(-0.02, -0.09, vL.z);
      float waistSweep = lineAA(vL.y - 0.045 - 0.025 * cos(ang * 2.0), 0.008) * 0.70;
      float silkGrain = 0.90 + 0.10 * sin(vL.y * 85.0 + ang * 4.0);
      float shimmer = 0.80 + 0.20 * sin(uTime * 1.4 + vL.y * 14.0 + ang * 2.0);
      float filigree = clamp(ribs + centerV * 0.95 + waistSweep, 0.0, 1.0);
      vec3 velvet = albedo * silkGrain * (0.24 + wrapKey * 0.78) + albedo * mix(vec3(0.08, 0.14, 0.16), vec3(0.20, 0.28, 0.28), hemi);
      vec3 sheenV = mix(uSheenColor, spectrum, uIrid * 0.22) * (fresnel * 1.08 + rimLight * 0.64);
      col = velvet + sheenV + uSheenColor * filigree * (0.48 + wrapKey * 0.42) * shimmer + vec3(0.92, 1.0, 0.96) * spec * 0.16;
    } else if (pat == 2) {
      vec3 R = reflect(-V, N);
      float bands = 0.5 + 0.5 * sin(R.y * 9.0 + R.x * 3.0 + uTime * 0.35);
      vec3 env = mix(vec3(0.10, 0.14, 0.16), vec3(1.28, 1.20, 1.06), smoothstep(0.22, 0.94, bands));
      col = albedo * env * 1.15 + mix(albedo, spectrum, 0.22) * fresnel * 0.85 + vec3(1.25) * spec * 0.92;
    } else {
      vec3 T = normalize(cross(N, vec3(1.0, 0.0, 0.0)) + vec3(0.0, 0.001, 0.0));
      float th = dot(T, H);
      float aniso1 = pow(sqrt(max(0.0, 1.0 - th * th)), 84.0);
      float aniso2 = pow(sqrt(max(0.0, 1.0 - th * th)), 16.0);
      float strands = 0.80 + 0.20 * sin(vL.x * 240.0 + vL.z * 140.0);
      vec3 amb = albedo * mix(vec3(0.14, 0.18, 0.22), vec3(0.32, 0.36, 0.42), hemi);
      col = amb + albedo * wrapKey * 0.84 * strands + vec3(1.0, 0.98, 0.94) * aniso1 * 0.36 + uSheenColor * aniso2 * 0.20
          + mix(uSheenColor, spectrum, 0.25) * (fresnel * 0.52 + rimLight * 0.48);
    }

    col += uBaseColor * uGlow + mix(uSheenColor, vec3(1.0, 0.95, 0.80), 0.35) * necklineTrim * 1.35;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createEtherealSurfaceMaterial(
  baseColor: string,
  sheenColor: string,
  skinColor: string,
  pattern: number,
  iridescence = 0.5,
  roughness = 0.35,
  glow = 0.02,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: ETHEREAL_SURFACE_VERTEX,
    fragmentShader: ETHEREAL_SURFACE_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uSheenColor: { value: new THREE.Color(sheenColor) },
      uSkin: { value: new THREE.Color(skinColor) },
      uIrid: { value: iridescence },
      uRough: { value: roughness },
      uGlow: { value: glow },
      uPattern: { value: pattern },
    },
  });
}

export const DRAPE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uBank;
  uniform float uVert;
  uniform float uFlowMode;

  void main() {
    vUv = uv;
    vec3 p = position;
    vec3 n = normal;
    float drape = clamp(1.0 - uv.y, 0.0, 1.0);
    float d2 = drape * drape;
    float freq = 2.5 + min(uSpeed * 0.11, 4.2);
    float spdNorm = clamp(uSpeed / 28.0, 0.0, 1.3);

    if (uFlowMode < 0.5) {
      float edgeDist = abs(uv.x - 0.5) * 2.0;
      float w1 = sin(drape * 5.2 - uTime * freq + p.x * 3.8) * (0.10 + spdNorm * 0.06) * drape;
      float w2 = sin(drape * 9.6 - uTime * freq * 1.55 - p.x * 5.6) * 0.038 * d2;
      float flutter = cos(drape * 3.6 - uTime * 2.3 + edgeDist * 2.8) * 0.065 * drape * edgeDist;
      p.z += w1 + w2 + d2 * (0.20 + spdNorm * 0.46);
      p.x += flutter * sign(p.x + 0.0001) - uBank * d2 * 0.42;
      p.y += -uVert * d2 * 0.12 + sin(drape * 3.0 - uTime * 2.0) * 0.025 * drape;
      n = normalize(n + vec3(-cos(drape * 5.2 - uTime * freq + p.x * 3.8) * 0.35 * drape, 0.15 * drape, 0.0));
    } else if (uFlowMode < 1.5) {
      float theta = uv.x * 6.28318;
      float w1 = sin(drape * 4.8 - uTime * (freq * 0.92) + sin(theta * 2.0) * 1.4) * (0.048 + spdNorm * 0.035) * d2;
      float w2 = cos(drape * 7.5 - uTime * 2.2 + theta * 3.0) * 0.024 * d2;
      float hoverFlare = (0.040 * (1.0 - min(1.0, spdNorm) * 0.72)) * d2;
      float sleek = 1.0 - min(1.0, spdNorm) * 0.24 * drape;
      p.x = p.x * sleek + cos(theta) * (hoverFlare + w2) - uBank * d2 * 0.22;
      p.z = p.z * sleek + sin(theta) * (hoverFlare + w2) + w1 + d2 * (0.08 + spdNorm * 0.18);
      p.y -= d2 * spdNorm * 0.14 + uVert * d2 * 0.06;
      n = normalize(n + vec3(cos(theta) * 0.18 * drape, -0.12 * drape, sin(theta) * 0.18 * drape));
    } else if (uFlowMode < 2.5) {
      float w1 = sin(drape * 5.6 - uTime * (freq * 1.02) + uv.x * 4.5) * (0.048 + spdNorm * 0.032) * drape;
      p.z += w1 + d2 * (0.10 + spdNorm * 0.26);
      p.x += cos(drape * 4.2 - uTime * 2.4) * 0.030 * d2 - uBank * d2 * 0.14;
      n = normalize(n + vec3(0.0, 0.14 * drape, -0.22 * drape));
    } else {
      float w1 = sin(drape * 6.4 - uTime * (freq * 0.96) + uv.x * 10.0) * (0.042 + spdNorm * 0.030) * d2;
      float w2 = cos(drape * 10.5 - uTime * (freq * 1.35) + uv.x * 16.0) * 0.016 * d2;
      p.z += w1 + w2 + d2 * (0.07 + spdNorm * 0.34);
      p.x += sin(drape * 4.0 - uTime * 2.1 + uv.x * 6.0) * 0.028 * d2 - uBank * d2 * 0.24;
      p.y += -uVert * d2 * 0.07;
      n = normalize(n + vec3(sin(uv.x * 24.0) * 0.16, 0.08 * drape, 0.12 * drape));
    }

    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const DRAPE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uIridescence;
  uniform float uTime;
  uniform float uFlowMode;
  uniform float uAlphaMult;

  vec3 thinFilm(float phase) {
    return 0.5 + 0.5 * cos(6.28318 * (phase + vec3(0.0, 0.31, 0.64)));
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 1.9);
    vec3 L = normalize(vec3(0.45, 0.78, 0.42));
    float wrapDiff = clamp((abs(dot(N, L)) + 0.52) / 1.52, 0.0, 1.0);
    vec3 spectrum = thinFilm(fresnel * 1.15 + vUv.y * 0.65 + uTime * 0.09);

    if (uFlowMode < 0.5) {
      float edgeDist = abs(vUv.x - 0.5) * 2.0;
      float splitCut = smoothstep(0.14, 0.46, edgeDist + smoothstep(0.0, 0.48, vUv.y) * 0.92);
      float fadeHem = smoothstep(0.0, 0.36, vUv.y) * splitCut;
      float fadeTop = smoothstep(1.0, 0.91, vUv.y);
      float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
      float silkWeave = 0.80 + 0.20 * sin(vUv.x * 42.0 + sin(vUv.y * 9.0 - uTime * 2.2) * 1.5);
      float rimTrim = (1.0 - edgeFade) * 0.60 + (1.0 - smoothstep(0.0, 0.25, vUv.y)) * 0.45;
      vec3 col = mix(uSecondary, uPrimary, smoothstep(0.16, 0.86, vUv.y));
      col = mix(col, spectrum, uIridescence * 0.32);
      col = col * (0.55 + 0.55 * wrapDiff) * silkWeave + uSecondary * (fresnel * 1.12 + rimTrim * 0.68);
      float alpha = (0.28 + fresnel * 0.50) * fadeHem * fadeTop * edgeFade * silkWeave * uAlphaMult;
      if (alpha < 0.012) discard;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
    } else if (uFlowMode < 1.5) {
      float pleats = 0.84 + 0.16 * sin(vUv.x * 62.8318);
      float hemTrim = smoothstep(0.12, 0.045, vUv.y) * smoothstep(0.0, 0.035, vUv.y);
      float hemFade = smoothstep(0.0, 0.18, vUv.y);
      vec3 col = mix(uSecondary, uPrimary, smoothstep(0.10, 0.72, vUv.y));
      col = mix(col, spectrum, uIridescence * 0.20 * (0.30 + fresnel * 0.70));
      col = col * (0.50 + 0.70 * wrapDiff) * pleats + uSecondary * (fresnel * 0.76 + hemTrim * 1.10);
      float alpha = mix(0.46 + fresnel * 0.44, 0.97, smoothstep(0.24, 0.78, vUv.y)) * hemFade * uAlphaMult;
      if (alpha < 0.015) discard;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
    } else if (uFlowMode < 2.5) {
      float fadeHem = smoothstep(0.0, 0.32, vUv.y);
      float fadeRoot = smoothstep(1.0, 0.92, vUv.y);
      float sideFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
      float weave = 0.84 + 0.16 * sin(vUv.x * 28.0 + vUv.y * 8.0);
      vec3 col = mix(uSecondary, uPrimary, smoothstep(0.12, 0.82, vUv.y));
      col = mix(col, spectrum, uIridescence * 0.32);
      col = col * (0.56 + 0.56 * wrapDiff) * weave + uSecondary * fresnel * 1.12;
      float alpha = (0.34 + fresnel * 0.50) * fadeHem * fadeRoot * sideFade * uAlphaMult;
      if (alpha < 0.015) discard;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
    } else {
      float strand = 0.76 + 0.24 * sin(vUv.x * 64.0 + sin(vUv.y * 9.0) * 1.3);
      float tipMask = smoothstep(0.0, 0.24, vUv.y + 0.12 * sin(vUv.x * 42.0));
      float rootBlend = smoothstep(1.0, 0.82, vUv.y);
      float aniso = pow(clamp(1.0 - abs(vUv.y - 0.64 - 0.10 * sin(vUv.x * 12.0)), 0.0, 1.0), 7.0);
      vec3 col = uPrimary * (0.40 + 0.68 * wrapDiff) * strand + mix(uSecondary, vec3(1.0), 0.52) * (aniso * 0.42 + fresnel * 0.48);
      float alpha = tipMask * mix(0.84, 1.0, smoothstep(0.14, 0.48, vUv.y)) * rootBlend * uAlphaMult;
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.99));
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const HAGOROMO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;

export const HAGOROMO_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uIridescence;

  vec3 thinFilm(float p) {
    return 0.5 + 0.5 * cos(6.28318 * (p + vec3(0.0, 0.31, 0.64)));
  }

  void main() {
    float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
    float edgeGlow = pow(1.0 - edge, 2.4);
    float tailFade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float shimmer = 0.78 + 0.22 * sin(vUv.y * 22.0 - uTime * 4.5 + vUv.x * 8.0);
    vec3 spec = thinFilm(vUv.y * 1.4 - uTime * 0.18 + edge * 0.35);
    vec3 col = mix(uPrimary, uSecondary, smoothstep(0.15, 0.85, vUv.y));
    col = mix(col, spec, uIridescence * 0.45) * shimmer + uSecondary * edgeGlow * 1.35;
    float alpha = (0.34 + edgeGlow * 0.42) * smoothstep(0.0, 0.22, edge) * tailFade;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.86));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createDrapeMaterial(
  primary: string,
  secondary: string,
  iridescence: number,
  flowMode: number,
  alphaMult = 1.0,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: DRAPE_VERTEX,
    fragmentShader: DRAPE_FRAGMENT,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: 3 },
      uBank: { value: 0 },
      uVert: { value: 0 },
      uFlowMode: { value: flowMode },
      uPrimary: { value: new THREE.Color(primary) },
      uSecondary: { value: new THREE.Color(secondary) },
      uIridescence: { value: iridescence },
      uAlphaMult: { value: alphaMult },
    },
  });
}

export const RIBBON_NODES = 22;

export interface HagoromoRibbonSim {
  nodes: THREE.Vector3[];
  geo: THREE.BufferGeometry;
  verts: Float32Array;
  seeded: boolean;
}

export function createHagoromoRibbonSim(): HagoromoRibbonSim {
  const nodes = Array.from({ length: RIBBON_NODES }, () => new THREE.Vector3());
  const verts = new Float32Array(RIBBON_NODES * 2 * 3);
  const uvs = new Float32Array(RIBBON_NODES * 2 * 2);
  const indices: number[] = [];
  for (let i = 0; i < RIBBON_NODES; i++) {
    const v = i / (RIBBON_NODES - 1);
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = v;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = v;
    if (i < RIBBON_NODES - 1) {
      const a = i * 2;
      const b = a + 2;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return { nodes, geo, verts, seeded: false };
}

export function stepHagoromoRibbon(
  sim: HagoromoRibbonSim,
  anchor: THREE.Vector3,
  backDir: THREE.Vector3,
  rightDir: THREE.Vector3,
  upDir: THREE.Vector3,
  sideSign: number,
  t: number,
  dt: number,
  speed: number,
  scale = 1,
) {
  const segLen = 0.115 * scale;
  if (!sim.seeded || sim.nodes[0].distanceTo(anchor) > 8 * scale) {
    for (let i = 0; i < RIBBON_NODES; i++) {
      const f = i * segLen;
      sim.nodes[i]
        .copy(anchor)
        .addScaledVector(backDir, f)
        .addScaledVector(rightDir, sideSign * Math.sin(i * 0.35) * 0.16 * scale);
      sim.nodes[i].y += Math.cos(i * 0.3) * 0.08 * scale;
    }
    sim.seeded = true;
  }
  sim.nodes[0].copy(anchor);

  const flowStrength = (1.6 + Math.min(speed * 0.18, 5.2)) * scale;
  const damp = Math.max(0.65, Math.min(1, dt * (7.5 + Math.min(speed * 0.25, 10))));

  for (let i = 1; i < RIBBON_NODES; i++) {
    const prev = sim.nodes[i - 1];
    const cur = sim.nodes[i];
    const frac = i / (RIBBON_NODES - 1);
    const w1 =
      Math.sin(t * (2.2 + Math.min(speed * 0.07, 2.2)) - i * 0.44 + sideSign * 1.4) *
      (0.28 + frac * 0.55) *
      scale;
    const w2 = Math.cos(t * 1.7 - i * 0.32 + sideSign) * (0.16 + frac * 0.35) * scale;
    const archOut = sideSign * Math.sin(Math.min(1, frac * 2.2) * Math.PI) * 0.28 * scale;

    const nx = cur.x + (backDir.x * flowStrength + rightDir.x * (w1 + archOut) + upDir.x * w2) * dt;
    const ny = cur.y + (backDir.y * flowStrength + rightDir.y * (w1 + archOut) + upDir.y * w2) * dt;
    const nz = cur.z + (backDir.z * flowStrength + rightDir.z * (w1 + archOut) + upDir.z * w2) * dt;
    const dx = nx - prev.x;
    const dy = ny - prev.y;
    const dz = nz - prev.z;
    const dist = Math.hypot(dx, dy, dz) || 1e-4;
    cur.x += (prev.x + (dx / dist) * segLen - cur.x) * damp;
    cur.y += (prev.y + (dy / dist) * segLen - cur.y) * damp;
    cur.z += (prev.z + (dz / dist) * segLen - cur.z) * damp;
  }

  const v = sim.verts;
  for (let i = 0; i < RIBBON_NODES; i++) {
    const frac = i / (RIBBON_NODES - 1);
    const cur = sim.nodes[i];
    const nxt = sim.nodes[Math.min(RIBBON_NODES - 1, i + 1)];
    const prv = sim.nodes[Math.max(0, i - 1)];
    let tx = nxt.x - prv.x;
    let ty = nxt.y - prv.y;
    let tz = nxt.z - prv.z;
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;

    const twist = frac * 2.4 + t * 0.9 + sideSign;
    const ux = upDir.x * Math.cos(twist) + rightDir.x * Math.sin(twist);
    const uy = upDir.y * Math.cos(twist) + rightDir.y * Math.sin(twist);
    const uz = upDir.z * Math.cos(twist) + rightDir.z * Math.sin(twist);
    let bx = ty * uz - tz * uy;
    let by = tz * ux - tx * uz;
    let bz = tx * uy - ty * ux;
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl;
    by /= bl;
    bz /= bl;
    const halfW = (0.022 + Math.sin(Math.pow(frac, 0.7) * Math.PI) * 0.075) * scale;
    const o = i * 6;
    v[o + 0] = cur.x - bx * halfW;
    v[o + 1] = cur.y - by * halfW;
    v[o + 2] = cur.z - bz * halfW;
    v[o + 3] = cur.x + bx * halfW;
    v[o + 4] = cur.y + by * halfW;
    v[o + 5] = cur.z + bz * halfW;
  }
  (sim.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
}
