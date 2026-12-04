import { useEffect, useMemo, useRef } from 'react';
import { createPortal, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { EYE_TONE_OPTIONS, HERITAGE_WEIGHTS, TRIM_COLORS, type AvatarProfile } from './avatarConfig';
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
import { getArchetypeByExterior, type FourSignArchetype } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';

const REALIST_M_GLB_URL = '/models/astral_realist_m.glb';
const REALIST_F_GLB_URL = '/models/astral_realist_f.glb';
const ANIME_M_GLB_URL = '/models/astral_traveler_m.glb';
const ANIME_F_GLB_URL = '/models/astral_traveler.glb';

/** Shared mutable flight state (60fps zero-re-render channel between TPS flight & skinned avatar) */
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
  glideBlend: 0,
  swimPhase: 0,
  boostAmount: 0,
  focusZoom: 0,
  headingDeg: 0,
  // Mobile virtual flight inputs
  stickX: 0,
  stickY: 0,
  touchAscend: 0,
  touchBoost: false,
};

export interface FluidPoseInput {
  position: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  glide: number;
  boost: number;
  yawVel: number;
  vertVel: number;
  swimPhase: number;
  inAtelier?: boolean;
  scale?: number;
}

export interface SculptedEtherealFigureProps {
  avatar: AvatarProfile;
  archetype: FourSignArchetype;
  visible?: boolean;
  scale?: number;
  enableRibbons?: boolean;
  phaseOffset?: number;
  samplePose: (t: number, dt: number) => FluidPoseInput;
}

const _anchorL = new THREE.Vector3();
const _anchorR = new THREE.Vector3();
const _backDir = new THREE.Vector3();
const _rightDir = new THREE.Vector3();
const _upDir = new THREE.Vector3(0, 1, 0);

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

function setBoneRot(bone: THREE.Object3D | undefined, rx: number, ry: number, rz: number) {
  if (!bone) return;
  bone.rotation.set(rx, ry, rz, 'ZYX');
}

/**
 * High-Poly Quad-Form 38-Bone Skinned Celestial Traveler
 * - Celestial Realist (Default): 100% CC0 MakeHuman / MPFB2 adult sculpted anatomy (Masculine & Feminine) with 5 diverse hairstyles & timeless celestial couture
 * - Stylized Anime (Optional): 100% CC0 VRoid Masculine & Feminine rigs
 * - Live Four-Sign celestial layers mounted directly on animated bones (Core Star, ±90° Internal Moons, Crowns, Cloak, Hagoromo Ribbons)
 */
