/**
 * Buildings — Builder A Module
 * Implements three Lagos-style buildings using low-poly procedural geometry
 * - Yoruba Compound House with courtyard
 * - Church with Bell Tower
 * - Face-me-I-face-you two-storey building
 */

import * as THREE from 'three';
import { MoodConfig, ClickableObject } from '../utils/types.js';
import {
  createGingerbreadMaterial,
  createDarkGingerbreadMaterial,
  createLightGingerbreadMaterial,
  createIcingMaterial,
  createGumdropMaterial,
  createWindowGlowMaterial,
} from '../utils/materials.js';
import {
  createBox,
  createCylinder,
  createCone,
  createSphere,
  createThinBox,
  createFlatBox,
} from '../utils/geometry.js';
import { Colors } from '../utils/colors.js';

/**
 * Create Yoruba Compound House with central courtyard
 * Position: left/north side (~x=-20, z=10)
 */
function createCompoundHouse(moodConfig: MoodConfig): { group: THREE.Group; clickables: ClickableObject[] } {
  const group = new THREE.Group();
  group.name = 'yoruba-compound-house';
  const clickables: ClickableObject[] = [];

  // Courtyard dimensions
  const courtyardSize = 12;
  const wingDepth = 6;
  const wallHeight = 5;
  const wallThickness = 1;
  const roofHeight = 3;

  // Colors for the four wings' gumdrop roofs
  const roofColors = [
    Colors.gumdropRed,    // 0xE84C3D
    Colors.gumdropOrange, // 0xF28C28
    Colors.gumdropGreen,  // 0x3DA85C
    Colors.gumdropYellow, // 0xF4D35E
  ];

  // Materials
  const wallMaterial = createGingerbreadMaterial({ color: Colors.gingerbreadMedium });
  const icingMaterial = createIcingMaterial();
  const courtyardFloorMaterial = createLightGingerbreadMaterial({ color: Colors.gingerbreadLight });

  // Window glow material (will be updated on click)
  let windowGlowIntensity = moodConfig.windowGlowIntensity;
  const windowGlowMaterial = createWindowGlowMaterial(Colors.gumdropYellow, windowGlowIntensity);

  // Track window meshes for click toggling
  const windowMeshes: THREE.Mesh[] = [];

  // Helper to create a wing (one side of the courtyard)
  const createWing = (
    x: number,
    z: number,
    width: number,
    depth: number,
    rotationY: number,
    roofColor: number
  ) => {
    const wingGroup = new THREE.Group();

    // Main wall box
    const wallGeo = createBox(width, wallHeight, wallThickness);
    const wallMesh = new THREE.Mesh(wallGeo, wallMaterial);
    wallMesh.position.set(0, wallHeight / 2, 0);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    wingGroup.add(wallMesh);

    // Windows on the wall (facing courtyard)
    const windowWidth = 1.2;
    const windowHeight = 1.5;
    const windowDepth = 0.2;
    const windowsPerRow = Math.floor((width - 1) / 2);
    const windowSpacing = width / (windowsPerRow + 1);

    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < windowsPerRow; i++) {
        const wx = -width / 2 + windowSpacing * (i + 1);
        const wy = 1.5 + row * 2;
        const wz = wallThickness / 2 + 0.05;

        const windowGeo = createBox(windowWidth, windowHeight, windowDepth);
        const windowMesh = new THREE.Mesh(windowGeo, windowGlowMaterial);
        windowMesh.position.set(wx, wy, wz);
        windowMesh.castShadow = true;
        windowMesh.receiveShadow = true;
        wingGroup.add(windowMesh);
        windowMeshes.push(windowMesh);

        // Icing trim around window
        const trimGeo = createThinBox(windowWidth + 0.2, 0.05, windowHeight + 0.2);
        const trimMesh = new THREE.Mesh(trimGeo, icingMaterial);
        trimMesh.position.set(wx, wy, wz + 0.05);
        trimMesh.castShadow = true;
        wingGroup.add(trimMesh);
      }
    }

    // Gumdrop cone roof
    const roofRadius = Math.max(width, depth) / 2 + 0.5;
    const roofGeo = createCone(roofRadius, roofHeight);
    const roofMaterial = createGumdropMaterial(roofColor);
    const roofMesh = new THREE.Mesh(roofGeo, roofMaterial);
    roofMesh.position.set(0, wallHeight + roofHeight / 2, 0);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    wingGroup.add(roofMesh);

    // Icing trim at roof base
    const roofTrimGeo = createCylinder(roofRadius + 0.15, roofRadius + 0.15, 0.3, 16);
    const roofTrimMesh = new THREE.Mesh(roofTrimGeo, icingMaterial);
    roofTrimMesh.position.set(0, wallHeight + 0.15, 0);
    roofTrimMesh.castShadow = true;
    wingGroup.add(roofTrimMesh);

    // Position and rotate the wing
    wingGroup.position.set(x, 0, z);
    wingGroup.rotation.y = rotationY;

    return wingGroup;
  };

  // Create four wings around courtyard
  // North wing (facing south into courtyard)
  group.add(createWing(0, courtyardSize / 2 + wingDepth / 2, courtyardSize, wingDepth, 0, roofColors[0]));
  // South wing (facing north into courtyard)
  group.add(createWing(0, -courtyardSize / 2 - wingDepth / 2, courtyardSize, wingDepth, Math.PI, roofColors[1]));
  // East wing (facing west into courtyard)
  group.add(createWing(courtyardSize / 2 + wingDepth / 2, 0, wingDepth, courtyardSize, -Math.PI / 2, roofColors[2]));
  // West wing (facing east into courtyard)
  group.add(createWing(-courtyardSize / 2 - wingDepth / 2, 0, wingDepth, courtyardSize, Math.PI / 2, roofColors[3]));

  // Courtyard floor
  const courtyardGeo = createFlatBox(courtyardSize, courtyardSize, 0.2);
  const courtyardMesh = new THREE.Mesh(courtyardGeo, courtyardFloorMaterial);
  courtyardMesh.position.set(0, 0.1, 0);
  courtyardMesh.receiveShadow = true;
  group.add(courtyardMesh);

  // Courtyard center decoration (small gumdrop)
  const centerGeo = createSphere(0.8, 8, 6);
  const centerMaterial = createGumdropMaterial(Colors.gumdropPink);
  const centerMesh = new THREE.Mesh(centerGeo, centerMaterial);
  centerMesh.position.set(0, 1, 0);
  centerMesh.castShadow = true;
  group.add(centerMesh);

  // Position the entire compound
  group.position.set(-20, 0, 10);

  // Create clickable for the compound house
  const clickable: ClickableObject = {
    mesh: group,
    type: 'compound-house',
    id: 'yoruba-compound-house',
    onClick: () => {
      windowGlowIntensity = windowGlowIntensity > 0 ? 0 : moodConfig.windowGlowIntensity;
      windowGlowMaterial.emissiveIntensity = windowGlowIntensity;
      windowGlowMaterial.needsUpdate = true;
      console.log('[Buildings] Yoruba Compound House windows toggled:', windowGlowIntensity > 0 ? 'ON' : 'OFF');
    },
  };
  clickables.push(clickable);

  return { group, clickables };
}

