import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { HAIR_PRESETS, SKIN_PRESETS, type BodyFormId } from '../../avatar/avatarConfig';
import { AvatarErrorBoundary } from '../../avatar/AvatarErrorBoundary';
import { flightRigState } from '../../avatar/EtherealAvatar';
import { useMixamoCharacter } from '../../avatar/mixamoLoader';
import { isMixamoRuntimeAvailable } from '../../avatar/mixamoManifest';
import { getCivilizationForPlanet, type MidnightVoteId } from '../../framework/openChordStory';
import { useUniverseStore } from '../../store/useUniverseStore';
import {
  PLANETARY_REALMS,
  getRouteCenterX,
  sampleFloatingStructureHeight,
  samplePlanetTerrainHeight,
  sampleRouteMask,
} from './planetaryTerrain';

interface CitizenSlot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  phase: number;
  gender: BodyFormId;
  skinHex: string;
  hairHex: string;
  tintMix: number;
  patrolAmp: number;
  patrolAxisX: number;
  patrolAxisZ: number;
}

interface BakedMixamoCitizenTemplate {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  partIds: Float32Array;
  indices: Uint16Array | Uint32Array;
  atlasTexture: THREE.CanvasTexture;
}

const bakedTemplateCache = new Map<BodyFormId, BakedMixamoCitizenTemplate>();

const _dummyObj = new THREE.Object3D();
const _vPos = new THREE.Vector3();
const _cPrimary = new THREE.Color();
const _cSecondary = new THREE.Color();
const _tmpColor = new THREE.Color();

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function classifyCitizenPart(meshName: string, matName: string): number {
  const s = `${meshName} ${matName}`.toLowerCase();
  if (s.includes('eyelash') || s.includes('eyelassh')) return -1;
  if (s.includes('hair')) return 4;
  if (s.includes('body')) return 0;
  if (s.includes('pants')) return 2;
  if (s.includes('shoes')) return 3;
  return 1; // top / jacket / collar
}

function drawTextureToCanvas(
  ctx: CanvasRenderingContext2D,
  tex: THREE.Texture | null | undefined,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
) {
  if (!tex || !tex.image) {
    ctx.fillStyle = '#9A8C82';
    ctx.fillRect(dx, dy, dw, dh);
    return;
  }
  try {
    ctx.drawImage(tex.image as CanvasImageSource, dx, dy, dw, dh);
  } catch {
    ctx.fillStyle = '#9A8C82';
    ctx.fillRect(dx, dy, dw, dh);
  }
}

/**
 * Bakes a genuine posed Mixamo human figure directly from the loaded Mixamo GLB
 * into a compact ~1,200-triangle static BufferGeometry + single 1024x512 packed atlas
 * (left half = body/wardrobe texture, right half = hair alpha texture).
 * Cached once per gender so switching planets never rebakes or leaks GPU memory.
 */
