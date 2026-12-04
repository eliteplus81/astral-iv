import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { UNIVERSE_SCALE } from '../../config/app';
import { getCosmosTheme } from '../../framework/cosmosConfig';
import { ZODIAC_SIGNS } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';
import { NEBULA_SKYBOX_FRAGMENT, NEBULA_SKYBOX_VERTEX } from '../shaders/nebulaSkybox';

export function NebulaSkybox() {
  const activeExteriorIndex = useUniverseStore((s) => s.activeExteriorIndex);
  const reducedMotion = useUniverseStore((s) => s.reducedMotion);
  const cosmos = useUniverseStore((s) => s.cosmos);

  const initialTheme = getCosmosTheme(cosmos.themeId);

  const targetVoidDeep = useRef(new THREE.Color(initialTheme.voidDeep));
  const targetVoidZenith = useRef(new THREE.Color(initialTheme.voidZenith));
  const targetMilkyWay = useRef(new THREE.Color(initialTheme.milkyWay));
  const targetFire = useRef(new THREE.Color(initialTheme.fireNebula));
  const targetEarth = useRef(new THREE.Color(initialTheme.earthNebula));
  const targetAir = useRef(new THREE.Color(initialTheme.airNebula));
  const targetWater = useRef(new THREE.Color(initialTheme.waterNebula));
  const targetTint = useRef(new THREE.Color(ZODIAC_SIGNS[activeExteriorIndex].visual.secondaryColor));
  const targetNebIntensity = useRef(initialTheme.nebulaIntensity);
  const targetMwIntensity = useRef(initialTheme.milkyWayIntensity);
  const targetShowArms = useRef(cosmos.showElementalArms ? 1.0 : 0.0);

  const material = useMemo(() => {
    const t0 = getCosmosTheme('prismatic');
    return new THREE.ShaderMaterial({
      vertexShader: NEBULA_SKYBOX_VERTEX,
      fragmentShader: NEBULA_SKYBOX_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uVoidDeep: { value: new THREE.Color(t0.voidDeep) },
        uVoidZenith: { value: new THREE.Color(t0.voidZenith) },
        uMilkyWay: { value: new THREE.Color(t0.milkyWay) },
        uFireNeb: { value: new THREE.Color(t0.fireNebula) },
        uEarthNeb: { value: new THREE.Color(t0.earthNebula) },
        uAirNeb: { value: new THREE.Color(t0.airNebula) },
        uWaterNeb: { value: new THREE.Color(t0.waterNebula) },
        uActiveTint: { value: new THREE.Color('#56C4FF') },
        uNebulaIntensity: { value: t0.nebulaIntensity },
        uMilkyWayIntensity: { value: t0.milkyWayIntensity },
        uShowArms: { value: 1.0 },
        uMotionScale: { value: 1.0 },
      },
    });
  }, []);

  useEffect(() => {
    const theme = getCosmosTheme(cosmos.themeId);
    const sign = ZODIAC_SIGNS[activeExteriorIndex];
    targetVoidDeep.current.set(theme.voidDeep);
    targetVoidZenith.current.set(theme.voidZenith);
    targetMilkyWay.current.set(theme.milkyWay);
    targetFire.current.set(theme.fireNebula);
    targetEarth.current.set(theme.earthNebula);
    targetAir.current.set(theme.airNebula);
    targetWater.current.set(theme.waterNebula);
    targetTint.current.set(sign.visual.secondaryColor);
    targetNebIntensity.current = theme.nebulaIntensity;
    targetMwIntensity.current = theme.milkyWayIntensity;
    targetShowArms.current = cosmos.showElementalArms ? 1.0 : 0.0;
  }, [activeExteriorIndex, cosmos.showElementalArms, cosmos.themeId]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = Math.min(1, dt * 3.2);
    material.uniforms.uTime.value += dt;
    material.uniforms.uMotionScale.value = reducedMotion ? 0.2 : 1.0;

    (material.uniforms.uVoidDeep.value as THREE.Color).lerp(targetVoidDeep.current, lerpRate);
    (material.uniforms.uVoidZenith.value as THREE.Color).lerp(targetVoidZenith.current, lerpRate);
    (material.uniforms.uMilkyWay.value as THREE.Color).lerp(targetMilkyWay.current, lerpRate);
    (material.uniforms.uFireNeb.value as THREE.Color).lerp(targetFire.current, lerpRate);
    (material.uniforms.uEarthNeb.value as THREE.Color).lerp(targetEarth.current, lerpRate);
    (material.uniforms.uAirNeb.value as THREE.Color).lerp(targetAir.current, lerpRate);
    (material.uniforms.uWaterNeb.value as THREE.Color).lerp(targetWater.current, lerpRate);
    (material.uniforms.uActiveTint.value as THREE.Color).lerp(targetTint.current, lerpRate);

    material.uniforms.uNebulaIntensity.value = THREE.MathUtils.lerp(
      material.uniforms.uNebulaIntensity.value as number,
      targetNebIntensity.current,
      lerpRate,
    );
    material.uniforms.uMilkyWayIntensity.value = THREE.MathUtils.lerp(
      material.uniforms.uMilkyWayIntensity.value as number,
      targetMwIntensity.current,
      lerpRate,
    );
    material.uniforms.uShowArms.value = THREE.MathUtils.lerp(
      material.uniforms.uShowArms.value as number,
      targetShowArms.current,
      lerpRate,
    );
  });

  return (
    <mesh name="nebula-skybox" material={material} frustumCulled={false}>
      <sphereGeometry args={[UNIVERSE_SCALE.skyboxRadius, 48, 32]} />
    </mesh>
  );
}
