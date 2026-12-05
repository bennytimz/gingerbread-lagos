/**
 * OrbitControls Wrapper — Builder D Module
 * Configures Three.js OrbitControls for the scene
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function setupControls(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement
): OrbitControls {
  const controls = new OrbitControls(camera, domElement);

  // Settings
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enableZoom = true;
  controls.zoomSpeed = 1.0;
  controls.minZoom = 5;
  controls.maxZoom = 80;
  controls.enablePan = false; // Disabled per blueprint
  controls.enableRotate = true;
  controls.rotateSpeed = 0.7;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.5;

  // Limits
  controls.minPolarAngle = 0.15; // ~8.5 degrees from top
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // Just above horizon
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;

  // Target (look at street center)
  controls.target.set(0, 5, 0);

  // Smooth damping
  controls.update();

  return controls;
}

export function setControlsTarget(controls: OrbitControls, target: THREE.Vector3): void {
  controls.target.lerp(target, 0.1);
}

export function enableAutoRotate(controls: OrbitControls, enable: boolean): void {
  controls.autoRotate = enable;
}