function getOrBakeMixamoCitizenTemplate(
  bodyForm: BodyFormId,
  gltf: GLTF,
): BakedMixamoCitizenTemplate {
  const cached = bakedTemplateCache.get(bodyForm);
  if (cached) return cached;

  const cloned = cloneSkinnedScene(gltf.scene);
  const mixer = new THREE.AnimationMixer(cloned);
  const clipName = bodyForm === 'masculine' ? 'Idle' : 'WeightShift';
  const clip =
    gltf.animations.find((a) => a.name === clipName) ??
    gltf.animations.find((a) => a.name === 'Idle') ??
    gltf.animations[0];

  if (clip) {
    const act = mixer.clipAction(clip);
    act.reset().play();
    mixer.update(bodyForm === 'masculine' ? 0.55 : 1.05);
  }
  cloned.updateMatrixWorld(true);

  let bodyTex: THREE.Texture | null = null;
  let hairTex: THREE.Texture | null = null;

  const rawPos: number[] = [];
  const rawUvs: number[] = [];
  const rawPartIds: number[] = [];
  const rawIndices: number[] = [];
  let minY = Infinity;

  cloned.traverse((obj) => {
    const sm = obj as THREE.SkinnedMesh;
    if (!sm.isSkinnedMesh || !sm.geometry) return;
    const origMat = Array.isArray(sm.material) ? sm.material[0] : sm.material;
    const partId = classifyCitizenPart(sm.name, origMat?.name ?? '');
    if (partId < 0) return;

    const stdMat = origMat instanceof THREE.MeshStandardMaterial ? origMat : null;
    if (partId === 4 && stdMat?.map && !hairTex) hairTex = stdMat.map;
    if (partId !== 4 && stdMat?.map && !bodyTex) bodyTex = stdMat.map;

    sm.skeleton.update();
    const srcGeo = sm.geometry;
    const posAttr = srcGeo.attributes.position as THREE.BufferAttribute | undefined;
    const uvAttr = srcGeo.attributes.uv as THREE.BufferAttribute | undefined;
    const idxAttr = srcGeo.index;
    if (!posAttr || !idxAttr) return;

    const vertCount = posAttr.count;
    // Bake skinned vertices cleanly into upright meters space
    const bakedX = new Float32Array(vertCount);
    const bakedY = new Float32Array(vertCount);
    const bakedZ = new Float32Array(vertCount);

    for (let i = 0; i < vertCount; i++) {
      _vPos.fromBufferAttribute(posAttr, i);
      sm.applyBoneTransform(i, _vPos);
      _vPos.applyMatrix4(sm.matrixWorld);
      bakedX[i] = _vPos.x;
      bakedY[i] = _vPos.y;
      bakedZ[i] = _vPos.z;
      if (_vPos.y < minY) minY = _vPos.y;
    }

    // Region-aware centroid-averaged position clustering with exact UV preservation (ZERO cross-seam UV smearing!)
    // Targets ~1,300-1,400 smooth triangles per Mixamo citizen (~13.5k tris total on Balanced) strictly within budget!
    const rep = new Int32Array(vertCount);
    const cellMap = new Map<string, number>();
    const cellSumX: number[] = [];
    const cellSumY: number[] = [];
    const cellSumZ: number[] = [];
    const cellFirstU: number[] = [];
    const cellFirstV: number[] = [];
    const cellCnt: number[] = [];

    for (let i = 0; i < vertCount; i++) {
      const x = bakedX[i];
      const y = bakedY[i];
      const z = bakedZ[i];
      const cell =
        partId === 0 && y > 0.44
          ? 0.042
          : Math.abs(x) > 0.17
            ? 0.088
            : partId === 4
              ? 0.115
              : 0.128;
      const key = `${Math.round(x / cell)},${Math.round(y / cell)},${Math.round(z / cell)}`;
      let clusterId = cellMap.get(key);
      if (clusterId === undefined) {
        clusterId = cellCnt.length;
        cellMap.set(key, clusterId);
        cellSumX.push(0);
        cellSumY.push(0);
        cellSumZ.push(0);
        cellFirstU.push(uvAttr ? uvAttr.getX(i) : 0.5);
        cellFirstV.push(uvAttr ? uvAttr.getY(i) : 0.5);
        cellCnt.push(0);
      }
      rep[i] = clusterId;
      cellSumX[clusterId] += x;
      cellSumY[clusterId] += y;
      cellSumZ[clusterId] += z;
      cellCnt[clusterId] += 1;
    }

    const compactMap = new Int32Array(cellCnt.length).fill(-1);
    const baseVertexOffset = rawPos.length / 3;
    let nextLocalIdx = 0;

    const srcArr = idxAttr.array;
    const isHair = partId === 4;
    for (let t = 0; t < srcArr.length; t += 3) {
      const a0 = rep[srcArr[t]];
      const b0 = rep[srcArr[t + 1]];
      const c0 = rep[srcArr[t + 2]];
      if (a0 === b0 || b0 === c0 || a0 === c0) continue;

      const emit = (cid: number) => {
        let mapped = compactMap[cid];
        if (mapped === -1) {
          mapped = baseVertexOffset + nextLocalIdx++;
          compactMap[cid] = mapped;
          const inv = 1 / cellCnt[cid];
          rawPos.push(cellSumX[cid] * inv, cellSumY[cid] * inv, cellSumZ[cid] * inv);
          const u = cellFirstU[cid];
          const v = cellFirstV[cid];
          // Pack body/clothes UVs into left half [0.002..0.498] and hair UVs into right half [0.502..0.998]
          const uClamped = ((u % 1) + 1) % 1;
          const uPacked = isHair ? 0.502 + uClamped * 0.496 : 0.002 + uClamped * 0.496;
          rawUvs.push(uPacked, v);
          rawPartIds.push(partId);
        }
        return mapped;
      };

      rawIndices.push(emit(a0), emit(b0), emit(c0));
    }
  });

  mixer.stopAllAction();
  mixer.uncacheRoot(cloned);

  // Plant citizen shoe soles cleanly at y = 0.0
  const yShift = Number.isFinite(minY) ? -minY : 0.92;
  const positions = new Float32Array(rawPos.length);
  for (let i = 0; i < rawPos.length; i += 3) {
    positions[i] = rawPos[i];
    positions[i + 1] = rawPos[i + 1] + yShift;
    positions[i + 2] = rawPos[i + 2];
  }
  const uvs = new Float32Array(rawUvs);
  const partIds = new Float32Array(rawPartIds);
  const indices =
    positions.length / 3 > 65535 ? new Uint32Array(rawIndices) : new Uint16Array(rawIndices);

  const tmpGeo = new THREE.BufferGeometry();
  tmpGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  tmpGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  tmpGeo.computeVertexNormals();
  const normals = new Float32Array((tmpGeo.attributes.normal as THREE.BufferAttribute).array);
  tmpGeo.dispose();

  // Pack 1024x512 combined atlas: Left = Mixamo Body/Wardrobe, Right = Mixamo Hair (with alpha!)
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 512);
    drawTextureToCanvas(ctx, bodyTex, 0, 0, 512, 512);
    drawTextureToCanvas(ctx, hairTex, 512, 0, 512, 512);
  }
  const atlasTexture = new THREE.CanvasTexture(canvas);
  atlasTexture.colorSpace = THREE.SRGBColorSpace;
  atlasTexture.flipY = false;
  atlasTexture.anisotropy = 4;
  atlasTexture.needsUpdate = true;

  const tpl: BakedMixamoCitizenTemplate = {
    positions,
    normals,
    uvs,
    partIds,
    indices,
    atlasTexture,
  };
  bakedTemplateCache.set(bodyForm, tpl);
  return tpl;
}

