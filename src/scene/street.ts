/**
 * Street Life — Builder B Module
 * Danfo bus, mama-put stall, palm trees, street sign, tiny people
 */

import * as THREE from 'three';
import { MoodConfig, ClickableObject, BuildingType } from '../utils/types.js';
import {
  createGingerbreadMaterial,
  createDarkGingerbreadMaterial,
  createIcingMaterial,
  createGumdropMaterial,
  createWindowGlowMaterial,
  createRoadMaterial,
  createRoadMarkingMaterial,
  createCandyCaneMaterial,
} from '../utils/materials.js';
import {
  createBox,
  createCylinder,
  createCone,
  createSphere,
  createFlatBox,
  createLongBox,
} from '../utils/geometry.js';
import { Colors } from '../utils/colors.js';

/**
 * Animation state for street elements
 */
interface StreetAnimationState {
  busPosition: number;
  busDirection: number;
  busBouncePhase: number;
  wheelRotation: number;
  potGlowPhase: number;
  peopleStates: PersonState[];
}

/**
 * State for a walking person
 */
interface PersonState {
  mesh: THREE.Group;
  pathStart: number;
  pathEnd: number;
  progress: number;
  speed: number;
  direction: number;
  legSwingPhase: number;
  bodyBobPhase: number;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  body: THREE.Mesh;
  head: THREE.Mesh;
}

/**
 * Create the Danfo bus with body, wheels, windows, and stripes
 */
function createDanfoBus(): { group: THREE.Group; body: THREE.Mesh; wheels: THREE.Mesh[]; windows: THREE.Mesh[] } {
  const busGroup = new THREE.Group();
  busGroup.name = 'danfo-bus';

  // Bus body - yellow box
  const bodyGeometry = createBox(2.5, 1.8, 5);
  const bodyMaterial = createGumdropMaterial(Colors.gumdropYellow);
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.set(0, 1.2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = 'bus-body';
  busGroup.add(body);

  // Black stripes on bus body
  const stripeGeometry = createBox(2.55, 0.15, 5);
  const stripeMaterial = createGingerbreadMaterial({ color: Colors.nightAmbient });
  const topStripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
  topStripe.position.set(0, 2.0, 0);
  topStripe.name = 'bus-stripe-top';
  busGroup.add(topStripe);

  const middleStripe = topStripe.clone();
  middleStripe.position.set(0, 1.2, 0);
  middleStripe.name = 'bus-stripe-middle';
  busGroup.add(middleStripe);

  const bottomStripe = topStripe.clone();
  bottomStripe.position.set(0, 0.4, 0);
  bottomStripe.name = 'bus-stripe-bottom';
  busGroup.add(bottomStripe);

  // Windows - row of glowing boxes
  const windowMaterial = createWindowGlowMaterial(Colors.gumdropYellow, 1.2);
  const windows: THREE.Mesh[] = [];
  const windowCount = 4;
  const windowWidth = 0.5;
  const windowHeight = 0.7;
  const windowDepth = 0.05;
  const startX = -0.9;

  for (let i = 0; i < windowCount; i++) {
    const windowGeom = createBox(windowWidth, windowHeight, windowDepth);
    const windowMesh = new THREE.Mesh(windowGeom, windowMaterial);
    windowMesh.position.set(startX + i * 0.65, 1.5, 2.55);
    windowMesh.name = `bus-window-${i}`;
    windows.push(windowMesh);
    busGroup.add(windowMesh);
  }

  // Front windshield
  const windshieldGeom = createBox(2.2, 1.2, 0.05);
  const windshield = new THREE.Mesh(windshieldGeom, windowMaterial);
  windshield.position.set(0, 1.3, -2.55);
  windshield.rotation.y = Math.PI;
  windshield.name = 'bus-windshield';
  busGroup.add(windshield);
  windows.push(windshield);

  // Wheels - 4 cylinders
  const wheelGeometry = createCylinder(0.45, 0.45, 0.3, 10);
  const wheelMaterial = createDarkGingerbreadMaterial({ color: 0x1A1A2E });
  const wheels: THREE.Mesh[] = [];
  const wheelPositions = [
    [-1.1, 0.45, 1.5],  // front left
    [1.1, 0.45, 1.5],   // front right
    [-1.1, 0.45, -1.5], // back left
    [1.1, 0.45, -1.5],  // back right
  ];

  wheelPositions.forEach(([x, y, z], i) => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.position.set(x, y, z);
    wheel.rotation.x = Math.PI / 2;
    wheel.castShadow = true;
    wheel.receiveShadow = true;
    wheel.name = `bus-wheel-${i}`;
    wheels.push(wheel);
    busGroup.add(wheel);
  });

  // Wheel rims (smaller cylinders)
  const rimGeometry = createCylinder(0.25, 0.25, 0.32, 8);
  const rimMaterial = createGingerbreadMaterial({ color: 0x3A3A4E });
  wheelPositions.forEach(([x, y, z], i) => {
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.position.set(x, y, z);
    rim.rotation.x = Math.PI / 2;
    rim.name = `bus-rim-${i}`;
    busGroup.add(rim);
  });

  return { group: busGroup, body, wheels, windows };
}

