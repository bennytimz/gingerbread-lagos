/**
 * Geometry helpers for Gingerbread Lagos
 * Only uses BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry
 */

import * as THREE from 'three';

/**
 * Create a box with centered pivot at bottom (for buildings)
 * @param width - X dimension
 * @param height - Y dimension
 * @param depth - Z dimension
 */
export function createBox(
  width: number,
  height: number,
  depth: number,
  widthSegments = 1,
  heightSegments = 1,
  depthSegments = 1
): THREE.BoxGeometry {
  return new THREE.BoxGeometry(width, height, depth, widthSegments, heightSegments, depthSegments);
}

/**
 * Create a cylinder (for poles, trunks, towers)
 * @param radiusTop - Top radius
 * @param radiusBottom - Bottom radius
 * @param height - Height
 * @param radialSegments - Number of segments around circumference
 */
export function createCylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  radialSegments = 8
): THREE.CylinderGeometry {
  return new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments);
}

/**
 * Create a cone (for roofs, palm fronds)
 * @param radius - Base radius
 * @param height - Height
 * @param radialSegments - Number of segments around circumference
 */
export function createCone(
  radius: number,
  height: number,
  radialSegments = 8
): THREE.ConeGeometry {
  return new THREE.ConeGeometry(radius, height, radialSegments);
}

/**
 * Create a tiny sphere (for particles, small details)
 * @param radius - Radius
 * @param widthSegments - Horizontal segments
 * @param heightSegments - Vertical segments
 */
export function createSphere(
  radius: number,
  widthSegments = 6,
  heightSegments = 6
): THREE.SphereGeometry {
  return new THREE.SphereGeometry(radius, widthSegments, heightSegments);
}

/**
 * Create a thin box (for railings, trim, edges)
 */
export function createThinBox(
  length: number,
  thickness: number = 0.05,
  height: number = 0.3
): THREE.BoxGeometry {
  return new THREE.BoxGeometry(length, height, thickness);
}

/**
 * Create a flat box (for signs, platforms, floors)
 */
export function createFlatBox(
  width: number,
  depth: number,
  thickness: number = 0.1
): THREE.BoxGeometry {
  return new THREE.BoxGeometry(width, thickness, depth);
}

/**
 * Create a long horizontal box (for road, corridors)
 */
export function createLongBox(
  length: number,
  width: number,
  height: number = 0.1
): THREE.BoxGeometry {
  return new THREE.BoxGeometry(length, height, width);
}

/**
 * Merge geometries efficiently (for buildings with repeated elements)
 */
export function mergeGeometries(
  geometries: Array<{ geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 }>
): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();
  const positionArrays: number[][] = [];
  const normalArrays: number[][] = [];
  const uvArrays: number[][] = [];
  let indexOffset = 0;
  const indices: number[] = [];

  geometries.forEach(({ geometry, matrix }) => {
    const posAttr = geometry.getAttribute('position');
    const normAttr = geometry.getAttribute('normal');
    const uvAttr = geometry.getAttribute('uv');
    const indexAttr = geometry.getIndex();

    const positions = new Float32Array(posAttr.count * 3);
    const normals = new Float32Array(normAttr.count * 3);
    const uvs = new Float32Array(uvAttr.count * 2);

    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3(
        posAttr.getX(i),
        posAttr.getY(i),
        posAttr.getZ(i)
      ).applyMatrix4(matrix);

      positions[i * 3] = v.x;
      positions[i * 3 + 1] = v.y;
      positions[i * 3 + 2] = v.z;

      const n = new THREE.Vector3(
        normAttr.getX(i),
        normAttr.getY(i),
        normAttr.getZ(i)
      ).transformDirection(matrix).normalize();

      normals[i * 3] = n.x;
      normals[i * 3 + 1] = n.y;
      normals[i * 3 + 2] = n.z;

      uvs[i * 2] = uvAttr.getX(i);
      uvs[i * 2 + 1] = uvAttr.getY(i);
    }

    positionArrays.push(Array.from(positions));
    normalArrays.push(Array.from(normals));
    uvArrays.push(Array.from(uvs));

    if (indexAttr) {
      for (let i = 0; i < indexAttr.count; i++) {
        indices.push(indexAttr.getX(i) + indexOffset);
      }
      indexOffset += posAttr.count;
    } else {
      for (let i = 0; i < posAttr.count; i++) {
        indices.push(indexOffset++);
      }
    }
  });

  merged.setAttribute('position', new THREE.Float32BufferAttribute(positionArrays.flat(), 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normalArrays.flat(), 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvArrays.flat(), 2));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  merged.computeBoundingBox();

  return merged;
}

/**
 * Create a simple box at position with rotation
 */
export function createBoxAt(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  rotationY = 0
): { geometry: THREE.BoxGeometry; matrix: THREE.Matrix4 } {
  const geometry = createBox(width, height, depth);
  const matrix = new THREE.Matrix4().makeRotationY(rotationY).setPosition(x, y + height / 2, z);
  return { geometry, matrix };
}

/**
 * Create cylinder at position
 */
export function createCylinderAt(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  x: number,
  y: number,
  z: number
): { geometry: THREE.CylinderGeometry; matrix: THREE.Matrix4 } {
  const geometry = createCylinder(radiusTop, radiusBottom, height);
  const matrix = new THREE.Matrix4().setPosition(x, y + height / 2, z);
  return { geometry, matrix };
}

/**
 * Create cone at position (tip at y + height)
 */
export function createConeAt(
  radius: number,
  height: number,
  x: number,
  y: number,
  z: number
): { geometry: THREE.ConeGeometry; matrix: THREE.Matrix4 } {
  const geometry = createCone(radius, height);
  const matrix = new THREE.Matrix4().setPosition(x, y + height / 2, z);
  return { geometry, matrix };
}

/**
 * Dispose geometries to free GPU memory
 */
export function disposeGeometry(geometry: THREE.BufferGeometry): void {
  geometry.dispose();
}