/**
 * Create Church with Bell Tower
 * Position: left/north side, further back (~x=-25, z=-15)
 */
function createChurch(moodConfig: MoodConfig): { group: THREE.Group; clickables: ClickableObject[] } {
  const group = new THREE.Group();
  group.name = 'church';
  const clickables: ClickableObject[] = [];

  // Dimensions
  const naveWidth = 10;
  const naveDepth = 20;
  const naveHeight = 8;
  const towerRadius = 2;
  const towerHeight = 20;
  const roofHeight = 6;

  // Materials
  const wallMaterial = createGingerbreadMaterial({ color: Colors.gingerbreadMedium });
  const darkWallMaterial = createDarkGingerbreadMaterial({ color: Colors.gingerbreadDark });
  const icingMaterial = createIcingMaterial();
  const roofMaterial = createGumdropMaterial(Colors.gumdropRed);

  // Window glow
  let windowGlowIntensity = moodConfig.windowGlowIntensity;
  const windowMeshes: THREE.Mesh[] = [];

  // Nave (main hall)
  const naveGroup = new THREE.Group();

  // Nave walls
  const naveWallGeo = createBox(naveWidth, naveHeight, naveDepth);
  const naveWallMesh = new THREE.Mesh(naveWallGeo, wallMaterial);
  naveWallMesh.position.set(0, naveHeight / 2, 0);
  naveWallMesh.castShadow = true;
  naveWallMesh.receiveShadow = true;
  naveGroup.add(naveWallMesh);

  // Nave gable roof (two cones side by side)
  const roofConeRadius = naveWidth / 2 + 0.5;
  for (let i = 0; i < 2; i++) {
    const roofGeo = createCone(roofConeRadius, roofHeight);
    const roofMesh = new THREE.Mesh(roofGeo, roofMaterial);
    roofMesh.position.set((i - 0.5) * (roofConeRadius * 1.2), naveHeight + roofHeight / 2, 0);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    naveGroup.add(roofMesh);
  }

  // Roof icing trim
  const roofTrimGeo = createCylinder(roofConeRadius + 0.2, roofConeRadius + 0.2, 0.3, 16);
  for (let i = 0; i < 2; i++) {
    const trimMesh = new THREE.Mesh(roofTrimGeo, icingMaterial);
    trimMesh.position.set((i - 0.5) * (roofConeRadius * 1.2), naveHeight + 0.15, 0);
    trimMesh.castShadow = true;
    naveGroup.add(trimMesh);
  }

  // Tall arched windows on nave sides
  const windowWidth = 1.5;
  const windowHeight = 4;
  const windowDepth = 0.3;
  const windowRows = 3;

  for (let side = -1; side <= 1; side += 2) {
    for (let row = 0; row < windowRows; row++) {
      const wx = side * (naveWidth / 2 + 0.1);
      const wy = 2 + row * 2;
      const wz = -naveDepth / 2 + 4 + row * 4;

      const windowGeo = createBox(windowDepth, windowHeight, windowWidth);
      const windowGlowMaterial = createWindowGlowMaterial(Colors.gumdropYellow, windowGlowIntensity);
      const windowMesh = new THREE.Mesh(windowGeo, windowGlowMaterial);
      windowMesh.position.set(wx, wy, wz);
      windowMesh.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      windowMesh.castShadow = true;
      windowMesh.receiveShadow = true;
      naveGroup.add(windowMesh);
      windowMeshes.push(windowMesh);

      // Icing trim around arched window
      const trimGeo = createThinBox(windowWidth + 0.4, 0.05, windowHeight + 0.4);
      const trimMesh = new THREE.Mesh(trimGeo, icingMaterial);
      trimMesh.position.set(wx, wy, wz + (side === 1 ? 0.15 : -0.15));
      trimMesh.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
      trimMesh.castShadow = true;
      naveGroup.add(trimMesh);
    }
  }

  // Front entrance (facing positive Z)
  const entranceGeo = createBox(3, 5, 0.5);
  const entranceMesh = new THREE.Mesh(entranceGeo, darkWallMaterial);
  entranceMesh.position.set(0, 2.5, naveDepth / 2 + 0.25);
  entranceMesh.castShadow = true;
  naveGroup.add(entranceMesh);

  // Entrance icing trim
  const entranceTrimGeo = createThinBox(3.5, 0.1, 5.5);
  const entranceTrimMesh = new THREE.Mesh(entranceTrimGeo, icingMaterial);
  entranceTrimMesh.position.set(0, 2.5, naveDepth / 2 + 0.5);
  entranceTrimMesh.castShadow = true;
  naveGroup.add(entranceTrimMesh);

  group.add(naveGroup);

  // Bell Tower (at front left of nave)
  const towerGroup = new THREE.Group();

  // Tower base
  const towerBaseGeo = createCylinder(towerRadius, towerRadius, towerHeight, 12);
  const towerBaseMesh = new THREE.Mesh(towerBaseGeo, wallMaterial);
  towerBaseMesh.position.set(-naveWidth / 2 - towerRadius, towerHeight / 2, naveDepth / 2);
  towerBaseMesh.castShadow = true;
  towerBaseMesh.receiveShadow = true;
  towerGroup.add(towerBaseMesh);

  // Tower windows (small glowing squares)
  const towerWindowSize = 0.8;
  for (let level = 0; level < 4; level++) {
    for (let face = 0; face < 4; face++) {
      const angle = (face * Math.PI) / 2;
      const wx = Math.cos(angle) * (towerRadius + 0.15);
      const wz = Math.sin(angle) * (towerRadius + 0.15);
      const wy = 3 + level * 4;

      const windowGeo = createBox(towerWindowSize, towerWindowSize, 0.2);
      const windowGlowMaterial = createWindowGlowMaterial(Colors.gumdropYellow, windowGlowIntensity);
      const windowMesh = new THREE.Mesh(windowGeo, windowGlowMaterial);
      windowMesh.position.set(wx, wy, wz);
      windowMesh.lookAt(0, wy, 0);
      windowMesh.castShadow = true;
      towerGroup.add(windowMesh);
      windowMeshes.push(windowMesh);
    }
  }

  // Tower pointed cone roof
  const towerRoofGeo = createCone(towerRadius + 0.3, 5);
  const towerRoofMesh = new THREE.Mesh(towerRoofGeo, createGumdropMaterial(Colors.gumdropRed));
  towerRoofMesh.position.set(-naveWidth / 2 - towerRadius, towerHeight + 2.5, naveDepth / 2);
  towerRoofMesh.castShadow = true;
  towerRoofMesh.receiveShadow = true;
  towerGroup.add(towerRoofMesh);

  // Tower roof icing trim
  const towerRoofTrimGeo = createCylinder(towerRadius + 0.4, towerRadius + 0.4, 0.3, 12);
  const towerRoofTrimMesh = new THREE.Mesh(towerRoofTrimGeo, icingMaterial);
  towerRoofTrimMesh.position.set(-naveWidth / 2 - towerRadius, towerHeight + 0.15, naveDepth / 2);
  towerRoofTrimMesh.castShadow = true;
  towerGroup.add(towerRoofTrimMesh);

  // Cross on top of tower
  const crossGroup = new THREE.Group();
  const crossMaterial = createIcingMaterial();
  const crossVerticalGeo = createThinBox(0.15, 0.15, 3);
  const crossVerticalMesh = new THREE.Mesh(crossVerticalGeo, crossMaterial);
  crossVerticalMesh.position.set(0, 1.5, 0);
  crossVerticalMesh.castShadow = true;
  crossGroup.add(crossVerticalMesh);

  const crossHorizontalGeo = createThinBox(2, 0.15, 0.15);
  const crossHorizontalMesh = new THREE.Mesh(crossHorizontalGeo, crossMaterial);
  crossHorizontalMesh.position.set(0, 0.5, 0);
  crossHorizontalMesh.castShadow = true;
  crossGroup.add(crossHorizontalMesh);

  crossGroup.position.set(-naveWidth / 2 - towerRadius, towerHeight + 5.5, naveDepth / 2);
  towerGroup.add(crossGroup);

  group.add(towerGroup);

  // Position the church
  group.position.set(-25, 0, -15);

  // Create clickable for church
  const clickable: ClickableObject = {
    mesh: group,
    type: 'church',
    id: 'church-bell-tower',
    onClick: () => {
      windowGlowIntensity = windowGlowIntensity > 0 ? 0 : moodConfig.windowGlowIntensity;
      windowMeshes.forEach((mesh) => {
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = windowGlowIntensity;
        material.needsUpdate = true;
      });
      console.log('[Buildings] Church windows toggled:', windowGlowIntensity > 0 ? 'ON' : 'OFF');
    },
  };
  clickables.push(clickable);

  return { group, clickables };
}