/**
 * Create Mama-Put stall with counter, umbrella, and glowing pots
 */
function createMamaPutStall(): { group: THREE.Group; counter: THREE.Mesh; umbrella: THREE.Mesh; pots: THREE.Mesh[]; sign: THREE.Mesh } {
  const stallGroup = new THREE.Group();
  stallGroup.name = 'mama-put-stall';

  // Counter base - dark gingerbread box
  const counterGeometry = createBox(3, 1.2, 1.5);
  const counterMaterial = createDarkGingerbreadMaterial();
  const counter = new THREE.Mesh(counterGeometry, counterMaterial);
  counter.position.set(0, 0.6, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  counter.name = 'stall-counter';
  stallGroup.add(counter);

  // Icing trim on top of counter
  const trimGeometry = createBox(3.1, 0.1, 1.6);
  const trimMaterial = createIcingMaterial();
  const trim = new THREE.Mesh(trimGeometry, trimMaterial);
  trim.position.set(0, 1.25, 0);
  trim.name = 'stall-trim';
  stallGroup.add(trim);

  // Candy umbrella - pink/white striped cone
  const umbrellaGroup = new THREE.Group();
  umbrellaGroup.name = 'stall-umbrella';

  // Umbrella cone (main shape)
  const umbrellaGeometry = createCone(1.8, 1.2, 12);
  const umbrellaMaterial = createGumdropMaterial(Colors.gumdropPink);
  const umbrella = new THREE.Mesh(umbrellaGeometry, umbrellaMaterial);
  umbrella.position.set(0, 0.6, 0);
  umbrella.castShadow = true;
  umbrella.receiveShadow = true;
  umbrella.name = 'umbrella-cone';
  umbrellaGroup.add(umbrella);

  // Add white stripes to umbrella using thin cones
  const stripeCount = 6;
  for (let i = 0; i < stripeCount; i++) {
    const stripeHeight = 1.2 / stripeCount;
    const stripeY = i * stripeHeight;
    const radiusAtY = 1.8 * (1 - (stripeY + stripeHeight / 2) / 1.2);
    const stripeGeometry = createCone(radiusAtY + 0.02, stripeHeight, 12);
    const stripeMaterial = createIcingMaterial();
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.position.set(0, stripeY + stripeHeight / 2, 0);
    stripe.name = `umbrella-stripe-${i}`;
    umbrellaGroup.add(stripe);
  }

  // Umbrella pole
  const poleGeometry = createCylinder(0.08, 0.08, 3.5, 6);
  const poleMaterial = createDarkGingerbreadMaterial();
  const pole = new THREE.Mesh(poleGeometry, poleMaterial);
  pole.position.set(0, 1.75, 0);
  pole.castShadow = true;
  pole.name = 'umbrella-pole';
  umbrellaGroup.add(pole);

  umbrellaGroup.position.set(0, 1.3, 0);
  stallGroup.add(umbrellaGroup);

  // Glowing pots on counter (3 cylinders with emissive material)
  const potGeometry = createCylinder(0.25, 0.28, 0.4, 8);
  const pots: THREE.Mesh[] = [];
  const potColors = [Colors.gumdropRed, Colors.gumdropOrange, Colors.gumdropGreen];
  const potPositions = [-0.7, 0, 0.7];

  potPositions.forEach((x, i) => {
    const potMaterial = createGumdropMaterial(potColors[i], {
      emissive: potColors[i],
      emissiveIntensity: 0.8,
    });
    const pot = new THREE.Mesh(potGeometry, potMaterial);
    pot.position.set(x, 1.5, 0);
    pot.castShadow = true;
    pot.receiveShadow = true;
    pot.name = `stall-pot-${i}`;
    pots.push(pot);
    stallGroup.add(pot);
  });

  // Small sign board "MAMA PUT" - flat box with vertex color text simulation
  const signGeometry = createFlatBox(2, 0.6, 0.1);
  const signMaterial = createGingerbreadMaterial({ color: Colors.icingWhite });
  const sign = new THREE.Mesh(signGeometry, signMaterial);
  sign.position.set(0, 2.2, -0.9);
  sign.rotation.x = -0.15;
  sign.castShadow = true;
  sign.name = 'stall-sign';
  stallGroup.add(sign);

  // Sign text simulated with thin boxes (simple "MAMA PUT")
  const letterMaterial = createGingerbreadMaterial({ color: Colors.gumdropRed });
  const textGroup = new THREE.Group();
  textGroup.name = 'sign-text';

  // Simple letter shapes as thin boxes
  const letters = [
    { char: 'M', x: -0.8, width: 0.25 },
    { char: 'A', x: -0.5, width: 0.2 },
    { char: 'M', x: -0.2, width: 0.25 },
    { char: 'A', x: 0.1, width: 0.2 },
    { char: 'P', x: 0.45, width: 0.18 },
    { char: 'U', x: 0.7, width: 0.18 },
    { char: 'T', x: 0.9, width: 0.15 },
  ];

  letters.forEach((letter) => {
    const letterGeom = createBox(letter.width, 0.35, 0.05);
    const letterMesh = new THREE.Mesh(letterGeom, letterMaterial);
    letterMesh.position.set(letter.x, 2.2, -0.85);
    letterMesh.name = `sign-letter-${letter.char}`;
    textGroup.add(letterMesh);
  });

  stallGroup.add(textGroup);

  return { group: stallGroup, counter, umbrella, pots, sign };
}

/**
 * Create a single palm tree with candy-cane striped trunk and green fronds
 */
function createPalmTree(x: number, z: number, rotation: number = 0): THREE.Group {
  const treeGroup = new THREE.Group();
  treeGroup.name = 'palm-tree';
  treeGroup.position.set(x, 0, z);
  treeGroup.rotation.y = rotation;

  // Trunk - cylinder with candy-cane stripes (red/white spiral)
  const trunkHeight = 6;
  const trunkRadius = 0.35;
  const trunkSegments = 8;
  const trunkGeometry = createCylinder(trunkRadius, trunkRadius * 1.2, trunkHeight, trunkSegments);

  // Base trunk material (white)
  const trunkMaterial = createCandyCaneMaterial();
  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
  trunk.position.set(0, trunkHeight / 2, 0);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  trunk.name = 'palm-trunk';
  treeGroup.add(trunk);

  // Add red candy-cane stripes as thin cylinders spiraling up
  const stripeCount = 12;
  for (let i = 0; i < stripeCount; i++) {
    const stripeY = (i / stripeCount) * trunkHeight;
    const stripeHeight = 0.15;
    const angle = (i / stripeCount) * Math.PI * 4; // 2 full spirals
    const stripeRadius = trunkRadius + 0.01;

    const stripeGeometry = createCylinder(stripeRadius, stripeRadius, stripeHeight, trunkSegments);
    const stripeMaterial = createGumdropMaterial(Colors.gumdropRed);
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.position.set(
      Math.sin(angle) * 0.02,
      stripeY + stripeHeight / 2,
      Math.cos(angle) * 0.02
    );
    stripe.rotation.y = angle;
    stripe.name = `palm-stripe-${i}`;
    treeGroup.add(stripe);
  }

  // Fronds - 5-6 cones fanning out from top (green icing color)
  const frondCount = 6;
  const frondLength = 2.5;
  const frondBaseRadius = 0.3;

  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2;
    const tiltAngle = Math.PI / 3; // 60 degrees down from horizontal

    const frondGeometry = createCone(frondBaseRadius, frondLength, 6);
    const frondMaterial = createGumdropMaterial(Colors.gumdropGreen);
    const frond = new THREE.Mesh(frondGeometry, frondMaterial);

    // Position at top of trunk
    frond.position.set(0, trunkHeight, 0);
    // Rotate to fan out and tilt down
    frond.rotation.z = tiltAngle;
    frond.rotation.y = angle;
    // Move tip outward
    const tipOffset = frondLength * 0.5;
    frond.position.x += Math.sin(angle) * tipOffset;
    frond.position.z += Math.cos(angle) * tipOffset;
    frond.position.y -= Math.cos(tiltAngle) * tipOffset;

    frond.castShadow = true;
    frond.receiveShadow = true;
    frond.name = `palm-frond-${i}`;
    treeGroup.add(frond);
  }

  // Coconuts (small spheres) near frond base
  const coconutGeometry = createSphere(0.12, 6, 6);
  const coconutMaterial = createDarkGingerbreadMaterial({ color: 0x3D2A1A });
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const coconut = new THREE.Mesh(coconutGeometry, coconutMaterial);
    coconut.position.set(
      Math.sin(angle) * 0.4,
      trunkHeight - 0.3,
      Math.cos(angle) * 0.4
    );
    coconut.castShadow = true;
    coconut.name = `palm-coconut-${i}`;
    treeGroup.add(coconut);
  }

  return treeGroup;
}

