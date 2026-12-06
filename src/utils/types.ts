/**
 * Shared TypeScript types for Gingerbread Lagos
 */

import * as THREE from 'three';

/**
 * Lighting mood types
 */
export type MoodType = 'noon' | 'sunset' | 'night';

/**
 * Mood configuration
 */
export interface MoodConfig {
  name: MoodType;
  label: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  sunPosition: THREE.Vector3;
  sunColor: number;
  sunIntensity: number;
  ambientColor: number;
  ambientIntensity: number;
  windowGlowIntensity: number;
  enableParticles: boolean;
  particleColor: number;
}

/**
 * Building types for click interaction
 */
export type BuildingType =
  | 'compound-house'
  | 'church'
  | 'face-me-building'
  | 'mama-put-stall'
  | 'street-sign'
  | 'palm-tree'
  | 'danfo-bus';

/**
 * Clickable object data
 */
export interface ClickableObject {
  mesh: THREE.Mesh | THREE.Group;
  type: BuildingType;
  id: string;
  onClick?: () => void;
}

/**
 * Tour waypoint
 */
export interface TourWaypoint {
  position: THREE.Vector3;
  target: THREE.Vector3;
  duration: number; // seconds
  mood?: MoodType;
  easing?: (t: number) => number;
}

/**
 * Scene composition result
 */
export interface SceneComposition {
  scene: THREE.Scene;
  buildings: THREE.Group;
  street: THREE.Group;
  atmosphere: THREE.Group & {
    updateFireworks?: (delta: number, elapsed: number, currentMood: MoodType) => void;
    getFireworksPoints?: () => THREE.Points;
  };
  clickables: ClickableObject[];
}

/**
 * HUD state
 */
export interface HUDState {
  visible: boolean;
  currentMood: MoodType;
  tourActive: boolean;
}

/**
 * App configuration
 */
export interface AppConfig {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  pixelRatio: number;
  enableTour: boolean;
  enableHUD: boolean;
}

/**
 * Animation clock delta
 */
export interface FrameData {
  delta: number;
  elapsed: number;
  timestamp: number;
}

/**
 * Raycast result
 */
export interface RaycastHit {
  object: THREE.Object3D;
  point: THREE.Vector3;
  distance: number;
  face?: THREE.Face;
  faceIndex?: number;
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
}