/**
 * Create Face-me-I-face-you Building (two-storey)
 * Position: right/south side (~x=15, z=0)
 */
function createFaceMeBuilding(moodConfig: MoodConfig): { group: THREE.Group; clickables: ClickableObject[] } {
  const group = new THREE.Group();
  group.name = 'face-me-building';
  const clickables: ClickableObject[] = [];

  // Dimensions
  const buildingWidth = 24; // long building
  const buildingDepth = 8;
  const floorHeight = 4;
  const numFloors = 2;
  const totalHeight = floorHeight * numFloors;
  const parapetHeight = 1;

  // Materials
  const wallMaterial = createGingerbreadMaterial({ color: Colors.gingerbreadMedium });
  const darkWallMaterial = createDarkGingerbreadMaterial({ color: Colors.gingerbreadDark });
  const icingMaterial = createIcingMaterial();
  const roofAccentMaterial1 = createGumdropMaterial(Colors.gumdropRed);
  const roofAccentMaterial2 = createGumdropMaterial(Colors.gumdropGreen);

  // Window glow
  let windowGlowIntensity = moodConfig.windowGlowIntensity;
  const windowMeshes: THREE.Mesh[] = [];

  // Main building structure
  const buildingGroup = new THREE.Group();

  // Ground floor walls
  const groundFloorGeo = createBox(buildingWidth, floorHeight, buildingDepth);
  const groundFloorMesh = new THREE.Mesh(groundFloorGeo, wallMaterial);
  groundFloorMesh.position.set(0, floorHeight / 2, 0);
  groundFloorMesh.castShadow = true;
  groundFloorMesh.receiveShadow = true;
  buildingGroup.add(groundFloorMesh);

  // Second floor walls
  const secondFloorGeo = createBox(buildingWidth, floorHeight, buildingDepth);
  const secondFloorMesh = new THREE.Mesh(secondFloorGeo, wallMaterial);
  secondFloorMesh.position.set(0, floorHeight + floorHeight / 2, 0);
  secondFloorMesh.castShadow = true;
  secondFloorMesh.receiveShadow = true;
  buildingGroup.add(secondFloorMesh);

  // Flat roof with parapet
  const roofGeo = createFlatBox(buildingWidth + 0.5, buildingDepth + 0.5, parapetHeight);
  const roofMesh = new THREE.Mesh(roofGeo, darkWallMaterial);
  roofMesh.position.set(0, totalHeight + parapetHeight / 2, 0);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  buildingGroup.add(roofMesh);

  // Parapet icing trim (top edge)
  const parapetTrimGeo = createThinBox(buildingWidth + 1, 0.1, buildingDepth + 1);
  const parapetTrimMesh = new THREE.Mesh(parapetTrimGeo, icingMaterial);
  parapetTrimMesh.position.set(0, totalHeight + parapetHeight + 0.05, 0);
  parapetTrimMesh.castShadow = true;
  buildingGroup.add(parapetTrimMesh);

  // Corridor icing trim (between floors)
  const corridorTrimGeo = createThinBox(buildingWidth + 0.5, 0.1, buildingDepth - 1);
  const corridorTrimMesh = new THREE.Mesh(corridorTrimGeo, icingMaterial);
  corridorTrimMesh.position.set(0, floorHeight, 0);
  corridorTrimMesh.castShadow = true;
  buildingGroup.add(corridorTrimMesh);

  // Windows on both floors (face-me-I-face-you style: rooms on both sides of corridor)
  const windowWidth = 1.2;
  const windowHeight = 1.8;
  const windowDepth = 0.2;
  const roomsPerFloor = 10; // 5 rooms per side
  const roomSpacing = buildingWidth / (roomsPerFloor + 1);

  // Window colors alternating for variety
  const windowColors = [Colors.gumdropYellow, Colors.gumdropOrange, Colors.gumdropPink];

  for (let floor = 0; floor < numFloors; floor++) {
    const floorY = floor * floorHeight;
    const baseY = floorY + 1.2;

    // Front side windows (facing positive Z - corridor side)
    for (let i = 0; i < roomsPerFloor; i++) {
      const wx = -buildingWidth / 2 + roomSpacing * (i + 1);
      const wz = buildingDepth / 2 + 0.15;

      const windowGeo = createBox(windowWidth, windowHeight, windowDepth);
      const colorIndex = (floor * roomsPerFloor + i) % windowColors.length;
      const windowMaterial = createWindowGlowMaterial(windowColors[colorIndex], windowGlowIntensity);
      const windowMesh = new THREE.Mesh(windowGeo, windowMaterial);
      windowMesh.position.set(wx, baseY, wz);
      windowMesh.castShadow = true;
      windowMesh.receiveShadow = true;
      buildingGroup.add(windowMesh);
      windowMeshes.push(windowMesh);

      // Icing trim
      const trimGeo = createThinBox(windowWidth + 0.3, 0.05, windowHeight + 0.3);
      const trimMesh = new THREE.Mesh(trimGeo, icingMaterial);
      trimMesh.position.set(wx, baseY, wz + 0.1);
      trimMesh.castShadow = true;
      buildingGroup.add(trimMesh);
    }

    // Back side windows (facing negative Z)
    for (let i = 0; i < roomsPerFloor; i++) {
      const wx = -buildingWidth / 2 + roomSpacing * (i + 1);
      const wz = -buildingDepth / 2 - 0.15;

      const windowGeo = createBox(windowWidth, windowHeight, windowDepth);
      const colorIndex = (floor * roomsPerFloor + i + 2) % windowColors.length;
      const windowMaterial = createWindowGlowMaterial(windowColors[colorIndex], windowGlowIntensity);
      const windowMesh = new THREE.Mesh(windowGeo, windowMaterial);
      windowMesh.position.set(wx, baseY, wz);
      windowMesh.castShadow = true;
      windowMesh.receiveShadow = true;
      buildingGroup.add(windowMesh);
      windowMeshes.push(windowMesh);

      // Icing trim
      const trimGeo = createThinBox(windowWidth + 0.3, 0.05, windowHeight + 0.3);
      const trimMesh = new THREE.Mesh(trimGeo, icingMaterial);
      trimMesh.position.set(wx, baseY, wz - 0.1);
      trimMesh.castShadow = true;
      buildingGroup.add(trimMesh);
    }
  }

  // External staircase (at one end)
  const stairGroup = new THREE.Group();
  const stairWidth = 3;
  const stairDepth = 4;
  const stairStepHeight = 0.3;
  const stairStepDepth = 0.4;
  const numSteps = Math.floor(floorHeight / stairStepHeight);

  for (let step = 0; step < numSteps; step++) {
    const stepGeo = createBox(stairWidth, stairStepHeight, stairStepDepth);
    const stepMesh = new THREE.Mesh(stepGeo, darkWallMaterial);
    stepMesh.position.set(
      buildingWidth / 2 + stairWidth / 2 + 0.5,
      step * stairStepHeight + stairStepHeight / 2,
      -stairDepth / 2 + step * stairStepDepth + stairStepDepth / 2
    );
    stepMesh.castShadow = true;
    stairGroup.add(stepMesh);
  }

  // Stair icing trim
  const stairTrimGeo = createThinBox(stairWidth + 0.2, 0.05, stairDepth + 0.2);
  const stairTrimMesh = new THREE.Mesh(stairTrimGeo, icingMaterial);
  stairTrimMesh.position.set(
    buildingWidth / 2 + stairWidth / 2 + 0.5,
    floorHeight + 0.1,
    0
  );
  stairTrimMesh.castShadow = true;
  stairGroup.add(stairTrimMesh);

  buildingGroup.add(stairGroup);

  // Gumdrop roof accents at ends
  // Left end
  const leftAccentGeo = createCone(1.5, 2.5);
  const leftAccentMesh = new THREE.Mesh(leftAccentGeo, roofAccentMaterial1);
  leftAccentMesh.position.set(-buildingWidth / 2, totalHeight + parapetHeight + 1.25, 0);
  leftAccentMesh.castShadow = true;
  leftAccentMesh.receiveShadow = true;
  buildingGroup.add(leftAccentMesh);

  const leftAccentTrimGeo = createCylinder(1.6, 1.6, 0.3, 12);
  const leftAccentTrimMesh = new THREE.Mesh(leftAccentTrimGeo, icingMaterial);
  leftAccentTrimMesh.position.set(-buildingWidth / 2, totalHeight + parapetHeight + 0.15, 0);
  leftAccentTrimMesh.castShadow = true;
  buildingGroup.add(leftAccentTrimMesh);

  // Right end
  const rightAccentGeo = createCone(1.5, 2.5);
  const rightAccentMesh = new THREE.Mesh(rightAccentGeo, roofAccentMaterial2);
  rightAccentMesh.position.set(buildingWidth / 2, totalHeight + parapetHeight + 1.25, 0);
  rightAccentMesh.castShadow = true;
  rightAccentMesh.receiveShadow = true;
  buildingGroup.add(rightAccentMesh);

  const rightAccentTrimGeo = createCylinder(1.6, 1.6, 0.3, 12);
  const rightAccentTrimMesh = new THREE.Mesh(rightAccentTrimGeo, icingMaterial);
  rightAccentTrimMesh.position.set(buildingWidth / 2, totalHeight + parapetHeight + 0.15, 0);
  rightAccentTrimMesh.castShadow = true;
  buildingGroup.add(rightAccentTrimMesh);

  group.add(buildingGroup);

  // Position the building
  group.position.set(15, 0, 0);

  // Create clickable for face-me building
  const clickable: ClickableObject = {
    mesh: group,
    type: 'face-me-building',
    id: 'face-me-i-face-you',
    onClick: () => {
      windowGlowIntensity = windowGlowIntensity > 0 ? 0 : moodConfig.windowGlowIntensity;
      windowMeshes.forEach((mesh) => {
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = windowGlowIntensity;
        material.needsUpdate = true;
      });
      console.log('[Buildings] Face-me-I-face-you windows toggled:', windowGlowIntensity > 0 ? 'ON' : 'OFF');
    },
  };
  clickables.push(clickable);

  return { group, clickables };
}

/**
 * Main export: Create all three buildings
 * Returns an object with group and clickables
 */
export function createBuildings(moodConfig: MoodConfig): { group: THREE.Group; clickables: ClickableObject[] } {
  const mainGroup = new THREE.Group();
  mainGroup.name = 'buildings';
  const allClickables: ClickableObject[] = [];

  // Create Yoruba Compound House
  const compoundResult = createCompoundHouse(moodConfig);
  mainGroup.add(compoundResult.group);
  allClickables.push(...compoundResult.clickables);

  // Create Church with Bell Tower
  const churchResult = createChurch(moodConfig);
  mainGroup.add(churchResult.group);
  allClickables.push(...churchResult.clickables);

  // Create Face-me-I-face-you Building
  const faceMeResult = createFaceMeBuilding(moodConfig);
  mainGroup.add(faceMeResult.group);
  allClickables.push(...faceMeResult.clickables);

  console.log('[Buildings] All three buildings created successfully');
  console.log('[Buildings] Clickables:', allClickables.length);

  return { group: mainGroup, clickables: allClickables };
}
