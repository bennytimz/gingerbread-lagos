/**
 * Gingerbread Lagos — Main Entry Point
 * Sets up Three.js scene, camera, renderer, and render loop
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MoodType, MoodConfig, SceneComposition } from './utils/types.js';
import { createScene } from './scene/index.js';
import { setupControls } from './interaction/controls.js';
import { setupHUD } from './interaction/hud.js';
import { setupTour } from './interaction/tour.js';
import { setupClickHandling } from './interaction/clicks.js';
import { disposeMaterials } from './utils/materials.js';

// ============================================
// Configuration
// ============================================

const MOOD_CONFIGS: Record<MoodType, MoodConfig> = {
  noon: {
    name: 'noon',
    label: 'Harmattan Noon',
    skyColor: 0xD4A843,
    fogColor: 0xD4A843,
    fogDensity: 0.025,
    sunPosition: new THREE.Vector3(0, 50, 20),
    sunColor: 0xFFF5E0,
    sunIntensity: 1.2,
    ambientColor: 0xF5F0E8,
    ambientIntensity: 0.6,
    windowGlowIntensity: 0.3,
    enableParticles: true,
    particleColor: 0xD4A843,
  },
  sunset: {
    name: 'sunset',
    label: 'Lagos Sunset',
    skyColor: 0xFF6B35,
    fogColor: 0xFF6B35,
    fogDensity: 0.035,
    sunPosition: new THREE.Vector3(-30, 15, -40),
    sunColor: 0xFF9EB5,
    sunIntensity: 1.0,
    ambientColor: 0xFF9EB5,
    ambientIntensity: 0.5,
    windowGlowIntensity: 0.8,
    enableParticles: true,
    particleColor: 0xF28C28,
  },
  night: {
    name: 'night',
    label: 'Detty December Night',
    skyColor: 0x0D1B2A,
    fogColor: 0x0D1B2A,
    fogDensity: 0.02,
    sunPosition: new THREE.Vector3(0, -50, 0),
    sunColor: 0x1A1A2E,
    sunIntensity: 0.0,
    ambientColor: 0x1A1A2E,
    ambientIntensity: 0.3,
    windowGlowIntensity: 1.5,
    enableParticles: false,
    particleColor: 0xF4D35E,
  },
};

// ============================================
// Global State
// ============================================

let renderer: THREE.WebGLRenderer;
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let controls: OrbitControls;
let composition: SceneComposition;
let currentMood: MoodType = 'noon';
let moodTransitionProgress = 0;
let targetMood: MoodType = 'noon';
let animationId: number;
let clock = new THREE.Clock();
let hud: ReturnType<typeof setupHUD>;
let tour: ReturnType<typeof setupTour>;
let clickHandler: ReturnType<typeof setupClickHandling>;

// Performance monitoring
let frameCount = 0;
let lastFpsUpdate = 0;
let currentFps = 60;

// ============================================
// Initialization
// ============================================

async function init(): Promise<void> {
  // Get canvas
  const canvas = document.querySelector<HTMLCanvasElement>('#app-canvas');
  if (!canvas) {
    throw new Error('Canvas element #app-canvas not found');
  }

  // Renderer
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // Scene
  scene = new THREE.Scene();

  // Camera
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(0, 25, 35);
  camera.lookAt(0, 5, 0);

  // Controls
  controls = setupControls(camera, renderer.domElement);

  // Create scene composition (buildings, street, atmosphere)
  composition = await createScene(scene, MOOD_CONFIGS[currentMood]);

  // Interaction systems
  hud = setupHUD(currentMood, onMoodChange, onTourToggle);
  tour = setupTour(camera, controls, composition, MOOD_CONFIGS, onMoodChange);
  clickHandler = setupClickHandling(camera, renderer, composition.clickables);
  clickHandler.setScene(scene);

  // Apply initial mood instantly (not as a transition)
  applyMood(currentMood, true);

  // Start render loop
  animate();

  // Window resize handler
  window.addEventListener('resize', onWindowResize);

  // Check URL for tour mode
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('tour') === '1') {
    tour.start();
    hud.setTourActive(true);
    hud.setVisible(false);
  }

  console.log('Gingerbread Lagos initialized');

  // Export for debugging
  window.__GINGERBREAD_LAGOS__ = {
    scene,
    camera,
    renderer,
    controls,
    getFPS: () => currentFps,
    setMood: onMoodChange,
    startTour: () => { tour.start(); hud.setTourActive(true); hud.setVisible(false); },
    stopTour: () => { tour.stop(); hud.setTourActive(false); hud.setVisible(true); },
  };
}

// ============================================
// Mood System
// ============================================

function applyMood(mood: MoodType, instant = false): void {
  const config = MOOD_CONFIGS[mood];

  // Sky color (background)
  if (instant) {
    scene.background = new THREE.Color(config.skyColor);
    scene.fog = new THREE.FogExp2(config.fogColor, config.fogDensity);
  } else {
    // Transition will be handled in animate()
    targetMood = mood;
    moodTransitionProgress = 0;
  }
}

function updateMoodTransition(delta: number): void {
  if (currentMood === targetMood) return;

  moodTransitionProgress += delta / 2.5; // 2.5 second transition

  if (moodTransitionProgress >= 1) {
    moodTransitionProgress = 1;
    currentMood = targetMood;
    hud.setMood(currentMood);
  }

  const from = MOOD_CONFIGS[currentMood];
  const to = MOOD_CONFIGS[targetMood];
  const t = easeInOutCubic(moodTransitionProgress);

  // Interpolate background
  const bgColor = new THREE.Color().lerpColors(
    new THREE.Color(from.skyColor),
    new THREE.Color(to.skyColor),
    t
  );
  scene.background = bgColor;

  // Interpolate fog
  const fogColor = new THREE.Color().lerpColors(
    new THREE.Color(from.fogColor),
    new THREE.Color(to.fogColor),
    t
  );
  const fogDensity = THREE.MathUtils.lerp(from.fogDensity, to.fogDensity, t);
  scene.fog = new THREE.FogExp2(fogColor, fogDensity);

  // Interpolate sun
  if (composition.atmosphere.children.length > 0) {
    const sunLight = composition.atmosphere.children.find(
      c => c instanceof THREE.DirectionalLight && c.name === 'sun'
    ) as THREE.DirectionalLight;
    if (sunLight) {
      sunLight.position.lerpVectors(from.sunPosition, to.sunPosition, t);
      sunLight.color.lerpColors(
        new THREE.Color(from.sunColor),
        new THREE.Color(to.sunColor),
        t
      );
      sunLight.intensity = THREE.MathUtils.lerp(from.sunIntensity, to.sunIntensity, t);
    }

    const ambientLight = composition.atmosphere.children.find(
      c => c instanceof THREE.AmbientLight
    ) as THREE.AmbientLight;
    if (ambientLight) {
      ambientLight.color.lerpColors(
        new THREE.Color(from.ambientColor),
        new THREE.Color(to.ambientColor),
        t
      );
      ambientLight.intensity = THREE.MathUtils.lerp(from.ambientIntensity, to.ambientIntensity, t);
    }
  }

  // Update particle system if exists
  updateParticleSystem(to, t);
}

function updateParticleSystem(config: MoodConfig, t: number): void {
  // Find particle system in atmosphere
  const particles = composition.atmosphere.children.find(
    c => c instanceof THREE.Points && c.name === 'haze-particles'
  ) as THREE.Points | undefined;

  if (particles) {
    const material = particles.material as THREE.PointsMaterial;
    if (config.enableParticles) {
      material.opacity = THREE.MathUtils.lerp(0, 0.4, t);
      material.color.lerp(new THREE.Color(config.particleColor), t);
      particles.visible = true;
    } else {
      material.opacity = THREE.MathUtils.lerp(0.4, 0, t);
      if (material.opacity <= 0.01) {
        particles.visible = false;
      }
    }
  }
}

// ============================================
// Animation Loop
// ============================================

function animate(): void {
  animationId = requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  // Update mood transition
  updateMoodTransition(delta);

  // Update tour
  if (tour.isActive()) {
    tour.update(delta);
  }

  // Update controls
  controls.update();

  // Update click handler (hover effects)
  clickHandler.update();

  // Update atmosphere animations (particles, etc.)
  updateAtmosphereAnimations(delta, elapsed);

  // Update fireworks (night mood only)
  if (composition.atmosphere.updateFireworks) {
    composition.atmosphere.updateFireworks(delta, elapsed, currentMood);
  }

  // Render
  renderer.render(scene, camera);

  // FPS counter
  updateFPS();
}

function updateAtmosphereAnimations(delta: number, elapsed: number): void {
  // Animate haze particles (slow drift)
  const particles = composition.atmosphere.children.find(
    c => c instanceof THREE.Points && c.name === 'haze-particles'
  ) as THREE.Points | undefined;

  if (particles && particles.visible) {
    const positions = particles.geometry.getAttribute('position');
    const count = positions.count;

    for (let i = 0; i < count; i++) {
      // Slow vertical drift
      const y = positions.getY(i) + delta * 0.15;
      // Loop around
      if (y > 30) {
        positions.setY(i, -10 + Math.random() * 5);
        positions.setX(i, (Math.random() - 0.5) * 80);
        positions.setZ(i, (Math.random() - 0.5) * 80);
      } else {
        positions.setY(i, y);
      }
      // Subtle horizontal drift
      positions.setX(i, positions.getX(i) + Math.sin(elapsed * 0.5 + i) * delta * 0.05);
      positions.setZ(i, positions.getZ(i) + Math.cos(elapsed * 0.3 + i) * delta * 0.05);
    }
    positions.needsUpdate = true;
  }

  // Animate window glows (subtle pulse)
  composition.buildings.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.name.includes('window')) {
      const material = obj.material as THREE.MeshStandardMaterial;
      if (material.emissiveIntensity > 0) {
        material.emissiveIntensity = Math.max(0.3, 
          MOOD_CONFIGS[currentMood].windowGlowIntensity * (0.8 + Math.sin(elapsed * 2 + obj.id) * 0.2)
        );
      }
    }
  });
}

function updateFPS(): void {
  frameCount++;
  const now = performance.now();
  if (now - lastFpsUpdate >= 1000) {
    currentFps = Math.round(frameCount * 1000 / (now - lastFpsUpdate));
    frameCount = 0;
    lastFpsUpdate = now;
  }
}

// ============================================
// Event Handlers
// ============================================

function onWindowResize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMoodChange(mood: MoodType): void {
  if (mood !== currentMood && mood !== targetMood) {
    applyMood(mood);
  }
}

function onTourToggle(): void {
  if (tour.isActive()) {
    tour.stop();
    hud.setTourActive(false);
    hud.setVisible(true);
  } else {
    tour.start();
    hud.setTourActive(true);
    hud.setVisible(false);
  }
}

// ============================================
// Cleanup
// ============================================

function cleanup(): void {
  cancelAnimationFrame(animationId);
  window.removeEventListener('resize', onWindowResize);
  controls?.dispose();
  clickHandler?.dispose();
  tour?.dispose();
  hud?.dispose();
  disposeMaterials();
  
  composition?.buildings.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  composition?.street.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  composition?.atmosphere.traverse(obj => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    } else if (obj instanceof THREE.Points) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  
  renderer?.dispose();
  scene?.clear();
}

// Handle page unload
window.addEventListener('beforeunload', cleanup);

// ============================================
// Helpers
// ============================================

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ============================================
// Start
// ============================================

// Create canvas element
const canvas = document.createElement('canvas');
canvas.id = 'app-canvas';
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.display = 'block';
document.getElementById('app')?.appendChild(canvas);

// Initialize
init().catch(console.error);

// Export for debugging
declare global {
  interface Window {
    __GINGERBREAD_LAGOS__: {
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      renderer: THREE.WebGLRenderer;
      controls: OrbitControls;
      getFPS: () => number;
      setMood: (mood: MoodType) => void;
      startTour: () => void;
      stopTour: () => void;
    };
  }
}


// Export for debugging (set after init)
declare global {
  interface Window {
    __GINGERBREAD_LAGOS__: {
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      renderer: THREE.WebGLRenderer;
      controls: OrbitControls;
      getFPS: () => number;
      setMood: (mood: MoodType) => void;
      startTour: () => void;
      stopTour: () => void;
    };
  }
}
