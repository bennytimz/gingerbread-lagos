/**
 * Scene Composition — Main export for scene setup
 * Combines buildings, street, and atmosphere
 */

import * as THREE from 'three';
import { SceneComposition, MoodConfig, ClickableObject } from '../utils/types.js';
import { createBuildings } from './buildings.js';
import { createStreet } from './street.js';
import { createAtmosphere } from './atmosphere.js';

export async function createScene(
  scene: THREE.Scene,
  moodConfig: MoodConfig
): Promise<SceneComposition> {
  // Create all scene components
  const buildings = createBuildings(moodConfig);
  const street = createStreet(moodConfig);
  const atmosphere = createAtmosphere(moodConfig);

  // Add to scene
  scene.add(buildings);
  scene.add(street);
  scene.add(atmosphere);

  // Collect clickable objects
  const clickables: ClickableObject[] = [
    ...collectClickables(buildings, 'compound-house'),
    ...collectClickables(buildings, 'church'),
    ...collectClickables(buildings, 'face-me-building'),
    ...collectClickables(street, 'mama-put-stall'),
    ...collectClickables(street, 'street-sign'),
    ...collectClickables(street, 'palm-tree'),
    ...collectClickables(street, 'danfo-bus'),
  ];

  return {
    scene,
    buildings,
    street,
    atmosphere,
    clickables,
  };
}

function collectClickables(
  group: THREE.Group,
  type: ClickableObject['type']
): ClickableObject[] {
  const results: ClickableObject[] = [];
  
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.userData.clickable) {
      results.push({
        mesh: child,
        type,
        id: child.userData.id || `${type}-${results.length}`,
        onClick: child.userData.onClick,
      });
    } else if (child instanceof THREE.Group && child.userData.clickable) {
      results.push({
        mesh: child,
        type,
        id: child.userData.id || `${type}-${results.length}`,
        onClick: child.userData.onClick,
      });
    }
  });
  
  return results;
}

// Re-export for other builders
export { createBuildings } from './buildings.js';
export { createStreet } from './street.js';
export { createAtmosphere } from './atmosphere.js';
