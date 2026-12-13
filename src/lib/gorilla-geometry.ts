import { MeshBasicMaterial } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

export type Point = [number, number, number];
export type Surface = (x: number, y: number, z: number) => number;

export interface SculptedBuffers {
  position: Float32Array<ArrayBuffer>;
  normal: Float32Array<ArrayBuffer>;
  index: Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;
}

export function ellipsoid(
  center: Point,
  radii: Point,
  roll = 0,
  pitch = 0,
): Surface {
  const [cx, cy, cz] = center;
  const invRx = 1 / radii[0];
  const invRy = 1 / radii[1];
  const invRz = 1 / radii[2];
  const radius = Math.min(...radii);
  const cosine = Math.cos(roll);
  const sine = Math.sin(roll);
  const tiltCos = Math.cos(pitch);
  const tiltSin = Math.sin(pitch);
  return (x, y, z) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = (dx * cosine + dy * sine) * invRx;
    const localY = dy * cosine - dx * sine;
    const dz = z - cz;
    const v = (localY * tiltCos + dz * tiltSin) * invRy;
    const w = (dz * tiltCos - localY * tiltSin) * invRz;
    return (Math.sqrt(u * u + v * v + w * w) - 1) * radius;
  };
}

export function blendSurfaces(width: number, ...surfaces: Surface[]): Surface {
  const invWidth = 1 / width;
  const quarterWidth = width * 0.25;
  return (x, y, z) => {
    let distance = surfaces[0](x, y, z);
    for (let index = 1; index < surfaces.length; index++) {
      const next = surfaces[index](x, y, z);
      const diff = Math.abs(distance - next);
      if (diff < width) {
        const overlap = (width - diff) * invWidth;
        distance =
          (distance < next ? distance : next) -
          overlap * overlap * quarterWidth;
      } else if (next < distance) {
        distance = next;
      }
    }
    return distance;
  };
}

export function carveSurface(surface: Surface, ...cutouts: Surface[]): Surface {
  return (x, y, z) => {
    let distance = surface(x, y, z);
    for (let index = 0; index < cutouts.length; index++) {
      const cut = -cutouts[index](x, y, z);
      if (cut > distance) distance = cut;
    }
    return distance;
  };
}

// Welds duplicate edge vertices from MarchingCubes triangle soup into an indexed
// mesh (~6x fewer vertices, reducing GPU upload and vertex shader work).
function weldSurface(
  rawPos: ArrayLike<number>,
  rawNorm: ArrayLike<number>,
  vertexCount: number,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  offsetX: number,
  offsetY: number,
  offsetZ: number,
): SculptedBuffers {
  const indices =
    vertexCount > 65535
      ? new Uint32Array(vertexCount)
      : new Uint16Array(vertexCount);
  const posOut = new Float32Array(vertexCount * 3);
  const normOut = new Float32Array(vertexCount * 3);
  const map = new Map<number, number>();
  const invScaleX = 1 / scaleX;
  const invScaleY = 1 / scaleY;
  const invScaleZ = 1 / scaleZ;
  let unique = 0;

  for (let i = 0; i < vertexCount; i++) {
    const src = i * 3;
    const x = rawPos[src] * scaleX + offsetX;
    const y = rawPos[src + 1] * scaleY + offsetY;
    const z = rawPos[src + 2] * scaleZ + offsetZ;
    // MarchingCubes vertices on shared grid edges have identical positions and normals.
    // Quantised coords stay well within [-32768, 32767], so packing into 48 bits is exact.
    const qx = Math.round(x * 1e4) + 32768;
    const qy = Math.round(y * 1e4) + 32768;
    const qz = Math.round(z * 1e4) + 32768;
    const key = qx * 4294967296 + qy * 65536 + qz;
    let idx = map.get(key);
    if (idx === undefined) {
      idx = unique++;
      map.set(key, idx);
      const dst = idx * 3;
      posOut[dst] = x;
      posOut[dst + 1] = y;
      posOut[dst + 2] = z;
      // Match Three.js non-uniform scale normal matrix (inverse transpose + normalize).
      const nx = rawNorm[src] * invScaleX;
      const ny = rawNorm[src + 1] * invScaleY;
      const nz = rawNorm[src + 2] * invScaleZ;
      const len = Math.hypot(nx, ny, nz);
      const invLen = len > 0 ? 1 / len : 1;
      normOut[dst] = nx * invLen;
      normOut[dst + 1] = ny * invLen;
      normOut[dst + 2] = nz * invLen;
    }
    indices[i] = idx;
  }

  return {
    position: posOut.slice(0, unique * 3),
    normal: normOut.slice(0, unique * 3),
    index:
      unique <= 65535 && indices instanceof Uint32Array
        ? new Uint16Array(indices)
        : indices,
  };
}

export function sculptSurfaceBuffers(
  surface: Surface,
  minimum: Point,
  maximum: Point,
  resolution: number,
): SculptedBuffers {
  const material = new MeshBasicMaterial();
  const triangleBudget = 40000;
  const volume = new MarchingCubes(
    resolution,
    material,
    false,
    false,
    triangleBudget,
  );
  volume.isolation = 0;
  const sizeX = maximum[0] - minimum[0];
  const sizeY = maximum[1] - minimum[1];
  const sizeZ = maximum[2] - minimum[2];
  const stepX = sizeX / resolution;
  const stepY = sizeY / resolution;
  const stepZ = sizeZ / resolution;
  const field = volume.field;
  const minX = minimum[0];
  const minY = minimum[1];
  const minZ = minimum[2];

  let ptr = 0;
  for (let z = 0; z < resolution; z++) {
    const pz = minZ + z * stepZ;
    for (let y = 0; y < resolution; y++) {
      const py = minY + y * stepY;
      for (let x = 0; x < resolution; x++) {
        field[ptr++] = -surface(minX + x * stepX, py, pz);
      }
    }
  }
  volume.update();
  if (volume.count > triangleBudget * 3) {
    volume.geometry.dispose();
    material.dispose();
    throw new Error('Gorilla sculpture exceeds its geometry budget.');
  }

  const buffers = weldSurface(
    volume.geometry.getAttribute('position').array,
    volume.geometry.getAttribute('normal').array,
    volume.count,
    sizeX / 2,
    sizeY / 2,
    sizeZ / 2,
    minX + sizeX / 2,
    minY + sizeY / 2,
    minZ + sizeZ / 2,
  );

  volume.geometry.dispose();
  material.dispose();
  return buffers;
}