export function SculptedEtherealFigure({
  avatar,
  archetype,
  visible = true,
  scale = 1,
  enableRibbons = true,
  phaseOffset = 0,
  samplePose,
}: SculptedEtherealFigureProps) {
  const isReal = avatar.avatarStyle !== 'anime';
  const isMale = avatar.bodyForm === 'masculine';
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

  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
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
    }),
    [],
  );

  // Clone active GLB skeleton & replace materials with our Celestial Realist + Studio Stylized PBR ShaderMaterials
  const rig = useMemo(() => {
    const cloned = cloneSkinnedScene(gltf.scene);
    const bones: Record<string, THREE.Object3D> = {};
    const hairMeshes: Record<string, THREE.Object3D> = {};
    const blinkEntries: { inf: number[]; idx: number }[] = [];
    const heritageEntries: { inf: number[]; iA?: number; iB?: number; iC?: number }[] = [];
    const createdMats: THREE.ShaderMaterial[] = [];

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
        if (cfg) {
          const tex = (origMat as THREE.MeshStandardMaterial | undefined)?.map ?? null;
          const customMat = createSkinnedAnimeMaterial(tex, cfg, sharedUniforms);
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
    return { cloned, bones, hairMeshes, blinkEntries, heritageEntries, createdMats, hipsRestPos };
  }, [gltf.scene, sharedUniforms]);

  const drapeMats = useMemo(() => {
    const cape = createDrapeMaterial(avatar.garmentPrimary, avatar.garmentSecondary, avatar.iridescence, 0, 0.78);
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

  // Sync live Atelier palette, facial heritage morph weights, hairstyle visibility & garment cloak opacity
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
    drapeMats.cape.uniforms.uAlphaMult.value = avatar.garmentStyle === 'cloak' ? 0.78 : 0.54;

    (drapeMats.ribbonL.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentSecondary);
    (drapeMats.ribbonL.uniforms.uSecondary.value as THREE.Color).set(extHex);
    drapeMats.ribbonL.uniforms.uIridescence.value = avatar.iridescence;
    (drapeMats.ribbonR.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentPrimary);
    (drapeMats.ribbonR.uniforms.uSecondary.value as THREE.Color).set(avatar.garmentSecondary);
    drapeMats.ribbonR.uniforms.uIridescence.value = avatar.iridescence;

    const hs = avatar.hairStyle;
    // Celestial Realist hair slots (5 diverse hairstyles on BOTH Masculine & Feminine)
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
    // Stylized hair slots (now including genuine CC0 Natural Coils & Crown Braid on BOTH Masculine & Feminine!)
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
    return () => {
      rig.createdMats.forEach((m) => m.dispose());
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

  useFrame((state, delta) => {
    if (!visible) return;
    const dt = Math.min(delta, 0.05);
    const motion = reducedMotion ? 0.35 : 1.0;
    const t = state.clock.elapsedTime * motion + phaseOffset;
    const pose = samplePose(t, dt);
    const glide = pose.inAtelier ? 0 : pose.glide;
    const boost = pose.inAtelier ? 0 : pose.boost;
    const yawVel = pose.inAtelier ? 0 : pose.yawVel;
    const vertVel = pose.inAtelier ? 0 : pose.vertVel;
    const bank = pose.inAtelier ? 0 : pose.roll;
    const phase = pose.swimPhase;
    const breath = Math.sin(t * 2.15);
    const s = pose.scale ?? scale;
    const b = rig.bones;

    // 1. Root transform
    if (rootRef.current) {
      rootRef.current.position.copy(pose.position);
      rootRef.current.scale.setScalar(s);
      rootRef.current.rotation.order = 'YXZ';
      rootRef.current.rotation.y = pose.yaw;
      const flightLean = -(0.04 + glide * 0.56 + boost * 0.16);
      rootRef.current.rotation.x = pose.inAtelier ? -0.025 : pose.pitch * 0.36 + flightLean;
      rootRef.current.rotation.z = pose.inAtelier
        ? (isMale ? 0.015 : 0.035) + Math.sin(t * 0.85) * (isMale ? 0.014 : 0.025)
        : THREE.MathUtils.clamp(bank - yawVel * 0.16 + (1 - glide) * (isMale ? 0.015 : 0.03), -0.52, 0.52);
    }

    // 2. Quad-Form 38-Bone Fluid Animation (1:1 parity with standalone HTML + MakeHuman A-pose calibration)
    const bobX = Math.sin(t * 0.82) * (isMale ? 0.022 : 0.028) * (1 - glide * 0.65);
    const bobY = Math.sin(t * 1.55) * (isMale ? 0.058 : 0.068) * (1 - glide * 0.42) + Math.sin(phase) * 0.024 * glide;
    const bobZ = Math.cos(t * 0.82) * 0.018 * (1 - glide * 0.65);
    const hipYaw = ((isMale ? -0.10 : -0.14) + Math.sin(t * 0.88) * (isMale ? 0.038 : 0.055)) * (1 - glide * 0.85);
    const hipRoll =
      ((isMale ? 0.028 : 0.068) + Math.sin(t * 1.12) * (isMale ? 0.018 : 0.030)) * (1 - glide * 0.78) +
      Math.sin(phase) * (isMale ? 0.024 : 0.032) * glide;
    if (b.hips) {
      b.hips.position.set(rig.hipsRestPos.x + bobX, rig.hipsRestPos.y + bobY, rig.hipsRestPos.z + bobZ);
      setBoneRot(b.hips, (isMale ? 0.025 : 0.04) * (1 - glide), hipYaw, hipRoll);
    }

    const archX =
      (isMale ? 0.035 : 0.05) + breath * 0.024 + glide * 0.48 + boost * 0.16 - THREE.MathUtils.clamp(vertVel * 0.015, -0.18, 0.18);
    const twistY =
      ((isMale ? 0.10 : 0.14) + Math.sin(t * 0.88 - 0.62) * (isMale ? 0.042 : 0.060)) * (1 - glide * 0.80) +
      THREE.MathUtils.clamp(yawVel * 0.22, -0.24, 0.24);
    const rollZ = -hipRoll * 0.76 + THREE.MathUtils.clamp(-yawVel * 0.14, -0.18, 0.18);
    setBoneRot(b.spine, archX * 0.30, twistY * 0.30, rollZ * 0.30);
    setBoneRot(b.chest, archX * 0.38, twistY * 0.38, rollZ * 0.38);
    setBoneRot(b.upperChest, archX * 0.32, twistY * 0.32, rollZ * 0.32);

    const neckX = (isMale ? 0.03 : 0.04) + glide * 0.40 + boost * 0.14;
    const headY =
      THREE.MathUtils.clamp(yawVel * 0.36, -0.40, 0.40) +
      (pose.inAtelier ? Math.sin(t * 0.72) * (isMale ? 0.10 : 0.13) : Math.sin(t * 0.85 - 1.0) * 0.06 * (1 - glide));
    const headZ =
      ((isMale ? -0.020 : -0.045) + Math.sin(t * 0.76) * (isMale ? 0.032 : 0.050)) * (1 - glide * 0.65) -
      THREE.MathUtils.clamp(yawVel * 0.14, -0.16, 0.16);
    setBoneRot(b.neck, neckX * 0.42, headY * 0.38, headZ * 0.40);
    setBoneRot(b.head, neckX * 0.58 + breath * 0.015 - (isMale ? 0.02 : 0.03), headY * 0.62, headZ * 0.60);

    // Arms (MakeHuman starts in A-pose with pre-dropped upper arms & pre-bent forearms; subtract rest pose cleanly)
    const armDrop = isReal ? (isMale ? 0.8641 : 0.8245) : 0.0;
    const elbowRest = isReal ? (isMale ? 0.62 : 0.54) : 0.0;
    const legSpread = isReal ? (isMale ? 0.0911 : 0.1142) : 0.0;

    const pL = phase;
    const pR = phase + 1.55;
    const bankWing = THREE.MathUtils.clamp(yawVel * 0.16, -0.22, 0.22);
    const lArmIdleZ = isReal ? (isMale ? 1.35 : 1.20) : isMale ? 1.24 : 1.02;
    const rArmIdleZ = isReal ? (isMale ? -1.36 : -1.24) : isMale ? -1.26 : -1.08;
    const lElbowIdle = isMale ? -0.36 : -0.44;
    const rElbowIdle = isMale ? 0.30 : 0.36;
    const shIdleZ = isMale ? 0.04 : 0.08;

    const lArmTargetZ =
      (lArmIdleZ + Math.sin(pL - 0.4) * 0.05) * (1 - glide) +
      ((isMale ? 0.62 : 0.56) + boost * 0.20 + Math.cos(pL) * 0.05) * glide -
      bankWing;
    const rArmTargetZ =
      (rArmIdleZ + Math.sin(pR - 0.4) * 0.05) * (1 - glide) +
      (-(isMale ? 0.62 : 0.56) - boost * 0.20 + Math.cos(pR) * 0.05) * glide -
      bankWing;
    const lElbowTarget = Math.min(
      -0.08,
      (lElbowIdle + Math.sin(pL - 0.65) * 0.08) * (1 - glide) + (-0.16 + Math.sin(pL - 0.65) * 0.06) * glide,
    );
    const rElbowTarget = Math.max(
      0.08,
      (rElbowIdle + Math.sin(pR - 0.65) * 0.08) * (1 - glide) + (0.16 + Math.sin(pR - 0.65) * 0.06) * glide,
    );

    setBoneRot(b.lShoulder, 0, 0, shIdleZ * (1 - glide) - 0.05 * glide);
    setBoneRot(
      b.lUpperArm,
      (isMale ? 0.10 : 0.18) * (1 - glide) - 0.14 * glide,
      ((isMale ? -0.06 : -0.14) + Math.sin(pL) * 0.06) * (1 - glide) + (0.66 + boost * 0.28 + Math.sin(pL) * 0.05) * glide,
      lArmTargetZ - armDrop,
    );
    setBoneRot(b.lLowerArm, 0, lElbowTarget + elbowRest, (isMale ? 0.04 : 0.08) * (1 - glide));
    setBoneRot(
      b.lHand,
      (isMale ? 0.06 : 0.12) * (1 - glide),
      ((isMale ? -0.06 : -0.14) + Math.sin(pL - 1.2) * 0.08) * (1 - glide * 0.45),
      ((isMale ? -0.06 : -0.16) + Math.cos(pL - 1.0) * 0.07) * (1 - glide * 0.35),
    );

    setBoneRot(b.rShoulder, 0, 0, -shIdleZ * (1 - glide) + 0.05 * glide);
    setBoneRot(
      b.rUpperArm,
      (isMale ? 0.08 : 0.16) * (1 - glide) - 0.14 * glide,
      ((isMale ? -0.04 : -0.10) + Math.sin(pR) * 0.06) * (1 - glide) + (-(0.66 + boost * 0.28) + Math.sin(pR) * 0.05) * glide,
      rArmTargetZ + armDrop,
    );
    setBoneRot(b.rLowerArm, 0, rElbowTarget - elbowRest, -(isMale ? 0.04 : 0.08) * (1 - glide));
    setBoneRot(
      b.rHand,
      (isMale ? 0.06 : 0.12) * (1 - glide),
      ((isMale ? 0.06 : 0.14) + Math.sin(pR - 1.2) * 0.08) * (1 - glide * 0.45),
      ((isMale ? 0.06 : 0.16) + Math.cos(pR - 1.0) * 0.07) * (1 - glide * 0.35),
    );

    // Legs (grounded heroic hover for Masculine vs lyrical ballet line for Feminine; compensate MakeHuman leg splay)
    const legL = phase;
    const legR = phase + 2.65;
    const hipLIdle = isMale ? 0.22 : isReal ? 0.22 : 0.34;
    const kneeLIdle = isMale ? -0.46 : isReal ? -0.52 : -0.76;
    const hipL =
      (hipLIdle + Math.sin(legL) * 0.055) * (1 - glide) + (0.05 - boost * 0.06 + Math.sin(legL) * (0.13 + glide * 0.05)) * glide;
    const kneeL = Math.min(
      -0.08,
      (kneeLIdle + Math.sin(legL - 0.6) * 0.065) * (1 - glide) + (-(0.20 + boost * 0.06) + Math.sin(legL - 0.9) * 0.13) * glide,
    );
    setBoneRot(
      b.lUpperLeg,
      hipL,
      (isMale ? 0.08 : 0.16) * (1 - glide) + 0.03 * glide,
      (isMale ? -0.04 : -0.08) * (1 - glide) - 0.035 * glide + legSpread,
    );
    setBoneRot(b.lLowerLeg, kneeL, 0, (isMale ? 0.02 : 0.06) * (1 - glide) + (isReal ? 0.04 : 0));
    setBoneRot(b.lFoot, -((isMale ? 0.24 : 0.52) + glide * (isMale ? 0.26 : 0.20) + boost * 0.08) + Math.sin(legL - 1.4) * 0.06, 0, 0);
    setBoneRot(b.lToe, isMale ? -0.10 : -0.22, 0, 0);

    const hipR =
      ((isMale ? -0.08 : -0.14) + Math.sin(legR) * 0.05) * (1 - glide) + (0.05 - boost * 0.06 + Math.sin(legR) * (0.13 + glide * 0.05)) * glide;
    const kneeR = Math.min(
      -0.08,
      ((isMale ? -0.16 : -0.24) + Math.sin(legR - 0.6) * 0.05) * (1 - glide) + (-(0.20 + boost * 0.06) + Math.sin(legR - 0.9) * 0.13) * glide,
    );
    setBoneRot(
      b.rUpperLeg,
      hipR,
      (isMale ? -0.05 : -0.08) * (1 - glide) - 0.03 * glide,
      (isMale ? 0.04 : 0.06) * (1 - glide) + 0.035 * glide - legSpread,
    );
    setBoneRot(b.rLowerLeg, kneeR, 0, isReal ? -0.04 : 0);
    setBoneRot(b.rFoot, -((isMale ? 0.26 : 0.56) + glide * (isMale ? 0.26 : 0.20) + boost * 0.08) + Math.sin(legR - 1.4) * 0.06, 0, 0);
    setBoneRot(b.rToe, isMale ? -0.10 : -0.24, 0, 0);

    // Billowing lace sleeves & modest flowing skirt chains
    const windFreq = 2.4 + glide * 3.2;
    const swayZ = THREE.MathUtils.clamp(bank * 0.45 - yawVel * 0.25, -0.35, 0.35);
    setBoneRot(b.lSleeve, -0.12 - glide * 0.25 + Math.sin(t * windFreq) * 0.10, 0, -0.14 + Math.cos(t * windFreq * 0.8) * 0.08);
    setBoneRot(b.rSleeve, -0.12 - glide * 0.25 + Math.sin(t * windFreq + 1.2) * 0.10, 0, 0.14 - Math.cos(t * windFreq * 0.8 + 1.2) * 0.08);

    const skirtWave = Math.sin(t * windFreq) * (0.035 + glide * 0.030);
    const skirtWave2 = Math.sin(t * windFreq - 0.9) * (0.045 + glide * 0.035);
    setBoneRot(b.lSkirtBack1, -0.05 * (1 - glide) + 0.05 * glide + skirtWave, 0, -0.02 + swayZ * 0.20);
    setBoneRot(b.lSkirtBack2, -0.03 * (1 - glide) - 0.03 * glide + skirtWave2, 0, swayZ * 0.28);
    setBoneRot(b.rSkirtBack1, -0.05 * (1 - glide) + 0.05 * glide - skirtWave * 0.85, 0, 0.02 + swayZ * 0.20);
    setBoneRot(b.rSkirtBack2, -0.03 * (1 - glide) - 0.03 * glide - skirtWave2 * 0.85, 0, swayZ * 0.28);
    setBoneRot(b.lSkirtFront1, 0.14 + Math.max(0, hipL) * 0.68 + Math.sin(t * windFreq + 0.5) * 0.03, 0, 0);
    setBoneRot(b.rSkirtFront1, 0.10 + Math.max(0, hipR) * 0.68 + Math.sin(t * windFreq + 1.8) * 0.03, 0, 0);
    setBoneRot(b.lSkirtSide1, -glide * 0.06, 0, -(0.10 * (1 - glide * 0.55) + Math.sin(t * windFreq) * 0.035) + swayZ * 0.26);
    setBoneRot(b.rSkirtSide1, -glide * 0.06, 0, 0.10 * (1 - glide * 0.55) + Math.cos(t * windFreq) * 0.035 + swayZ * 0.26);

    // Flowing hair chains
    const hWave = Math.sin(t * (2.1 + glide * 3.4)) * (0.05 + glide * 0.06);
    const hWaveTip = Math.sin(t * (2.1 + glide * 3.4) - 1.05) * (0.07 + glide * 0.09);
    setBoneRot(b.hairBackMid, -(0.08 + glide * 0.44 + boost * 0.16) + hWave, 0, swayZ * 0.65);
    setBoneRot(b.hairBackTip, -(0.06 + glide * 0.34) + hWaveTip, 0, swayZ * 0.90);
    setBoneRot(b.hairLeftSide, -(0.05 + glide * 0.28) + hWave * 0.6, 0, -0.06 + swayZ * 0.55);
    setBoneRot(b.hairRightSide, -(0.05 + glide * 0.28) - hWave * 0.6, 0, 0.06 + swayZ * 0.55);
    setBoneRot(b.hairSideTailMid, -(0.08 + glide * 0.40 + boost * 0.14) + hWave * 0.9, 0, -0.10 + Math.sin(t * 1.7) * 0.06 + swayZ * 0.75);
    setBoneRot(b.hairSideTailTip, -(0.06 + glide * 0.32) + hWaveTip, 0, -0.08 + Math.sin(t * 1.7 - 0.9) * 0.08 + swayZ * 0.95);

    // Periodic double-smooth Blink morph target
    const blinkCycle = (t + 0.6) % 4.6;
    let blinkAmt = 0;
    if (blinkCycle > 4.42) {
      const u = (blinkCycle - 4.42) / 0.18;
      blinkAmt = Math.sin(Math.min(1, u) * Math.PI);
      blinkAmt = blinkAmt * blinkAmt;
    }
    for (let i = 0; i < rig.blinkEntries.length; i++) {
      const e = rig.blinkEntries[i];
      e.inf[e.idx] = blinkAmt;
    }

    // Celestial ornament animations
    if (haloOuterRef.current) haloOuterRef.current.rotation.z = t * 0.22;
    if (haloInnerRef.current) haloInnerRef.current.rotation.set(Math.sin(t * 0.5) * 0.35, 0.42, -t * 0.4);
    if (moonRingRef.current) moonRingRef.current.rotation.y = t * 0.72;
    if (coreStarRef.current) {
      coreStarRef.current.rotation.z = t * 0.78;
      const p = 1 + Math.sin(t * 2.8) * 0.12;
      coreStarRef.current.scale.set(0.78 * p, 1.2 * p, 0.78 * p);
    }

    // Shader time & cloth uniforms
    sharedUniforms.uTime.value = t;
    const effSpd = pose.inAtelier ? 3.8 : Math.max(2.6, pose.speed);
    const effBank = pose.inAtelier ? Math.sin(t * 1.1) * 0.25 : bank * 1.35 - yawVel * 0.45;
    const effVert = pose.inAtelier ? 0 : THREE.MathUtils.clamp(vertVel * 0.08, -1.5, 1.5);
    drapeMats.cape.uniforms.uTime.value = t;
    drapeMats.cape.uniforms.uSpeed.value = effSpd;
    drapeMats.cape.uniforms.uBank.value = effBank;
    drapeMats.cape.uniforms.uVert.value = effVert;
    drapeMats.ribbonL.uniforms.uTime.value = t;
    drapeMats.ribbonR.uniforms.uTime.value = t + 1.2;

    // World-space Hagoromo Celestial Silk Scarf Ribbons
    if (enableRibbons) {
      _backDir.set(Math.sin(pose.yaw), 0.14 * (1 - glide), Math.cos(pose.yaw)).normalize();
      _rightDir.set(Math.cos(pose.yaw), 0, -Math.sin(pose.yaw));
      const yOff = (pose.inAtelier ? 0.44 : 0.40 * (1 - glide * 0.42)) * s;
      const sideOff = (pose.inAtelier ? 0.24 : 0.21) * s;
      const backOff = (pose.inAtelier ? 0.16 : 0.12) * s;
      _anchorL.copy(pose.position).addScaledVector(_rightDir, -sideOff).addScaledVector(_backDir, backOff);
      _anchorL.y += yOff;
      _anchorR.copy(pose.position).addScaledVector(_rightDir, sideOff).addScaledVector(_backDir, backOff);
      _anchorR.y += yOff;
      const ribSpd = pose.inAtelier ? 5.4 : pose.speed;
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
      {enableRibbons && visible && (
        <>
          <mesh geometry={ribbons[0].geo} material={drapeMats.ribbonL} frustumCulled={false} />
          <mesh geometry={ribbons[1].geo} material={drapeMats.ribbonR} frustumCulled={false} />
        </>
      )}

      <group ref={rootRef} visible={visible}>
        <primitive object={rig.cloned} />

        {/* Live Core Star + Optional Mantle/Horizon Cloak mounted to animated upperChest bone */}
        {upperChestBone &&
          createPortal(
            <group>
              <mesh ref={coreStarRef} position={[0, starY, starZ]}>
                <octahedronGeometry args={[0.026, 0]} />
                <meshBasicMaterial color={archetype.core.visual.secondaryColor} toneMapped={false} />
              </mesh>
              <mesh position={[0, starY, starZ - 0.002]}>
                <sphereGeometry args={[0.038, 12, 12]} />
                <meshBasicMaterial
                  color={archetype.core.visual.secondaryColor}
                  transparent
                  opacity={0.24}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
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

        {/* Twin ±90° Orbiting Internal Moons mounted to animated chest bone */}
        {chestBone &&
          createPortal(
            <group ref={moonRingRef} position={[0, moonY, 0]} rotation={[0.34, 0, -0.22]}>
              <mesh rotation={[Math.PI * 0.5, 0, 0]}>
                <torusGeometry args={[0.64, 0.0045, 8, 56]} />
                <meshBasicMaterial
                  color="#F0FFF9"
                  transparent
                  opacity={0.30}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0.64, 0, 0]}>
                <sphereGeometry args={[0.042, 16, 16]} />
                <meshBasicMaterial color={archetype.internals[0].visual.secondaryColor} toneMapped={false} />
              </mesh>
              <mesh position={[-0.64, 0, 0]}>
                <sphereGeometry args={[0.042, 16, 16]} />
                <meshBasicMaterial color={archetype.internals[1].visual.secondaryColor} toneMapped={false} />
              </mesh>
            </group>,
            chestBone,
          )}

        {/* Astrolabe Halo / Crescent / Star Prism mounted to animated head bone */}
        {headBone &&
          createPortal(
            <group>
              {avatar.crownStyle === 'halo' && (
                <group ref={haloOuterRef} position={[0, 0.295 + crownLift, 0.055]} rotation={[Math.PI * 0.44, 0, 0]}>
                  <mesh>
                    <torusGeometry args={[0.245, 0.0046, 6, 72]} />
                    <meshBasicMaterial color={trimHex} toneMapped={false} />
                  </mesh>
                  <mesh ref={haloInnerRef} position={[0, 0, 0.012]}>
                    <torusGeometry args={[0.194, 0.0028, 6, 64]} />
                    <meshBasicMaterial color={trimHex} toneMapped={false} />
                  </mesh>
                  {HALO_SHARD_ANGLES.map((a, k) => {
                    const sz = k % 2 === 0 ? 0.016 : 0.01;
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
                    <torusGeometry args={[0.132, 0.0068, 8, 36, Math.PI * 1.28]} />
                    <meshBasicMaterial color={trimHex} toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0.346 + crownLift, -0.025]}>
                    <octahedronGeometry args={[0.014, 0]} />
                    <meshBasicMaterial color={irisHex} toneMapped={false} />
                  </mesh>
                </group>
              )}
              {avatar.crownStyle === 'prism' && (
                <group position={[0, 0.338 + crownLift, 0]}>
                  <mesh scale={[0.032, 0.058, 0.032]}>
                    <octahedronGeometry args={[1, 0]} />
                    <meshBasicMaterial color={extHex} toneMapped={false} />
                  </mesh>
                  <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={0.32}>
                    <torusGeometry args={[0.194, 0.003, 6, 48]} />
                    <meshBasicMaterial color={trimHex} toneMapped={false} />
                  </mesh>
                </group>
              )}
            </group>,
            headBone,
          )}

        <pointLight color={extHex} intensity={4.8} distance={9} decay={2} position={[0.6, 0.9, 1.4]} />
      </group>
    </>
  );
}

/**
 * Primary Player Ethereal 3D Avatar + Luminous Stardust Wake Ribbon
 */
export function EtherealAvatar() {
  const trailRef = useRef<THREE.Points>(null);
  const avatar = useUniverseStore((s) => s.avatar);
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const cameraMode = useUniverseStore((s) => s.cameraMode);

  const archetype = useMemo(
    () => getArchetypeByExterior(activeExteriorIndex),
    [activeExteriorIndex],
  );

  const trailData = useMemo(() => {
    const count = 48;
    const positions = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const sprCanvas = document.createElement('canvas');
    sprCanvas.width = 64;
    sprCanvas.height = 64;
    const sctx = sprCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(210,242,255,0.65)');
      grad.addColorStop(1, 'rgba(120,200,255,0)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 64);
    }
    const sprTex = new THREE.CanvasTexture(sprCanvas);
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color('#7BC8F6'),
      map: sprTex,
      size: 0.42,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { geo, mat, sprTex, positions, count };
  }, []);

  useEffect(() => {
    trailData.mat.color.set(archetype.exterior.visual.secondaryColor);
  }, [archetype.exterior.visual.secondaryColor, trailData.mat]);

  useEffect(() => {
    return () => {
      trailData.geo.dispose();
      trailData.mat.dispose();
      trailData.sprTex.dispose();
    };
  }, [trailData]);

  useFrame((state) => {
    if (!trailRef.current) return;
    const t = state.clock.elapsedTime;
    const arr = trailData.positions;
    for (let i = trailData.count - 1; i > 0; i--) {
      arr[i * 3] = arr[(i - 1) * 3];
      arr[i * 3 + 1] = arr[(i - 1) * 3 + 1];
      arr[i * 3 + 2] = arr[(i - 1) * 3 + 2];
    }
    arr[0] = flightRigState.position.x + Math.sin(t * 3) * 0.12;
    arr[1] = flightRigState.position.y + 0.12;
    arr[2] = flightRigState.position.z + Math.cos(t * 3) * 0.12;
    (trailData.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    trailData.mat.opacity = cameraMode === 'flight' ? 0.22 + flightRigState.glideBlend * 0.58 : 0.0;
  });

  const visible = cameraMode === 'flight' || cameraMode === 'atelier';
  const poseBuf = useMemo<FluidPoseInput>(
    () => ({
      position: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
      roll: 0,
      speed: 0,
      glide: 0,
      boost: 0,
      yawVel: 0,
      vertVel: 0,
      swimPhase: 0,
      inAtelier: false,
    }),
    [],
  );

  return (
    <>
      <points ref={trailRef} geometry={trailData.geo} material={trailData.mat} frustumCulled={false} />
      <SculptedEtherealFigure
        avatar={avatar}
        archetype={archetype}
        visible={visible}
        enableRibbons
        samplePose={(t) => {
          poseBuf.position.copy(flightRigState.position);
          poseBuf.yaw = cameraMode === 'atelier' ? flightRigState.yaw + t * 0.34 : flightRigState.yaw;
          poseBuf.pitch = flightRigState.pitch;
          poseBuf.roll = flightRigState.bankRoll;
          poseBuf.speed = flightRigState.speed;
          poseBuf.glide = flightRigState.glideBlend;
          poseBuf.boost = flightRigState.boostAmount;
          poseBuf.yawVel = flightRigState.yawVel;
          poseBuf.vertVel = flightRigState.vertVel;
          poseBuf.swimPhase = flightRigState.swimPhase;
          poseBuf.inAtelier = cameraMode === 'atelier';
          return poseBuf;
        }}
      />
    </>
  );
}
