/**
 * Atmosphere — Builder C Module
 * Placeholder for harmattan haze particles, three lighting moods, smooth transitions
 * Will be implemented by Builder C
 */

import * as THREE from 'three';
import { MoodConfig } from '../utils/types.js';
import { createHazeMaterial } from '../utils/materials.js';

export function createAtmosphere(moodConfig: MoodConfig): THREE.Group {
  const group = new THREE.Group();
  group.name = 'atmosphere';

  // Sun light (directional)
  const sunLight = new THREE.DirectionalLight(moodConfig.sunColor, moodConfig.sunIntensity);
  sunLight.name = 'sun';
  sunLight.position.copy(moodConfig.sunPosition);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 100;
  sunLight.shadow.camera.left = -40;
  sunLight.shadow.camera.right = 40;
  sunLight.shadow.camera.top = 40;
  sunLight.shadow.camera.bottom = -40;
  sunLight.shadow.bias = -0.001;
  sunLight.shadow.normalBias = 0.02;
  group.add(sunLight);

  // Ambient light
  const ambientLight = new THREE.AmbientLight(moodConfig.ambientColor, moodConfig.ambientIntensity);
  ambientLight.name = 'ambient';
  group.add(ambientLight);

  // Hemisphere light for subtle fill
  const hemiLight = new THREE.HemisphereLight(
    moodConfig.ambientColor,
    0x1A1A2E,
    0.3
  );
  hemiLight.name = 'hemisphere';
  group.add(hemiLight);

  // Harmattan haze particle system
  if (moodConfig.enableParticles) {
    const particleCount = 500;
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Spread particles in a box around the scene
      positions[i * 3] = (Math.random() - 0.5) * 80;     // x
      positions[i * 3 + 1] = Math.random() * 30 - 10;     // y (-10 to 20)
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;  // z
      sizes[i] = Math.random() * 0.3 + 0.1;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const particleMaterial = createHazeMaterial(moodConfig.particleColor, 0.2);
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.name = 'haze-particles';
    particles.frustumCulled = false; // Prevent culling since particles move
    group.add(particles);
  }

  // TODO: Builder C will implement:
  // - Full harmattan haze particle system with gold/orange colors
  // - Three lighting moods (noon, sunset, night) with smooth transitions
  // - String lights on buildings for night mood
  // - Fireworks particles for night mood
  // - Window glows that respond to mood changes

  console.log('[Atmosphere] Placeholder created - Builder C to implement');

  return group;
}
