/**
 * Street Life — Builder B Module
 * Placeholder for danfo bus, mama-put stall, palm trees, street sign, tiny people
 * Will be implemented by Builder B
 */

import * as THREE from 'three';
import { MoodConfig } from '../utils/types.js';
import { createRoadMaterial, createRoadMarkingMaterial } from '../utils/materials.js';
import { createLongBox } from '../utils/geometry.js';

export function createStreet(_moodConfig: MoodConfig): THREE.Group {
  const group = new THREE.Group();
  group.name = 'street';

  // Road (running horizontally along Z-axis, ~40 units long)
  const roadLength = 50;
  const roadWidth = 12;
  const roadGeometry = createLongBox(roadLength, roadWidth, 0.2);
  const roadMaterial = createRoadMaterial();
  const road = new THREE.Mesh(roadGeometry, roadMaterial);
  road.position.set(0, 0.1, 0);
  road.receiveShadow = true;
  road.name = 'road';
  group.add(road);

  // Center line markings
  const lineGeometry = createLongBox(roadLength, 0.3, 0.15);
  const lineMaterial = createRoadMarkingMaterial();
  const centerLine = new THREE.Mesh(lineGeometry, lineMaterial);
  centerLine.position.set(0, 0.2, 0);
  centerLine.name = 'center-line';
  group.add(centerLine);

  // Side lines
  const sideLine1 = centerLine.clone();
  sideLine1.position.set(-roadWidth / 2 + 0.5, 0.2, 0);
  sideLine1.name = 'side-line-1';
  group.add(sideLine1);

  const sideLine2 = centerLine.clone();
  sideLine2.position.set(roadWidth / 2 - 0.5, 0.2, 0);
  sideLine2.name = 'side-line-2';
  group.add(sideLine2);

  // TODO: Builder B will implement:
  // - Danfo bus: box body, cylinder wheels, yellow + black stripes, loop animation
  // - Mama-put stall: box counter, cone candy umbrella, glowing pots
  // - Palm trees: cylinder trunk (candy-cane striped), cone fronds (green)
  // - Street sign: pole (cylinder), sign board (box) with text
  // - Tiny people: simple capsule shapes walking on sidewalk

  console.log('[Street] Placeholder created - Builder B to implement');

  return group;
}