/**
 * Create street sign with pole and "DETTY DECEMBER" sign board
 */
function createStreetSign(): { group: THREE.Group; pole: THREE.Mesh; board: THREE.Mesh; textGroup: THREE.Group } {
  const signGroup = new THREE.Group();
  signGroup.name = 'street-sign';

  // Pole - tall dark gingerbread cylinder
  const poleGeometry = createCylinder(0.12, 0.15, 5, 8);
  const poleMaterial = createDarkGingerbreadMaterial();
  const pole = new THREE.Mesh(poleGeometry, poleMaterial);
  pole.position.set(0, 2.5, 0);
  pole.castShadow = true;
  pole.receiveShadow = true;
  pole.name = 'sign-pole';
  signGroup.add(pole);

  // Sign board - flat box facing camera (toward negative X for corner visibility)
  const boardGeometry = createFlatBox(3, 1.5, 0.15);
  const boardMaterial = createIcingMaterial();
  const board = new THREE.Mesh(boardGeometry, boardMaterial);
  board.position.set(0, 4.5, 0);
  board.rotation.y = -Math.PI / 4; // Angle for corner visibility
  board.castShadow = true;
  board.receiveShadow = true;
  board.name = 'sign-board';
  signGroup.add(board);

  // Text "DETTY DECEMBER" - simulated with small boxes as letters
  const textGroup = new THREE.Group();
  textGroup.name = 'sign-text';
  textGroup.position.set(0, 4.5, 0.08); // Slightly in front of board

  const letterMaterial = createGingerbreadMaterial({ color: Colors.gumdropRed });
  const letters = 'DETTY DECEMBER';
  const letterSpacing = 0.22;
  const startX = -((letters.length - 1) * letterSpacing) / 2;

  letters.split('').forEach((char, i) => {
    if (char === ' ') return;
    const letterGeom = createBox(0.16, 0.25, 0.06);
    const letterMesh = new THREE.Mesh(letterGeom, letterMaterial);
    letterMesh.position.set(startX + i * letterSpacing, 0, 0);
    letterMesh.name = `sign-letter-${char}-${i}`;
    textGroup.add(letterMesh);
  });

  signGroup.add(textGroup);

  return { group: signGroup, pole, board, textGroup };
}

