/**
 * Guided Camera Tour — Builder D Module
 * 75-second tour passing all landmarks, cycling through all 3 moods
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SceneComposition, MoodConfig, TourWaypoint, MoodType } from '../utils/types.js';

interface TourState {
  active: boolean;
  currentWaypoint: number;
  waypointProgress: number;
  waypoints: TourWaypoint[];
  startTime: number;
  totalDuration: number;
}

function createWaypoints(): TourWaypoint[] {
  return [
    // 1. Start: Overview of street from above
    {
      position: new THREE.Vector3(0, 35, 40),
      target: new THREE.Vector3(0, 5, 0),
      duration: 8,
      mood: 'noon',
      easing: easeInOutCubic,
    },
    // 2. Yoruba Compound House (left/north side)
    {
      position: new THREE.Vector3(-25, 15, 10),
      target: new THREE.Vector3(-20, 5, 5),
      duration: 10,
      mood: 'noon',
      easing: easeInOutCubic,
    },
    // 3. Church with bell tower
    {
      position: new THREE.Vector3(-20, 20, -15),
      target: new THREE.Vector3(-18, 8, -12),
      duration: 10,
      mood: 'sunset',
      easing: easeInOutCubic,
    },
    // 4. Face-me-I-face-you building (right/south side)
    {
      position: new THREE.Vector3(22, 18, -5),
      target: new THREE.Vector3(18, 6, -3),
      duration: 10,
      mood: 'sunset',
      easing: easeInOutCubic,
    },
    // 5. Mama-put stall and street life
    {
      position: new THREE.Vector3(15, 8, 15),
      target: new THREE.Vector3(10, 3, 12),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 6. Danfo bus on road
    {
      position: new THREE.Vector3(0, 12, 20),
      target: new THREE.Vector3(0, 2, 15),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 7. Palm trees and street sign
    {
      position: new THREE.Vector3(-10, 15, 25),
      target: new THREE.Vector3(-5, 4, 22),
      duration: 8,
      mood: 'noon',
      easing: easeInOutCubic,
    },
    // 8. Return to overview
    {
      position: new THREE.Vector3(0, 30, 35),
      target: new THREE.Vector3(0, 5, 0),
      duration: 13,
      mood: 'noon',
      easing: easeInOutCubic,
    },
  ];
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function setupTour(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  _composition: SceneComposition,
  _moodConfigs: Record<MoodType, MoodConfig>,
  onMoodChange: (mood: MoodType) => void
): {
  start: () => void;
  stop: () => void;
  update: (delta: number) => void;
  isActive: () => boolean;
  dispose: () => void;
} {
  const waypoints = createWaypoints();
  const totalDuration = waypoints.reduce((sum, wp) => sum + wp.duration, 0);

  let state: TourState = {
    active: false,
    currentWaypoint: 0,
    waypointProgress: 0,
    waypoints,
    startTime: 0,
    totalDuration,
  };

  let previousAutoRotate = false;

  function start(): void {
    if (state.active) return;

    state.active = true;
    state.currentWaypoint = 0;
    state.waypointProgress = 0;
    state.startTime = performance.now();

    // Disable user controls during tour
    previousAutoRotate = controls.autoRotate;
    controls.enabled = false;
    controls.autoRotate = false;
  }

  function stop(): void {
    if (!state.active) return;

    state.active = false;
    controls.enabled = true;
    controls.autoRotate = previousAutoRotate;
  }

  function update(_delta: number): void {
    if (!state.active) return;

    const elapsed = (performance.now() - state.startTime) / 1000;
    const wp = state.waypoints[state.currentWaypoint];

    if (!wp) {
      stop();
      return;
    }

    // Check if we should transition to next waypoint
    if (elapsed >= getWaypointEndTime(state.currentWaypoint)) {
      state.currentWaypoint++;
      if (state.currentWaypoint >= state.waypoints.length) {
        stop();
        return;
      }
    }

    // Get current and next waypoint for interpolation
    const currentWp = state.waypoints[state.currentWaypoint];
    const nextWp = state.waypoints[state.currentWaypoint + 1];

    // Calculate progress within current waypoint
    const wpStartTime = getWaypointStartTime(state.currentWaypoint);
    const wpProgress = Math.min(1, (elapsed - wpStartTime) / currentWp.duration);
    const easedProgress = currentWp.easing ? currentWp.easing(wpProgress) : wpProgress;

    // Interpolate camera position and target
    if (nextWp) {
      camera.position.lerpVectors(currentWp.position, nextWp.position, easedProgress);
      controls.target.lerpVectors(currentWp.target, nextWp.target, easedProgress);
    } else {
      camera.position.lerp(currentWp.position, easedProgress);
      controls.target.lerp(currentWp.target, easedProgress);
    }

    // Update mood if specified
    if (currentWp.mood) {
      onMoodChange(currentWp.mood);
    }

    controls.update();
  }

  function getWaypointStartTime(index: number): number {
    let time = 0;
    for (let i = 0; i < index; i++) {
      time += state.waypoints[i].duration;
    }
    return time;
  }

  function getWaypointEndTime(index: number): number {
    return getWaypointStartTime(index) + state.waypoints[index].duration;
  }

  function isActive(): boolean {
    return state.active;
  }

  function dispose(): void {
    stop();
  }

  return {
    start,
    stop,
    update,
    isActive,
    dispose,
  };
}
