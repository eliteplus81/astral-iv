import { Suspense, useDeferredValue, useEffect, useMemo, useRef } from 'react';
import { createPortal, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { EYE_TONE_OPTIONS, HERITAGE_WEIGHTS, TRIM_COLORS, type AvatarProfile } from './avatarConfig';
import { AvatarErrorBoundary } from './AvatarErrorBoundary';
import { preloadMixamoCharacter } from './mixamoLoader';
import { isMixamoRuntimeAvailable } from './mixamoManifest';
import { MixamoTravelerFigure } from './MixamoAvatar';
import {
  createKinematicsMemory,
  solveHumanKinematics,
  type AvatarEmoteId,
  type HumanPoseInput,
} from './humanKinematics';
import {
  createDrapeMaterial,
  createHagoromoRibbonSim,
  getSharedAvatarGeometries,
  HAGOROMO_FRAGMENT,
  HAGOROMO_VERTEX,
  stepHagoromoRibbon,
} from './sculptedAvatarGeometry';
import {
  ANIME_PART_CONFIGS,
  createSkinnedAnimeMaterial,
  type SkinnedAnimePaletteUniforms,
} from './skinnedAnimeMaterial';
import { getArchetypeByExterior, ZODIAC_SIGNS, type FourSignArchetype } from '../framework/zodiac';
import { PLANETARY_REALMS, samplePlanetTerrainHeight } from '../scene/planetary/planetaryTerrain';
import { useUniverseStore } from '../store/useUniverseStore';

const REALIST_M_GLB_URL = '/models/astral_realist_m.glb';
const REALIST_F_GLB_URL = '/models/astral_realist_f.glb';
const ANIME_M_GLB_URL = '/models/astral_traveler_m.glb';
const ANIME_F_GLB_URL = '/models/astral_traveler.glb';

/** Shared mutable 60fps zero-re-render channel between flight/surface controller & skinned avatars */
export const flightRigState = {
  position: new THREE.Vector3(0, 18, 66),
  velocity: new THREE.Vector3(),
  yaw: 0,
  prevYaw: 0,
  yawVel: 0,
  vertVel: 0,
  pitch: -0.06,
  bankRoll: 0,
  speed: 0,
  forwardSpeed: 0,
  strafeSpeed: 0,
  glideBlend: 0,
  swimPhase: 0,
  walkPhase: 0,
  grounded: false,
  boostAmount: 0,
  focusZoom: 0,
  headingDeg: 0,
  // Interactive expressive gesture & aerial flourish state
  emote: 'none' as AvatarEmoteId,
  emoteTime: 0,
  barrelRoll: 0,
  barrelRollVel: 0,
  gazeYaw: 0,
  gazePitch: 0,
  // Free orbit camera offset relative to avatar heading (0 = chase behind, PI = face front portrait!)
  camOrbitYaw: 0,
  camOrbitPitch: 0.14,
  camDistance: 5.2,
  // Mobile virtual flight inputs
};

export interface FluidPoseInput {
  position: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  forwardSpeed?: number;
  strafeSpeed?: number;
  glide: number;
  boost: number;
  yawVel: number;
  vertVel: number;
  swimPhase: number;
  walkPhase?: number;
  grounded?: boolean;
  emote?: AvatarEmoteId;
  emoteTime?: number;
  barrelRoll?: number;
  gazeYaw?: number;
  gazePitch?: number;
  inAtelier?: boolean;
  scale?: number;
}

export interface NpcPerformanceOptions {
  /** Balanced/mobile LOD: skin-preserving index decimation, hide brow/lash, no shadow pass */
  balancedLod: boolean;
  /** Throttle kinematics to 30Hz beyond this distance (meters) */
  throttleBeyondDist: number;
}

export interface SculptedEtherealFigureProps {
  avatar: AvatarProfile;
  archetype: FourSignArchetype;
  visible?: boolean;
  scale?: number;
  enableRibbons?: boolean;
  phaseOffset?: number;
  npcPerformance?: NpcPerformanceOptions;
  samplePose: (t: number, dt: number) => FluidPoseInput;
}

const _anchorL = new THREE.Vector3();
const _anchorR = new THREE.Vector3();
const _backDir = new THREE.Vector3();
const _rightDir = new THREE.Vector3();
const _upDir = new THREE.Vector3(0, 1, 0);
const _tmpSun = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _npcFrustum = new THREE.Frustum();
const _npcProjScreen = new THREE.Matrix4();
const _npcSphere = new THREE.Sphere(new THREE.Vector3(), 1.35);

/**
 * Skin-preserving spatial-cluster index decimator for Balanced/mobile Hero NPCs.
 * Keeps all vertex/skin/morph attributes untouched while reducing triangle count ~68%
 * (bringing 1 Hero NPC to ~8.3k–13.3k tris across 5–6 draw calls with zero holes or new GLBs).
 */
function buildBalancedNpcGeometry(
  sourceGeo: THREE.BufferGeometry,
  slotKey: string,
  isMale: boolean,
): THREE.BufferGeometry {
  const cloned = sourceGeo.clone();
  const posAttr = cloned.attributes.position as THREE.BufferAttribute | undefined;
  const idxAttr = cloned.index;
  if (!posAttr || !idxAttr || slotKey.endsWith('_eyes')) return cloned;

  const isBody = slotKey.endsWith('_body');
  const vertCount = posAttr.count;
  const rep = new Int32Array(vertCount);
  const cellMap = new Map<string, number>();

  for (let i = 0; i < vertCount; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    // Tighter spatial precision on feminine face/dress/shoulders keeps 2.5m two-shots completely seamless while staying under 28k budget
    const cell = isBody
      ? (y > 0.44 ? 0.009 : isMale ? 0.022 : 0.017)
      : isMale
        ? 0.024
        : 0.017;
    const key = `${Math.round(x / cell)},${Math.round(y / cell)},${Math.round(z / cell)}`;
    let canonical = cellMap.get(key);
    if (canonical === undefined) {
      canonical = i;
      cellMap.set(key, i);
    }
    rep[i] = canonical;
  }

  const srcArr = idxAttr.array;
  const kept: number[] = [];
  for (let t = 0; t < srcArr.length; t += 3) {
    const a = rep[srcArr[t]];
    const b = rep[srcArr[t + 1]];
    const c = rep[srcArr[t + 2]];
    if (a === b || b === c || a === c) continue;
    if (isBody) {
      const y = (posAttr.getY(a) + posAttr.getY(b) + posAttr.getY(c)) / 3;
      const x = Math.abs(posAttr.getX(a) + posAttr.getX(b) + posAttr.getX(c)) / 3;
      if (isMale && y < 0.42 && x < 0.32) continue;
      // Keep feminine neck/shoulders/arms 100% intact; only skip deep bodice skin hidden inside dress
      if (!isMale && y < 0.20 && y > -0.22 && x < 0.14) continue;
      if (!isMale && y < -0.74) continue;
    }
    kept.push(a, b, c);
  }

  const nextIndex = vertCount > 65535 ? new Uint32Array(kept) : new Uint16Array(kept);
  cloned.setIndex(new THREE.BufferAttribute(nextIndex, 1));
  return cloned;
}

const HALO_SHARD_ANGLES = Array.from({ length: 8 }, (_, k) => (k / 8) * Math.PI * 2);

const HAIR_SLOT_KEYS = new Set([
  'hair_flowing',
  'hair_ribbon',
  'hair_swept',
  'hair_bob',
  'hair_seraph',
  'hair_back',
  's_hair_coils',
  's_hair_braids',
  'm_hair_layered',
  'r_m_hair_short',
  'r_m_hair_swept',
  'r_m_hair_coils',
  'r_m_hair_bob',
  'r_m_hair_braids',
  'r_f_hair_long',
  'r_f_hair_swept',
  'r_f_hair_coils',
  'r_f_hair_bob',
  'r_f_hair_braids',
]);

/**
 * Photorealistic 38-Bone Skinned Celestial Traveler
 * - Realist (Default): CC0 MakeHuman/MPFB2 adult anatomy with dermal micro-pore PBR, wet-cornea fibrous eyes,
 *   Marschner dual-lobe hair, matte woven fabric/leather, and calibrated natural human kinematics
 * - Stylized (Optional): CC0 VRoid masculine & feminine rigs
 * - Live world-space lighting adapting to deep space AND all 12 enterable consensus planetary realms
 */
export function SculptedEtherealFigure({
  avatar,
  archetype,
  visible = true,
  scale = 1,
  enableRibbons = true,
  phaseOffset = 0,
  npcPerformance,
  samplePose,
}: SculptedEtherealFigureProps) {
  const isReal = avatar.avatarStyle !== 'anime';
  const isMale = avatar.bodyForm === 'masculine';
  const isNpcBalanced = Boolean(npcPerformance?.balancedLod);
  const npcThrottleDist = npcPerformance?.throttleBeyondDist ?? 0;
  const activeUrl = isReal
    ? isMale
      ? REALIST_M_GLB_URL
      : REALIST_F_GLB_URL
    : isMale
      ? ANIME_M_GLB_URL
      : ANIME_F_GLB_URL;
  const gltf = useGLTF(activeUrl);
  const rootRef = useRef<THREE.Group>(null);
  const haloOuterRef = useRef<THREE.Group>(null);
  const haloInnerRef = useRef<THREE.Mesh>(null);
  const moonRingRef = useRef<THREE.Group>(null);
  const coreStarRef = useRef<THREE.Mesh>(null);
  const kinMemRef = useRef(createKinematicsMemory());
  const throttleAccRef = useRef(0);
  const npcSolvedOnceRef = useRef(false);
  const fullPoseRef = useRef<HumanPoseInput>({
    position: new THREE.Vector3(),
    yaw: 0,
    pitch: 0,
    roll: 0,
    speed: 0,
    forwardSpeed: 0,
    strafeSpeed: 0,
    glide: 0,
    boost: 0,
    yawVel: 0,
    vertVel: 0,
    swimPhase: 0,
    walkPhase: 0,
    grounded: false,
    emote: 'none',
    emoteTime: 0,
    barrelRoll: 0,
    gazeYaw: 0,
    gazePitch: 0,
    inAtelier: false,
    scale: 1,
  });

  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const activeRealm = useUniverseStore((s) => s.activeRealm);
  const geos = useMemo(() => getSharedAvatarGeometries(), []);
  const trimHex = TRIM_COLORS[avatar.trimFinish].hex;
  const extHex = archetype.exterior.visual.secondaryColor;

  const irisHex = useMemo(() => {
    const c = new THREE.Color(extHex);
    c.lerp(new THREE.Color('#FFFFFF'), 0.36);
    return `#${c.getHexString()}`;
  }, [extHex]);

  const eyeHex = useMemo(() => {
    if (avatar.eyeTone === 'aura') return extHex;
    return EYE_TONE_OPTIONS.find((e) => e.id === avatar.eyeTone)?.hex ?? '#2B1810';
  }, [avatar.eyeTone, extHex]);

  const sharedUniforms = useMemo<SkinnedAnimePaletteUniforms>(
    () => ({
      uTime: { value: 0 },
      uSkin: { value: new THREE.Color(avatar.skinTone) },
      uHair: { value: new THREE.Color(avatar.hairColor) },
      uGar1: { value: new THREE.Color(avatar.garmentPrimary) },
      uGar2: { value: new THREE.Color(avatar.garmentSecondary) },
      uTrim: { value: new THREE.Color(trimHex) },
      uExt: { value: new THREE.Color(extHex) },
      uEye: { value: new THREE.Color(eyeHex) },
      uSheen: { value: avatar.skinCelestialSheen },
      uIrid: { value: avatar.iridescence },
      uSunDir: { value: new THREE.Vector3(0.45, 0.55, 0.70).normalize() },
      uSunColor: { value: new THREE.Color('#FFF4E4') },
      uSkyColor: { value: new THREE.Color('#283C5C') },
      uBounceColor: { value: new THREE.Color('#1A2232') },
    }),
    [],
  );

  // Clone active GLB skeleton & bind upgraded PBR materials
  const rig = useMemo(() => {
    const cloned = cloneSkinnedScene(gltf.scene);
    const bones: Record<string, THREE.Object3D> = {};
    const hairMeshes: Record<string, THREE.Object3D> = {};
    const blinkEntries: { inf: number[]; idx: number }[] = [];
    const heritageEntries: { inf: number[]; iA?: number; iB?: number; iC?: number }[] = [];
    const createdMats: THREE.Material[] = [];
    const createdGeos: THREE.BufferGeometry[] = [];
    // Dedicated double-sided skinned depth material so MakeHuman & VRoid SkinnedMeshes cast razor-sharp full-body shadows!
    const skinnedDepthMat = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      side: THREE.DoubleSide,
    });
    createdMats.push(skinnedDepthMat);

    cloned.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) {
        bones[obj.name] = obj;
      }
      const sm = obj as THREE.SkinnedMesh;
      if (sm.isSkinnedMesh) {
        sm.frustumCulled = false;
        const origMat = Array.isArray(sm.material) ? sm.material[0] : sm.material;
        const slotKey = (origMat?.name || sm.name.replace(/^mesh_/, '')) as string;
        const cfg = ANIME_PART_CONFIGS[slotKey];

        // On Balanced NPCs, strip sub-pixel brow/lash draw calls and apply skin-preserving LOD index decimation
        if (isNpcBalanced && (slotKey.endsWith('_brow') || slotKey.endsWith('_lash'))) {
          sm.visible = false;
          return;
        }
        if (isNpcBalanced && sm.geometry) {
          const lodGeo = buildBalancedNpcGeometry(sm.geometry, slotKey, isMale);
          sm.geometry = lodGeo;
          createdGeos.push(lodGeo);
        }

        const casts = isNpcBalanced ? false : (cfg ? !cfg.transparent : true);
        sm.castShadow = casts;
        sm.receiveShadow = !isNpcBalanced;
        if (casts) {
          sm.customDepthMaterial = skinnedDepthMat;
        }
        if (cfg) {
          const tex = (origMat as THREE.MeshStandardMaterial | undefined)?.map ?? null;
          const customMat = createSkinnedAnimeMaterial(tex, cfg, sharedUniforms);
          customMat.shadowSide = THREE.DoubleSide;
          sm.material = customMat;
          sm.renderOrder = cfg.renderOrder;
          createdMats.push(customMat);
        }
        if (HAIR_SLOT_KEYS.has(slotKey)) {
          hairMeshes[slotKey] = sm;
        }
        if (sm.morphTargetInfluences && sm.morphTargetInfluences.length > 0) {
          const dict = sm.morphTargetDictionary;
          if (dict && typeof dict.Blink === 'number') {
            blinkEntries.push({ inf: sm.morphTargetInfluences, idx: dict.Blink });
          } else if (!dict && sm.morphTargetInfluences.length === 1) {
            blinkEntries.push({ inf: sm.morphTargetInfluences, idx: 0 });
          }
          if (dict && (dict.HeritageAfro !== undefined || dict.HeritageAsian !== undefined || dict.HeritageEuro !== undefined)) {
            heritageEntries.push({
              inf: sm.morphTargetInfluences,
              iA: dict.HeritageAfro,
              iB: dict.HeritageAsian,
              iC: dict.HeritageEuro,
            });
          }
        }
      }
    });

    const hipsRestPos = bones.hips ? bones.hips.position.clone() : new THREE.Vector3(0, 0.05, 0);
    return { cloned, bones, hairMeshes, blinkEntries, heritageEntries, createdMats, createdGeos, hipsRestPos };
  }, [gltf.scene, isMale, isNpcBalanced, sharedUniforms]);

  const drapeMats = useMemo(() => {
    const cape = createDrapeMaterial(avatar.garmentPrimary, avatar.garmentSecondary, avatar.iridescence, 0, 0.72);
    const ribbonL = new THREE.ShaderMaterial({
      vertexShader: HAGOROMO_VERTEX,
      fragmentShader: HAGOROMO_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPrimary: { value: new THREE.Color(avatar.garmentSecondary) },
        uSecondary: { value: new THREE.Color(extHex) },
        uTime: { value: 0 },
        uIridescence: { value: avatar.iridescence },
      },
    });
    const ribbonR = new THREE.ShaderMaterial({
      vertexShader: HAGOROMO_VERTEX,
      fragmentShader: HAGOROMO_FRAGMENT,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPrimary: { value: new THREE.Color(avatar.garmentPrimary) },
        uSecondary: { value: new THREE.Color(avatar.garmentSecondary) },
        uTime: { value: 0 },
        uIridescence: { value: avatar.iridescence },
      },
    });
    return { cape, ribbonL, ribbonR };
  }, []);

  const ribbons = useMemo(() => [createHagoromoRibbonSim(), createHagoromoRibbonSim()], []);

  // Sync live Atelier palette, heritage morph weights & hairstyle visibility
  useEffect(() => {
    sharedUniforms.uSkin.value.set(avatar.skinTone);
    sharedUniforms.uHair.value.set(avatar.hairColor);
    sharedUniforms.uGar1.value.set(avatar.garmentPrimary);
    sharedUniforms.uGar2.value.set(avatar.garmentSecondary);
    sharedUniforms.uTrim.value.set(trimHex);
    sharedUniforms.uExt.value.set(extHex);
    sharedUniforms.uEye.value.set(eyeHex);
    sharedUniforms.uSheen.value = avatar.skinCelestialSheen;
    sharedUniforms.uIrid.value = avatar.iridescence;

    const [wA, wB, wC] = HERITAGE_WEIGHTS[avatar.heritage ?? 'global'] ?? [0, 0, 0];
    for (let i = 0; i < rig.heritageEntries.length; i++) {
      const e = rig.heritageEntries[i];
      if (e.iA !== undefined) e.inf[e.iA] = wA;
      if (e.iB !== undefined) e.inf[e.iB] = wB;
      if (e.iC !== undefined) e.inf[e.iC] = wC;
    }

    (drapeMats.cape.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentPrimary);
    (drapeMats.cape.uniforms.uSecondary.value as THREE.Color).set(avatar.garmentSecondary);
    drapeMats.cape.uniforms.uIridescence.value = avatar.iridescence;
    drapeMats.cape.uniforms.uAlphaMult.value = avatar.garmentStyle === 'cloak' ? 0.72 : 0.48;

    (drapeMats.ribbonL.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentSecondary);
    (drapeMats.ribbonL.uniforms.uSecondary.value as THREE.Color).set(extHex);
    drapeMats.ribbonL.uniforms.uIridescence.value = avatar.iridescence;
    (drapeMats.ribbonR.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentPrimary);
    (drapeMats.ribbonR.uniforms.uSecondary.value as THREE.Color).set(avatar.garmentSecondary);
    drapeMats.ribbonR.uniforms.uIridescence.value = avatar.iridescence;

    const hs = avatar.hairStyle;
    if (rig.hairMeshes.r_m_hair_short) rig.hairMeshes.r_m_hair_short.visible = hs === 'flowing';
    if (rig.hairMeshes.r_m_hair_swept) rig.hairMeshes.r_m_hair_swept.visible = hs === 'swept';
    if (rig.hairMeshes.r_m_hair_coils) rig.hairMeshes.r_m_hair_coils.visible = hs === 'coils';
    if (rig.hairMeshes.r_m_hair_bob) rig.hairMeshes.r_m_hair_bob.visible = hs === 'bob';
    if (rig.hairMeshes.r_m_hair_braids) rig.hairMeshes.r_m_hair_braids.visible = hs === 'braids';
    if (rig.hairMeshes.r_f_hair_long) rig.hairMeshes.r_f_hair_long.visible = hs === 'flowing';
    if (rig.hairMeshes.r_f_hair_swept) rig.hairMeshes.r_f_hair_swept.visible = hs === 'swept';
    if (rig.hairMeshes.r_f_hair_coils) rig.hairMeshes.r_f_hair_coils.visible = hs === 'coils';
    if (rig.hairMeshes.r_f_hair_bob) rig.hairMeshes.r_f_hair_bob.visible = hs === 'bob';
    if (rig.hairMeshes.r_f_hair_braids) rig.hairMeshes.r_f_hair_braids.visible = hs === 'braids';

    if (rig.hairMeshes.m_hair_layered) rig.hairMeshes.m_hair_layered.visible = hs === 'flowing';
    if (rig.hairMeshes.hair_flowing) rig.hairMeshes.hair_flowing.visible = hs === 'flowing';
    if (rig.hairMeshes.hair_ribbon) rig.hairMeshes.hair_ribbon.visible = hs === 'flowing';
    if (rig.hairMeshes.hair_swept) rig.hairMeshes.hair_swept.visible = hs === 'swept';
    if (rig.hairMeshes.hair_bob) rig.hairMeshes.hair_bob.visible = hs === 'bob';
    if (rig.hairMeshes.hair_seraph) rig.hairMeshes.hair_seraph.visible = false;
    if (rig.hairMeshes.s_hair_coils) rig.hairMeshes.s_hair_coils.visible = hs === 'coils';
    if (rig.hairMeshes.s_hair_braids) rig.hairMeshes.s_hair_braids.visible = hs === 'braids';
    if (rig.hairMeshes.hair_back) rig.hairMeshes.hair_back.visible = hs !== 'coils' && hs !== 'braids';
  }, [
    avatar.avatarStyle,
    avatar.bodyForm,
    avatar.heritage,
    avatar.eyeTone,
    avatar.skinTone,
    avatar.skinCelestialSheen,
    avatar.hairStyle,
    avatar.hairColor,
    avatar.garmentStyle,
    avatar.garmentPrimary,
    avatar.garmentSecondary,
    avatar.iridescence,
    trimHex,
    extHex,
    eyeHex,
    sharedUniforms,
    drapeMats,
    rig,
  ]);

  useEffect(() => {
    kinMemRef.current = createKinematicsMemory();
    npcSolvedOnceRef.current = false;
    return () => {
      rig.createdMats.forEach((m) => m.dispose());
      rig.createdGeos.forEach((g) => g.dispose());
    };
  }, [rig]);

  useEffect(() => {
    return () => {
      drapeMats.cape.dispose();
      drapeMats.ribbonL.dispose();
      drapeMats.ribbonR.dispose();
      ribbons.forEach((r) => r.geo.dispose());
    };
  }, [drapeMats, ribbons]);

  const showRibbons = enableRibbons && Boolean(avatar.showRibbons);
  const showOrbitMoons = Boolean(avatar.showOrbitMoons);

  useFrame((state, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const motion = reducedMotion ? 0.35 : 1.0;
    const t = state.clock.elapsedTime * motion + phaseOffset;
    const rawPose = samplePose(t, dt);
    const s = rawPose.scale ?? scale;

    // Normalize into full HumanPoseInput
    const fp = fullPoseRef.current;
    fp.position.copy(rawPose.position);
    fp.yaw = rawPose.yaw;
    fp.pitch = rawPose.pitch;
    fp.roll = rawPose.roll;
    fp.speed = rawPose.speed;
    fp.forwardSpeed = rawPose.forwardSpeed ?? rawPose.speed;
    fp.strafeSpeed = rawPose.strafeSpeed ?? 0;
    fp.glide = rawPose.glide;
    fp.boost = rawPose.boost;
    fp.yawVel = rawPose.yawVel;
    fp.vertVel = rawPose.vertVel;
    fp.swimPhase = rawPose.swimPhase;
    fp.walkPhase = rawPose.walkPhase ?? 0;
    fp.grounded = rawPose.grounded ?? false;
    fp.emote = rawPose.emote ?? 'none';
    fp.emoteTime = rawPose.emoteTime ?? 0;
    fp.barrelRoll = rawPose.barrelRoll ?? 0;
    fp.gazeYaw = rawPose.gazeYaw ?? 0;
    fp.gazePitch = rawPose.gazePitch ?? 0;
    fp.inAtelier = rawPose.inAtelier ?? false;
    fp.scale = s;

    // NPC Performance Contract: pause kinematics outside view frustum & throttle to 30Hz beyond 18m
    if (npcThrottleDist > 0 && npcSolvedOnceRef.current) {
      _npcProjScreen.multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse);
      _npcFrustum.setFromProjectionMatrix(_npcProjScreen);
      _npcSphere.center.copy(fp.position);
      if (!_npcFrustum.intersectsSphere(_npcSphere)) {
        return;
      }
      const distSq = state.camera.position.distanceToSquared(fp.position);
      if (distSq > npcThrottleDist * npcThrottleDist) {
        throttleAccRef.current += dt;
        if (throttleAccRef.current < 1 / 30) return;
        const steppedDt = Math.min(throttleAccRef.current, 0.05);
        throttleAccRef.current = 0;
        solveHumanKinematics({
          mem: kinMemRef.current,
          bones: rig.bones,
          hipsRestPos: rig.hipsRestPos,
          rootObj: rootRef.current,
          blinkEntries: rig.blinkEntries,
          pose: fp,
          isReal,
          isMale,
          t,
          dt: steppedDt,
          scale: s,
        });
        sharedUniforms.uTime.value = t;
        return;
      }
    }
    npcSolvedOnceRef.current = true;

    // Solve smooth spring-damped natural human kinematics
    solveHumanKinematics({
      mem: kinMemRef.current,
      bones: rig.bones,
      hipsRestPos: rig.hipsRestPos,
      rootObj: rootRef.current,
      blinkEntries: rig.blinkEntries,
      pose: fp,
      isReal,
      isMale,
      t,
      dt,
      scale: s,
    });

    // Live world-space lighting adaptation (space solar key + nearest planet bounce OR actual planetary sky lighting!)
    if (activeRealm.kind === 'planet') {
      const realm = PLANETARY_REALMS[activeRealm.signIndex] ?? PLANETARY_REALMS[0];
      const el = realm.sunElevation;
      const az = realm.sunAzimuth;
      // Match PlanetaryRealm's exact shadow-casting directional key light so sunlit highlights align 1:1 with cast shadows!
      const sx = Math.cos(el) * Math.sin(az);
      const sy = Math.sin(el);
      const sz = -Math.cos(el) * Math.cos(az);
      _tmpSun.set(sx * 1.15, Math.max(0.38, sy + 0.08), sz * 0.28 + 0.52).normalize();
      sharedUniforms.uSunDir.value.copy(_tmpSun);
      _tmpColor.set(realm.sunColor).lerp(new THREE.Color('#FFF8EE'), 0.32);
      sharedUniforms.uSunColor.value.copy(_tmpColor);
      _tmpColor.set(realm.skyHorizon).lerp(new THREE.Color('#DCE8F8'), 0.24);
      sharedUniforms.uSkyColor.value.copy(_tmpColor);
      _tmpColor.set(realm.terrainColorMid).lerp(new THREE.Color(realm.ambientTint), 0.45);
      sharedUniforms.uBounceColor.value.copy(_tmpColor);
    } else {
      // Direction toward Central Star (0,0,0), blended gently upward so face & shoulders catch warm cinema key light
      _tmpSun.copy(fp.position).negate();
      if (_tmpSun.lengthSq() < 1) _tmpSun.set(0.4, 0.6, 0.7);
      _tmpSun.normalize();
      _tmpSun.y = Math.max(0.28, _tmpSun.y + 0.34);
      _tmpSun.normalize();
      sharedUniforms.uSunDir.value.copy(_tmpSun);
      sharedUniforms.uSunColor.value.set('#FFF4E4');
      sharedUniforms.uSkyColor.value.set('#2A3E5E');
      const nearIdx = useUniverseStore.getState().nearbyPlanetIndex ?? useUniverseStore.getState().journeyStationIndex;
      const nearSign = ZODIAC_SIGNS[nearIdx];
      _tmpColor.set(nearSign.visual.rimColor).multiplyScalar(0.38);
      sharedUniforms.uBounceColor.value.copy(_tmpColor);
    }

    // Optional celestial ornament animations
    if (haloOuterRef.current) haloOuterRef.current.rotation.z = t * 0.22;
    if (haloInnerRef.current) haloInnerRef.current.rotation.set(Math.sin(t * 0.5) * 0.35, 0.42, -t * 0.4);
    if (moonRingRef.current) moonRingRef.current.rotation.y = t * 0.72;
    if (coreStarRef.current) {
      coreStarRef.current.rotation.z = t * 0.78;
      const p = 1 + Math.sin(t * 2.8) * 0.12;
      coreStarRef.current.scale.set(0.78 * p, 1.2 * p, 0.78 * p);
    }

    sharedUniforms.uTime.value = t;
    const effSpd = fp.inAtelier ? 3.2 : Math.max(1.8, fp.speed);
    const effBank = fp.inAtelier ? Math.sin(t * 1.1) * 0.15 : fp.roll * 1.25 - fp.yawVel * 0.40;
    const effVert = fp.inAtelier ? 0 : THREE.MathUtils.clamp(fp.vertVel * 0.08, -1.5, 1.5);
    drapeMats.cape.uniforms.uTime.value = t;
    drapeMats.cape.uniforms.uSpeed.value = effSpd;
    drapeMats.cape.uniforms.uBank.value = effBank;
    drapeMats.cape.uniforms.uVert.value = effVert;
    drapeMats.ribbonL.uniforms.uTime.value = t;
    drapeMats.ribbonR.uniforms.uTime.value = t + 1.2;

    if (showRibbons) {
      _backDir.set(Math.sin(fp.yaw), 0.14 * (1 - fp.glide), Math.cos(fp.yaw)).normalize();
      _rightDir.set(Math.cos(fp.yaw), 0, -Math.sin(fp.yaw));
      const yOff = (fp.inAtelier ? 0.44 : 0.40 * (1 - fp.glide * 0.42)) * s;
      const sideOff = (fp.inAtelier ? 0.24 : 0.21) * s;
      const backOff = (fp.inAtelier ? 0.16 : 0.12) * s;
      _anchorL.copy(fp.position).addScaledVector(_rightDir, -sideOff).addScaledVector(_backDir, backOff);
      _anchorL.y += yOff;
      _anchorR.copy(fp.position).addScaledVector(_rightDir, sideOff).addScaledVector(_backDir, backOff);
      _anchorR.y += yOff;
      const ribSpd = fp.inAtelier ? 4.8 : fp.speed;
      stepHagoromoRibbon(ribbons[0], _anchorL, _backDir, _rightDir, _upDir, -1, t, dt, ribSpd, s);
      stepHagoromoRibbon(ribbons[1], _anchorR, _backDir, _rightDir, _upDir, 1, t + 1.2, dt, ribSpd, s);
    }
  });

  const headBone = rig.bones.head;
  const chestBone = rig.bones.chest;
  const upperChestBone = rig.bones.upperChest;
  const showCloak = avatar.garmentStyle === 'mantle' || avatar.garmentStyle === 'cloak';
  const isCloak = avatar.garmentStyle === 'cloak';
  const starY = isReal ? (isMale ? 0.168 : 0.145) : isMale ? 0.044 : 0.008;
  const starZ = isReal ? (isMale ? -0.198 : -0.180) : isMale ? -0.148 : -0.156;
  const crownLift = isReal ? (isMale ? -0.080 : -0.086) : isMale ? 0.024 : 0.0;
  const moonY = isReal ? 0.165 : 0.085;
  const cloakY = isReal
    ? isCloak
      ? isMale
        ? -0.60
        : -0.62
      : isMale
        ? -0.51
        : -0.53
    : isCloak
      ? isMale
        ? -0.80
        : -0.83
      : isMale
        ? -0.71
        : -0.74;
  const cloakZ = isReal ? 0.125 : isMale ? 0.148 : 0.135;

  return (
    <>
      {showRibbons && visible && (
        <>
          <mesh geometry={ribbons[0].geo} material={drapeMats.ribbonL} frustumCulled={false} />
          <mesh geometry={ribbons[1].geo} material={drapeMats.ribbonR} frustumCulled={false} />
        </>
      )}

      <group ref={rootRef} visible={visible}>
        <primitive object={rig.cloned} />

        {/* Optional Cloak & subtle chest broach mounted to upperChest bone */}
        {upperChestBone &&
          (showCloak || showOrbitMoons) &&
          createPortal(
            <group>
              {showOrbitMoons && (
                <mesh ref={coreStarRef} position={[0, starY, starZ]}>
                  <octahedronGeometry args={[0.02, 0]} />
                  <meshStandardMaterial
                    color={trimHex}
                    emissive={archetype.core.visual.secondaryColor}
                    emissiveIntensity={0.65}
                    metalness={0.85}
                    roughness={0.22}
                  />
                </mesh>
              )}
              {showCloak && (
                <mesh
                  geometry={isCloak ? geos.capeCloak : geos.capeTunic}
                  material={drapeMats.cape}
                  position={[0, cloakY, cloakZ]}
                />
              )}
            </group>,
            upperChestBone,
          )}

        {/* Optional Twin ±90° Orbiting Internal Moons (OFF by default in Realist mode!) */}
        {chestBone &&
          showOrbitMoons &&
          createPortal(
            <group ref={moonRingRef} position={[0, moonY, 0]} rotation={[0.34, 0, -0.22]}>
              <mesh rotation={[Math.PI * 0.5, 0, 0]}>
                <torusGeometry args={[0.64, 0.0032, 8, 64]} />
                <meshBasicMaterial
                  color="#F0FFF9"
                  transparent
                  opacity={0.22}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0.64, 0, 0]}>
                <sphereGeometry args={[0.032, 16, 16]} />
                <meshBasicMaterial color={archetype.internals[0].visual.secondaryColor} toneMapped={false} />
              </mesh>
              <mesh position={[-0.64, 0, 0]}>
                <sphereGeometry args={[0.032, 16, 16]} />
                <meshBasicMaterial color={archetype.internals[1].visual.secondaryColor} toneMapped={false} />
              </mesh>
            </group>,
            chestBone,
          )}

        {/* Optional Astrolabe Halo / Crescent / Star Prism (OFF by default when crownStyle === 'none') */}
        {headBone &&
          avatar.crownStyle !== 'none' &&
          createPortal(
            <group>
              {avatar.crownStyle === 'halo' && (
                <group ref={haloOuterRef} position={[0, 0.295 + crownLift, 0.055]} rotation={[Math.PI * 0.44, 0, 0]}>
                  <mesh>
                    <torusGeometry args={[0.245, 0.0036, 8, 72]} />
                    <meshStandardMaterial color={trimHex} metalness={0.92} roughness={0.18} />
                  </mesh>
                  <mesh ref={haloInnerRef} position={[0, 0, 0.012]}>
                    <torusGeometry args={[0.194, 0.0022, 8, 64]} />
                    <meshStandardMaterial color={trimHex} metalness={0.92} roughness={0.2} />
                  </mesh>
                  {HALO_SHARD_ANGLES.map((a, k) => {
                    const sz = k % 2 === 0 ? 0.014 : 0.009;
                    return (
                      <mesh
                        key={k}
                        position={[Math.cos(a) * 0.245, Math.sin(a) * 0.245, 0]}
                        rotation={[0, 0, a]}
                        scale={[sz * 0.6, sz, sz * 0.6]}
                      >
                        <octahedronGeometry args={[1, 0]} />
                        <meshBasicMaterial color={irisHex} toneMapped={false} />
                      </mesh>
                    );
                  })}
                </group>
              )}
              {avatar.crownStyle === 'crescent' && (
                <group>
                  <mesh position={[0, 0.282 + crownLift, -0.025]} rotation={[0.2, 0, Math.PI * 0.18]}>
                    <torusGeometry args={[0.132, 0.0055, 8, 36, Math.PI * 1.28]} />
                    <meshStandardMaterial color={trimHex} metalness={0.92} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.346 + crownLift, -0.025]}>
                    <octahedronGeometry args={[0.012, 0]} />
                    <meshBasicMaterial color={irisHex} toneMapped={false} />
                  </mesh>
                </group>
              )}
              {avatar.crownStyle === 'prism' && (
                <group position={[0, 0.338 + crownLift, 0]}>
                  <mesh scale={[0.028, 0.052, 0.028]}>
                    <octahedronGeometry args={[1, 0]} />
                    <meshBasicMaterial color={extHex} toneMapped={false} />
                  </mesh>
                  <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={0.32}>
                    <torusGeometry args={[0.194, 0.0026, 8, 48]} />
                    <meshStandardMaterial color={trimHex} metalness={0.92} roughness={0.18} />
                  </mesh>
                </group>
              )}
            </group>,
            headBone,
          )}
      </group>
    </>
  );
}

