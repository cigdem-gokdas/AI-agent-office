import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Matrix4, Quaternion, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import type { Group, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fairyProfile, type FairyProfile } from './fairyProfiles';
import { Glow } from './Primitives';

/*
 * Chibi woodland fairy, built procedurally (no external model files):
 * oversized head with a painted face decal, pointed ears, leaf-clip hair, a petal-leaf gown,
 * dragonfly wings and a star wand. Visual identity only; grants no capability or state.
 */
type P = [number, number, number];
const HEAD = new Vector3(0, 1.6, 0), HR = new Vector3(.25, .235, .225);
const WAIST_Y = 1.1, SHOULDER_R: P = [.115, 1.31, 0];
const LEAF = '#7fb35f', LEAF_DARK = '#5d9447';
const v = (p: P) => new Vector3(...p);
/** Head-normalised coordinates (unit sphere around the head centre) to world space. */
const W = (x: number, y: number, z: number): P => [HEAD.x + x * HR.x, HEAD.y + y * HR.y, HEAD.z + z * HR.z];
function onHair(x: number, y: number, z: number, lift = 1.12): P { const d = new Vector3(x, y, z).normalize().multiplyScalar(lift); return W(d.x, d.y, d.z); }

function ellipsoid(position: P, scale: P, segments = 16) {
  const geometry = new SphereGeometry(1, segments, Math.max(6, Math.round(segments * .75)));
  geometry.applyMatrix4(new Matrix4().compose(v(position), new Quaternion(), v(scale))); return geometry;
}
function join(parts: BufferGeometry[]) { const result = mergeGeometries(parts, false)!; parts.forEach(part => part.dispose()); return result; }
function paint(geometry: BufferGeometry, color: Color | string) {
  const c = new Color(color), count = geometry.attributes.position.count, data = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { data[i * 3] = c.r; data[i * 3 + 1] = c.g; data[i * 3 + 2] = c.b; }
  geometry.setAttribute('color', new BufferAttribute(data, 3)); return geometry;
}
/** Vertical colour wash, the "watercolour" look of the gown and wings. */
function wash(geometry: BufferGeometry, top: Color, bottom: Color, yTop: number, yBottom: number, axis: 'x' | 'y' = 'y') {
  const position = geometry.attributes.position, data = new Float32Array(position.count * 3), c = new Color();
  for (let i = 0; i < position.count; i++) {
    const value = axis === 'y' ? position.getY(i) : Math.abs(position.getX(i));
    c.copy(top).lerp(bottom, Math.min(1, Math.max(0, (value - yTop) / (yBottom - yTop))));
    data[i * 3] = c.r; data[i * 3 + 1] = c.g; data[i * 3 + 2] = c.b;
  }
  geometry.setAttribute('color', new BufferAttribute(data, 3)); return geometry;
}
/** Tapered tube (hair locks, limbs, veins). */
function strand(points: P[], radius: number, segments = 18, taper = .2, radial = 8) {
  const path = new CatmullRomCurve3(points.map(v)), geometry = new TubeGeometry(path, segments, radius, radial, false), position = geometry.attributes.position;
  for (let row = 0; row <= segments; row++) {
    const s = row / segments, center = path.getPointAt(s), k = taper + (1 - taper) * (1 - s ** 3);
    for (let side = 0; side <= radial; side++) { const i = row * (radial + 1) + side; position.setXYZ(i, center.x + (position.getX(i) - center.x) * k, center.y + (position.getY(i) - center.y) * k, center.z + (position.getZ(i) - center.z) * k); }
  }
  geometry.computeVertexNormals(); return geometry;
}
function rod(from: P, to: P, radius: number, segments = 8) {
  const a = v(from), b = v(to), length = a.distanceTo(b), geometry = new CylinderGeometry(radius, radius, length, segments);
  geometry.applyMatrix4(new Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()), new Vector3(1, 1, 1))); return geometry;
}
/** Pointed leaf lying on a surface: `dir` is the leaf's length, `normal` its face. */
function leaf(center: P, dir: P, normal: P, length: number, width: number) {
  const geometry = new SphereGeometry(1, 10, 8), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) { const y = position.getY(i); position.setX(i, position.getX(i) * Math.sqrt(Math.max(0, 1 - y * y)) ** .35); position.setZ(i, position.getZ(i) * .28 + (1 - y * y) * .18); }
  const d = v(dir).normalize(), n = v(normal).normalize(), x = new Vector3().crossVectors(d, n).normalize(), z = new Vector3().crossVectors(x, d).normalize();
  geometry.applyMatrix4(new Matrix4().makeScale(width, length, width));
  geometry.applyMatrix4(new Matrix4().makeBasis(x, d, z).setPosition(v(center)));
  geometry.computeVertexNormals(); return geometry;
}

