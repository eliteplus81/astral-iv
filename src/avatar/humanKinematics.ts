import * as THREE from 'three';

export type AvatarEmoteId = 'none' | 'wave' | 'wonder' | 'meditate' | 'soar' | 'inspect';

export interface HumanPoseInput {
  position: THREE.Vector3;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  forwardSpeed: number;
  strafeSpeed: number;
  glide: number;
  boost: number;
  yawVel: number;
  vertVel: number;
  swimPhase: number;
  walkPhase: number;
  grounded: boolean;
  emote: AvatarEmoteId;
  emoteTime: number;
  barrelRoll: number;
  gazeYaw: number;
  gazePitch: number;
  inAtelier?: boolean;
  scale?: number;
}

interface Vec3Rot {
  x: number;
  y: number;
  z: number;
}

export interface KinematicsMemory {
  bones: Record<string, Vec3Rot>;
  rootRot: Vec3Rot;
  hipPos: Vec3Rot;
  blinkTimer: number;
  nextBlinkInterval: number;
  doubleBlink: boolean;
}

export function createKinematicsMemory(): KinematicsMemory {
  return {
    bones: {},
    rootRot: { x: 0, y: 0, z: 0 },
    hipPos: { x: 0, y: 0, z: 0 },
    blinkTimer: 0,
    nextBlinkInterval: 3.4,
    doubleBlink: false,
  };
}

function dampAngle(cur: number, target: number, lambda: number, dt: number): number {
  const k = 1 - Math.exp(-lambda * dt);
  return cur + (target - cur) * k;
}

function applyDampedBone(
  mem: KinematicsMemory,
  bones: Record<string, THREE.Object3D>,
  name: string,
  tx: number,
  ty: number,
  tz: number,
  lambda: number,
  dt: number,
) {
  const bone = bones[name];
  if (!bone) return;
  let state = mem.bones[name];
  if (!state) {
    state = { x: tx, y: ty, z: tz };
    mem.bones[name] = state;
  } else {
    state.x = dampAngle(state.x, tx, lambda, dt);
    state.y = dampAngle(state.y, ty, lambda, dt);
    state.z = dampAngle(state.z, tz, lambda, dt);
  }
  bone.rotation.set(state.x, state.y, state.z, 'ZYX');
}

/**
 * Calibrated Natural Human Kinematics & Expression Solver
 *
 * Verified against GLB rest pose geometry:
 *  - Local space: -Z forward (face), +Y up, -X avatar's left, +X avatar's right
 *  - MakeHuman Realist starts in A-pose (upper arms ~41° out from torso, forearms pre-angled forward ~42°).
 *    Rotating lUpperArm +Z adducts (brings arm DOWN to sides); rUpperArm -Z brings right arm DOWN.
 *    Rotating lUpperArm/rUpperArm +X raises arms FORWARD; -X sweeps arms BACK.
 *    Rotating lLowerArm/rLowerArm +X flexes forearm UP toward chest/face.
 *    Rotating lLowerLeg/rLowerLeg -X bends human knee naturally BACKWARD.
 */
