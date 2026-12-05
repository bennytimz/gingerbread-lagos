/**
 * Buildings — Builder A Module
 * Placeholder for Yoruba compound house, church, face-me-I-face-you building
 * Will be implemented by Builder A
 */

import * as THREE from 'three';
import { MoodConfig } from '../utils/types.js';
import { createDarkGingerbreadMaterial } from '../utils/materials.js';
import { createBox } from '../utils/geometry.js';

export function createBuildings(_moodConfig: MoodConfig): THREE.Group {
  const group = new THREE.Group();
  group.name = 'buildings';

  // Placeholder: Simple ground plane for now
  const groundGeometry = createBox(80, 0.1, 60);
  const groundMaterial = createDarkGingerbreadMaterial({ color: 0x3D2A1A });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  group.add(ground);

  // TODO: Builder A will implement:
  // - Yoruba compound house with courtyard (left/north side)
  // - Church with bell tower (left/north side, further back)
  // - Face-me-I-face-you two-storey building (right/south side)
  // All with gumdrop roof cones, glowing candy windows, icing trim

  console.log('[Buildings] Placeholder created - Builder A to implement');

  return group;
}