// ---------- head and face ----------
function headPoint(x: number, y: number, z: number, k = 1): P {
  const cheek = 1 + .07 * Math.exp(-(((y + .3) / .38) ** 2)), chin = y < -.55 ? 1 - (-.55 - y) * .3 : 1;
  return [HEAD.x + x * HR.x * cheek * chin * k, HEAD.y + y * HR.y * k, HEAD.z + z * HR.z * cheek * k];
}
function headGeometry() {
  // 64 × 32 so its front half shares vertices exactly with the face decal below (no z-fighting).
  const geometry = new SphereGeometry(1, 64, 32), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setXYZ(i, ...headPoint(position.getX(i), position.getY(i), position.getZ(i)));
  geometry.computeVertexNormals(); return geometry;
}
/** Front hemisphere of the head with an orthographic UV, carrying the painted face. */
export function faceGeometry() {
  const geometry = new SphereGeometry(1, 32, 32, 0, Math.PI, 0, Math.PI);
  const position = geometry.attributes.position, uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    uv.setXY(i, (x + 1) / 2, (y + 1) / 2);
    position.setXYZ(i, ...headPoint(x, y, z, 1.006));
  }
  geometry.computeVertexNormals(); return geometry;
}
let faces: { open: CanvasTexture; closed: CanvasTexture } | null | undefined;
function drawFace(closed: boolean) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d'); if (!g) return null;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ey = 292;
  for (const side of [-1, 1]) {
    const x = 256 + side * 140, y = 350, blush = g.createRadialGradient(x, y, 0, x, y, 50);
    blush.addColorStop(0, 'rgba(255,118,122,.58)'); blush.addColorStop(.55, 'rgba(255,140,140,.3)'); blush.addColorStop(1, 'rgba(255,150,150,0)');
    g.fillStyle = blush; g.beginPath(); g.ellipse(x, y, 56, 40, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(186,104,92,.5)';
  for (const [x, y] of [[394, 334], [407, 346], [389, 354]]) { g.beginPath(); g.arc(x, y, 3.4, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(96,62,48,.5)'; g.lineWidth = 7;
  for (const side of [-1, 1]) { g.beginPath(); g.moveTo(256 + side * 56, 222); g.quadraticCurveTo(256 + side * 84, 206, 256 + side * 110, 218); g.stroke(); }
  for (const side of [-1, 1]) {
    const x = 256 + side * 84;
    if (closed) {
      g.strokeStyle = '#2b1b19'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 32, ey + 2); g.quadraticCurveTo(x, ey + 26, x + 32, ey + 2); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(x + side * 30, ey + 4); g.lineTo(x + side * 44, ey - 6); g.stroke();
      continue;
    }
    const iris = g.createLinearGradient(0, ey - 44, 0, ey + 44);
    iris.addColorStop(0, '#1b1212'); iris.addColorStop(.58, '#352320'); iris.addColorStop(1, '#73503a');
    g.fillStyle = iris; g.beginPath(); g.ellipse(x, ey, 37, 47, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1b1212'; g.lineWidth = 8; g.beginPath(); g.ellipse(x, ey, 39, 49, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(x + side * 35, ey - 24); g.quadraticCurveTo(x + side * 48, ey - 32, x + side * 54, ey - 45); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(x + 2, ey + 24, 19, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 11, ey - 18, 13, 15, -.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + 14, ey + 16, 6.5, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(206,122,104,.55)'; g.beginPath(); g.arc(256, 338, 3.2, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a8524d'; g.lineWidth = 6; g.beginPath(); g.moveTo(238, 372); g.quadraticCurveTo(256, 389, 274, 372); g.stroke();
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = 4; return texture;
}
/** Shared open/closed face textures (two 512² canvases for the whole cast). */
function faceTextures() {
  if (faces === undefined) {
    if (typeof document === 'undefined') faces = null;
    else { const open = drawFace(false), closed = drawFace(true); faces = open && closed ? { open, closed } : null; }
  }
  return faces;
}

// ---------- hair ----------
function hairGeometry(style: string) {
  const tied = ['bun', 'crown', 'ponytail', 'braid', 'sidebraid'].includes(style), bob = style === 'bob' || style === 'wavybob';
  const bottom = bob ? -.7 : tied ? -.3 : -.45;
  const cap = new SphereGeometry(1, 72, 48), position = cap.attributes.position;
  const smooth = (edge: number, value: number) => { const s = Math.min(1, Math.max(0, value / edge)); return s * s * (3 - 2 * s); };
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    // Side-swept fringe of soft pointed locks; the edge rolls inward smoothly so the bangs read as thick, not cut.
    const lock = 1 - Math.abs(Math.sin((x + .18) * 6.6)), fringe = .47 - .23 * lock ** 1.3 - .07 * x;
    const open = Math.min(smooth(.14, z - .02), smooth(.12, (bob ? .8 : .87) - Math.abs(x)));
    const tuck = Math.max(open * smooth(.09, fringe - y), smooth(.1, bottom - (z < -.2 ? .25 : 0) - y));
    const k = 1.075 - tuck * .23, puff = 1 + (z < 0 ? -z * .05 : 0);
    position.setXYZ(i, HEAD.x + x * HR.x * k * puff * 1.04, HEAD.y + .012 + y * HR.y * k * (y > 0 ? 1.05 : 1), HEAD.z - .012 + z * HR.z * k * puff * 1.04);
  }
  cap.computeVertexNormals();
  const parts: BufferGeometry[] = [cap];
  const long = style === 'waves' || style === 'straight' || style === 'cascade';
  if (long) {
    const count = 15, wave = style === 'straight' ? .004 : style === 'waves' ? .028 : .05, end = style === 'cascade' ? .9 : style === 'waves' ? .98 : 1.02;
    for (let i = 0; i < count; i++) {
      const a = -1.35 + 2.7 * i / (count - 1), sx = Math.sin(a), cz = -Math.cos(a), side = new Vector3(Math.cos(a), 0, Math.sin(a));
      const anchors: P[] = [onHair(sx, .35, cz, 1.02), W(sx * 1.17, -.75, cz * 1.12), [sx * .25, 1.22, cz * .2 - .08], [sx * .22, end, cz * .18 - .1]];
      const points = anchors.map((p, k) => { const w = Math.sin(k * 2.1 + i) * wave * k; return [p[0] + side.x * w, p[1], p[2] + side.z * w] as P; });
      parts.push(strand(points, .052, 20, .25));
    }
    for (const s of [-1, 1]) parts.push(strand([W(s * .95, -.05, .28), [s * .21, 1.38, .1], [s * .2 + s * wave, 1.24, .11], [s * .18, 1.13, .11]], .04, 16, .25));
  }
  if (bob) for (let i = 0; i < 11; i++) {
    const a = -1.9 + 3.8 * i / 10, sx = Math.sin(a), cz = -Math.cos(a), curl = style === 'wavybob';
    parts.push(strand([onHair(sx, -.1, cz, 1.03), W(sx * 1.14, -.62, cz * 1.1), W(sx * (curl ? 1.0 : 1.08), -.92, cz * (curl ? .98 : 1.06))], .05, 12, .35));
    if (curl) parts.push(ellipsoid(W(sx * 1.0, -.95, cz * .98), [.03, .03, .03], 10));
  }
  if (style === 'bun') { parts.push(ellipsoid([0, 1.86, -.085], [.122, .112, .122], 20)); const ring = new TorusGeometry(.1, .022, 8, 24); ring.rotateX(Math.PI / 2 - .5); ring.translate(0, 1.8, -.06); parts.push(ring); }
  if (style === 'crown') for (const s of [-1, 1]) { parts.push(ellipsoid(onHair(s * .62, .82, -.22, 1.05), [.088, .085, .088], 16)); const ring = new TorusGeometry(.07, .016, 8, 20); ring.rotateZ(s * .7); ring.rotateX(Math.PI / 2); ring.translate(...onHair(s * .6, .72, -.2, 1.0)); parts.push(ring); }
  if (style === 'ponytail') for (let i = 0; i < 3; i++) parts.push(strand([[0, 1.8, -.2], [(i - 1) * .02, 1.85, -.34], [.02 + (i - 1) * .025, 1.7, -.41], [.05, 1.5, -.38], [.07 + (i - 1) * .02, 1.3, -.3]], .055, 20, .15));
  if (style === 'braid' || style === 'sidebraid') {
    const front = style === 'sidebraid';
    for (let k = 0; k < 11; k++) {
      const s = k / 10, x = front ? .19 - s * .03 : (k % 2 ? 1 : -1) * .016, y = 1.52 - s * .52, z = front ? .06 + s * .08 : -.25 + s * .03;
      parts.push(ellipsoid([x + (front && k % 2 ? .014 : 0), y, z], [.048 - s * .014, .038, .044 - s * .012], 12));
    }
    parts.push(ellipsoid(front ? [.16, .93, .14] : [0, .93, -.21], [.026, .05, .026], 10));
  }
  const result = join(parts); result.computeVertexNormals(); return result;
}

// ---------- hair trim: leaf clips and crown ornament (vertex coloured, one draw call) ----------
function trimGeometry(profile: FairyProfile) {
  const parts: BufferGeometry[] = [], accent = new Color(profile.accent), gold = new Color('#f2c661');
  const base = (x: number, y: number, z: number) => { const n = new Vector3(x, y, z).normalize(); const right = new Vector3().crossVectors(new Vector3(0, 1, 0), n).normalize(); const up = new Vector3().crossVectors(n, right); return { n, right, up, at: (dx: number, dy: number, lift = 1.13): P => { const p = n.clone().multiplyScalar(lift).addScaledVector(right, dx).addScaledVector(up, dy); return W(p.x, p.y, p.z); } }; };
  // Leaf clips on the right temple (as in the reference illustration).
  const r = base(.72, .58, .42);
  for (const [dx, dy, ang, len] of [[0, 0, .5, .1], [.09, .02, -.25, .085], [-.04, .1, 1.3, .07]] as const) {
    const dir = r.up.clone().multiplyScalar(Math.cos(ang)).addScaledVector(r.right, Math.sin(ang));
    parts.push(paint(leaf(r.at(dx, dy, 1.14), [dir.x, dir.y, dir.z], [r.n.x, r.n.y, r.n.z], len, len * .42), dx > 0 ? LEAF_DARK : LEAF));
  }
  // Crown ornament on the left temple, distinct per fairy.
  const o = base(-.7, .62, .4), at = o.at;
  const bead = (p: P, size: number, color: Color | string, segments = 10) => parts.push(paint(ellipsoid(p, [size, size, size], segments), color));
  switch (profile.crown) {
    case 'sun': bead(at(0, 0, 1.16), .034, gold, 14); for (let i = 0; i < 8; i++) bead(at(Math.cos(i * .785) * .055, Math.sin(i * .785) * .055, 1.15), .014, '#ffe39a', 8); break;
    case 'flowers': for (let i = 0; i < 5; i++) bead(at(Math.cos(i * 1.257) * .032, Math.sin(i * 1.257) * .032, 1.15), .026, accent.clone().lerp(new Color('#ff9fc4'), .55), 10); bead(at(0, 0, 1.17), .017, '#ffd56b'); break;
    case 'stars': [[0, .03, .024], [.045, -.02, .018], [-.04, -.03, .014]].forEach(([dx, dy, s]) => bead(at(dx, dy, 1.15), s, gold, 6)); break;
    case 'leaves': for (let i = 0; i < 3; i++) { const a = -.6 + i * .6, d = o.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(o.right, Math.sin(a)); parts.push(paint(leaf(at(Math.sin(a) * .04, Math.cos(a) * .04, 1.14), [d.x, d.y, d.z], [o.n.x, o.n.y, o.n.z], .08, .034), i === 1 ? LEAF : LEAF_DARK)); } break;
    case 'laurel': for (let i = 0; i < 5; i++) { const a = -1 + i * .5, d = o.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(o.right, Math.sin(a)); parts.push(paint(leaf(at(Math.sin(a) * .06, Math.cos(a) * .05 - .02, 1.13), [d.x, d.y, d.z], [o.n.x, o.n.y, o.n.z], .055, .022), new Color('#c9b25c'))); } break;
    case 'runes': [[0, 0, .026], [.042, .028, .016], [-.04, .026, .016]].forEach(([dx, dy, s]) => bead(at(dx, dy, 1.15), s, '#8fe0d6', 6)); break;
    case 'moon': { const moon = new TorusGeometry(.042, .013, 8, 20, Math.PI * 1.3); moon.rotateZ(.6); const m = new Matrix4().makeBasis(o.right, o.up, o.n).setPosition(v(at(0, 0, 1.15))); moon.applyMatrix4(m); parts.push(paint(moon, gold)); bead(at(.05, .04, 1.15), .01, '#fff3c4', 6); break; }
    default: for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4, d = o.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(o.right, Math.sin(a)); parts.push(paint(leaf(at(Math.sin(a) * .025, Math.cos(a) * .025, 1.15), [d.x, d.y, d.z], [o.n.x, o.n.y, o.n.z], .045, .028), accent.clone().lerp(new Color('#ff8fa6'), .5))); } bead(at(0, 0, 1.17), .013, '#ffe08a');
  }
  if (profile.hairStyle === 'bun') for (const s of [-1, 1]) parts.push(paint(leaf([s * .04, 1.99, -.09], [s * .5, 1, -.1], [0, .2, 1], .085, .036), s > 0 ? LEAF : LEAF_DARK));
  if (profile.hairStyle === 'ponytail') { const tie = new TorusGeometry(.045, .014, 8, 16); tie.rotateX(.9); tie.translate(0, 1.81, -.22); parts.push(paint(tie, accent)); }
  return join(parts);
}

// ---------- gown ----------
const FLARE = [.33, .31, .27, .26, .36, .3, .27, .33, .29, .31];
/** Point on the petal-leaf skirt; `t` runs waist → hem, `a` around the body. Pointed petal tips hang at the hem. */
export function skirtPoint(style: number, t: number, a: number, outer = false): P {
  const n = 6 + style % 3, tip = 1 - Math.abs(Math.sin(a * n / 2 + (outer ? 0 : Math.PI / n)));
  const radius = (.112 + FLARE[style] * t ** 1.25 + t * t * tip * .05) * (1 + .035 * t * Math.cos(a * n * 2)) * (outer ? 1.06 : 1);
  const y = WAIST_Y - t * (outer ? .56 : .62) - t ** 2.4 * tip ** 1.5 * (outer ? .2 : .13);
  return [Math.cos(a) * radius, y, Math.sin(a) * radius * .86];
}
export function gownGeometry(style: number, outer = false) {
  const positions: number[] = [], indices: number[] = [], rows = 20, columns = 56;
  for (let row = 0; row <= rows; row++) for (let column = 0; column <= columns; column++) {
    positions.push(...skirtPoint(style, row / rows, column / columns * Math.PI * 2, outer));
    if (row < rows && column < columns) { const i = row * (columns + 1) + column; indices.push(i, i + columns + 1, i + 1, i + 1, i + columns + 1, i + columns + 2); }
  }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new Float32BufferAttribute(positions, 3)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

// ---------- wings ----------
function wingShapes() {
  const upper = new Shape(); upper.moveTo(0, 0); upper.bezierCurveTo(.14, .26, .42, .76, .7, .84); upper.bezierCurveTo(.86, .88, .9, .7, .78, .54); upper.bezierCurveTo(.58, .3, .26, .07, 0, 0);
  const lower = new Shape(); lower.moveTo(0, 0); lower.bezierCurveTo(.22, -.04, .5, -.2, .56, -.38); lower.bezierCurveTo(.6, -.52, .43, -.55, .31, -.42); lower.bezierCurveTo(.18, -.29, .06, -.1, 0, 0);
  return { upper, lower };
}
function wingGeometry(profile: FairyProfile) {
  const { upper, lower } = wingShapes(), base = new Color(profile.wing), tip = new Color(profile.aura).lerp(new Color('#ffffff'), .2);
  const color = (g: BufferGeometry, from: Color, to: Color) => { const p = g.attributes.position, data = new Float32Array(p.count * 3), c = new Color(); for (let i = 0; i < p.count; i++) { c.copy(from).lerp(to, Math.min(1, Math.hypot(p.getX(i), p.getY(i)) / .95)); data.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new BufferAttribute(data, 3)); return g; };
  const up = color(new ShapeGeometry(upper, 24), base, tip), low = color(new ShapeGeometry(lower, 18), base.clone().lerp(new Color('#9cc2ef'), .45), new Color(profile.accent).lerp(new Color('#cfe0ff'), .4));
  const wings = join([up, low]);
  const position = wings.attributes.position; // gentle cup so the membrane catches light
  for (let i = 0; i < position.count; i++) { const x = position.getX(i), y = position.getY(i); position.setZ(i, -(Math.hypot(x, y) ** 2) * .12); }
  wings.computeVertexNormals();
  const vein = (points: Vector2[]) => strand(points.map(p => [p.x, p.y, -(p.length() ** 2) * .12 + .002] as P), .0045, 14, .4, 5);
  const veins = join([
    ...[[.68, .8], [.8, .62], [.55, .42]].map(([x, y]) => vein([new Vector2(0, 0), new Vector2(x * .45, y * .5), new Vector2(x, y)])),
    ...[[.52, -.36], [.36, -.42]].map(([x, y]) => vein([new Vector2(0, 0), new Vector2(x * .5, y * .45), new Vector2(x, y)])),
  ]);
  return { wings, veins };
}

// ---------- full figure ----------
function residentGeometry(profile: FairyProfile) {
  const dress = new Color(profile.dress), accent = new Color(profile.accent), aura = new Color(profile.aura);
  const ears = [-1, 1].map(side => { const ear = new ConeGeometry(.05, .18, 12); ear.scale(1, 1, .45); ear.rotateX(-.25); ear.rotateZ(side * -(Math.PI / 2 - .5)); const root = v(W(side * .92, .02, -.12)); ear.translate(root.x + side * .085, root.y + .05, root.z); return ear; });
  const headSkin = join([headGeometry(), ...ears]);
  const body = join([
    rod([0, 1.33, 0], [0, 1.46, -.01], .04, 12),
    ...[-1, 1].map(side => ellipsoid([side * .112, 1.305, 0], [.036, .032, .034], 12)),
    strand([[-.115, 1.31, 0], [-.18, 1.2, .03], [-.22, 1.08, .07], [-.24, 1.0, .1]], .03, 14, .8, 8),
    ellipsoid([-.245, .975, .11], [.031, .036, .027], 12),
  ]);
  const wandArm = join([strand([SHOULDER_R, [.19, 1.24, .07], [.25, 1.25, .17], [.28, 1.31, .24]], .03, 14, .8, 8), ellipsoid([.285, 1.325, .255], [.033, .035, .028], 12)]);
  const wand = paint(rod([.278, 1.26, .245], [.33, 1.62, .33], .009, 8), '#c9a46a');
  const starShape = new Shape();
  for (let i = 0; i <= 10; i++) { const r = i % 2 ? .028 : .068, a = Math.PI / 2 + i * Math.PI / 5; if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  const star = new ExtrudeGeometry(starShape, { depth: .014, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 }); star.translate(.334, 1.66, .33);
  const lathe = new LatheGeometry([[.06, 1.4], [.088, 1.36], [.112, 1.31], [.122, 1.25], [.112, 1.17], [.104, 1.1], [.11, 1.05]].map(([x, y]) => new Vector2(x, y)), 28);
  lathe.scale(1, 1, .82);
  const bodice = wash(lathe, dress.clone().lerp(accent, .25), dress.clone().multiplyScalar(.82), 1.4, 1.05);
  const collar: BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, out = new Vector3(Math.cos(a), .25, Math.sin(a) * .82); collar.push(paint(leaf([Math.cos(a) * .09, 1.335, Math.sin(a) * .074], [Math.cos(a) * .7, -1, Math.sin(a) * .6], [out.x, out.y, out.z], .06, .03), dress.clone().lerp(accent, .45))); }
  const belt = new TorusGeometry(.106, .017, 8, 36); belt.rotateX(Math.PI / 2); belt.scale(1, 1, .82); belt.translate(0, WAIST_Y, 0);
  const bow = [-1, 1].map(side => ellipsoid([side * .035, WAIST_Y, -.1], [.032, .022, .012], 10));
  const trim = join([...collar, paint(belt, accent), ...bow.map(b => paint(b, accent.clone().lerp(aura, .3))), paint(rod([0, WAIST_Y - .01, -.1], [.012, WAIST_Y - .09, -.12], .008, 6), accent)]);
  const gown = wash(gownGeometry(profile.style), dress.clone().multiplyScalar(.72), dress.clone().lerp(aura, .35), WAIST_Y - .1, WAIST_Y - .78);
  const overskirt = wash(gownGeometry(profile.style, true), dress.clone().multiplyScalar(.9), dress.clone().lerp(new Color('#ffffff'), .32), WAIST_Y, WAIST_Y - .74);
  const sparkles = join(Array.from({ length: 28 }, (_, i) => { const p = skirtPoint(profile.style, .22 + ((i * .618) % 1) * .62, i * 2.399, true); return ellipsoid([p[0] * 1.02, p[1], p[2] * 1.02], [.0075, .0075, .0075], 6); }));
  const legs = join([-1, 1].map(side => strand([[side * .045, .66, 0], [side * .05, .38, .02], [side * .055, .14, .03]], .022, 10, .8, 8)));
  const shoes = join([-1, 1].flatMap(side => [ellipsoid([side * .056, .105, .06], [.034, .03, .062], 12), ...[0, 1].map(k => rod([side * .056 - .022, .16 + k * .07, .035], [side * .056 + .022, .2 + k * .07, .03], .005, 5))]));
  return { headSkin, face: faceGeometry(), hair: hairGeometry(profile.hairStyle), hairTrim: trimGeometry(profile), body, wandArm, wand, star, bodice, trim, gown, overskirt, sparkles, legs, shoes, ...wingGeometry(profile) };
}

export function FairyResident({ id, working = false, animate = true }: { id: string; working?: boolean; animate?: boolean }) {
  const profile = fairyProfile(id);
  const rig = useRef<Group>(null), head = useRef<Group>(null), left = useRef<Group>(null), right = useRef<Group>(null), skirt = useRef<Group>(null), trail = useRef<Group>(null), arm = useRef<Group>(null), legs = useRef<Group>(null), face = useRef<MeshStandardMaterial>(null);
  const geometry = useMemo(() => residentGeometry(profile), [profile]);
  useEffect(() => () => { for (const value of Object.values(geometry)) value.dispose(); }, [geometry]);
  const textures = useMemo(faceTextures, []);
  const particles = useMemo(() => Float32Array.from(Array.from({ length: 28 }, (_, i) => [Math.sin(i * 2.399) * (.3 + i % 4 * .13), .15 + i * .065, Math.cos(i * 2.399) * .55]).flat()), []);
  const light = useMemo(() => new Color(profile.accent).lerp(new Color('#fff4df'), .4), [profile]);
  const dark = useMemo(() => new Color(profile.dress).multiplyScalar(.6), [profile]);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime + profile.style * .7, ease = 1 - Math.exp(-Math.min(delta, .1) * 3.5);
    if (rig.current) { const goal = working ? .68 + (animate ? Math.sin(t * 1.45) * .09 : 0) : -.24 + (animate ? Math.sin(t * .8) * .012 : 0); rig.current.position.y += (goal - rig.current.position.y) * ease; rig.current.rotation.z = animate ? Math.sin(t * .55) * (working ? .025 : .008) : 0; }
    const flap = animate ? Math.sin(t * (working ? 4.1 : .85)) * (working ? .62 : .07) : 0;
    if (left.current) left.current.rotation.y = -.38 - flap; if (right.current) right.current.rotation.y = .38 + flap;
    if (head.current) { head.current.rotation.z = animate ? Math.sin(t * .7) * .05 : 0; head.current.rotation.x = animate ? Math.sin(t * .45) * .03 : 0; }
    if (arm.current) arm.current.rotation.x = animate ? (working ? -.2 + Math.sin(t * 3) * .3 : Math.sin(t * .9) * .05) : 0;
    if (skirt.current) { const length = working ? 1 : .62; skirt.current.scale.y += (length - skirt.current.scale.y) * ease; skirt.current.position.y = WAIST_Y * (1 - skirt.current.scale.y); skirt.current.rotation.z = animate ? Math.sin(t * .9) * (working ? .03 : .006) : 0; skirt.current.rotation.y = animate ? Math.sin(t * .6) * .02 : 0; }
    if (legs.current && rig.current) legs.current.visible = rig.current.position.y > .1;
    if (face.current && textures) { const closed = animate && (t * 1000 + profile.style * 731) % 4300 < 140, map = closed ? textures.closed : textures.open; if (face.current.map !== map) { face.current.map = map; face.current.emissiveMap = map; } }
    if (trail.current) { trail.current.rotation.y = animate ? t * .18 : 0; trail.current.position.y = .22 + (animate ? Math.sin(t * .7) * .06 : 0); }
  });
  const skin = <meshStandardMaterial color={profile.skin} roughness={.72} emissive={profile.skin} emissiveIntensity={.1} />;
  return <group name={`fairy-resident:${id}`} scale={id === 'coordinator' ? 1.15 : 1}>
    <mesh position={[0, .012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[.4, .25, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="#30483b" transparent opacity={working ? .08 : .18} depthWrite={false} /></mesh>
    <group ref={rig}>
      {[-1, 1].map(side => <group key={side} ref={side === -1 ? left : right} position={[side * .045, 1.24, -.1]} scale={[side * .9, .9, .9]}>
        <mesh geometry={geometry.wings} renderOrder={2}><meshPhysicalMaterial vertexColors side={DoubleSide} transparent opacity={.68} roughness={.15} metalness={.05} iridescence={1} iridescenceIOR={1.3} emissive={profile.aura} emissiveIntensity={working ? .28 : .12} depthWrite={false} /></mesh>
        <mesh geometry={geometry.veins}><meshStandardMaterial color={light} roughness={.45} emissive={profile.wing} emissiveIntensity={.3} /></mesh>
      </group>)}
      <group ref={legs} visible={working}>
        <mesh geometry={geometry.legs}>{skin}</mesh>
        <mesh geometry={geometry.shoes}><meshStandardMaterial color={dark} roughness={.6} /></mesh>
      </group>
      <mesh geometry={geometry.body} castShadow>{skin}</mesh>
      <mesh geometry={geometry.bodice} castShadow><meshPhysicalMaterial vertexColors sheen={1} sheenColor={profile.accent} sheenRoughness={.6} roughness={.62} /></mesh>
      <mesh geometry={geometry.trim}><meshStandardMaterial vertexColors roughness={.55} metalness={.1} /></mesh>
      <group ref={skirt}>
        <mesh geometry={geometry.gown} castShadow receiveShadow><meshPhysicalMaterial vertexColors side={DoubleSide} sheen={1} sheenColor={profile.accent} sheenRoughness={.6} roughness={.6} /></mesh>
        <mesh geometry={geometry.overskirt} castShadow><meshPhysicalMaterial vertexColors side={DoubleSide} sheen={1} sheenColor={profile.aura} sheenRoughness={.55} roughness={.55} transparent opacity={.94} /></mesh>
        <mesh geometry={geometry.sparkles}><meshStandardMaterial color="#ffffff" emissive="#fffbe8" emissiveIntensity={1.4} /></mesh>
      </group>
      <group position={SHOULDER_R}><group ref={arm}><group position={[-SHOULDER_R[0], -SHOULDER_R[1], -SHOULDER_R[2]]}>
        <mesh geometry={geometry.wandArm} castShadow>{skin}</mesh>
        <mesh geometry={geometry.wand}><meshStandardMaterial vertexColors roughness={.5} metalness={.3} /></mesh>
        <mesh geometry={geometry.star}><meshStandardMaterial color="#ffd86e" emissive="#ffcf5a" emissiveIntensity={working ? 2.2 : 1.3} roughness={.35} metalness={.4} /></mesh>
        <group position={[.334, 1.66, .34]}><Glow color="#ffe29a" size={working ? .55 : .32} /></group>
      </group></group></group>
      <group position={[0, 1.42, 0]}><group ref={head}><group position={[0, -1.42, 0]}>
        <mesh geometry={geometry.headSkin} castShadow>{skin}</mesh>
        {textures && <mesh geometry={geometry.face} renderOrder={1}><meshStandardMaterial ref={face} map={textures.open} emissiveMap={textures.open} emissive="#ffffff" emissiveIntensity={.22} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} roughness={.8} /></mesh>}
        <mesh geometry={geometry.hair} castShadow><meshPhysicalMaterial color={profile.hair} roughness={.5} sheen={.7} sheenColor={profile.accent} sheenRoughness={.6} /></mesh>
        <mesh geometry={geometry.hairTrim}><meshStandardMaterial vertexColors roughness={.5} metalness={.15} emissive="#fff2cc" emissiveIntensity={.06} /></mesh>
      </group></group></group>
      <Glow color={profile.aura} size={working ? 1.15 : .5} />
    </group>
    {working && <group ref={trail}><points><bufferGeometry><bufferAttribute attach="attributes-position" args={[particles, 3]} /></bufferGeometry><pointsMaterial color={profile.aura} size={.035} transparent opacity={.8} blending={AdditiveBlending} depthWrite={false} /></points></group>}
  </group>;
}
