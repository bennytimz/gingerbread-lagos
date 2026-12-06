/**
 * Atmosphere — Builder C Module
 * Harmattan haze particle system, three lighting moods with smooth transitions, night fireworks
 */

import * as THREE from 'three';
import { MoodConfig, MoodType } from '../utils/types.js';
import { createHazeMaterial } from '../utils/materials.js';
import { ClickableObject } from '../utils/types.js';

// ============================================
// Fireworks System (Night mood only)
// ============================================

interface FireworkParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  life: number;
  maxLife: number;
  size: number;
  isRocket: boolean; // true = ascending rocket, false = explosion particle
  userData?: {
    explosionHeight: number;
    explosionColor: THREE.Color;
    hasExploded: boolean;
  };
}

interface FireworksState {
  particles: FireworkParticle[];
  nextLaunchTime: number;
  launchInterval: number;
  isActive: boolean;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  points: THREE.Points;
  maxParticles: number;
}

// Firework colors: green, white, gold, red
const fireworkColors = [
  new THREE.Color(0x00FF00), // green
  new THREE.Color(0xFFFFFF), // white
  new THREE.Color(0xFFD700), // gold
  new THREE.Color(0xFF0000), // red
];

function createFireworksSystem(): FireworksState {
  const maxParticles = 2000; // Max particles for all fireworks combined
  const positions = new Float32Array(maxParticles * 3);
  const colors = new Float32Array(maxParticles * 3);
  const sizes = new Float32Array(maxParticles);
  const alphas = new Float32Array(maxParticles);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
  geometry.setDrawRange(0, 0);

  const material = new THREE.PointsMaterial({
    size: 0.3,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'fireworks';
  points.frustumCulled = false;
  points.visible = false;

  return {
    particles: [],
    nextLaunchTime: 0,
    launchInterval: 1.5, // seconds between launches
    isActive: false,
    geometry,
    material,
    points,
    maxParticles,
  };
}

function launchFirework(state: FireworksState): void {
  // Launch from random position around the village
  const launchX = (Math.random() - 0.5) * 60; // -30 to 30
  const launchZ = (Math.random() - 0.5) * 60; // -30 to 30
  const launchY = 0; // Ground level

  // Rocket ascends to explosion height
  const explosionHeight = 25 + Math.random() * 15; // 25-40 units high

  // Create rocket particle
  state.particles.push({
    position: new THREE.Vector3(launchX, launchY, launchZ),
    velocity: new THREE.Vector3(0, 15 + Math.random() * 5, 0), // Upward velocity
    color: new THREE.Color(0xFFD700), // Gold rocket trail
    life: 1.0,
    maxLife: 1.0,
    size: 0.5,
    isRocket: true,
    userData: {
      explosionHeight,
      explosionColor: fireworkColors[Math.floor(Math.random() * fireworkColors.length)],
      hasExploded: false,
    },
  });
}

function updateFireworks(state: FireworksState, delta: number, elapsed: number, currentMood: MoodType): void {
  // Only active at night
  const shouldBeActive = currentMood === 'night';
  
  if (shouldBeActive && !state.isActive) {
    state.isActive = true;
    state.points.visible = true;
    state.nextLaunchTime = elapsed + 0.5; // First launch after 0.5s
  } else if (!shouldBeActive && state.isActive) {
    state.isActive = false;
    state.points.visible = false;
    state.particles = []; // Clear all particles
    state.geometry.setDrawRange(0, 0);
    return;
  }

  if (!state.isActive) return;

  // Launch new fireworks
  if (elapsed >= state.nextLaunchTime) {
    launchFirework(state);
    state.nextLaunchTime = elapsed + state.launchInterval + Math.random() * 0.5; // 1.5-2.0s interval
  }

  // Update existing particles
  const positions = state.geometry.getAttribute('position');
  const colors = state.geometry.getAttribute('color');
  const sizes = state.geometry.getAttribute('size');
  const alphas = state.geometry.getAttribute('alpha');

  let aliveCount = 0;

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= delta;

    if (p.life <= 0) {
      // Particle dead, remove it
      state.particles.splice(i, 1);
      continue;
    }

    // Update position
    p.position.addScaledVector(p.velocity, delta);
    
    // Apply gravity to explosion particles
    if (!p.isRocket) {
      p.velocity.y -= 9.8 * delta * 0.3; // Reduced gravity for nice arc
    }

    // Check if rocket should explode
    if (p.isRocket && p.userData && !p.userData.hasExploded) {
      if (p.position.y >= p.userData.explosionHeight) {
        // Explode!
        p.userData.hasExploded = true;
        p.life = 0; // Kill rocket

        // Create explosion particles
        const explosionColor = p.userData.explosionColor;
        const particleCount = 30 + Math.floor(Math.random() * 20); // 30-50 particles
        
        for (let j = 0; j < particleCount; j++) {
          const angle = Math.random() * Math.PI * 2;
          const elevation = Math.random() * Math.PI * 0.5; // Upward bias
          const speed = 8 + Math.random() * 12;
          
          state.particles.push({
            position: p.position.clone(),
            velocity: new THREE.Vector3(
              Math.sin(elevation) * Math.cos(angle) * speed,
              Math.cos(elevation) * speed,
              Math.sin(elevation) * Math.sin(angle) * speed
            ),
            color: explosionColor.clone(),
            life: 1.5 + Math.random() * 1.0, // 1.5-2.5s life
            maxLife: 1.5 + Math.random() * 1.0,
            size: 0.2 + Math.random() * 0.3,
            isRocket: false,
          });
        }
        continue; // Skip adding rocket to render
      }
    }

    // Add to render arrays
    if (aliveCount < state.maxParticles) {
      positions.setXYZ(aliveCount, p.position.x, p.position.y, p.position.z);
      colors.setXYZ(aliveCount, p.color.r, p.color.g, p.color.b);
      sizes.setX(aliveCount, p.size * (p.life / p.maxLife)); // Fade size
      alphas.setX(aliveCount, p.life / p.maxLife); // Fade alpha
      aliveCount++;
    }
  }

  // Update geometry draw range
  state.geometry.setDrawRange(0, aliveCount);
  positions.needsUpdate = true;
  colors.needsUpdate = true;
  sizes.needsUpdate = true;
  alphas.needsUpdate = true;
}

/**
 * Create the atmosphere group with lights and particles
 * @param moodConfig - Current mood configuration
 * @returns Object containing the atmosphere group, clickable objects, and fireworks update function
 */
export function createAtmosphere(moodConfig: MoodConfig): { 
  group: THREE.Group; 
  clickables: ClickableObject[]; 
  updateFireworks: (delta: number, elapsed: number, currentMood: MoodType) => void;
  getFireworksPoints: () => THREE.Points;
} {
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

  // Create fireworks system
  const fireworksState = createFireworksSystem();
  group.add(fireworksState.points);

  return {
    group,
    clickables,
    updateFireworks: (delta: number, elapsed: number, currentMood: MoodType) => {
      updateFireworks(fireworksState, delta, elapsed, currentMood);
    },
    getFireworksPoints: () => fireworksState.points,
  };
}