export function solveHumanKinematics(params: {
  mem: KinematicsMemory;
  bones: Record<string, THREE.Object3D>;
  hipsRestPos: THREE.Vector3;
  rootObj: THREE.Object3D | null;
  blinkEntries: { inf: number[]; idx: number }[];
  pose: HumanPoseInput;
  isReal: boolean;
  isMale: boolean;
  t: number;
  dt: number;
  scale: number;
}) {
  const { mem, bones, hipsRestPos, rootObj, blinkEntries, pose, isReal, isMale, t, dt, scale } = params;

  const grounded = pose.grounded && !pose.inAtelier;
  const glide = pose.inAtelier || grounded ? 0 : THREE.MathUtils.clamp(pose.glide, 0, 1);
  const boost = pose.inAtelier || grounded ? 0 : THREE.MathUtils.clamp(pose.boost, 0, 1);
  const yawVel = pose.inAtelier ? 0 : pose.yawVel;
  const vertVel = pose.inAtelier ? 0 : pose.vertVel;
  const strafeNorm = THREE.MathUtils.clamp(pose.strafeSpeed / 14, -1, 1);
  const walkSpeedNorm = grounded ? THREE.MathUtils.clamp(pose.speed / 7.5, 0, 1.35) : 0;
  const runBlend = grounded ? THREE.MathUtils.clamp((pose.speed - 4.2) / 4.8, 0, 1) : 0;

  const breath = Math.sin(t * 1.95);
  const slowSway = Math.sin(t * 0.72);
  const phase = pose.swimPhase;
  const wp = pose.walkPhase;

  // Rig rest-pose calibration constants (exact from GLB bone vectors)
  // Angle needed on lUpperArm.z to bring arm from rest pose straight down along torso (0° abduction)
  const restArmAdduct = isReal ? (isMale ? 0.68 : 0.72) : 1.48;
  // Angle needed on lUpperLeg.z to align legs cleanly parallel
  const restLegAdduct = isReal ? (isMale ? 0.08 : 0.10) : 0.0;
  // MakeHuman forearms are naturally pre-angled forward ~0.45 rad; VRoid forearms start straight
  const forearmNeutralX = isReal ? 0.04 : 0.24;

  // Smooth emote activation weight (fades in/out naturally)
  const emote = pose.inAtelier ? 'none' : pose.emote;
  const et = pose.emoteTime;
  const emoteEnvelope = emote === 'none' ? 0 : Math.min(1, et / 0.35);

  // =========================================================================
  // 1. ROOT TRANSFORM (Body pitch into aerodynamic flight, banking, barrel roll)
  // =========================================================================
  let rootX = 0;
  let rootZ = 0;
  let rootSpinY = 0;

  if (pose.inAtelier) {
    rootX = 0.0;
    rootZ = 0.0;
  } else if (grounded) {
    // Subtle organic forward lean when jogging/sprinting on planetary surface
    rootX = -walkSpeedNorm * 0.08 - runBlend * 0.10;
    rootZ = THREE.MathUtils.clamp(-yawVel * 0.05 - strafeNorm * 0.07, -0.18, 0.18);
  } else {
    // Fluid aerial pitch: calm upright hover -> buoyant 38° cruise -> sleek 72° soar!
    const flightLean = -(0.04 + glide * 0.78 + boost * 0.42);
    const pitchInfluence = THREE.MathUtils.clamp(pose.pitch * (0.28 + glide * 0.52), -0.65, 0.65);
    const vertPitch = THREE.MathUtils.clamp(vertVel * 0.028, -0.34, 0.38);
    rootX = flightLean + pitchInfluence + vertPitch;
    // Dynamic banking into turns + strafe banking + joyful barrel roll
    rootZ =
      THREE.MathUtils.clamp(
        pose.roll - yawVel * 0.24 - strafeNorm * 0.34,
        -0.68,
        0.68,
      ) + pose.barrelRoll;
    if (emote === 'meditate') {
      rootX *= 1 - emoteEnvelope * 0.92;
      rootZ *= 1 - emoteEnvelope * 0.92;
    } else if (emote === 'soar') {
      rootSpinY = Math.sin(et * 2.2) * 0.35 * emoteEnvelope + et * 1.65 * emoteEnvelope;
      rootX = THREE.MathUtils.lerp(rootX, -0.22, emoteEnvelope * 0.7);
    }
  }

  mem.rootRot.x = dampAngle(mem.rootRot.x, rootX, 7.5, dt);
  mem.rootRot.z = dampAngle(mem.rootRot.z, rootZ, 7.5, dt);

  if (rootObj) {
    rootObj.position.copy(pose.position);
    rootObj.scale.setScalar(scale);
    rootObj.rotation.order = 'YXZ';
    rootObj.rotation.y = pose.yaw + rootSpinY;
    rootObj.rotation.x = mem.rootRot.x;
    rootObj.rotation.z = mem.rootRot.z;
  }

  // =========================================================================
  // 2. PELVIS / HIPS & SPINE CHAIN (Contrapposto, Gait Bounce, Zero-G Undulation)
  // =========================================================================
  let hipOffX = 0;
  let hipOffY = 0;
  let hipOffZ = 0;
  let hipRotX = 0;
  let hipRotY = 0;
  let hipRotZ = 0;

  if (grounded) {
    const strideBounce = Math.abs(Math.sin(wp)) * (0.032 + runBlend * 0.045) * walkSpeedNorm;
    const weightShift = Math.cos(wp) * 0.022 * walkSpeedNorm + (1 - walkSpeedNorm) * Math.sin(t * 0.65) * 0.012;
    hipOffX = weightShift;
    hipOffY = strideBounce - runBlend * 0.028;
    hipOffZ = 0;
    hipRotX = 0.02 * walkSpeedNorm;
    hipRotY = Math.sin(wp) * (0.09 + runBlend * 0.07) * walkSpeedNorm + (1 - walkSpeedNorm) * (isMale ? -0.075 : -0.105);
    hipRotZ = -Math.cos(wp) * 0.045 * walkSpeedNorm + (1 - walkSpeedNorm) * (isMale ? 0.024 : 0.042);
  } else {
    // Buoyant zero-G float bob + fluid swimming hip wave
    hipOffX = Math.sin(t * 0.78) * 0.022 * (1 - glide * 0.7);
    hipOffY =
      Math.sin(t * 1.48) * 0.052 * (1 - glide * 0.55) +
      Math.sin(phase) * 0.026 * glide +
      (emote === 'meditate' ? Math.sin(t * 1.8) * 0.045 * emoteEnvelope : 0);
    hipOffZ = Math.cos(t * 0.78) * 0.016 * (1 - glide * 0.7);
    hipRotX = (0.03 + Math.sin(phase) * 0.04) * glide + (1 - glide) * 0.02;
    hipRotY = ((isMale ? -0.07 : -0.10) + slowSway * 0.045) * (1 - glide * 0.82);
    hipRotZ =
      ((isMale ? 0.022 : 0.048) + Math.sin(t * 1.05) * 0.022) * (1 - glide * 0.75) +
      Math.sin(phase) * 0.03 * glide;
  }

  mem.hipPos.x = dampAngle(mem.hipPos.x, hipOffX, 9, dt);
  mem.hipPos.y = dampAngle(mem.hipPos.y, hipOffY, 9, dt);
  mem.hipPos.z = dampAngle(mem.hipPos.z, hipOffZ, 9, dt);

  if (bones.hips) {
    bones.hips.position.set(
      hipsRestPos.x + mem.hipPos.x,
      hipsRestPos.y + mem.hipPos.y,
      hipsRestPos.z + mem.hipPos.z,
    );
  }
  applyDampedBone(mem, bones, 'hips', hipRotX, hipRotY, hipRotZ, 9, dt);

  // Spine arch (+rx extends chest up/back to look ahead during horizontal soaring!)
  let spineArchX = 0.02 + breath * 0.028;
  let spineTwistY = -hipRotY * 0.85;
  let spineRollZ = -hipRotZ * 0.78;

  if (grounded) {
    spineArchX += -walkSpeedNorm * 0.05 + breath * 0.015;
    spineTwistY = -Math.sin(wp) * (0.14 + runBlend * 0.12) * walkSpeedNorm + (1 - walkSpeedNorm) * -hipRotY * 0.7;
    spineRollZ = Math.cos(wp) * 0.04 * walkSpeedNorm;
  } else {
    // Aerodynamic spine extension as body pitches horizontally into flight
    spineArchX += glide * 0.42 + boost * 0.22 + THREE.MathUtils.clamp(vertVel * 0.018, -0.16, 0.22);
    spineTwistY += THREE.MathUtils.clamp(yawVel * 0.26 + strafeNorm * 0.16, -0.32, 0.32);
    spineRollZ += THREE.MathUtils.clamp(-yawVel * 0.16 - strafeNorm * 0.14, -0.24, 0.24);
  }

  if (emote === 'wonder') {
    spineArchX = THREE.MathUtils.lerp(spineArchX, 0.14, emoteEnvelope);
    spineTwistY = THREE.MathUtils.lerp(spineTwistY, -0.14, emoteEnvelope);
  } else if (emote === 'soar') {
    spineArchX = THREE.MathUtils.lerp(spineArchX, 0.26, emoteEnvelope);
  } else if (emote === 'meditate') {
    spineArchX = THREE.MathUtils.lerp(spineArchX, 0.03 + breath * 0.035, emoteEnvelope);
    spineTwistY *= 1 - emoteEnvelope;
    spineRollZ *= 1 - emoteEnvelope;
  } else if (emote === 'inspect') {
    spineArchX = THREE.MathUtils.lerp(spineArchX, -0.06, emoteEnvelope);
    spineTwistY = THREE.MathUtils.lerp(spineTwistY, 0.12, emoteEnvelope);
  }

  applyDampedBone(mem, bones, 'spine', spineArchX * 0.32, spineTwistY * 0.30, spineRollZ * 0.32, 8.5, dt);
  applyDampedBone(mem, bones, 'chest', spineArchX * 0.36 + breath * 0.014, spineTwistY * 0.38, spineRollZ * 0.36, 8.5, dt);
  applyDampedBone(mem, bones, 'upperChest', spineArchX * 0.32, spineTwistY * 0.32, spineRollZ * 0.32, 8.5, dt);

  // =========================================================================
  // 3. NECK & HEAD (Vestibular Horizon Reflex + Natural Curiosity + Gaze Tracking)
  // =========================================================================
  // Counter-pitch neck & head UP (+rx) during horizontal flight so eyes look naturally ahead!
  const flightHeadLift = grounded ? 0 : glide * 0.56 + boost * 0.26;
  const curiousLookY =
    (1 - glide * 0.75) *
    (Math.sin(t * 0.48) * 0.11 + Math.sin(t * 1.13 + 0.7) * 0.04);
  const curiousTiltZ = (1 - glide * 0.7) * (Math.sin(t * 0.61 - 0.5) * 0.045);

  let headX = flightHeadLift + pose.gazePitch * 0.72 + breath * 0.015;
  let headY =
    THREE.MathUtils.clamp(pose.gazeYaw * 0.78 + yawVel * 0.34, -0.68, 0.68) +
    curiousLookY * (Math.abs(pose.gazeYaw) < 0.08 ? 1 : 0.25);
  // Vestibular reflex: keep head gently counter-leveled against body banking roll!
  let headZ = THREE.MathUtils.clamp(-mem.rootRot.z * 0.42 + curiousTiltZ, -0.32, 0.32);

  if (emote === 'wave') {
    headZ = THREE.MathUtils.lerp(headZ, -0.10 + Math.sin(et * 4.5) * 0.04, emoteEnvelope);
    headX = THREE.MathUtils.lerp(headX, 0.05, emoteEnvelope);
  } else if (emote === 'wonder') {
    headX = THREE.MathUtils.lerp(headX, 0.22, emoteEnvelope);
    headY = THREE.MathUtils.lerp(headY, 0.08, emoteEnvelope);
  } else if (emote === 'meditate') {
    headX = THREE.MathUtils.lerp(headX, -0.06, emoteEnvelope);
    headY *= 1 - emoteEnvelope * 0.85;
    headZ *= 1 - emoteEnvelope * 0.85;
  } else if (emote === 'inspect') {
    headX = THREE.MathUtils.lerp(headX, -0.05, emoteEnvelope);
    headY = THREE.MathUtils.lerp(headY, -0.18 + Math.sin(et * 1.2) * 0.12, emoteEnvelope);
    headZ = THREE.MathUtils.lerp(headZ, 0.10, emoteEnvelope);
  }

  applyDampedBone(mem, bones, 'neck', headX * 0.42, headY * 0.40, headZ * 0.40, 9.0, dt);
  applyDampedBone(mem, bones, 'head', headX * 0.58, headY * 0.60, headZ * 0.60, 10.0, dt);

  // =========================================================================
  // 4. SHOULDERS, ARMS, ELBOWS & HANDS (Natural Human Mobility — ZERO A-Pose!)
  // =========================================================================
  // Define anatomical arm intent:
  //   abduct: 0 = hanging straight along hips, 0.22 = natural relaxed clearance, 1.57 = horizontal out, 2.5 = overhead
  //   flex:   + = arm swings FORWARD (-Z), - = arm sweeps BACK (+Z)
  //   elbow:  + = natural forearm flexion toward chest/face
  //   curlIn: + = forearm curls inward toward torso centerline
  let lAbduct = isMale ? 0.16 : 0.14;
  let rAbduct = isMale ? 0.16 : 0.14;
  let lFlex = 0.06 + Math.sin(t * 0.9) * 0.03;
  let rFlex = 0.05 + Math.sin(t * 0.9 + 1.4) * 0.03;
  let lElbow = forearmNeutralX + (isMale ? 0.14 : 0.18) + breath * 0.025;
  let rElbow = forearmNeutralX + (isMale ? 0.12 : 0.16) - breath * 0.025;
  let lCurlIn = 0.08;
  let rCurlIn = 0.08;
  let lShZ = -0.02 + breath * 0.018;
  let rShZ = 0.02 - breath * 0.018;
  let lWristX = 0.06;
  let lWristY = 0.04;
  let lWristZ = 0.05;
  let rWristX = 0.06;
  let rWristY = -0.04;
  let rWristZ = -0.05;

  if (grounded) {
    // Natural human bipedal standing / walking / sprinting arm swing (relaxed arms resting naturally at sides)
    const swing = Math.sin(wp) * (0.34 + runBlend * 0.42) * walkSpeedNorm;
    const idleW = 1 - Math.min(1, walkSpeedNorm * 2.5);
    lAbduct = (isMale ? 0.085 : 0.065) + runBlend * 0.09 + breath * 0.012 * idleW;
    rAbduct = (isMale ? 0.095 : 0.075) + runBlend * 0.09 - breath * 0.010 * idleW;
    lFlex = -swing + idleW * (0.05 + Math.sin(t * 0.85) * 0.025);
    rFlex = swing + idleW * (0.02 + Math.sin(t * 0.85 + 1.6) * 0.025);
    lElbow = forearmNeutralX + 0.16 + walkSpeedNorm * 0.24 + runBlend * 0.62 + Math.max(0, -swing) * 0.35 + idleW * 0.04;
    rElbow = forearmNeutralX + 0.12 + walkSpeedNorm * 0.24 + runBlend * 0.62 + Math.max(0, swing) * 0.35;
    lCurlIn = 0.10 + runBlend * 0.22;
    rCurlIn = 0.08 + runBlend * 0.22;
    lShZ = -0.035 + breath * 0.014;
    rShZ = 0.035 - breath * 0.014;
  } else {
    // Zero-G Hover -> Buoyant Cruise -> Aerodynamic Soar!
    const bankWing = THREE.MathUtils.clamp(yawVel * 0.22 + strafeNorm * 0.28, -0.35, 0.35);
    const swimL = Math.sin(phase);
    const swimR = Math.sin(phase + 1.45);

    // Hover idle: relaxed natural arms gently poised (abduct ~0.24, soft elbow curve, buoyant drift)
    const hoverAbductL = (isMale ? 0.24 : 0.22) + Math.sin(t * 1.15) * 0.05;
    const hoverAbductR = (isMale ? 0.24 : 0.22) + Math.sin(t * 1.15 + 1.3) * 0.05;
    const hoverFlexL = 0.12 + Math.sin(t * 1.05 - 0.5) * 0.07;
    const hoverFlexR = 0.10 + Math.sin(t * 1.05 + 0.9) * 0.07;

    // Aerodynamic flight/soar: arms sweep smoothly back at ~22°-34° off the ribcage, elbows relaxed,
    // banking dynamically into turns, and lifting subtly during descent or pushing down on ascent!
    const vertArmShift = THREE.MathUtils.clamp(-vertVel * 0.022, -0.25, 0.32);
    const flyAbductL = THREE.MathUtils.clamp(0.30 - boost * 0.10 + swimL * 0.06 + vertArmShift - bankWing * 0.5, 0.12, 0.85);
    const flyAbductR = THREE.MathUtils.clamp(0.30 - boost * 0.10 + swimR * 0.06 + vertArmShift + bankWing * 0.5, 0.12, 0.85);
    const flyFlexL = -0.38 - boost * 0.24 + swimL * 0.08;
    const flyFlexR = -0.38 - boost * 0.24 + swimR * 0.08;

    lAbduct = THREE.MathUtils.lerp(hoverAbductL, flyAbductL, glide);
    rAbduct = THREE.MathUtils.lerp(hoverAbductR, flyAbductR, glide);
    lFlex = THREE.MathUtils.lerp(hoverFlexL, flyFlexL, glide);
    rFlex = THREE.MathUtils.lerp(hoverFlexR, flyFlexR, glide);
    lElbow = forearmNeutralX + THREE.MathUtils.lerp(0.28 + Math.sin(t * 1.2 - 0.8) * 0.07, 0.16 - boost * 0.06 + swimL * 0.05, glide);
    rElbow = forearmNeutralX + THREE.MathUtils.lerp(0.26 + Math.sin(t * 1.2 + 0.6) * 0.07, 0.16 - boost * 0.06 + swimR * 0.05, glide);
    lCurlIn = THREE.MathUtils.lerp(0.14, 0.02, glide);
    rCurlIn = THREE.MathUtils.lerp(0.14, 0.02, glide);
    lWristX = 0.08 + Math.sin(phase - 1.0) * 0.10;
    rWristX = 0.08 + Math.sin(phase + 0.5) * 0.10;
    lWristZ = 0.06 + Math.cos(phase - 0.8) * 0.08;
    rWristZ = -0.06 - Math.cos(phase + 0.6) * 0.08;
  }

  // Interactive Expressive Human Emote Overlays (smoothly blended via emoteEnvelope!)
  let rLowerWaveZ = -0.04;
  if (emote === 'wave') {
    // Unmistakable warm human greeting wave: right arm raised high, forearm up, oscillating side-to-side wave!
    const waveOsc = Math.sin(et * 6.5);
    rAbduct = THREE.MathUtils.lerp(rAbduct, 2.25, emoteEnvelope);
    rFlex = THREE.MathUtils.lerp(rFlex, 0.28, emoteEnvelope);
    rElbow = THREE.MathUtils.lerp(rElbow, 1.38 + waveOsc * 0.16, emoteEnvelope);
    rCurlIn = THREE.MathUtils.lerp(rCurlIn, 0.22 + waveOsc * 0.32, emoteEnvelope);
    rLowerWaveZ = THREE.MathUtils.lerp(-0.04, 0.35 + waveOsc * 0.28, emoteEnvelope);
    rWristZ = THREE.MathUtils.lerp(rWristZ, waveOsc * 0.38, emoteEnvelope);
    rShZ = THREE.MathUtils.lerp(rShZ, 0.18, emoteEnvelope);
    lAbduct = THREE.MathUtils.lerp(lAbduct, 0.14, emoteEnvelope);
    lFlex = THREE.MathUtils.lerp(lFlex, 0.05, emoteEnvelope);
    lElbow = THREE.MathUtils.lerp(lElbow, forearmNeutralX + 0.18, emoteEnvelope);
  } else if (emote === 'wonder') {
    // Reaching forward & skyward in awe toward the planet/stars
    const reachBreath = Math.sin(et * 1.8) * 0.06;
    rAbduct = THREE.MathUtils.lerp(rAbduct, 1.48, emoteEnvelope);
    rFlex = THREE.MathUtils.lerp(rFlex, 1.35 + reachBreath, emoteEnvelope);
    rElbow = THREE.MathUtils.lerp(rElbow, 0.26, emoteEnvelope);
    rCurlIn = THREE.MathUtils.lerp(rCurlIn, 0.08, emoteEnvelope);
    rWristX = THREE.MathUtils.lerp(rWristX, -0.25, emoteEnvelope);
    lAbduct = THREE.MathUtils.lerp(lAbduct, 0.36, emoteEnvelope);
    lFlex = THREE.MathUtils.lerp(lFlex, 0.38, emoteEnvelope);
    lElbow = THREE.MathUtils.lerp(lElbow, 0.45, emoteEnvelope);
  } else if (emote === 'meditate') {
    // Serene levitating meditation with hands poised gently forward/inward
    lAbduct = THREE.MathUtils.lerp(lAbduct, 0.32, emoteEnvelope);
    rAbduct = THREE.MathUtils.lerp(rAbduct, 0.32, emoteEnvelope);
    lFlex = THREE.MathUtils.lerp(lFlex, 0.30, emoteEnvelope);
    rFlex = THREE.MathUtils.lerp(rFlex, 0.30, emoteEnvelope);
    lElbow = THREE.MathUtils.lerp(lElbow, 0.88 + breath * 0.03, emoteEnvelope);
    rElbow = THREE.MathUtils.lerp(rElbow, 0.88 + breath * 0.03, emoteEnvelope);
    lCurlIn = THREE.MathUtils.lerp(lCurlIn, 0.52, emoteEnvelope);
    rCurlIn = THREE.MathUtils.lerp(rCurlIn, 0.52, emoteEnvelope);
    lWristX = THREE.MathUtils.lerp(lWristX, -0.18, emoteEnvelope);
    rWristX = THREE.MathUtils.lerp(rWristX, -0.18, emoteEnvelope);
  } else if (emote === 'soar') {
    // Open-armed joyful celestial stretch
    lAbduct = THREE.MathUtils.lerp(lAbduct, 1.78 + Math.sin(et * 2.4) * 0.14, emoteEnvelope);
    rAbduct = THREE.MathUtils.lerp(rAbduct, 1.78 + Math.sin(et * 2.4 + 0.5) * 0.14, emoteEnvelope);
    lFlex = THREE.MathUtils.lerp(lFlex, -0.18, emoteEnvelope);
    rFlex = THREE.MathUtils.lerp(rFlex, -0.18, emoteEnvelope);
    lElbow = THREE.MathUtils.lerp(lElbow, 0.16, emoteEnvelope);
    rElbow = THREE.MathUtils.lerp(rElbow, 0.16, emoteEnvelope);
    lCurlIn = THREE.MathUtils.lerp(lCurlIn, -0.16, emoteEnvelope);
    rCurlIn = THREE.MathUtils.lerp(rCurlIn, -0.16, emoteEnvelope);
  } else if (emote === 'inspect') {
    // Contemplative hand raised near chin/chest
    rAbduct = THREE.MathUtils.lerp(rAbduct, 0.32, emoteEnvelope);
    rFlex = THREE.MathUtils.lerp(rFlex, 0.88, emoteEnvelope);
    rElbow = THREE.MathUtils.lerp(rElbow, 1.48, emoteEnvelope);
    rCurlIn = THREE.MathUtils.lerp(rCurlIn, 0.56, emoteEnvelope);
    lAbduct = THREE.MathUtils.lerp(lAbduct, 0.22, emoteEnvelope);
    lFlex = THREE.MathUtils.lerp(lFlex, 0.28, emoteEnvelope);
    lElbow = THREE.MathUtils.lerp(lElbow, 0.92, emoteEnvelope);
    lCurlIn = THREE.MathUtils.lerp(lCurlIn, 0.58, emoteEnvelope);
  }

  // Convert anatomical angles -> verified GLB bone Euler rotations
  const lUpperZ = restArmAdduct - lAbduct;
  const rUpperZ = -(restArmAdduct - rAbduct);

  applyDampedBone(mem, bones, 'lShoulder', 0, 0, lShZ, 9, dt);
  applyDampedBone(mem, bones, 'lUpperArm', lFlex, -lCurlIn * 0.35, lUpperZ, 9.5, dt);
  applyDampedBone(mem, bones, 'lLowerArm', lElbow, -lCurlIn, 0.04, 10.5, dt);
  applyDampedBone(mem, bones, 'lHand', lWristX, lWristY, lWristZ, 11, dt);

  applyDampedBone(mem, bones, 'rShoulder', 0, 0, rShZ, 9, dt);
  applyDampedBone(mem, bones, 'rUpperArm', rFlex, rCurlIn * 0.35, rUpperZ, 9.5, dt);
  applyDampedBone(mem, bones, 'rLowerArm', rElbow, rCurlIn, rLowerWaveZ, 10.5, dt);
  applyDampedBone(mem, bones, 'rHand', rWristX, rWristY, rWristZ, 11, dt);

  // =========================================================================
  // 5. LEGS, KNEES & FEET (Grounded Bipedal Gait vs Fluid Zero-G Hover/Soar)
  // =========================================================================
  let lHipX = 0;
  let rHipX = 0;
  let lHipY = 0;
  let rHipY = 0;
  let lHipZ = restLegAdduct;
  let rHipZ = -restLegAdduct;
  let lKneeX = -0.06;
  let rKneeX = -0.06;
  let lFootX = 0;
  let rFootX = 0;

  if (grounded) {
    if (walkSpeedNorm > 0.04) {
      // Biomechanical bipedal walk & run stride
      const strideAmp = (0.38 + runBlend * 0.36) * walkSpeedNorm;
      const sinL = Math.sin(wp);
      const sinR = Math.sin(wp + Math.PI);
      const liftL = Math.max(0, Math.cos(wp));
      const liftR = Math.max(0, Math.cos(wp + Math.PI));

      lHipX = sinL * strideAmp + runBlend * 0.08;
      rHipX = sinR * strideAmp + runBlend * 0.08;
      lKneeX = -(0.06 + liftL * (0.62 + runBlend * 0.65) * walkSpeedNorm + Math.max(0, -sinL) * 0.18 * walkSpeedNorm);
      rKneeX = -(0.06 + liftR * (0.62 + runBlend * 0.65) * walkSpeedNorm + Math.max(0, -sinR) * 0.18 * walkSpeedNorm);
      lFootX = sinL * 0.18 * walkSpeedNorm - liftL * 0.12 * walkSpeedNorm;
      rFootX = sinR * 0.18 * walkSpeedNorm - liftR * 0.12 * walkSpeedNorm;
    } else {
      // Grounded natural relaxed stance (subtle organic contrapposto weight rest)
      lHipX = 0.05;
      rHipX = -0.03;
      lHipY = 0.04;
      rHipY = -0.02;
      lHipZ = restLegAdduct - 0.028;
      rHipZ = -restLegAdduct + 0.022;
      lKneeX = -0.105;
      rKneeX = -0.042;
      lFootX = 0.05;
      rFootX = 0.02;
    }
  } else {
    // Graceful weightless aerial posture:
    // Hover: asymmetrical natural floating pose (left knee gracefully bent higher, right leg extended softly)
    // Soar: streamlined aerodynamic leg line with gentle alternating wind-flutter
    const legL = phase;
    const legR = phase + 2.5;
    const hoverHipL = (isMale ? 0.24 : 0.30) + Math.sin(t * 1.1) * 0.05;
    const hoverHipR = (isMale ? -0.06 : -0.10) + Math.sin(t * 1.1 + 1.8) * 0.04;
    const hoverKneeL = -(isMale ? 0.48 : 0.62) + Math.sin(t * 1.1 - 0.6) * 0.06;
    const hoverKneeR = -(isMale ? 0.16 : 0.24) + Math.sin(t * 1.1 + 1.2) * 0.05;

    const flyHipL = -0.06 - boost * 0.08 + Math.sin(legL) * (0.10 + glide * 0.04);
    const flyHipR = -0.10 - boost * 0.08 + Math.sin(legR) * (0.10 + glide * 0.04);
    const flyKneeL = -(0.18 + boost * 0.06) + Math.sin(legL - 0.8) * 0.11;
    const flyKneeR = -(0.14 + boost * 0.06) + Math.sin(legR - 0.8) * 0.11;

    lHipX = THREE.MathUtils.lerp(hoverHipL, flyHipL, glide);
    rHipX = THREE.MathUtils.lerp(hoverHipR, flyHipR, glide);
    lKneeX = Math.min(-0.06, THREE.MathUtils.lerp(hoverKneeL, flyKneeL, glide));
    rKneeX = Math.min(-0.06, THREE.MathUtils.lerp(hoverKneeR, flyKneeR, glide));
    lHipY = (isMale ? 0.06 : 0.12) * (1 - glide);
    rHipY = -(isMale ? 0.04 : 0.08) * (1 - glide);
    lHipZ = restLegAdduct - 0.03 * (1 - glide);
    rHipZ = -restLegAdduct + 0.03 * (1 - glide);
    lFootX = -(0.26 + glide * 0.24 + boost * 0.08) + Math.sin(legL - 1.3) * 0.05;
    rFootX = -(0.28 + glide * 0.24 + boost * 0.08) + Math.sin(legR - 1.3) * 0.05;

    if (emote === 'meditate') {
      // Levitating crossed/folded legs
      lHipX = THREE.MathUtils.lerp(lHipX, 0.92, emoteEnvelope);
      rHipX = THREE.MathUtils.lerp(rHipX, 0.84, emoteEnvelope);
      lHipY = THREE.MathUtils.lerp(lHipY, -0.45, emoteEnvelope);
      rHipY = THREE.MathUtils.lerp(rHipY, 0.45, emoteEnvelope);
      lHipZ = THREE.MathUtils.lerp(lHipZ, restLegAdduct - 0.36, emoteEnvelope);
      rHipZ = THREE.MathUtils.lerp(rHipZ, -restLegAdduct + 0.36, emoteEnvelope);
      lKneeX = THREE.MathUtils.lerp(lKneeX, -1.68, emoteEnvelope);
      rKneeX = THREE.MathUtils.lerp(rKneeX, -1.58, emoteEnvelope);
    }
  }

  applyDampedBone(mem, bones, 'lUpperLeg', lHipX, lHipY, lHipZ, 9.5, dt);
  applyDampedBone(mem, bones, 'lLowerLeg', Math.min(-0.04, lKneeX), 0, isReal ? 0.03 : 0, 10.5, dt);
  applyDampedBone(mem, bones, 'lFoot', lFootX, 0, 0, 10.5, dt);
  applyDampedBone(mem, bones, 'lToe', grounded ? 0 : -0.14, 0, 0, 10, dt);

  applyDampedBone(mem, bones, 'rUpperLeg', rHipX, rHipY, rHipZ, 9.5, dt);
  applyDampedBone(mem, bones, 'rLowerLeg', Math.min(-0.04, rKneeX), 0, isReal ? -0.03 : 0, 10.5, dt);
  applyDampedBone(mem, bones, 'rFoot', rFootX, 0, 0, 10.5, dt);
  applyDampedBone(mem, bones, 'rToe', grounded ? 0 : -0.14, 0, 0, 10, dt);

  // =========================================================================
  // 6. SECONDARY CLOTH & HAIR PHYSICS (Wind flutter, inertia sway)
  // =========================================================================
  const windFreq = 2.2 + glide * 3.6 + runBlend * 2.2;
  const swayZ = THREE.MathUtils.clamp(pose.roll * 0.4 - yawVel * 0.24 - strafeNorm * 0.25, -0.40, 0.40);
  const skirtWave = Math.sin(t * windFreq) * (0.03 + glide * 0.045 + walkSpeedNorm * 0.04);
  const skirtWave2 = Math.sin(t * windFreq - 0.9) * (0.04 + glide * 0.055 + walkSpeedNorm * 0.05);

  applyDampedBone(mem, bones, 'lSleeve', -0.10 - glide * 0.26 + Math.sin(t * windFreq) * 0.09, 0, -0.10, 10, dt);
  applyDampedBone(mem, bones, 'rSleeve', -0.10 - glide * 0.26 + Math.sin(t * windFreq + 1.2) * 0.09, 0, 0.10, 10, dt);
  applyDampedBone(mem, bones, 'lSkirtBack1', -0.04 + glide * 0.12 + skirtWave, 0, -0.02 + swayZ * 0.22, 10, dt);
  applyDampedBone(mem, bones, 'lSkirtBack2', -0.02 - glide * 0.04 + skirtWave2, 0, swayZ * 0.30, 10, dt);
  applyDampedBone(mem, bones, 'rSkirtBack1', -0.04 + glide * 0.12 - skirtWave * 0.85, 0, 0.02 + swayZ * 0.22, 10, dt);
  applyDampedBone(mem, bones, 'rSkirtBack2', -0.02 - glide * 0.04 - skirtWave2 * 0.85, 0, swayZ * 0.30, 10, dt);
  applyDampedBone(mem, bones, 'lSkirtFront1', 0.12 + Math.max(0, lHipX) * 0.72 + Math.sin(t * windFreq + 0.5) * 0.03, 0, 0, 11, dt);
  applyDampedBone(mem, bones, 'rSkirtFront1', 0.12 + Math.max(0, rHipX) * 0.72 + Math.sin(t * windFreq + 1.8) * 0.03, 0, 0, 11, dt);
  applyDampedBone(mem, bones, 'lSkirtSide1', -glide * 0.06, 0, -(0.08 + Math.sin(t * windFreq) * 0.035) + swayZ * 0.26, 10, dt);
  applyDampedBone(mem, bones, 'rSkirtSide1', -glide * 0.06, 0, 0.08 + Math.cos(t * windFreq) * 0.035 + swayZ * 0.26, 10, dt);

  const hWave = Math.sin(t * (2.0 + glide * 3.5)) * (0.045 + glide * 0.065);
  const hWaveTip = Math.sin(t * (2.0 + glide * 3.5) - 1.0) * (0.065 + glide * 0.09);
  applyDampedBone(mem, bones, 'hairBackMid', -(0.06 + glide * 0.46 + boost * 0.18) + hWave, 0, swayZ * 0.65, 9, dt);
  applyDampedBone(mem, bones, 'hairBackTip', -(0.05 + glide * 0.36) + hWaveTip, 0, swayZ * 0.90, 9, dt);
  applyDampedBone(mem, bones, 'hairLeftSide', -(0.04 + glide * 0.28) + hWave * 0.6, 0, -0.05 + swayZ * 0.55, 9, dt);
  applyDampedBone(mem, bones, 'hairRightSide', -(0.04 + glide * 0.28) - hWave * 0.6, 0, 0.05 + swayZ * 0.55, 9, dt);
  applyDampedBone(mem, bones, 'hairSideTailMid', -(0.06 + glide * 0.42 + boost * 0.16) + hWave * 0.9, 0, -0.08 + swayZ * 0.75, 9, dt);
  applyDampedBone(mem, bones, 'hairSideTailTip', -(0.05 + glide * 0.34) + hWaveTip, 0, -0.06 + swayZ * 0.95, 9, dt);

  // =========================================================================
  // 7. ORGANIC IRREGULAR HUMAN BLINKING (with calm closed-eyes in Meditate!)
  // =========================================================================
  mem.blinkTimer += dt;
  let blinkAmt = 0;
  if (emote === 'meditate') {
    blinkAmt = 0.88 * emoteEnvelope;
  } else {
    const dur = 0.17;
    if (mem.blinkTimer > mem.nextBlinkInterval) {
      const u = (mem.blinkTimer - mem.nextBlinkInterval) / dur;
      if (u <= 1.0) {
        blinkAmt = Math.sin(u * Math.PI);
        blinkAmt *= blinkAmt;
      } else if (mem.doubleBlink && u <= 2.35 && u >= 1.35) {
        const u2 = u - 1.35;
        blinkAmt = Math.sin(u2 * Math.PI);
        blinkAmt *= blinkAmt;
      } else if (u > (mem.doubleBlink ? 2.4 : 1.05)) {
        mem.blinkTimer = 0;
        const hash = Math.abs(Math.sin(t * 17.31));
        mem.nextBlinkInterval = 2.6 + hash * 3.1;
        mem.doubleBlink = hash > 0.74;
      }
    }
  }
  for (let i = 0; i < blinkEntries.length; i++) {
    const e = blinkEntries[i];
    e.inf[e.idx] = blinkAmt;
  }
}