/**
 * Primary Player Photorealistic 3D Avatar + Subtle High-Speed Slipstream Micro-Sparks
 */
export function EtherealAvatar() {
  const trailRef = useRef<THREE.Points>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const avatar = useUniverseStore((s) => s.avatar);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const cameraMode = useUniverseStore((s) => s.cameraMode);
  const activeRealm = useUniverseStore((s) => s.activeRealm);

  const archetype = useMemo(
    () => getArchetypeByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );

  // Soft radial contact shadow disc that anchors the Traveler's feet on every planetary terrain, ramp, or sky bridge
  const contactShadow = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
      grad.addColorStop(0.0, 'rgba(4, 6, 12, 0.72)');
      grad.addColorStop(0.45, 'rgba(4, 6, 12, 0.38)');
      grad.addColorStop(1.0, 'rgba(4, 6, 12, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(0.95, 0.95);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    return { geo, mat, tex };
  }, []);

  // Ultra-fine crisp micro-starlight slipstream (ONLY visible when boosting/gliding fast — NO giant cotton balls!)
  const trailData = useMemo(() => {
    const count = 40;
    const positions = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const sprCanvas = document.createElement('canvas');
    sprCanvas.width = 64;
    sprCanvas.height = 64;
    const sctx = sprCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 28);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.22, 'rgba(235,246,255,0.55)');
      grad.addColorStop(1, 'rgba(180,220,255,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }
    const sprTex = new THREE.CanvasTexture(sprCanvas);
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color('#DCEEFF'),
      map: sprTex,
      size: 0.11,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { geo, mat, sprTex, positions, count };
  }, []);

  useEffect(() => {
    trailData.mat.color.set(archetype.exterior.visual.accentColor);
  }, [archetype.exterior.visual.accentColor, trailData.mat]);

  useEffect(() => {
    return () => {
      trailData.geo.dispose();
      trailData.mat.dispose();
      trailData.sprTex.dispose();
      contactShadow.geo.dispose();
      contactShadow.mat.dispose();
      contactShadow.tex.dispose();
    };
  }, [contactShadow, trailData]);

  useFrame((state) => {
    if (shadowRef.current) {
      if (activeRealm.kind === 'planet') {
        const feetY = flightRigState.position.y - 0.92;
        const gY = samplePlanetTerrainHeight(
          activeRealm.signIndex,
          flightRigState.position.x,
          flightRigState.position.z,
          feetY,
        );
        const alt = Math.max(0, feetY - gY);
        const showShadow = gY > -10 && alt < 6.5;
        shadowRef.current.visible = showShadow;
        if (showShadow) {
          shadowRef.current.position.set(flightRigState.position.x, gY + 0.032, flightRigState.position.z);
          const s = 1.0 + alt * 0.14;
          shadowRef.current.scale.set(s, 1, s);
          // Subtle tight boot-sole ambient occlusion complementing the real directional shadow map
          contactShadow.mat.opacity = 0.28 * Math.exp(-alt * 0.65);
        }
      } else {
        shadowRef.current.visible = false;
      }
    }
    if (!trailRef.current) return;
    const t = state.clock.elapsedTime;
    const arr = trailData.positions;
    for (let i = trailData.count - 1; i > 0; i--) {
      arr[i * 3] = arr[(i - 1) * 3];
      arr[i * 3 + 1] = arr[(i - 1) * 3 + 1];
      arr[i * 3 + 2] = arr[(i - 1) * 3 + 2];
    }
    arr[0] = flightRigState.position.x + Math.sin(t * 7.2) * 0.16;
    arr[1] = flightRigState.position.y + 0.05 + Math.cos(t * 5.8) * 0.12;
    arr[2] = flightRigState.position.z + Math.cos(t * 7.2) * 0.16;
    (trailData.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    const showTrail = (cameraMode === 'flight' || activeRealm.kind === 'planet') && !flightRigState.grounded;
    const fastFactor = Math.max(0, (flightRigState.glideBlend - 0.35) / 0.65) + flightRigState.boostAmount * 0.65;
    trailData.mat.opacity = showTrail ? Math.min(0.45, fastFactor * 0.32) : 0.0;
  });

  const visible = cameraMode === 'flight' || cameraMode === 'atelier' || activeRealm.kind === 'planet';
  const poseBuf = useMemo<FluidPoseInput>(
    () => ({
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      roll: 0,
      speed: 0,
      forwardSpeed: 0,
      strafeSpeed: 0,
      glide: 0,
      boost: 0,
      yawVel: 0,
      vertVel: 0,
      swimPhase: 0,
      walkPhase: 0,
      grounded: false,
      emote: 'none',
      emoteTime: 0,
      barrelRoll: 0,
      gazeYaw: 0,
      gazePitch: 0,
      inAtelier: false,
    }),
    [],
  );

  const samplePlayerPose = useMemo(
    () => (t: number) => {
      poseBuf.position.copy(flightRigState.position);
      poseBuf.yaw = cameraMode === 'atelier' ? flightRigState.yaw + t * 0.25 : flightRigState.yaw;
      poseBuf.pitch = flightRigState.pitch;
      poseBuf.roll = flightRigState.bankRoll;
      poseBuf.speed = flightRigState.speed;
      poseBuf.forwardSpeed = flightRigState.forwardSpeed;
      poseBuf.strafeSpeed = flightRigState.strafeSpeed;
      poseBuf.glide = flightRigState.glideBlend;
      poseBuf.boost = flightRigState.boostAmount;
      poseBuf.yawVel = flightRigState.yawVel;
      poseBuf.vertVel = flightRigState.vertVel;
      poseBuf.swimPhase = flightRigState.swimPhase;
      poseBuf.walkPhase = flightRigState.walkPhase;
      poseBuf.grounded = flightRigState.grounded;
      poseBuf.emote = flightRigState.emote;
      poseBuf.emoteTime = flightRigState.emoteTime;
      poseBuf.barrelRoll = flightRigState.barrelRoll;
      poseBuf.gazeYaw = flightRigState.gazeYaw;
      poseBuf.gazePitch = flightRigState.gazePitch;
      poseBuf.inAtelier = cameraMode === 'atelier';
      return poseBuf;
    },
    [cameraMode, poseBuf],
  );

  const useMixamo = avatar.avatarStyle === 'mixamo' && isMixamoRuntimeAvailable();
  const deferredBodyForm = useDeferredValue(avatar.bodyForm);
  const deferredMixamoAvatar = useMemo(
    () => (deferredBodyForm === avatar.bodyForm ? avatar : { ...avatar, bodyForm: deferredBodyForm }),
    [avatar, deferredBodyForm],
  );

  useEffect(() => {
    if (useMixamo) {
      preloadMixamoCharacter(avatar.bodyForm);
      if (cameraMode === 'atelier') {
        preloadMixamoCharacter(avatar.bodyForm === 'masculine' ? 'feminine' : 'masculine');
      }
    }
  }, [useMixamo, avatar.bodyForm, cameraMode]);

  const sculptedFallback = (
    <SculptedEtherealFigure
      avatar={avatar.avatarStyle === 'mixamo' ? { ...avatar, avatarStyle: 'realist' } : avatar}
      archetype={archetype}
      visible={visible}
      enableRibbons
      samplePose={samplePlayerPose}
    />
  );

  return (
    <>
      <points ref={trailRef} geometry={trailData.geo} material={trailData.mat} frustumCulled={false} />
      <mesh
        ref={shadowRef}
        geometry={contactShadow.geo}
        material={contactShadow.mat}
        visible={false}
        renderOrder={2}
      />
      <Suspense fallback={null}>
        {useMixamo ? (
          <AvatarErrorBoundary
            key={`${avatar.avatarStyle}:${deferredBodyForm}`}
            fallback={sculptedFallback}
          >
            <MixamoTravelerFigure
              avatar={deferredMixamoAvatar}
              archetype={archetype}
              visible={visible}
              enableRibbons
              samplePose={samplePlayerPose}
            />
          </AvatarErrorBoundary>
        ) : (
          sculptedFallback
        )}
      </Suspense>
    </>
  );
}
