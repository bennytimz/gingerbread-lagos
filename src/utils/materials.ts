/**
 * Shared material factory for Gingerbread Lagos
 * All materials are procedural - no external textures
 */

import * as THREE from 'three';
import { Colors } from './colors.js';

interface MaterialOptions {
  color?: number;
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  flatShading?: boolean;
}

/**
 * Create standard gingerbread material
 */
export function createGingerbreadMaterial(options: MaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options.color ?? Colors.gingerbreadMedium,
    roughness: 0.85,
    metalness: 0.05,
    flatShading: options.flatShading ?? true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/**
 * Create dark gingerbread material (for structural elements)
 */
export function createDarkGingerbreadMaterial(options: MaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options.color ?? Colors.gingerbreadDark,
    roughness: 0.9,
    metalness: 0.02,
    flatShading: options.flatShading ?? true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/**
 * Create light gingerbread material (for highlights, courtyard floors)
 */
export function createLightGingerbreadMaterial(options: MaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options.color ?? Colors.gingerbreadLight,
    roughness: 0.8,
    metalness: 0.05,
    flatShading: options.flatShading ?? true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/**
 * Create icing white material (trim, snow accents)
 */
export function createIcingMaterial(options: MaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: options.color ?? Colors.icingWhite,
    roughness: 0.3,
    metalness: 0.1,
    flatShading: options.flatShading ?? true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/**
 * Create gumdrop accent material
 */
export function createGumdropMaterial(color: number, options: MaterialOptions = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.4,
    metalness: 0.2,
    flatShading: options.flatShading ?? true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
  });
}

/**
 * Create glowing window material (emissive)
 */
export function createWindowGlowMaterial(glowColor: number = Colors.gumdropYellow, intensity: number = 1.5): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: intensity,
    roughness: 0.3,
    metalness: 0.1,
    flatShading: true,
  });
}

/**
 * Create transparent haze/fog material for particles
 */
export function createHazeMaterial(color: number = Colors.harmattanGold, size: number = 0.15): THREE.PointsMaterial {
  return new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
}

/**
 * Create street light material
 */
export function createStreetLightMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: Colors.gingerbreadDark,
    roughness: 0.7,
    metalness: 0.3,
    flatShading: true,
  });
}

/**
 * Create road material (dark with subtle texture via flat shading)
 */
export function createRoadMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x2D2D2D,
    roughness: 0.95,
    metalness: 0.0,
    flatShading: true,
  });
}

/**
 * Create road marking material (yellow lines)
 */
export function createRoadMarkingMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: Colors.gumdropYellow,
    roughness: 0.5,
    metalness: 0.1,
    flatShading: true,
  });
}

/**
 * Candy cane stripe material (for palm trunks)
 */
export function createCandyCaneMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: Colors.icingWhite,
    roughness: 0.4,
    metalness: 0.1,
    flatShading: true,
  });
}

/**
 * Material cache for reuse
 */
const materialCache = new Map<string, THREE.Material>();

export function getCachedMaterial(key: string, factory: () => THREE.Material): THREE.Material {
  if (!materialCache.has(key)) {
    materialCache.set(key, factory());
  }
  return materialCache.get(key)!;
}

export function disposeMaterials(): void {
  materialCache.forEach(material => material.dispose());
  materialCache.clear();
}
