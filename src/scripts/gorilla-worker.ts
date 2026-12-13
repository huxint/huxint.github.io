import { sculptGorilla } from '../lib/gorilla-sculpt';

const data = sculptGorilla();
const transfers: ArrayBuffer[] = [
  data.torso.position.buffer,
  data.torso.normal.buffer,
  data.torso.index.buffer,
  data.torso.color.buffer,
  data.head.position.buffer,
  data.head.normal.buffer,
  data.head.index.buffer,
  data.ear.position.buffer,
  data.ear.normal.buffer,
  data.ear.index.buffer,
  data.face.position.buffer,
  data.face.normal.buffer,
  data.face.index.buffer,
  data.nose.position.buffer,
  data.nose.normal.buffer,
  data.nose.index.buffer,
  data.smile.position.buffer,
  data.smile.index.buffer,
];

(
  self as unknown as {
    postMessage(message: unknown, transfer: Transferable[]): void;
  }
).postMessage(data, transfers);
