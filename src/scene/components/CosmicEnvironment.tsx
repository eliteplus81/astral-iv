import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ZODIAC_SIGNS } from '../../framework/zodiac';
import { useUniverseStore } from '../../store/useUniverseStore';

function buildEnvironment(gl: THREE.WebGLRenderer, signIndex: number | null) {
    const pmrem = new THREE.PMREMGenerator(gl);

    const envScene = new THREE.Scene();

    const sign = signIndex === null ? null : ZODIAC_SIGNS[signIndex];
    const isInsidePlanet = sign !== null;

    // 1. Sky / Space hemisphere dome
    const domeGeo = new THREE.SphereGeometry(50, 32, 16);
    const zenith = new THREE.Color(isInsidePlanet && sign ? sign.visual.rimColor : '#091122').multiplyScalar(
      isInsidePlanet ? 0.55 : 0.45,
    );
    const horizon = new THREE.Color(isInsidePlanet && sign ? sign.visual.accentColor : '#283854').multiplyScalar(
      isInsidePlanet ? 0.85 : 0.35,
    );
    const nadir = new THREE.Color(isInsidePlanet && sign ? sign.visual.primaryColor : '#060810').multiplyScalar(
      isInsidePlanet ? 0.45 : 0.30,
    );

    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uZenith: { value: zenith },
        uHorizon: { value: horizon },
        uNadir: { value: nadir },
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
        void main() {
          float y = vDir.y;
          vec3 col = y >= 0.0
            ? mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.65))
            : mix(uHorizon, uNadir, pow(clamp(-y, 0.0, 1.0), 0.55));
          // Warm solar key hotspot for crisp natural catchlights on eyes & metals
          vec3 sunDir = normalize(vec3(0.45, 0.55, 0.65));
          float sunHot = pow(max(0.0, dot(vDir, sunDir)), 48.0);
          float sunGlow = pow(max(0.0, dot(vDir, sunDir)), 6.0);
          // Cool cosmic rim fill on opposite side
          vec3 rimDir = normalize(vec3(-0.65, 0.25, -0.70));
          float rimGlow = pow(max(0.0, dot(vDir, rimDir)), 8.0);
          col += vec3(4.5, 4.1, 3.5) * sunHot + vec3(0.65, 0.56, 0.42) * sunGlow;
          col += vec3(0.32, 0.46, 0.68) * rimGlow;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    envScene.add(domeMesh);

    try {
      return pmrem.fromScene(envScene, 0, 0.1, 100, { size: 128 });
    } finally {
      domeGeo.dispose();
      domeMat.dispose();
      pmrem.dispose();
    }
}

export function CosmicEnvironment() {
  const { gl, scene } = useThree();
  const signIndex = useUniverseStore((s) => s.activeRealm.kind === 'planet' ? s.activeRealm.signIndex : null);
  const cache = useRef(new Map<number | null, THREE.WebGLRenderTarget>());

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
    const existing = targets.get(signIndex);
    if (existing) {
      targets.delete(signIndex);
      targets.set(signIndex, existing);
      scene.environment = existing.texture;
      return;
    }

    // Let the new scene paint with its direct lights before generating reflections.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const target = generateReflection(gl, signIndex);
        if (!target) return;
        targets.set(signIndex, target);
        scene.environment = target.texture;
        if (targets.size > 3) {
          const oldest = targets.keys().next();
          if (!oldest.done) {
            targets.get(oldest.value)?.dispose();
            targets.delete(oldest.value);
          }
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [gl, scene, signIndex]);

  return null;
}

function generateReflection(gl: THREE.WebGLRenderer, signIndex: number | null) {
  try {
    return buildEnvironment(gl, signIndex);
  } catch (error) {
    console.warn('Planet reflections could not be generated.', error);
    return null;
  }
}
