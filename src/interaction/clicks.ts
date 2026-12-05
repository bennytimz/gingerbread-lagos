/**
 * Click Handling — Builder D Module
 * Raycast click detection for buildings, sparkle burst on click
 */

import * as THREE from 'three';
import { ClickableObject } from '../utils/types.js';
import { createSphere } from '../utils/geometry.js';
import { createGumdropMaterial } from '../utils/materials.js';

interface SparkleParticle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

export function setupClickHandling(
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  clickables: ClickableObject[]
): {
  update: () => void;
  dispose: () => void;
  setScene: (scene: THREE.Scene) => void;
} {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredObject: ClickableObject | null = null;
  const sparkles: SparkleParticle[] = [];
  const sparkleGroup = new THREE.Group();
  sparkleGroup.name = 'sparkles';

  // Scene reference will be set via setScene() after initialization
  let sceneRef: THREE.Scene | null = null;

  function setScene(scene: THREE.Scene): void {
    sceneRef = scene;
    scene.add(sparkleGroup);
  }

  function onPointerMove(event: MouseEvent): void {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onClick(event: MouseEvent): void {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    // Collect all clickable meshes
    const objects: THREE.Object3D[] = [];
    clickables.forEach(c => objects.push(c.mesh));

    const intersects = raycaster.intersectObjects(objects, true);

    if (intersects.length > 0) {
      const hit = intersects[0];
      // Find which clickable this belongs to
      let clickedObj: ClickableObject | null = null;
      
      for (const c of clickables) {
        if (c.mesh === hit.object || c.mesh.children.includes(hit.object as THREE.Object3D)) {
          clickedObj = c;
          break;
        }
        // Check if hit object is descendant
        let parent: THREE.Object3D | null = hit.object.parent;
        while (parent) {
          if (parent === c.mesh) {
            clickedObj = c;
            break;
          }
          parent = parent.parent;
        }
        if (clickedObj) break;
      }

      if (clickedObj) {
        // Trigger click callback
        if (clickedObj.onClick) {
          clickedObj.onClick();
        }

        // Create sparkle burst at hit point
        createSparkleBurst(hit.point);
      }
    }
  }

  function createSparkleBurst(position: THREE.Vector3): void {
    if (!sceneRef) return;

    const colors = [
      0xF4D35E, // gumdrop yellow
      0xE84C3D, // gumdrop red
      0x3DA85C, // gumdrop green
      0xF28C28, // gumdrop orange
      0xE8A5C8, // gumdrop pink
    ];

    const count = 12 + Math.floor(Math.random() * 8);

    for (let i = 0; i < count; i++) {
      const geometry = createSphere(0.08 + Math.random() * 0.06, 4, 4);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const material = createGumdropMaterial(color);
      const mesh = new THREE.Mesh(geometry, material);
      
      mesh.position.copy(position);
      
      // Random velocity outward
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI * 0.5; // Upward bias
      const speed = 2 + Math.random() * 3;
      
      const velocity = new THREE.Vector3(
        Math.sin(theta) * Math.cos(phi) * speed,
        Math.cos(theta) * speed + 1,
        Math.sin(theta) * Math.sin(phi) * speed
      );

      const maxLife = 0.8 + Math.random() * 0.6;

      sparkles.push({
        mesh,
        velocity,
        life: maxLife,
        maxLife,
      });

      sparkleGroup.add(mesh);
    }
  }

  function update(): void {
    // Update hover state
    raycaster.setFromCamera(mouse, camera);
    const objects: THREE.Object3D[] = [];
    clickables.forEach(c => objects.push(c.mesh));
    const intersects = raycaster.intersectObjects(objects, true);

    const newHovered = intersects.length > 0 ? findClickable(intersects[0].object) : null;

    if (newHovered !== hoveredObject) {
      if (hoveredObject && hoveredObject.mesh instanceof THREE.Mesh) {
        hoveredObject.mesh.material = hoveredObject.mesh.userData.originalMaterial || hoveredObject.mesh.material;
      }
      if (newHovered && newHovered.mesh instanceof THREE.Mesh) {
        newHovered.mesh.userData.originalMaterial = newHovered.mesh.material;
        // Could add highlight material here
      }
      hoveredObject = newHovered;
    }

    // Update sparkles
    const delta = 1 / 60; // Approximate
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life -= delta;
      
      if (s.life <= 0) {
        sparkleGroup.remove(s.mesh);
        s.mesh.geometry.dispose();
        if (Array.isArray(s.mesh.material)) {
          s.mesh.material.forEach(m => m.dispose());
        } else {
          s.mesh.material.dispose();
        }
        sparkles.splice(i, 1);
        continue;
      }

      // Update position
      s.mesh.position.addScaledVector(s.velocity, delta);
      s.velocity.y -= 9.8 * delta * 0.5; // Gravity
      
      // Fade out
      const progress = 1 - s.life / s.maxLife;
      if (s.mesh.material instanceof THREE.MeshStandardMaterial) {
        s.mesh.material.opacity = 1 - progress;
        s.mesh.material.transparent = true;
        s.mesh.material.emissiveIntensity = (1 - progress) * 2;
      }
      s.mesh.scale.setScalar(1 - progress * 0.5);
    }
  }

  function findClickable(object: THREE.Object3D): ClickableObject | null {
    for (const c of clickables) {
      if (c.mesh === object || c.mesh.children.includes(object)) {
        return c;
      }
      let parent: THREE.Object3D | null = object.parent;
      while (parent) {
        if (parent === c.mesh) return c;
        parent = parent.parent;
      }
    }
    return null;
  }

  function dispose(): void {
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    renderer.domElement.removeEventListener('click', onClick);
    
    sparkles.forEach(s => {
      sparkleGroup.remove(s.mesh);
      s.mesh.geometry.dispose();
      if (Array.isArray(s.mesh.material)) {
        s.mesh.material.forEach(m => m.dispose());
      } else {
        s.mesh.material.dispose();
      }
    });
    sparkles.length = 0;
    
    if (sceneRef) {
      sceneRef.remove(sparkleGroup);
    }
  }

  // Attach event listeners
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('click', onClick);

  // Return setScene for main.ts to call after scene is created
  return {
    update,
    dispose,
    setScene,
  };
}