/**
 * Create a tiny walking person (capsule: cylinder body + sphere head)
 */
function createPerson(x: number, z: number, pathStart: number, pathEnd: number): PersonState {
  const personGroup = new THREE.Group();
  personGroup.name = 'person';
  personGroup.position.set(x, 0, z);

  // Random clothing color from gumdrop palette
  const clothingColors = [
    Colors.gumdropRed,
    Colors.gumdropGreen,
    Colors.gumdropYellow,
    Colors.gumdropOrange,
    Colors.gumdropPink,
  ];
  const clothingColor = clothingColors[Math.floor(Math.random() * clothingColors.length)];
  const skinColor = 0xE8C5A0; // Light skin tone

  // Body - cylinder (torso)
  const bodyGeometry = createCylinder(0.18, 0.15, 0.7, 6);
  const bodyMaterial = createGumdropMaterial(clothingColor);
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.set(0, 1.05, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = 'person-body';
  personGroup.add(body);

  // Head - sphere
  const headGeometry = createSphere(0.15, 8, 8);
  const headMaterial = createGingerbreadMaterial({ color: skinColor });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.set(0, 1.55, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  head.name = 'person-head';
  personGroup.add(head);

  // Legs - 2 thin cylinders
  const legGeometry = createCylinder(0.05, 0.04, 0.6, 4);
  const legMaterial = createDarkGingerbreadMaterial({ color: 0x3A2A1A }); // Dark pants

  const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
  leftLeg.position.set(-0.08, 0.3, 0);
  leftLeg.castShadow = true;
  leftLeg.name = 'person-left-leg';
  personGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
  rightLeg.position.set(0.08, 0.3, 0);
  rightLeg.castShadow = true;
  rightLeg.name = 'person-right-leg';
  personGroup.add(rightLeg);

  // Arms - 2 thin cylinders
  const armGeometry = createCylinder(0.04, 0.03, 0.5, 4);
  const armMaterial = createGingerbreadMaterial({ color: skinColor });

  const leftArm = new THREE.Mesh(armGeometry, armMaterial);
  leftArm.position.set(-0.22, 1.1, 0);
  leftArm.rotation.z = Math.PI / 6;
  leftArm.castShadow = true;
  leftArm.name = 'person-left-arm';
  personGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeometry, armMaterial);
  rightArm.position.set(0.22, 1.1, 0);
  rightArm.rotation.z = -Math.PI / 6;
  rightArm.castShadow = true;
  rightArm.name = 'person-right-arm';
  personGroup.add(rightArm);

  // Random speed and direction
  const speed = 0.3 + Math.random() * 0.3; // 0.3-0.6 units/sec
  const direction = Math.random() > 0.5 ? 1 : -1;

  return {
    mesh: personGroup,
    pathStart,
    pathEnd,
    progress: Math.random(),
    speed,
    direction,
    legSwingPhase: Math.random() * Math.PI * 2,
    bodyBobPhase: Math.random() * Math.PI * 2,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    body,
    head,
  };
}

/**
 * Update person walking animation
 */
function updatePerson(person: PersonState, delta: number): void {
  // Move along path
  const pathLength = Math.abs(person.pathEnd - person.pathStart);
  person.progress += (person.speed * person.direction * delta) / pathLength;

  // Loop back and forth
  if (person.progress >= 1) {
    person.progress = 1;
    person.direction = -1;
    person.mesh.rotation.y = Math.PI; // Turn around
  } else if (person.progress <= 0) {
    person.progress = 0;
    person.direction = 1;
    person.mesh.rotation.y = 0; // Turn around
  }

  // Update position
  const currentZ = THREE.MathUtils.lerp(person.pathStart, person.pathEnd, person.progress);
  person.mesh.position.z = currentZ;

  // Walking animation - leg swing
  person.legSwingPhase += delta * 8 * person.speed;
  const legSwing = Math.sin(person.legSwingPhase) * 0.4;
  person.leftLeg.rotation.x = legSwing;
  person.rightLeg.rotation.x = -legSwing;

  // Arm swing (opposite to legs)
  person.leftArm.rotation.x = -legSwing * 0.5;
  person.rightArm.rotation.x = legSwing * 0.5;

  // Body bob
  person.bodyBobPhase += delta * 8 * person.speed;
  const bodyBob = Math.sin(person.bodyBobPhase * 2) * 0.03;
  person.body.position.y = 1.05 + bodyBob;
  person.head.position.y = 1.55 + bodyBob;
}

/**
 * Main createStreet function - returns group, clickables, and animate function
 */
export function createStreet(_moodConfig: MoodConfig): {
  group: THREE.Group;
  clickables: ClickableObject[];
  animate: (delta: number) => void;
} {
  const group = new THREE.Group();
  group.name = 'street';

  // ========== ROAD (from placeholder) ==========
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

  // ========== DANFO BUS ==========
  const bus = createDanfoBus();
  bus.group.position.set(-roadWidth / 2 - 1.5, 0, -20); // Start at z=-20, on left side of road
  group.add(bus.group);

  // ========== MAMA-PUT STALL ==========
  const stall = createMamaPutStall();
  stall.group.position.set(10, 0, 5); // Sidewalk at x=10, z=5
  group.add(stall.group);

  // ========== PALM TREES (3-4 along both sidewalks) ==========
  const palmPositions = [
    { x: -8, z: -15, rotation: 0.1 },
    { x: -8, z: -5, rotation: -0.1 },
    { x: -8, z: 10, rotation: 0.05 },
    { x: -8, z: 25, rotation: -0.05 },
    { x: 8, z: -20, rotation: 0.1 },
    { x: 8, z: 0, rotation: -0.1 },
    { x: 8, z: 20, rotation: 0.05 },
  ];

  const palms: THREE.Group[] = [];
  palmPositions.forEach((pos, _i) => {
    const palm = createPalmTree(pos.x, pos.z, pos.rotation);
    palm.name = `palm-tree-${_i}`;
    group.add(palm);
    palms.push(palm);
  });

  // ========== STREET SIGN ==========
  const sign = createStreetSign();
  sign.group.position.set(-12, 0, -10); // Corner at x=-12, z=-10
  group.add(sign.group);

  // ========== TINY PEOPLE (4-6 walking on sidewalks) ==========
  const people: PersonState[] = [];
  const sidewalkZStart = -22;
  const sidewalkZEnd = 22;

  // People on left sidewalk (x = -8)
  for (let i = 0; i < 3; i++) {
    const person = createPerson(-8, sidewalkZStart, sidewalkZStart, sidewalkZEnd);
    person.mesh.name = `person-left-${i}`;
    group.add(person.mesh);
    people.push(person);
  }

  // People on right sidewalk (x = 8)
  for (let i = 0; i < 3; i++) {
    const person = createPerson(8, sidewalkZStart, sidewalkZStart, sidewalkZEnd);
    person.mesh.name = `person-right-${i}`;
    group.add(person.mesh);
    people.push(person);
  }

  // ========== CLICKABLES ==========
  const clickables: ClickableObject[] = [
    {
      mesh: bus.body,
      type: 'danfo-bus' as BuildingType,
      id: 'danfo-bus-main',
      onClick: () => {
        console.log('[Street] Danfo bus clicked!');
      },
    },
    {
      mesh: bus.group,
      type: 'danfo-bus' as BuildingType,
      id: 'danfo-bus-group',
      onClick: () => {
        console.log('[Street] Danfo bus group clicked!');
      },
    },
    {
      mesh: stall.counter,
      type: 'mama-put-stall' as BuildingType,
      id: 'mama-put-stall',
      onClick: () => {
        console.log('[Street] Mama Put stall clicked!');
      },
    },
    {
      mesh: sign.board,
      type: 'street-sign' as BuildingType,
      id: 'street-sign-detty-december',
      onClick: () => {
        console.log('[Street] Detty December sign clicked!');
      },
    },
  ];

  // ========== ANIMATION STATE ==========
  const animState: StreetAnimationState = {
    busPosition: -20,
    busDirection: 1,
    busBouncePhase: 0,
    wheelRotation: 0,
    potGlowPhase: 0,
    peopleStates: people,
  };

  // Bus movement bounds
  const busZMin = -22;
  const busZMax = 22;
  const busSpeed = 8; // units per second

  // ========== ANIMATE FUNCTION ==========
  function animate(delta: number): void {
    // --- Bus animation ---
    animState.busPosition += animState.busDirection * busSpeed * delta;

    // Check bounds and reverse
    if (animState.busPosition >= busZMax) {
      animState.busPosition = busZMax;
      animState.busDirection = -1;
      bus.group.rotation.y = Math.PI; // Turn around
    } else if (animState.busPosition <= busZMin) {
      animState.busPosition = busZMin;
      animState.busDirection = 1;
      bus.group.rotation.y = 0; // Turn around
    }

    // Update bus position (x stays on left side of road)
    bus.group.position.z = animState.busPosition;

    // Bus bounce (subtle sin wave)
    animState.busBouncePhase += delta * 3;
    const bounce = Math.sin(animState.busBouncePhase) * 0.05;
    bus.body.position.y = 1.2 + bounce;
    bus.windows.forEach((w) => {
      w.position.y = 1.5 + bounce;
    });

    // Wheel spin
    animState.wheelRotation += delta * busSpeed * 2 * animState.busDirection;
    bus.wheels.forEach((wheel) => {
      wheel.rotation.x = Math.PI / 2 + animState.wheelRotation;
    });

    // --- Pot glow pulse ---
    animState.potGlowPhase += delta * 2;
    const glowIntensity = 0.8 + Math.sin(animState.potGlowPhase) * 0.3;
    stall.pots.forEach((pot, _i) => {
      const mat = pot.material as THREE.MeshStandardMaterial;
      if (mat.emissiveIntensity !== undefined) {
        mat.emissiveIntensity = glowIntensity;
      }
    });

    // --- People walking ---
    animState.peopleStates.forEach((person) => {
      updatePerson(person, delta);
    });
  }

  return { group, clickables, animate };
}