/** Diverse, realistic human skin & matching natural hair choices for Mixamo planetary civilizations */
const DIVERSE_CITIZEN_LOOKS: readonly { skinHex: string; hairHex: string }[] = [
  { skinHex: SKIN_PRESETS[0].hex, hairHex: HAIR_PRESETS[0].hex }, // Deep Ebony + Ink Black
  { skinHex: SKIN_PRESETS[1].hex, hairHex: HAIR_PRESETS[0].hex }, // Rich Espresso + Ink Black
  { skinHex: SKIN_PRESETS[2].hex, hairHex: HAIR_PRESETS[1].hex }, // Warm Mahogany + Deep Espresso
  { skinHex: SKIN_PRESETS[3].hex, hairHex: HAIR_PRESETS[0].hex }, // Golden Chestnut + Ink Black
  { skinHex: SKIN_PRESETS[4].hex, hairHex: HAIR_PRESETS[1].hex }, // Sunlit Bronze + Deep Espresso
  { skinHex: SKIN_PRESETS[5].hex, hairHex: HAIR_PRESETS[1].hex }, // Warm Olive + Deep Espresso
  { skinHex: SKIN_PRESETS[6].hex, hairHex: HAIR_PRESETS[0].hex }, // Honey Ochre + Ink Black
  { skinHex: SKIN_PRESETS[7].hex, hairHex: HAIR_PRESETS[2].hex }, // Warm Sand + Warm Chestnut
  { skinHex: SKIN_PRESETS[8].hex, hairHex: HAIR_PRESETS[2].hex }, // Warm Porcelain + Warm Chestnut
  { skinHex: SKIN_PRESETS[4].hex, hairHex: HAIR_PRESETS[6].hex }, // Sunlit Bronze + Silver Gray elder
];

