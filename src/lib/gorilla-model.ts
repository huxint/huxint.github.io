import {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
} from 'three';
import { addEyes } from './gorilla-eyes';
import type { SculptedBuffers } from './gorilla-geometry';
import type { GorillaSculptData } from './gorilla-sculpt';

function toGeometry(
  buffers: SculptedBuffers,
  color?: Float32Array,
): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(buffers.position, 3),
  );
  geometry.setAttribute(
    'normal',
    new Float32BufferAttribute(buffers.normal, 3),
  );
  geometry.setIndex(new BufferAttribute(buffers.index, 1));
  if (color)
    geometry.setAttribute('color', new Float32BufferAttribute(color, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

export function buildGorilla(data: GorillaSculptData) {
  const body = new Group();
  const head = new Group();
  head.position.set(0, 1.94, 0.19);
  body.add(head);

  const coat = new MeshPhysicalMaterial({
    color: '#494d50',
    roughness: 0.91,
    sheen: 0.32,
    sheenColor: '#747774',
    sheenRoughness: 0.92,
  });
  const faceMaterial = new MeshStandardMaterial({
    color: '#8a8379',
    roughness: 0.88,
  });
  const noseMaterial = new MeshStandardMaterial({
    color: '#3b3b39',
    roughness: 0.66,
  });
  const ink = new MeshStandardMaterial({ color: '#4f4843', roughness: 0.9 });

  const saddle = coat.clone();
  saddle.color.set('#ffffff');
  saddle.vertexColors = true;
  body.add(new Mesh(toGeometry(data.torso, data.torso.color), saddle));

  head.add(new Mesh(toGeometry(data.head), coat));

  const earGeometry = toGeometry(data.ear);
  const earMaterial = new MeshStandardMaterial({
    color: '#746f68',
    roughness: 0.92,
  });
  for (const s of [-1, 1]) {
    const ear = new Mesh(earGeometry, earMaterial);
    ear.position.set(s * 0.932, 0.104, -0.016);
    ear.rotation.set(0.04, s * 0.69, -s * 0.18);
    ear.scale.x = s;
    head.add(ear);
  }

  head.add(new Mesh(toGeometry(data.face), faceMaterial));
  head.add(new Mesh(toGeometry(data.nose), noseMaterial));

  const smile = new BufferGeometry();
  smile.setAttribute(
    'position',
    new Float32BufferAttribute(data.smile.position, 3),
  );
  smile.setIndex(new BufferAttribute(data.smile.index, 1));
  smile.computeVertexNormals();
  head.add(new Mesh(smile, ink));

  return { body, head, setEyes: addEyes(head, data.eyeSockets) };
}
