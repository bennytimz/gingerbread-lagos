/**
 * Color palette for Gingerbread Lagos
 * All colors as Three.js compatible hex values
 */

import * as THREE from 'three';

export const Colors = {
  // Gingerbread tones
  gingerbreadDark: 0x5D3A1A,
  gingerbreadMedium: 0x8B5E3C,
  gingerbreadLight: 0xC19A6B,

  // Icing
  icingWhite: 0xF5F0E8,

  // Gumdrop accents
  gumdropRed: 0xE84C3D,
  gumdropGreen: 0x3DA85C,
  gumdropYellow: 0xF4D35E,
  gumdropOrange: 0xF28C28,
  gumdropPink: 0xE8A5C8,

  // Sky & atmosphere
  nightSky: 0x0D1B2A,
  harmattanGold: 0xD4A843,

  // Lighting moods
  noonSun: 0xFFF5E0,
  sunsetOrange: 0xFF6B35,
  sunsetPink: 0xFF9EB5,
  nightAmbient: 0x1A1A2E,
} as const;

export type ColorName = keyof typeof Colors;

/**
 * Get color by name with fallback
 */
export function getColor(name: ColorName): number {
  return Colors[name] ?? Colors.gingerbreadDark;
}

/**
 * Convert hex color to THREE.Color
 */
export function hexToThreeColor(hex: number): THREE.Color {
  return new THREE.Color(hex);
}