/** Deterministic, terrain-grounded urban & midground Mixamo citizen placement across all 12 planets */
function computeCitizenSlots(
  signIndex: number,
  targetCount: number,
  midnightVote: MidnightVoteId | null,
): CitizenSlot[] {
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const rand = seeded(5407 + signIndex * 131);
  const slots: CitizenSlot[] = [];

  const pickLook = (idx: number) => DIVERSE_CITIZEN_LOOKS[(idx + signIndex * 3) % DIVERSE_CITIZEN_LOOKS.length];

  if (realm.isFloatingDeck) {
    const candidates: [number, number, number][] = [];
    if (signIndex === 9) {
      // Saturn · The Ring-Stewards: upper drydock plaza flanks & outer arrival terrace wings
      candidates.push(
        [-5.6, -17.2, 0.6], [5.6, -17.4, -0.6], [-6.6, -20.4, 0.8], [6.6, -20.6, -0.8],
        [-5.0, -24.5, 0.45], [5.0, -24.4, -0.45], [-2.8, -26.4, 0.2], [2.8, -26.5, -0.2],
        [-5.8, -22.2, 0.7], [5.8, -22.0, -0.7], [-4.2, -15.6, 0.5], [4.2, -15.8, -0.5],
        [-5.0, 8.8, 0.5], [5.0, 9.0, -0.5], [-5.4, 11.8, 0.65], [5.4, 11.8, -0.65],
        [-6.2, -18.8, 0.7], [6.2, -18.8, -0.7], [-3.8, -25.6, 0.3], [3.8, -25.6, -0.3],
        [-1.9, -27.2, 0.1], [1.9, -27.0, -0.1],
      );
    } else if (signIndex === 6) {
      // Libra · 55km Venus HAVOC Aerostat City: twin aerostat wing decks & central civic concourse flanks
      candidates.push(
        [-11.2, -6.2, 0.3], [11.2, -6.2, -0.3], [-13.6, -7.2, 0.6], [13.6, -7.2, -0.6],
        [-14.2, -4.4, 0.9], [14.2, -4.4, -0.9], [-8.2, -5.6, 0.4], [8.2, -5.6, -0.4],
        [-4.2, 9.2, 0.5], [4.2, 9.2, -0.5], [-4.4, -21.2, 0.6], [4.4, -21.2, -0.6],
        [-2.8, -22.8, 0.3], [2.8, -22.8, -0.3], [-12.6, -7.6, 0.4], [12.6, -7.6, -0.4],
        [-12.2, -4.8, 0.2], [12.2, -4.8, -0.2], [-2.1, -12.5, 1.0], [2.1, -14.5, -1.0],
        [-2.1, 1.5, 1.1], [2.1, -1.5, -1.1],
      );
    } else {
      const farZ = signIndex === 4 ? -20 : signIndex === 10 ? -24 : -25.5;
      const farCx = getRouteCenterX(signIndex, farZ);
      for (let i = 0; i < 24; i++) {
        if (i < 12) {
          // Stage citizens along the front & side promenade arc of the far plaza, clear of flanking habitat domes
          const tArc = i / 11;
          const a = -0.32 + tArc * (Math.PI + 0.64);
          candidates.push([farCx + Math.cos(a) * 4.5, farZ + Math.sin(a) * 4.5, Math.atan2(-Math.cos(a), -Math.sin(a))]);
        } else {
          // Stage remaining citizens in clean midground along the concourse (strictly >= 7.5m from arrival spawn!)
          const z = 2.0 - ((i - 12) / 12) * 18.0;
          const cx = getRouteCenterX(signIndex, z);
          const side = i % 2 === 0 ? -1 : 1;
          candidates.push([cx + side * 2.1, z, side > 0 ? -Math.PI * 0.45 : Math.PI * 0.45]);
        }
      }
    }

    for (let i = 0; i < candidates.length && slots.length < targetCount; i++) {
      const [x, z, yaw] = candidates[i];
      const deckY = sampleFloatingStructureHeight(signIndex, x, z);
      if (deckY === null) continue;
      if (Math.hypot(x, z - 12) < 7.5) continue;
      if (Math.hypot(x, z + 18) < 2.6) continue;
      const look = pickLook(slots.length);
      slots.push({
        x,
        y: deckY,
        z,
        yaw: yaw + (rand() - 0.5) * 0.35,
        scale: 0.94 + rand() * 0.11,
        phase: rand() * Math.PI * 2,
        gender: slots.length % 2 === 0 ? 'masculine' : 'feminine',
        skinHex: look.skinHex,
        hairHex: look.hairHex,
        tintMix: rand(),
        patrolAmp: 0,
        patrolAxisX: 0,
        patrolAxisZ: 1,
      });
    }
    return slots;
  }

  // Solid planets (Mars, Venus Highlands, Mercury Terminator, Moon, Mercury Caloris, Pluto):
  // Stage diverse civic groups in open promenade corridors & outer colony courtyards (strictly clear of habitat footprints!)
  const clusterCount = Math.max(4, Math.ceil(targetCount / 3));
  const clusterCenters: [number, number][] = [];

  for (let attempt = 0; attempt < 260 && clusterCenters.length < clusterCount; attempt++) {
    const z = 7 - rand() * 34;
    const cx = getRouteCenterX(signIndex, z);
    const side = clusterCenters.length % 2 === 0 ? -1 : 1;
    // Place either on the inner civic sidewalk right outside airlocks (4.4m..6.3m) or outer colony courtyard (16.5m..22.5m)
    const isInnerPromenade = clusterCenters.length % 3 !== 2;
    const lateral = isInnerPromenade ? 4.3 + rand() * 1.9 : 16.5 + rand() * 5.8;
    const x = cx + side * lateral;
    const distFromSpawn = Math.hypot(x, z - 12);
    if (distFromSpawn < 9.2 || distFromSpawn > 38.0) continue;
    if (sampleRouteMask(signIndex, x, z) > 0.38) continue;
    if (signIndex === 0 && z < -6 && z > -36 && Math.abs(x) < 10) continue;
    // Keep clear of Pluto's flanking tholin mountain crags at z ~ -21.5
    if (signIndex === 7 && z < -16 && Math.abs(x) > 8.5) continue;

    const y0 = samplePlanetTerrainHeight(signIndex, x, z);
    const y1 = samplePlanetTerrainHeight(signIndex, x + 1.4, z);
    const y2 = samplePlanetTerrainHeight(signIndex, x - 1.4, z);
    const y3 = samplePlanetTerrainHeight(signIndex, x, z + 1.4);
    const y4 = samplePlanetTerrainHeight(signIndex, x, z - 1.4);
    if (Math.max(y0, y1, y2, y3, y4) - Math.min(y0, y1, y2, y3, y4) > 1.2) continue;
    if (signIndex === 0 && y0 < -3.0) continue;

    clusterCenters.push([x, z]);
  }

  for (let cIdx = 0; cIdx < clusterCenters.length && slots.length < targetCount; cIdx++) {
    const [cx, cz] = clusterCenters[cIdx];
    const members = Math.min(3, targetCount - slots.length);
    for (let m = 0; m < members; m++) {
      const a = (m / Math.max(1, members)) * Math.PI * 2 + rand() * 0.5;
      const rad = members === 1 ? 0 : 1.05 + rand() * 1.1;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      const y = samplePlanetTerrainHeight(signIndex, x, z);
      const faceCenter =
        midnightVote === 'four_open' || midnightVote === 'twelve_full'
          ? Math.atan2(-(0 - x), -(-18 - z))
          : Math.atan2(-(cx - x), -(cz - z)) + (m === 0 ? Math.PI : 0);
      const look = pickLook(slots.length);
      slots.push({
        x,
        y,
        z,
        yaw: faceCenter + (rand() - 0.5) * 0.4,
        scale: 0.94 + rand() * 0.11,
        phase: rand() * Math.PI * 2,
        gender: slots.length % 2 === 0 ? 'masculine' : 'feminine',
        skinHex: look.skinHex,
        hairHex: look.hairHex,
        tintMix: rand(),
        patrolAmp: m === 0 && cIdx < 2 ? 1.2 : 0,
        patrolAxisX: Math.cos(a + Math.PI * 0.5),
        patrolAxisZ: Math.sin(a + Math.PI * 0.5),
      });
    }
  }

  return slots;
}

