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
    // 1. Start: Wide overview of entire village from high above (farther back)
    {
      position: new THREE.Vector3(0, 50, 60),
      target: new THREE.Vector3(0, 5, 0),
      duration: 10,
      mood: 'noon',
      easing: easeInOutCubic,
    },
    // 2. Yoruba Compound House (left/north side) - pulled back for full framing
    {
      position: new THREE.Vector3(-35, 25, 20),
      target: new THREE.Vector3(-20, 5, 5),
      duration: 10,
      mood: 'noon',
      easing: easeInOutCubic,
    },
    // 3. Church with bell tower - higher angle to see tower
    {
      position: new THREE.Vector3(-25, 30, -25),
      target: new THREE.Vector3(-18, 12, -12),
      duration: 10,
      mood: 'sunset',
      easing: easeInOutCubic,
    },
    // 4. Face-me-I-face-you building (right/south side) - pulled back for full facade
    {
      position: new THREE.Vector3(30, 25, -10),
      target: new THREE.Vector3(18, 8, -3),
      duration: 10,
      mood: 'sunset',
      easing: easeInOutCubic,
    },
    // 5. Transition to night - wide street view
    {
      position: new THREE.Vector3(0, 20, 30),
      target: new THREE.Vector3(0, 3, 10),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 6. Mama-put stall and street life - night with fireworks visible
    {
      position: new THREE.Vector3(20, 15, 20),
      target: new THREE.Vector3(10, 3, 12),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 7. Danfo bus on road - night, fireworks overhead
    {
      position: new THREE.Vector3(-5, 18, 25),
      target: new THREE.Vector3(0, 2, 15),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 8. Palm trees and street sign - night, fireworks visible
    {
      position: new THREE.Vector3(-15, 20, 30),
      target: new THREE.Vector3(-5, 5, 22),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 9. Wide night panorama - fireworks display
    {
      position: new THREE.Vector3(0, 35, 40),
      target: new THREE.Vector3(0, 5, 0),
      duration: 8,
      mood: 'night',
      easing: easeInOutCubic,
    },
    // 10. Return to overview - noon transition
    {
      position: new THREE.Vector3(0, 40, 50),
      target: new THREE.Vector3(0, 5, 0),
      duration: 11,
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
