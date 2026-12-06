/**
 * Scene Composition — Main export for scene setup
 * Combines buildings, street, and atmosphere
 */

import * as THREE from 'three';
import { SceneComposition, MoodConfig, ClickableObject, MoodType } from '../utils/types.js';
import { createBuildings } from './buildings.js';
import { createStreet } from './street.js';
import { createAtmosphere } from './atmosphere.js';

// Explicit type for module return values
interface ModuleResult {
  group: THREE.Group;
  clickables: ClickableObject[];
}

interface StreetResult extends ModuleResult {
  animate: (delta: number) => void;
}

interface AtmosphereResult extends ModuleResult {
  updateFireworks: (delta: number, elapsed: number, currentMood: MoodType) => void;
  getFireworksPoints: () => THREE.Points;
}

export async function createScene(
  scene: THREE.Scene,
  moodConfig: MoodConfig
): Promise<SceneComposition & { atmosphere: THREE.Group & { updateFireworks?: (delta: number, elapsed: number, currentMood: MoodType) => void; getFireworksPoints?: () => THREE.Points } }> {
  // Create all scene components - all return { group, clickables }
  const buildingsResult: ModuleResult = createBuildings(moodConfig);
  const streetResult: StreetResult = createStreet(moodConfig);
  const atmosphereResult: AtmosphereResult = createAtmosphere(moodConfig);

  // Add to scene
  scene.add(buildingsResult.group);
  scene.add(streetResult.group);
  scene.add(atmosphereResult.group);

  // Collect clickable objects from all components
  const clickables: ClickableObject[] = [
    ...buildingsResult.clickables,
    ...streetResult.clickables,
    ...atmosphereResult.clickables,
  ];

  // Attach fireworks functions to atmosphere group for access in main loop
  const atmosphereGroup = atmosphereResult.group as THREE.Group & { 
    updateFireworks?: (delta: number, elapsed: number, currentMood: MoodType) => void;
    getFireworksPoints?: () => THREE.Points;
  };
  atmosphereGroup.updateFireworks = atmosphereResult.updateFireworks;
  atmosphereGroup.getFireworksPoints = atmosphereResult.getFireworksPoints;

  return {
    scene,
    buildings: buildingsResult.group,
    street: streetResult.group,
    atmosphere: atmosphereGroup,
    clickables,
  };
}

// Re-export for other builders
export { createBuildings } from './buildings.js';
export { createStreet } from './street.js';
export { createAtmosphere } from './atmosphere.js';
