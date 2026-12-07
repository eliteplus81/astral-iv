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

    // 1. Sky / Space hemisphere dome matched directly to the active realm's sky & ground bounce
    const domeGeo = new THREE.SphereGeometry(50, 32, 16);
    const zenith = new THREE.Color(isInsidePlanet && realm ? realm.skyZenith : '#0A1428').lerp(
      new THREE.Color('#283C5C'),
      isInsidePlanet ? 0.18 : 0.22,
    );
    const horizon = new THREE.Color(isInsidePlanet && realm ? realm.skyHorizon : '#304668').multiplyScalar(
      isInsidePlanet ? 1.15 : 0.55,
    );
    const nadir = new THREE.Color(isInsidePlanet && realm ? realm.terrainColorMid : '#0E1422').multiplyScalar(
      isInsidePlanet ? 0.85 : 0.38,
    );
    const sunCol = new THREE.Color(isInsidePlanet && realm ? realm.sunColor : '#FFF3DC');

    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uZenith: { value: zenith },
        uHorizon: { value: horizon },
        uNadir: { value: nadir },
        uSunCol: { value: sunCol },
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
        void main() {
          float y = vDir.y;
          vec3 col = y >= 0.0
            ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.58))
            : mix(uHorizon, uNadir, pow(clamp(-y, 0.0, 1.0), 0.52));
          // Crisp multi-lobe HDR solar key + atmospheric horizon band + cool sky bounce for realistic PBR metals/stone
          vec3 sunDir = normalize(vec3(0.54, 0.50, 0.66));
          float sunCore = pow(max(0.0, dot(vDir, sunDir)), 140.0);
          float sunHot = pow(max(0.0, dot(vDir, sunDir)), 24.0);
          float sunGlow = pow(max(0.0, dot(vDir, sunDir)), 4.0);
          float horizonBand = exp(-abs(y) * 5.2);
          vec3 rimDir = normalize(vec3(-0.64, 0.34, -0.68));
          float rimGlow = pow(max(0.0, dot(vDir, rimDir)), 5.0);
          col += uHorizon * horizonBand * 0.42;
          col += uSunCol * (sunCore * 9.5 + sunHot * 3.2 + sunGlow * 0.65);
          col += mix(uHorizon, vec3(0.48, 0.64, 0.86), 0.45) * rimGlow * 0.52;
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
