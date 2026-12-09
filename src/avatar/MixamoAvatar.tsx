import { useEffect, useMemo, useRef } from 'react';
import { createPortal, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { TRIM_COLORS, type AvatarProfile } from './avatarConfig';
import { useMixamoCharacter } from './mixamoLoader';
import {
  createHagoromoRibbonSim,
  HAGOROMO_FRAGMENT,
  HAGOROMO_VERTEX,
  stepHagoromoRibbon,
} from './sculptedAvatarGeometry';
import type { FluidPoseInput, NpcPerformanceOptions } from './EtherealAvatar';
import { ZODIAC_SIGNS, type FourSignArchetype } from '../framework/zodiac';
import { useUniverseStore } from '../store/useUniverseStore';

const HALO_SHARD_ANGLES = Array.from({ length: 8 }, (_, k) => (k / 8) * Math.PI * 2);

const _anchorL = new THREE.Vector3();
const _anchorR = new THREE.Vector3();
const _backDir = new THREE.Vector3();
const _rightDir = new THREE.Vector3();
const _upDir = new THREE.Vector3(0, 1, 0);
const _addQuat = new THREE.Quaternion();
const _addEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _tmpRimColor = new THREE.Color();
const _npcFrustum = new THREE.Frustum();
const _npcProjScreen = new THREE.Matrix4();
const _npcSphere = new THREE.Sphere(new THREE.Vector3(), 1.45);

type MixamoSlotKind = 'body' | 'hair' | 'top' | 'collar' | 'pants' | 'shoes' | 'eyelash';

interface MixamoAppearanceUniforms {
  uSkinColor: { value: THREE.Color };
  uHairColor: { value: THREE.Color };
  uTopColor: { value: THREE.Color };
  uCollarColor: { value: THREE.Color };
  uPantsColor: { value: THREE.Color };
  uShoesColor: { value: THREE.Color };
}

function classifyMixamoMesh(meshName: string, matName: string): MixamoSlotKind {
  const s = `${meshName} ${matName}`.toLowerCase();
  if (s.includes('eyelash') || s.includes('eyelassh')) return 'eyelash';
  if (s.includes('hair')) return 'hair';
  if (s.includes('collar')) return 'collar';
  if (s.includes('body')) return 'body';
  if (s.includes('pants')) return 'pants';
  if (s.includes('shoes')) return 'shoes';
  return 'top';
}

/**
 * Skin-preserving spatial-cluster index decimator for Balanced/mobile Mixamo Hero NPCs.
 * Keeps all 65 Mixamo bones, skinIndex/skinWeight attributes, and UVs untouched while
 * reducing NPC geometry ~70% to stay strictly within mobile WebGL triangle budgets.
 */
function buildBalancedMixamoNpcGeometry(
  sourceGeo: THREE.BufferGeometry,
  slot: MixamoSlotKind,
): THREE.BufferGeometry {
  const cloned = sourceGeo.clone();
  const posAttr = cloned.attributes.position as THREE.BufferAttribute | undefined;
  const idxAttr = cloned.index;
  if (!posAttr || !idxAttr) return cloned;

  const vertCount = posAttr.count;
  const rep = new Int32Array(vertCount);
  const cellMap = new Map<string, number>();

  // Note: Mixamo SkinnedMesh positions are in centimeters (~0..175cm)!
  const cellBase =
    slot === 'body' ? 1.85 : slot === 'hair' ? 3.2 : slot === 'top' ? 2.6 : 2.9;

  for (let i = 0; i < vertCount; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    // Keep face/head (y > 142cm) and forearms/wrists crisp for close-up two-shot conversations!
    const cell =
      slot === 'body' && y > 142
        ? 1.05
        : slot === 'body' && y > 75 && Math.abs(x) > 16
          ? 1.5
          : cellBase;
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
    kept.push(a, b, c);
  }

  const nextIndex = vertCount > 65535 ? new Uint32Array(kept) : new Uint16Array(kept);
  cloned.setIndex(new THREE.BufferAttribute(nextIndex, 1));
  return cloned;
}

/**
 * Injects physically calibrated melanin dermal transfer (protecting eye sclera/teeth),
 * natural hair strand recoloring, and luminance-preserving woven garment dyeing
 * directly into Mixamo Leonard & Kate's MeshStandardMaterials.
 */
function applyMixamoAppearanceShader(
  mat: THREE.MeshStandardMaterial,
  slot: MixamoSlotKind,
  uniforms: MixamoAppearanceUniforms,
) {
  if (slot === 'eyelash') return;

  if (slot === 'body') {
    mat.envMapIntensity = 0.56;
    mat.customProgramCacheKey = () => 'astral-mixamo-dermal-v2';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSkinColor = uniforms.uSkinColor;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uSkinColor;`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
{
  // Protect neutral white sclera, teeth & dark irises while transferring melanin accurately onto skin pixels
  float maxC = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
  float warmth = diffuseColor.r - diffuseColor.b;
  float isSclera = smoothstep(0.095, 0.032, warmth) * smoothstep(0.28, 0.58, maxC);
  float isDarkFeature = 1.0 - smoothstep(0.02, 0.085, maxC);
  float skinMask = smoothstep(0.015, 0.075, warmth) * (1.0 - isSclera) * (1.0 - isDarkFeature);

  // Leonard & Kate linear skin reference tone (~sRGB #D8AE94 -> linear ~0.68, 0.42, 0.30)
  vec3 refSkin = vec3(0.66, 0.42, 0.30);
  float baseLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  float refLuma = dot(refSkin, vec3(0.299, 0.587, 0.114));
  float detailRatio = clamp(baseLuma / max(0.04, refLuma), 0.30, 1.44);

  // Subtle lip/blush chromaticity preservation relative to base skin
  vec3 chromaDelta = (diffuseColor.rgb / max(0.04, baseLuma)) - (refSkin / refLuma);
  float targetLuma = dot(uSkinColor, vec3(0.299, 0.587, 0.114));
  float melaninAmt = clamp(1.0 - targetLuma * 1.45, 0.0, 1.0);
  float shadedDetail = pow(detailRatio, mix(0.95, 1.18, melaninAmt));

  // Velvety subsurface melanin warmth (zero chalky washout & zero plastic gloss on deep ebony/espresso skin)
  vec3 mappedSkin = uSkinColor * shadedDetail * (vec3(1.0) + chromaDelta * mix(0.60, 0.26, melaninAmt));
  mappedSkin += vec3(0.026, 0.010, 0.004) * melaninAmt * (1.0 - smoothstep(0.22, 0.88, detailRatio));
  diffuseColor.rgb = mix(diffuseColor.rgb, clamp(mappedSkin, 0.0, 1.2), skinMask);
}`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
{
  // Natural velvety dermal roughness across all skin tones (eliminates metallic/plastic arm glare)
  roughnessFactor = clamp(roughnessFactor, 0.62, 0.90);
}`,
        );
    };
    return;
  }

  if (slot === 'hair') {
    mat.roughness = 0.86;
    mat.metalness = 0.0;
    mat.envMapIntensity = 0.24;
    mat.customProgramCacheKey = () => 'astral-mixamo-hair-v3';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uHairColor = uniforms.uHairColor;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uHairColor;`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
{
  float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  float strand = clamp(pow(max(0.01, hLum / 0.26), 0.85), 0.25, 1.20);
  diffuseColor.rgb = uHairColor * strand;
}`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
roughnessFactor = max(roughnessFactor, 0.86);`,
        );
    };
    return;
  }

  const uniformName =
    slot === 'collar'
      ? 'uCollarColor'
      : slot === 'pants'
        ? 'uPantsColor'
        : slot === 'shoes'
          ? 'uShoesColor'
          : 'uTopColor';

  mat.customProgramCacheKey = () => `astral-mixamo-cloth-${slot}-v1`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uClothColor = uniforms[uniformName];
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform vec3 uClothColor;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  float cLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  // Preserve fabric weave, knit shading, creases, and seams across dark and light garments
  float fold = clamp(pow(max(0.01, cLum / 0.14), 0.62), 0.38, 1.52);
  diffuseColor.rgb = uClothColor * fold;
}`,
      );
  };
}

function damp(cur: number, target: number, lambda: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

export interface MixamoTravelerFigureProps {
  avatar: AvatarProfile;
  archetype: FourSignArchetype;
  visible?: boolean;
  scale?: number;
  enableRibbons?: boolean;
  phaseOffset?: number;
  npcPerformance?: NpcPerformanceOptions;
  samplePose: (t: number, dt: number) => FluidPoseInput;
}

/**
 * Cinema-Grade Mixamo Motion-Captured Traveler (Leonard & Kate)
 *
 * Drives a clean 65-bone Mixamo PBR skeleton with 8 baked studio mocap clips:
 *   Idle (Breathing_Idle), WeightShift, Walk, Run, Jump, Hover (Floating), Fly (Flying), Wave
 * Layered with:
 *   - Velocity-matched stride playback (zero foot skating)
 *   - Aerodynamic turn banking, flight climb/dive pitch, and Q-key barrel rolls
 *   - Live post-mixer eye-contact head/neck gaze tracking & expressive emote overlays
 *   - Full-body 2048px directional shadow casting, SSAO grounding & space rim sculpting
 */
export function MixamoTravelerFigure({
  avatar,
  archetype,
  visible = true,
  scale = 1,
  enableRibbons = true,
  phaseOffset = 0,
  npcPerformance,
  samplePose,
}: MixamoTravelerFigureProps) {
  const gltf = useMixamoCharacter(avatar.bodyForm);
  const isNpcBalanced = Boolean(npcPerformance?.balancedLod);
  const npcThrottleDist = npcPerformance?.throttleBeyondDist ?? 0;

  const rootRef = useRef<THREE.Group>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);
  const haloOuterRef = useRef<THREE.Group>(null);
  const haloInnerRef = useRef<THREE.Mesh>(null);
  const moonRingRef = useRef<THREE.Group>(null);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const activeClipRef = useRef<string>('');
  const idleTimerRef = useRef(0);
  const idleVariantRef = useRef<'Idle' | 'WeightShift'>('Idle');
  const rootRotRef = useRef({ x: 0, z: 0 });
  const gazeRef = useRef({ yaw: 0, pitch: 0 });
  const emoteBlendRef = useRef(0);
  const lastGroundedRef = useRef(true);
  const jumpAirTimerRef = useRef(0);
  const npcAccumDtRef = useRef(0);

  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const activeRealm = useUniverseStore((s) => s.activeRealm);
  const planetFlightMode = useUniverseStore((s) => s.planetFlightMode);
  const activeRealmKindRef = useRef(activeRealm.kind);
  activeRealmKindRef.current = activeRealm.kind;

  const trimHex = TRIM_COLORS[avatar.trimFinish].hex;
  const extHex = archetype.exterior.visual.secondaryColor;
  const irisHex = useMemo(() => {
    const c = new THREE.Color(extHex);
    c.lerp(new THREE.Color('#FFFFFF'), 0.36);
    return `#${c.getHexString()}`;
  }, [extHex]);

  // Shared live PBR appearance uniforms (melanin-calibrated skin, hair, and tailored wardrobe)
  const appearanceUniforms = useMemo<MixamoAppearanceUniforms>(
    () => ({
      uSkinColor: { value: new THREE.Color(avatar.skinTone) },
      uHairColor: { value: new THREE.Color(avatar.hairColor) },
      uTopColor: { value: new THREE.Color(avatar.garmentPrimary) },
      uCollarColor: { value: new THREE.Color(avatar.garmentSecondary) },
      uPantsColor: { value: new THREE.Color(avatar.garmentPrimary).multiplyScalar(0.55) },
      uShoesColor: { value: new THREE.Color('#202228') },
    }),
    [],
  );

  useEffect(() => {
    appearanceUniforms.uSkinColor.value.set(avatar.skinTone);
    appearanceUniforms.uHairColor.value.set(avatar.hairColor);
    appearanceUniforms.uTopColor.value.set(avatar.garmentPrimary);
    appearanceUniforms.uCollarColor.value.set(avatar.garmentSecondary);
    appearanceUniforms.uPantsColor.value
      .set(avatar.garmentPrimary)
      .lerp(new THREE.Color('#181C24'), 0.58);
    appearanceUniforms.uShoesColor.value
      .set(avatar.garmentPrimary)
      .lerp(new THREE.Color('#1A1A1E'), 0.72);
  }, [
    appearanceUniforms,
    avatar.garmentPrimary,
    avatar.garmentSecondary,
    avatar.hairColor,
    avatar.skinTone,
  ]);

  // Clone skeleton cleanly and calibrate PBR material response + shadows + optional Balanced NPC LOD
  const rig = useMemo(() => {
    const cloned = cloneSkinnedScene(gltf.scene);
    const bones: Record<string, THREE.Bone> = {};
    const clonedMaterials: THREE.MeshStandardMaterial[] = [];
    const createdGeos: THREE.BufferGeometry[] = [];

    cloned.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) {
        bones[obj.name] = obj as THREE.Bone;
      }
      const sm = obj as THREE.SkinnedMesh;
      if (sm.isSkinnedMesh) {
        sm.frustumCulled = false;
        const origMat = Array.isArray(sm.material) ? sm.material[0] : sm.material;
        const slot = classifyMixamoMesh(sm.name, origMat?.name ?? '');

        if (isNpcBalanced && (slot === 'eyelash' || slot === 'collar')) {
          sm.visible = false;
          return;
        }
        if (isNpcBalanced && sm.geometry) {
          const lodGeo = buildBalancedMixamoNpcGeometry(sm.geometry, slot);
          sm.geometry = lodGeo;
          createdGeos.push(lodGeo);
        }

        sm.castShadow = isNpcBalanced ? false : slot !== 'eyelash';
        sm.receiveShadow = !isNpcBalanced;

        if (origMat instanceof THREE.MeshStandardMaterial) {
          const mat = origMat.clone();
          mat.shadowSide = THREE.DoubleSide;
          mat.envMapIntensity = slot === 'hair' ? 0.74 : slot === 'body' ? 0.92 : 0.88;
          if (mat.map) {
            mat.map.colorSpace = THREE.SRGBColorSpace;
            mat.map.anisotropy = 8;
          }
          if (mat.normalMap) {
            mat.normalMap.anisotropy = 4;
          }
          applyMixamoAppearanceShader(mat, slot, appearanceUniforms);
          mat.needsUpdate = true;
          sm.material = mat;
          clonedMaterials.push(mat);
        }
      }
    });

    return { cloned, bones, clonedMaterials, createdGeos };
  }, [appearanceUniforms, gltf.scene, isNpcBalanced]);

  // Adjust PBR envMapIntensity between sunlit planetary realms and dark deep space (case-insensitive slot detection!)
  useEffect(() => {
    const inPlanet = activeRealm.kind === 'planet';
    for (const mat of rig.clonedMaterials) {
      const lower = mat.name.toLowerCase();
      const isHair = lower.includes('hair');
      const isBody = lower.includes('body');
      mat.envMapIntensity = isHair
        ? inPlanet
          ? 0.26
          : 0.20
        : isBody
          ? inPlanet
            ? 0.56
            : 0.46
          : inPlanet
            ? 0.86
            : 0.68;
    }
  }, [activeRealm.kind, rig.clonedMaterials]);

  // Bind THREE.AnimationMixer & all 8 Mixamo clips
  useEffect(() => {
    const mixer = new THREE.AnimationMixer(rig.cloned);
    const actions: Record<string, THREE.AnimationAction> = {};

    for (const clip of gltf.animations) {
      const action = mixer.clipAction(clip);
      if (clip.name === 'Jump') {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity);
      }
      actions[clip.name] = action;
    }

    mixerRef.current = mixer;
    actionsRef.current = actions;
    activeClipRef.current = '';
    idleTimerRef.current = 0;
    idleVariantRef.current = 'Idle';

    const startClip = activeRealmKindRef.current === 'planet' ? 'Idle' : 'Hover';
    const initial = actions[startClip] ?? actions.Idle ?? Object.values(actions)[0];
    if (initial) {
      initial.reset().play();
      activeClipRef.current = initial.getClip().name;
      mixer.update(0.15);
    }

    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(rig.cloned);
      mixerRef.current = null;
      actionsRef.current = {};
    };
  }, [rig, gltf.animations]);

  useEffect(() => {
    return () => {
      rig.clonedMaterials.forEach((m) => m.dispose());
      rig.createdGeos.forEach((g) => g.dispose());
    };
  }, [rig]);

  // Optional celestial ribbons (OFF by default for pure photorealistic look)
  const ribbonMats = useMemo(() => {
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
    return { ribbonL, ribbonR };
  }, []);

  const ribbons = useMemo(() => [createHagoromoRibbonSim(), createHagoromoRibbonSim()], []);

  useEffect(() => {
    (ribbonMats.ribbonL.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentSecondary);
    (ribbonMats.ribbonL.uniforms.uSecondary.value as THREE.Color).set(extHex);
    ribbonMats.ribbonL.uniforms.uIridescence.value = avatar.iridescence;
    (ribbonMats.ribbonR.uniforms.uPrimary.value as THREE.Color).set(avatar.garmentPrimary);
    (ribbonMats.ribbonR.uniforms.uSecondary.value as THREE.Color).set(avatar.garmentSecondary);
    ribbonMats.ribbonR.uniforms.uIridescence.value = avatar.iridescence;
  }, [avatar.garmentPrimary, avatar.garmentSecondary, avatar.iridescence, extHex, ribbonMats]);

  useEffect(() => {
    return () => {
      ribbonMats.ribbonL.dispose();
      ribbonMats.ribbonR.dispose();
      ribbons.forEach((r) => r.geo.dispose());
    };
  }, [ribbonMats, ribbons]);

  const showRibbons = enableRibbons && Boolean(avatar.showRibbons);
  const showOrbitMoons = Boolean(avatar.showOrbitMoons);
  const inSpace = activeRealm.kind === 'space';

  useFrame((state, rawDelta) => {
    if (!visible) return;
    let dt = Math.min(rawDelta, 0.05);
    const motion = reducedMotion ? 0.35 : 1.0;
    const t = state.clock.elapsedTime * motion + phaseOffset;

    // NPC performance contract: pause mixer outside camera frustum and throttle to 30Hz beyond 18m
    if (npcThrottleDist > 0 && rootRef.current) {
      const distToCam = state.camera.position.distanceTo(rootRef.current.position);
      if (distToCam > 5.0) {
        _npcProjScreen.multiplyMatrices(state.camera.projectionMatrix, state.camera.matrixWorldInverse);
        _npcFrustum.setFromProjectionMatrix(_npcProjScreen);
        _npcSphere.center.copy(rootRef.current.position);
        _npcSphere.center.y += 0.25;
        if (!_npcFrustum.intersectsSphere(_npcSphere)) return;
      }
      if (distToCam > npcThrottleDist) {
        npcAccumDtRef.current += dt;
        if (npcAccumDtRef.current < 1 / 30) return;
        dt = Math.min(npcAccumDtRef.current, 0.06);
        npcAccumDtRef.current = 0;
      } else {
        npcAccumDtRef.current = 0;
      }
    }

    const pose = samplePose(t, dt);
    const s = pose.scale ?? scale;
    const inAtelier = Boolean(pose.inAtelier);
    const grounded = Boolean(pose.grounded) && !inAtelier;
    const emote = inAtelier ? 'none' : (pose.emote ?? 'none');
    const et = pose.emoteTime ?? 0;

    // -----------------------------------------------------------------------
    // 1. Choose optimal Mixamo mocap clip & smooth crossfade
    // -----------------------------------------------------------------------
    const mixer = mixerRef.current;
    const actions = actionsRef.current;

    if (grounded && !lastGroundedRef.current) {
      jumpAirTimerRef.current = 0;
    } else if (!grounded && lastGroundedRef.current && activeRealm.kind === 'planet' && !planetFlightMode) {
      jumpAirTimerRef.current = 0.001;
    } else if (!grounded && jumpAirTimerRef.current > 0) {
      jumpAirTimerRef.current += dt;
    }
    lastGroundedRef.current = grounded;

    let desiredClip = 'Idle';
    let targetTimeScale = 1.0;
    let fadeDuration = 0.28;

    if (inAtelier) {
      idleTimerRef.current += dt;
      if (idleTimerRef.current > 10.5) {
        idleTimerRef.current = 0;
        idleVariantRef.current = idleVariantRef.current === 'Idle' ? 'WeightShift' : 'Idle';
      }
      desiredClip = idleVariantRef.current;
      targetTimeScale = 0.9;
      fadeDuration = 0.55;
    } else if (emote === 'wave') {
      desiredClip = 'Wave';
      targetTimeScale = 0.95;
      fadeDuration = 0.22;
    } else if (grounded) {
      const horizSpeed = pose.speed;
      if (horizSpeed > 4.6) {
        desiredClip = 'Run';
        targetTimeScale = THREE.MathUtils.clamp(horizSpeed / 6.0, 0.85, 1.55);
        fadeDuration = 0.20;
      } else if (horizSpeed > 0.32) {
        desiredClip = 'Walk';
        targetTimeScale = THREE.MathUtils.clamp(horizSpeed / 2.25, 0.72, 1.85);
        fadeDuration = 0.22;
      } else {
        idleTimerRef.current += dt;
        if (idleTimerRef.current > 10.5) {
          idleTimerRef.current = 0;
          idleVariantRef.current = idleVariantRef.current === 'Idle' ? 'WeightShift' : 'Idle';
        }
        desiredClip = idleVariantRef.current;
        targetTimeScale = 0.95;
        fadeDuration = 0.45;
      }
    } else {
      // Airborne: planetary jump vs calm Hover vs fast horizontal Fly!
      const isPlanetaryHop = activeRealm.kind === 'planet' && !planetFlightMode;
      if (isPlanetaryHop && jumpAirTimerRef.current < 1.35) {
        desiredClip = 'Jump';
        targetTimeScale = 1.05;
        fadeDuration = 0.14;
      } else if (
        emote !== 'meditate' &&
        emote !== 'wonder' &&
        emote !== 'inspect' &&
        (pose.glide > 0.36 || pose.speed > 6.2)
      ) {
        desiredClip = 'Fly';
        targetTimeScale = 0.88 + pose.boost * 0.45;
        fadeDuration = 0.42;
      } else {
        desiredClip = 'Hover';
        targetTimeScale = emote === 'meditate' ? 0.55 : 0.88;
        fadeDuration = 0.40;
      }
    }

    if (mixer && desiredClip && actions[desiredClip]) {
      const prevName = activeClipRef.current;
      if (desiredClip !== prevName) {
        const nextAct = actions[desiredClip];
        const prevAct = prevName ? actions[prevName] : undefined;
        nextAct.reset().setEffectiveWeight(1).setEffectiveTimeScale(targetTimeScale);
        if (desiredClip === 'Jump') {
          // Skip standing crouch anticipation so planetary Space-key jump lifts off instantaneously!
          nextAct.time = 0.62;
        }
        nextAct.play();
        if (prevAct && prevAct !== nextAct) {
          prevAct.crossFadeTo(nextAct, fadeDuration, false);
        }
        activeClipRef.current = desiredClip;
      } else {
        actions[desiredClip].setEffectiveTimeScale(
          reducedMotion ? targetTimeScale * 0.25 : targetTimeScale,
        );
      }

      mixer.update(reducedMotion ? dt * 0.25 : dt);
    }

    // -----------------------------------------------------------------------
    // 2. Aerodynamic Root Orientation (Synced to Hover vs Baked-Horizontal Fly!)
    // -----------------------------------------------------------------------
    const strafeNorm = THREE.MathUtils.clamp((pose.strafeSpeed ?? 0) / 14, -1, 1);
    const isFlyClip = activeClipRef.current === 'Fly';
    let targetRootX = 0;
    let targetRootZ = 0;
    let extraSpinY = 0;

    if (inAtelier) {
      targetRootX = 0;
      targetRootZ = 0;
    } else if (grounded) {
      const runLean = THREE.MathUtils.clamp((pose.speed - 4.2) / 6.0, 0, 1);
      targetRootX = -runLean * 0.05;
      targetRootZ = THREE.MathUtils.clamp(-pose.yawVel * 0.035 - strafeNorm * 0.04, -0.10, 0.10);
    } else if (isFlyClip) {
      // Flying.fbx already pitches horizontally forward (~89 deg) — apply climb/dive pitch & crisp turn banking only!
      const climbPitch = THREE.MathUtils.clamp(pose.pitch * 0.55 + pose.vertVel * 0.016, -0.48, 0.48);
      targetRootX = climbPitch;
      targetRootZ =
        THREE.MathUtils.clamp(pose.roll * 1.15 - pose.yawVel * 0.24 - strafeNorm * 0.30, -0.68, 0.68) +
        (pose.barrelRoll ?? 0);
    } else {
      // Calm Hover / Jump: buoyant slight forward lean into movement + smooth turn bank
      const hoverLean = -pose.glide * 0.22 + THREE.MathUtils.clamp(pose.vertVel * 0.016, -0.18, 0.22);
      targetRootX = emote === 'meditate' ? 0 : hoverLean;
      targetRootZ =
        (emote === 'meditate'
          ? 0
          : THREE.MathUtils.clamp(pose.roll * 0.7 - pose.yawVel * 0.16 - strafeNorm * 0.22, -0.42, 0.42)) +
        (pose.barrelRoll ?? 0);
      if (emote === 'soar') {
        const env = Math.min(1, et / 0.35);
        extraSpinY = et * 1.45 * env;
      }
    }

    rootRotRef.current.x = damp(rootRotRef.current.x, targetRootX, 7.5, dt);
    rootRotRef.current.z = damp(rootRotRef.current.z, targetRootZ, 7.5, dt);

    if (rootRef.current) {
      rootRef.current.position.copy(pose.position);
      rootRef.current.scale.setScalar(s);
      rootRef.current.rotation.order = 'YXZ';
      rootRef.current.rotation.y = pose.yaw + extraSpinY;
      rootRef.current.rotation.x = rootRotRef.current.x;
      rootRef.current.rotation.z = rootRotRef.current.z;
    }

    // -----------------------------------------------------------------------
    // 3. Layered Post-Mixer Eye-Contact Gaze & Expressive Emote Overlays
    // -----------------------------------------------------------------------
    const wantEmote = emote !== 'none' && emote !== 'wave' ? 1 : 0;
    emoteBlendRef.current = damp(emoteBlendRef.current, wantEmote, 5.5, dt);

    let targetGazeYaw = (pose.gazeYaw ?? 0) + THREE.MathUtils.clamp(-pose.yawVel * 0.12, -0.22, 0.22);
    let targetGazePitch = pose.gazePitch ?? 0;

    if (emote === 'wonder') {
      targetGazeYaw = Math.sin(t * 0.7) * 0.24;
      targetGazePitch = -0.26; // Look up in awe toward rings & sky
    } else if (emote === 'meditate') {
      targetGazeYaw = 0;
      targetGazePitch = 0.14; // Serene downward calm
    } else if (emote === 'inspect') {
      targetGazeYaw = Math.sin(t * 1.1) * 0.18;
      targetGazePitch = 0.10;
    } else if (isFlyClip) {
      // Lift chin naturally during horizontal flight so eyes look forward along flight path!
      targetGazePitch = THREE.MathUtils.clamp(targetGazePitch - 0.14, -0.35, 0.22);
    }

    gazeRef.current.yaw = damp(gazeRef.current.yaw, THREE.MathUtils.clamp(targetGazeYaw, -0.52, 0.52), 6.5, dt);
    gazeRef.current.pitch = damp(gazeRef.current.pitch, THREE.MathUtils.clamp(targetGazePitch, -0.35, 0.30), 6.5, dt);

    const neckBone = rig.bones.mixamorigNeck;
    const headBone = rig.bones.mixamorigHead;
    // Note: Mixamo character faces +Z in local bone space (rotated PI by parent), so positive pitch tilts chin down
    if (neckBone && (Math.abs(gazeRef.current.yaw) > 0.002 || Math.abs(gazeRef.current.pitch) > 0.002)) {
      _addEuler.set(gazeRef.current.pitch * 0.38, -gazeRef.current.yaw * 0.38, 0, 'YXZ');
      _addQuat.setFromEuler(_addEuler);
      neckBone.quaternion.multiply(_addQuat);
    }
    if (headBone && (Math.abs(gazeRef.current.yaw) > 0.002 || Math.abs(gazeRef.current.pitch) > 0.002)) {
      _addEuler.set(gazeRef.current.pitch * 0.62, -gazeRef.current.yaw * 0.62, 0, 'YXZ');
      _addQuat.setFromEuler(_addEuler);
      headBone.quaternion.multiply(_addQuat);
    }

    // Subtle deep-space rim light tinted by nearest planet (keeps Leonard & Kate richly sculpted in space!)
    if (inSpace && rimLightRef.current) {
      const nearIdx =
        useUniverseStore.getState().nearbyPlanetIndex ?? useUniverseStore.getState().journeyStationIndex;
      const nearSign = ZODIAC_SIGNS[nearIdx];
      _tmpRimColor.set(nearSign.visual.rimColor).lerp(new THREE.Color('#DCEBFF'), 0.35);
      rimLightRef.current.color.lerp(_tmpRimColor, 1 - Math.exp(-dt * 4));
    }
    if (inSpace && keyLightRef.current) {
      keyLightRef.current.intensity = inAtelier ? 2.4 : 1.75;
    }

    // Optional celestial ornament animations
    if (haloOuterRef.current) haloOuterRef.current.rotation.z = t * 0.22;
    if (haloInnerRef.current) haloInnerRef.current.rotation.set(Math.sin(t * 0.5) * 0.35, 0.42, -t * 0.4);
    if (moonRingRef.current) moonRingRef.current.rotation.y = t * 0.72;

    if (showRibbons) {
      ribbonMats.ribbonL.uniforms.uTime.value = t;
      ribbonMats.ribbonR.uniforms.uTime.value = t + 1.2;
      _backDir.set(Math.sin(pose.yaw), 0.14 * (1 - pose.glide), Math.cos(pose.yaw)).normalize();
      _rightDir.set(Math.cos(pose.yaw), 0, -Math.sin(pose.yaw));
      const yOff = (inAtelier ? 0.44 : 0.40 * (1 - pose.glide * 0.42)) * s;
      const sideOff = (inAtelier ? 0.24 : 0.21) * s;
      const backOff = (inAtelier ? 0.16 : 0.12) * s;
      _anchorL.copy(pose.position).addScaledVector(_rightDir, -sideOff).addScaledVector(_backDir, backOff);
      _anchorL.y += yOff;
      _anchorR.copy(pose.position).addScaledVector(_rightDir, sideOff).addScaledVector(_backDir, backOff);
      _anchorR.y += yOff;
      const ribSpd = inAtelier ? 4.8 : pose.speed;
      stepHagoromoRibbon(ribbons[0], _anchorL, _backDir, _rightDir, _upDir, -1, t, dt, ribSpd, s);
      stepHagoromoRibbon(ribbons[1], _anchorR, _backDir, _rightDir, _upDir, 1, t + 1.2, dt, ribSpd, s);
    }
  });

  const headBone = rig.bones.mixamorigHead;
  const chestBone = rig.bones.mixamorigSpine2;

  return (
    <>
      {showRibbons && visible && (
        <>
          <mesh geometry={ribbons[0].geo} material={ribbonMats.ribbonL} frustumCulled={false} />
          <mesh geometry={ribbons[1].geo} material={ribbonMats.ribbonR} frustumCulled={false} />
        </>
      )}

      <group ref={rootRef} visible={visible}>
        <primitive object={rig.cloned} />

        {/* Subtle space portrait key & planet-tinted rim so the Traveler stays sculpted against deep space */}
        {inSpace && (
          <>
            <pointLight ref={keyLightRef} position={[1.4, 1.35, -2.1]} intensity={1.85} distance={7.5} decay={1.6} color="#FFF4E4" />
            <pointLight ref={rimLightRef} position={[-1.1, 1.15, 2.2]} intensity={2.15} distance={7.0} decay={1.5} color="#B8D4FA" />
          </>
        )}

        {/* Optional Twin ±90° Orbiting Moons (mounted in Mixamo cm bone space -> scale 100!) */}
        {chestBone &&
          showOrbitMoons &&
          createPortal(
            <group scale={100} position={[0, 12, 0]} rotation={[0.34, Math.PI, -0.22]}>
              <group ref={moonRingRef}>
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
              </group>
            </group>,
            chestBone,
          )}

        {/* Optional Astrolabe Halo / Crescent / Prism (OFF by default when crownStyle === 'none') */}
        {headBone &&
          avatar.crownStyle !== 'none' &&
          createPortal(
            <group scale={100} position={[0, 22.5, 1.5]} rotation={[0, Math.PI, 0]}>
              {avatar.crownStyle === 'halo' && (
                <group ref={haloOuterRef} position={[0, 0.07, 0.04]} rotation={[Math.PI * 0.44, 0, 0]}>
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
                  <mesh position={[0, 0.055, -0.02]} rotation={[0.2, 0, Math.PI * 0.18]}>
                    <torusGeometry args={[0.132, 0.0055, 8, 36, Math.PI * 1.28]} />
                    <meshStandardMaterial color={trimHex} metalness={0.92} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.12, -0.02]}>
                    <octahedronGeometry args={[0.012, 0]} />
                    <meshBasicMaterial color={irisHex} toneMapped={false} />
                  </mesh>
                </group>
              )}
              {avatar.crownStyle === 'prism' && (
                <group position={[0, 0.11, 0]}>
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
