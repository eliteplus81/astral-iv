import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANETARY_REALMS } from '../planetary/planetaryTerrain';
import { useUniverseStore } from '../../store/useUniverseStore';

function buildEnvironment(gl: THREE.WebGLRenderer, signIndex: number | null, resolution: number) {
    const pmrem = new THREE.PMREMGenerator(gl);

    const envScene = new THREE.Scene();

    const realm = signIndex === null ? null : PLANETARY_REALMS[signIndex] ?? PLANETARY_REALMS[0];
    const isInsidePlanet = realm !== null;

    // 1. Sky / Space HDR reflection dome matched directly to the active planet's real Sun direction & atmosphere
    const domeGeo = new THREE.SphereGeometry(50, 40, 20);
    const zenith = new THREE.Color(isInsidePlanet && realm ? realm.skyZenith : '#081124').lerp(
      new THREE.Color('#283C5C'),
      isInsidePlanet ? 0.14 : 0.24,
    );
    const horizon = new THREE.Color(isInsidePlanet && realm ? realm.skyHorizon : '#344E74').multiplyScalar(
      isInsidePlanet ? 1.22 : 0.65,
    );
    const nadir = new THREE.Color(isInsidePlanet && realm ? realm.terrainColorMid : '#10182A').multiplyScalar(
      isInsidePlanet ? 0.92 : 0.44,
    );
    const sunCol = new THREE.Color(isInsidePlanet && realm ? realm.sunColor : '#FFF4E0');
    const sunDir = isInsidePlanet && realm
      ? new THREE.Vector3(
          Math.cos(realm.sunElevation) * Math.sin(realm.sunAzimuth) * 1.1,
          Math.max(0.32, Math.sin(realm.sunElevation) + 0.08),
          -Math.cos(realm.sunElevation) * Math.cos(realm.sunAzimuth) * 0.35 + 0.48,
        ).normalize()
      : new THREE.Vector3(0.56, 0.54, 0.62).normalize();
    const secondaryBounce = isInsidePlanet
      ? signIndex === 3
        ? new THREE.Color('#5A96E8') // Earthshine on Moon
        : signIndex === 9
          ? new THREE.Color('#E8C996') // Cassini ring-shine on Saturn
          : signIndex === 7
            ? new THREE.Color('#5A84B8') // Blue nitrogen haze bounce on Pluto
            : new THREE.Color(realm?.skyHorizon ?? '#6E8AB0')
      : new THREE.Color('#6496D8');

    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uZenith: { value: zenith },
        uHorizon: { value: horizon },
        uNadir: { value: nadir },
        uSunCol: { value: sunCol },
        uSunDir: { value: sunDir },
        uBounceCol: { value: secondaryBounce },
        uIsPlanet: { value: isInsidePlanet ? 1.0 : 0.0 },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uNadir;
        uniform vec3 uSunCol;
        uniform vec3 uSunDir;
        uniform vec3 uBounceCol;
        uniform float uIsPlanet;
        void main() {
          float y = vDir.y;
          vec3 col = y >= 0.0
            ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.56))
            : mix(uHorizon, uNadir, pow(clamp(-y, 0.0, 1.0), 0.48));
          // True-direction multi-lobe HDR solar specular key + atmospheric horizon scatter + studio fill/rim
          // Gives aerospace titanium, Kapton gold foil, glass canopies, and human skin/eyes crisp photographic IBL!
          vec3 sDir = normalize(uSunDir);
          float sDot = max(0.0, dot(vDir, sDir));
          float sunCore = pow(sDot, 160.0);
          float sunHot = pow(sDot, 28.0);
          float sunGlow = pow(sDot, 4.5);
          float horizonBand = exp(-abs(y) * 4.8);
          vec3 rimDir = normalize(vec3(-sDir.x, 0.36, -sDir.z));
          float rimGlow = pow(max(0.0, dot(vDir, rimDir)), 4.5);
          float softFill = pow(max(0.0, dot(vDir, normalize(vec3(-0.35, 0.42, 0.78)))), 3.0);
          col += uHorizon * horizonBand * mix(0.32, 0.54, uIsPlanet);
          col += uSunCol * (sunCore * 11.5 + sunHot * 3.6 + sunGlow * 0.72);
          col += mix(uHorizon, uBounceCol, 0.55) * rimGlow * 0.62;
          col += mix(uHorizon, vec3(0.85, 0.90, 0.98), 0.35) * softFill * 0.38;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    envScene.add(domeMesh);

    try {
      return pmrem.fromScene(envScene, 0, 0.1, 100, { size: resolution });
    } finally {
      domeGeo.dispose();
      domeMat.dispose();
      pmrem.dispose();
    }
}

export function CosmicEnvironment({ resolution = 64 }: { resolution?: number }) {
  const { gl, scene } = useThree();
  const signIndex = useUniverseStore((s) => s.activeRealm.kind === 'planet' ? s.activeRealm.signIndex : null);
  const cache = useRef(new Map<string, THREE.WebGLRenderTarget>());

  useEffect(() => {
    const previousEnvironment = scene.environment;
    const targets = cache.current;
    return () => {
      scene.environment = previousEnvironment;
      for (const target of targets.values()) target.dispose();
      targets.clear();
    };
  }, [gl, scene]);

  useEffect(() => {
    const targets = cache.current;
    const key = `${signIndex ?? 'space'}:${resolution}`;
    const existing = targets.get(key);
    if (existing) {
      targets.delete(key);
      targets.set(key, existing);
      scene.environment = existing.texture;
      return;
    }

    // Let the new scene paint with its direct lights before generating reflections.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const target = generateReflection(gl, signIndex, resolution);
        if (!target) return;
        targets.set(key, target);
        scene.environment = target.texture;
        if (targets.size > 4) {
          const oldest = targets.keys().next();
          if (!oldest.done) {
            targets.get(oldest.value)?.dispose();
            targets.delete(oldest.value);
          }
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [gl, resolution, scene, signIndex]);

  return null;
}

function generateReflection(gl: THREE.WebGLRenderer, signIndex: number | null, resolution: number) {
  try {
    return buildEnvironment(gl, signIndex, resolution);
  } catch (error) {
    console.warn('Planet reflections could not be generated.', error);
    return null;
  }
}
