import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Matrix4, Quaternion, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* Small shared builders for the treehouse decor: vertex-coloured so a room's flowers,
   leaves and soft furnishings merge into a handful of draw calls. */
export type P = [number, number, number];
export const BLOSSOMS = ['#f4a6c8', '#c9a7ee', '#ffd1dc', '#f6b48f', '#fff0f4', '#b48ee0', '#f7c6e9'];
export const GREENS = ['#7fb35f', '#6aa457', '#94c26f'];

export function paint(geometry: BufferGeometry, color: Color | string) {
  const c = new Color(color), count = geometry.attributes.position.count, data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { data[i * 3] = c.r; data[i * 3 + 1] = c.g; data[i * 3 + 2] = c.b; }
  geometry.setAttribute('color', new BufferAttribute(data, 3)); return geometry;
}
export function blob(position: P, scale: P, color: Color | string, segments = 8, rotation?: Quaternion) {
  const geometry = new SphereGeometry(1, segments, Math.max(4, Math.round(segments * .7)));
  geometry.applyMatrix4(new Matrix4().compose(new Vector3(...position), rotation || new Quaternion(), new Vector3(...scale)));
  return paint(geometry, color);
}
export function vine(points: P[], radius: number, color: Color | string, segments = 12) {
  return paint(new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), segments, radius, 5, false), color);
}
/** Five-petal blossom facing `normal`. */
export function blossom(center: P, normal: P, size: number, color: Color | string, heart: Color | string = '#ffd76a') {
  const n = new Vector3(...normal).normalize(), helper = Math.abs(n.y) > .9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
  const u = new Vector3().crossVectors(helper, n).normalize(), w = new Vector3().crossVectors(n, u);
  const turn = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(u, w, n)), parts: BufferGeometry[] = [];
  const c = new Vector3(...center);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, p = c.clone().addScaledVector(u, Math.cos(a) * size * .55).addScaledVector(w, Math.sin(a) * size * .55);
    parts.push(blob([p.x, p.y, p.z], [size * .5, size * .5, size * .2], color, 7, turn));
  }
  const h = c.clone().addScaledVector(n, size * .12);
  parts.push(blob([h.x, h.y, h.z], [size * .22, size * .22, size * .14], heart, 6));
  return parts;
}
export function leafBlob(center: P, dir: P, size: number, color: Color | string) {
  const d = new Vector3(...dir).normalize();
  return blob(center, [size * .32, size, size * .1], color, 7, new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d));
}
export function merge(parts: BufferGeometry[]) {
  const result = mergeGeometries(parts.map(part => part.index ? part.toNonIndexed() : part), false)!;
  parts.forEach(part => part.dispose()); return result;
}
/** Deterministic pseudo-random sequence so rooms look the same on every load. */
export function seeded(seed: number) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
