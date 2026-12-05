/**
 * Atmosphere — Builder C Module
 * Harmattan haze particle system, three lighting moods with smooth transitions
 */

import * as THREE from 'three';
import { MoodConfig } from '../utils/types.js';
import { createHazeMaterial } from '../utils/materials.js';
import { ClickableObject } from '../utils/types.js';

/**
 * Create the atmosphere group with lights and particles
 * @param moodConfig - Current mood configuration
 * @returns Object containing the atmosphere group and clickable objects (sun for interaction)
 */
export function createAtmosphere(moodConfig: MoodConfig): { group: THREE.Group; clickables: ClickableObject[] } {
  const group = new THREE.Group();
  group.name = 'atmosphere';

  // Sun light (directional) - main light source
  const sunLight = new THREE.DirectionalLight(moodConfig.sunColor, moodConfig.sunIntensity);
  sunLight.name = 'sun';
  sunLight.position.copy(moodConfig.sunPosition);
  sunLight.castShadow = true;
  
  // Shadow camera covering scene bounds (~80x80 area, height up to 50)
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 120;
  sunLight.shadow.camera.left = -50;
  sunLight.shadow.camera.right = 50;
  sunLight.shadow.camera.top = 50;
  sunLight.shadow.camera.bottom = -50;
  sunLight.shadow.bias = -0.001;
  sunLight.shadow.normalBias = 0.02;
  sunLight.shadow.radius = 2; // PCFSoftShadowMap (renderer configured in main.ts)
  group.add(sunLight);

  // Ambient light - base illumination
  const ambientLight = new THREE.AmbientLight(moodConfig.ambientColor, moodConfig.ambientIntensity);
  ambientLight.name = 'ambient';
  group.add(ambientLight);

  // Hemisphere light for subtle sky/ground fill
  // Sky color from ambient, ground color darker for subtle contrast
  const hemiLight = new THREE.HemisphereLight(
    moodConfig.ambientColor,
    0x1A1A2E, // Dark ground color
    0.25
  );
  hemiLight.name = 'hemisphere';
  group.add(hemiLight);

  // Harmattan haze particle system (~500 particles)
  const particleCount = 500;
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  // Spread particles in volume: x: [-40,40], y: [-10,30], z: [-40,40]
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 80;     // x: [-40, 40]
    positions[i * 3 + 1] = Math.random() * 40 - 10;    // y: [-10, 30]
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80; // z: [-40, 40]
    sizes[i] = Math.random() * 0.2 + 0.1;              // size: 0.1 - 0.3
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  // Create haze material with mood's particle color, opacity 0.4 for noon/sunset
  const initialOpacity = moodConfig.enableParticles ? 0.4 : 0;
  const particleMaterial = createHazeMaterial(moodConfig.particleColor, 0.15);
  particleMaterial.opacity = initialOpacity;

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = 'haze-particles';
  particles.frustumCulled = false; // Prevent culling since particles animate
  particles.visible = moodConfig.enableParticles;
  group.add(particles);

  // Clickable objects - sun for future interaction
  // Wrap sun light in a Group since ClickableObject expects Mesh | Group
  const sunClickable = new THREE.Group();
  sunClickable.name = 'sun-clickable';
  sunClickable.add(sunLight);
  sunClickable.position.copy(sunLight.position);
  
  const clickables: ClickableObject[] = [
    {
      mesh: sunClickable,
      type: 'street-sign', // Reuse existing type for sun interaction
      id: 'sun',
    },
  ];

  return { group, clickables };
}