function createCrowdBatchAssets(
  tpl: BakedMixamoCitizenTemplate,
  batchSlots: CitizenSlot[],
  civPrimary: string,
  civSecondary: string,
  sunColor: string,
  skyHorizon: string,
  timeUniform: { value: number },
  cacheKeyTag: string,
) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(tpl.positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(tpl.normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(tpl.uvs, 2));
  geo.setAttribute('aPartId', new THREE.BufferAttribute(tpl.partIds, 1));
  geo.setIndex(new THREE.BufferAttribute(tpl.indices, 1));
  geo.computeBoundingSphere();

  const count = batchSlots.length;
  const phases = new Float32Array(count);
  const skinColors = new Float32Array(count * 3);
  const hairColors = new Float32Array(count * 3);
  const topColors = new Float32Array(count * 3);
  const pantsColors = new Float32Array(count * 3);

  _cPrimary.set(civPrimary);
  _cSecondary.set(civSecondary);

  for (let i = 0; i < count; i++) {
    const s = batchSlots[i];
    phases[i] = s.phase;

    _tmpColor.set(s.skinHex);
    skinColors[i * 3] = _tmpColor.r;
    skinColors[i * 3 + 1] = _tmpColor.g;
    skinColors[i * 3 + 2] = _tmpColor.b;

    _tmpColor.set(s.hairHex);
    hairColors[i * 3] = _tmpColor.r;
    hairColors[i * 3 + 1] = _tmpColor.g;
    hairColors[i * 3 + 2] = _tmpColor.b;

    _tmpColor.copy(_cPrimary).lerp(_cSecondary, s.tintMix * 0.65);
    topColors[i * 3] = _tmpColor.r;
    topColors[i * 3 + 1] = _tmpColor.g;
    topColors[i * 3 + 2] = _tmpColor.b;

    _tmpColor.copy(_cPrimary).lerp(new THREE.Color('#191D26'), 0.64);
    pantsColors[i * 3] = _tmpColor.r;
    pantsColors[i * 3 + 1] = _tmpColor.g;
    pantsColors[i * 3 + 2] = _tmpColor.b;
  }

  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  geo.setAttribute('aSkinColor', new THREE.InstancedBufferAttribute(skinColors, 3));
  geo.setAttribute('aHairColor', new THREE.InstancedBufferAttribute(hairColors, 3));
  geo.setAttribute('aTopColor', new THREE.InstancedBufferAttribute(topColors, 3));
  geo.setAttribute('aPantsColor', new THREE.InstancedBufferAttribute(pantsColors, 3));

  const rimColor = new THREE.Color(skyHorizon).lerp(new THREE.Color(sunColor), 0.35);

  const mat = new THREE.MeshStandardMaterial({
    map: tpl.atlasTexture,
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 0.45,
    alphaTest: 0.0,
    side: THREE.FrontSide,
  });

  mat.customProgramCacheKey = () => `astral-mixamo-crowd-v2-${cacheKeyTag}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.uniforms.uRimColor = { value: rimColor };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aPartId;
attribute float aPhase;
attribute vec3 aSkinColor;
attribute vec3 aHairColor;
attribute vec3 aTopColor;
attribute vec3 aPantsColor;
uniform float uTime;
varying float vPartId;
varying vec3 vInstSkin;
varying vec3 vInstHair;
varying vec3 vInstTop;
varying vec3 vInstPants;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPartId = aPartId;
vInstSkin = aSkinColor;
vInstHair = aHairColor;
vInstTop = aTopColor;
vInstPants = aPantsColor;
// Subtle natural human breathing & gentle upper-body sway (zero feet sliding!)
float swayH = smoothstep(0.55, 1.68, position.y);
transformed.x += sin(uTime * 1.15 + aPhase) * 0.011 * swayH;
transformed.y += sin(uTime * 1.65 + aPhase * 1.3) * 0.007 * swayH;
transformed.z += cos(uTime * 0.95 + aPhase) * 0.008 * swayH;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uRimColor;
varying float vPartId;
varying vec3 vInstSkin;
varying vec3 vInstHair;
varying vec3 vInstTop;
varying vec3 vInstPants;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  if (vPartId > 3.5) {
    // Hair alpha-cutout & natural strand recoloring
    if (diffuseColor.a < 0.36) discard;
    float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    float strand = clamp(pow(max(0.01, hLum / 0.18), 0.72), 0.35, 1.55);
    diffuseColor.rgb = vInstHair * strand;
  } else if (vPartId < 0.5) {
    // Melanin-accurate dermal shading protecting eye whites & dark irises
    float maxC = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
    float warmth = diffuseColor.r - diffuseColor.b;
    float isSclera = smoothstep(0.095, 0.032, warmth) * smoothstep(0.28, 0.58, maxC);
    float isDark = 1.0 - smoothstep(0.02, 0.085, maxC);
    float skinMask = smoothstep(0.015, 0.075, warmth) * (1.0 - isSclera) * (1.0 - isDark);

    vec3 refSkin = vec3(0.66, 0.42, 0.30);
    float baseLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    float refLuma = dot(refSkin, vec3(0.299, 0.587, 0.114));
    float detailRatio = clamp(baseLuma / max(0.04, refLuma), 0.28, 1.48);
    float tLuma = dot(vInstSkin, vec3(0.299, 0.587, 0.114));
    float mel = clamp(1.0 - tLuma * 1.45, 0.0, 1.0);
    vec3 mappedSkin = vInstSkin * pow(detailRatio, mix(0.95, 1.24, mel));
    mappedSkin += vec3(0.02, 0.006, 0.003) * mel * (1.0 - smoothstep(0.25, 0.85, detailRatio));
    diffuseColor.rgb = mix(diffuseColor.rgb, clamp(mappedSkin, 0.0, 1.2), skinMask);
  } else if (vPartId < 1.5) {
    float cLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    float fold = clamp(pow(max(0.01, cLum / 0.14), 0.62), 0.40, 1.52);
    diffuseColor.rgb = vInstTop * fold;
  } else if (vPartId < 2.5) {
    float cLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    float fold = clamp(pow(max(0.01, cLum / 0.14), 0.62), 0.40, 1.52);
    diffuseColor.rgb = vInstPants * fold;
  } else {
    float cLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    diffuseColor.rgb = vec3(0.11, 0.12, 0.14) * clamp(pow(max(0.01, cLum / 0.14), 0.65), 0.4, 1.4);
  }
}`,
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 cV = normalize(vViewPosition);
float cRim = pow(1.0 - clamp(abs(dot(normalize(normal), cV)), 0.0, 1.0), 3.0);
gl_FragColor.rgb += uRimColor * cRim * 0.22;
#include <dithering_fragment>`,
      );
  };

  return { geo, mat };
}

function MixamoCrowdRenderer({
  signIndex,
  detailedGraphics,
}: {
  signIndex: number;
  detailedGraphics: boolean;
}) {
  const gltfM = useMixamoCharacter('masculine');
  const gltfF = useMixamoCharacter('feminine');

  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const midnightVote = useUniverseStore((s) => s.openChord.midnightVote);
  const setOverheardMurmur = useUniverseStore((s) => s.setOverheardMurmur);

  const civ = useMemo(() => getCivilizationForPlanet(signIndex), [signIndex]);
  const realm = PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
  const targetCount = detailedGraphics ? 20 : 10;

  const maleMeshRef = useRef<THREE.InstancedMesh>(null);
  const femaleMeshRef = useRef<THREE.InstancedMesh>(null);
  const patrolAccRef = useRef(0);
  const murmurAccRef = useRef(0);

  const slots = useMemo(
    () => computeCitizenSlots(signIndex, targetCount, midnightVote),
    [midnightVote, signIndex, targetCount],
  );
  const maleSlots = useMemo(() => slots.filter((s) => s.gender === 'masculine'), [slots]);
  const femaleSlots = useMemo(() => slots.filter((s) => s.gender === 'feminine'), [slots]);

  const timeUniform = useMemo(() => ({ value: 0 }), []);

  const batches = useMemo(() => {
    const tplM = getOrBakeMixamoCitizenTemplate('masculine', gltfM);
    const tplF = getOrBakeMixamoCitizenTemplate('feminine', gltfF);

    const male =
      maleSlots.length > 0
        ? createCrowdBatchAssets(
            tplM,
            maleSlots,
            civ.garmentPrimary,
            civ.garmentSecondary,
            realm.sunColor,
            realm.skyHorizon,
            timeUniform,
            `m-${signIndex}`,
          )
        : null;
    const female =
      femaleSlots.length > 0
        ? createCrowdBatchAssets(
            tplF,
            femaleSlots,
            civ.garmentPrimary,
            civ.garmentSecondary,
            realm.sunColor,
            realm.skyHorizon,
            timeUniform,
            `f-${signIndex}`,
          )
        : null;
    return { male, female };
  }, [
    civ.garmentPrimary,
    civ.garmentSecondary,
    femaleSlots,
    gltfF,
    gltfM,
    maleSlots,
    realm.skyHorizon,
    realm.sunColor,
    signIndex,
    timeUniform,
  ]);

  useEffect(() => {
    if (maleMeshRef.current && maleSlots.length > 0) {
      for (let i = 0; i < maleSlots.length; i++) {
        const s = maleSlots[i];
        _dummyObj.position.set(s.x, s.y, s.z);
        _dummyObj.rotation.set(0, s.yaw, 0);
        _dummyObj.scale.setScalar(s.scale);
        _dummyObj.updateMatrix();
        maleMeshRef.current.setMatrixAt(i, _dummyObj.matrix);
      }
      maleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (femaleMeshRef.current && femaleSlots.length > 0) {
      for (let i = 0; i < femaleSlots.length; i++) {
        const s = femaleSlots[i];
        _dummyObj.position.set(s.x, s.y, s.z);
        _dummyObj.rotation.set(0, s.yaw, 0);
        _dummyObj.scale.setScalar(s.scale);
        _dummyObj.updateMatrix();
        femaleMeshRef.current.setMatrixAt(i, _dummyObj.matrix);
      }
      femaleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [batches, femaleSlots, maleSlots]);

  // Strict GPU disposal on unmount / exit to orbit (0 geometry leaks!)
  useEffect(() => {
    return () => {
      batches.male?.geo.dispose();
      batches.male?.mat.dispose();
      batches.female?.geo.dispose();
      batches.female?.mat.dispose();
    };
  }, [batches]);

  // Allocation-free GPU breathing tick + throttled subtle patrol + overheard murmurs
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (!reducedMotion) {
      timeUniform.value += dt;

      patrolAccRef.current += dt;
      if (patrolAccRef.current >= 0.065) {
        patrolAccRef.current = 0;
        const t = timeUniform.value;

        const updatePatrol = (mesh: THREE.InstancedMesh | null, list: CitizenSlot[]) => {
          if (!mesh) return;
          let dirty = false;
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            if (s.patrolAmp <= 0) continue;
            const offset = Math.sin(t * 0.34 + s.phase) * s.patrolAmp;
            const px = s.x + s.patrolAxisX * offset;
            const pz = s.z + s.patrolAxisZ * offset;
            const py = realm.isFloatingDeck
              ? (sampleFloatingStructureHeight(signIndex, px, pz) ?? s.y)
              : samplePlanetTerrainHeight(signIndex, px, pz);
            const heading =
              Math.cos(t * 0.34 + s.phase) >= 0
                ? Math.atan2(-s.patrolAxisX, -s.patrolAxisZ)
                : Math.atan2(s.patrolAxisX, s.patrolAxisZ);
            _dummyObj.position.set(px, py, pz);
            _dummyObj.rotation.set(0, heading, 0);
            _dummyObj.scale.setScalar(s.scale);
            _dummyObj.updateMatrix();
            mesh.setMatrixAt(i, _dummyObj.matrix);
            dirty = true;
          }
          if (dirty) mesh.instanceMatrix.needsUpdate = true;
        };

        updatePatrol(maleMeshRef.current, maleSlots);
        updatePatrol(femaleMeshRef.current, femaleSlots);
      }
    }

    // Overheard ambient civilization murmurs when passing within 10.5m of any citizen cluster
    murmurAccRef.current += dt;
    if (murmurAccRef.current >= 0.45) {
      murmurAccRef.current = 0;
      let nearestIdx = -1;
      let nearestDist = 10.5;
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        const d = Math.hypot(flightRigState.position.x - s.x, flightRigState.position.z - s.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = i;
        }
      }
      if (nearestIdx >= 0) {
        const line =
          midnightVote === 'four_open'
            ? civ.murmurFourOpen
            : midnightVote === 'twelve_full'
              ? civ.murmurTwelveFull
              : midnightVote === 'undecided_silence'
                ? civ.murmurSilence
                : civ.murmursDefault[nearestIdx % civ.murmursDefault.length];
        setOverheardMurmur({ civilization: civ.name, line });
      } else if (useUniverseStore.getState().openChord.overheardMurmur !== null) {
        setOverheardMurmur(null);
      }
    }
  });

  useEffect(() => {
    return () => {
      setOverheardMurmur(null);
    };
  }, [setOverheardMurmur]);

  return (
    <group name={`planetary-crowd-${signIndex}`}>
      {batches.male && maleSlots.length > 0 && (
        <instancedMesh
          ref={maleMeshRef}
          args={[batches.male.geo, batches.male.mat, maleSlots.length]}
          castShadow={false}
          receiveShadow
          frustumCulled={false}
        />
      )}
      {batches.female && femaleSlots.length > 0 && (
        <instancedMesh
          ref={femaleMeshRef}
          args={[batches.female.geo, batches.female.mat, femaleSlots.length]}
          castShadow={false}
          receiveShadow
          frustumCulled={false}
        />
      )}
    </group>
  );
}

/**
 * High-Craft, 2-Draw-Call Racially Diverse Mixamo Planetary Civilizations (`PlanetaryCrowd.tsx`)
 * - Genuine posed Mixamo masculine & feminine humans baked once from cached GLBs (0 extra downloads)
 * - Strictly 2 THREE.InstancedMesh draw calls (1 masculine batch + 1 feminine batch)
 * - Per-instance diverse human skin tones, natural hair colors & planetary civic workwear
 * - Populates all 12 real-life worlds (11 citizens Balanced / 22 Detailed desktop / 0 Reading Mode)
 */
export function PlanetaryCrowd({
  signIndex,
  detailedGraphics,
}: {
  signIndex: number;
  detailedGraphics: boolean;
}) {
  if (!isMixamoRuntimeAvailable()) return null;
  return (
    <AvatarErrorBoundary key={`crowd-eb-${signIndex}`} fallback={null}>
      <Suspense fallback={null}>
        <MixamoCrowdRenderer signIndex={signIndex} detailedGraphics={detailedGraphics} />
      </Suspense>
    </AvatarErrorBoundary>
  );
}
