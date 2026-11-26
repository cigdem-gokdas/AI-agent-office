import { useEffect, useMemo } from 'react';
import { CanvasTexture, Color, CylinderGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry } from 'three';
import type { BufferGeometry } from 'three';
import { blob, blossom, BLOSSOMS, GREENS, leafBlob, merge, paint, seeded, vine, type P } from './flora';

/*
 * Treehouse interior layer shared by every room: a patterned round rug, wisteria hanging
 * along the back wall, a tea nook with floor cushions and glowing mushroom lamps.
 * Purely decorative; four draw calls per room, no lights, no textures beyond one shared rug.
 */
interface Nook { wall: number; top: number; half: number }
const NOOKS: Record<string, Nook> = {
  library: { wall: -1.7, top: 2.42, half: 2.2 },
  observatory: { wall: -1.4, top: 0, half: 1.6 },
  workshop: { wall: -1.66, top: 2.13, half: 2.55 },
  studio: { wall: -1.3, top: 2.2, half: 2.05 },
  gallery: { wall: -1.12, top: 2.36, half: 1.72 },
  guardian: { wall: -1.79, top: 2.13, half: 2.3 },
  moonlight: { wall: -1.55, top: 0, half: 1.2 },
  archive: { wall: -1.51, top: 2.23, half: 1.95 },
  post: { wall: -1.58, top: 1.93, half: 1.95 },
  coordinator: { wall: -1.64, top: 1.88, half: 1.65 },
};

let rugTexture: CanvasTexture | null | undefined;
function rug() {
  if (rugTexture !== undefined) return rugTexture;
  if (typeof document === 'undefined') return (rugTexture = null);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d'); if (!g) return (rugTexture = null);
  const c = 256, ring = (r: number, color: string, width: number) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); };
  g.fillStyle = '#f6e6d6'; g.beginPath(); g.arc(c, c, 250, 0, Math.PI * 2); g.fill();
  // Scalloped border.
  g.fillStyle = '#e9b8bf';
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * 236, c + Math.sin(a) * 236, 18, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f9ecdf'; g.beginPath(); g.arc(c, c, 226, 0, Math.PI * 2); g.fill();
  ring(214, '#d79aa8', 6); ring(196, '#efd3c4', 10);
  // Ring of petal motifs.
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, x = c + Math.cos(a) * 160, y = c + Math.sin(a) * 160;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = i % 2 ? '#c8a6df' : '#f0a9b9'; g.beginPath(); g.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9cc480'; g.beginPath(); g.ellipse(-24, 0, 9, 4, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  ring(122, '#d9a2b0', 5); ring(108, '#f3dccd', 14);
  // Central medallion.
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.fillStyle = i % 2 ? '#f3bfc9' : '#e7a4b6'; g.beginPath(); g.ellipse(c + Math.cos(a) * 52, c + Math.sin(a) * 52, 30, 16, a, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f7d79b'; g.beginPath(); g.arc(c, c, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e9b673'; g.beginPath(); g.arc(c, c, 12, 0, Math.PI * 2); g.fill();
  rugTexture = new CanvasTexture(canvas); rugTexture.colorSpace = SRGBColorSpace; rugTexture.anisotropy = 4;
  return rugTexture;
}

function decor(id: string, color: string) {
  const nook = NOOKS[id] || NOOKS.coordinator, room = new Color(color), random = seeded(id.length * 31 + id.charCodeAt(0));
  const soft: BufferGeometry[] = [], glow: BufferGeometry[] = [];
  // Wisteria and ivy hanging from the back wall's top edge, framing the windows.
  if (nook.top) for (const side of [-1, 1]) for (let j = 0; j < 5; j++) {
    const x = side * (nook.half - .08 - j * .15), z = nook.wall + .08 + (j % 2) * .04, length = [.72, .98, .56, .84, .46][j], count = Math.round(length / .045);
    soft.push(vine([[x, nook.top, z], [x + side * .02, nook.top - .12, z + .02]], .012, '#6f8f4f', 4));
    for (let k = 0; k < 3; k++) soft.push(leafBlob([x + (k - 1) * .06, nook.top - .04, z + .03], [(k - 1) * .8, -1, .3], .07, GREENS[k]));
    for (let k = 0; k < count; k++) {
      const s = k / count, lavender = new Color(j % 2 ? '#a98be6' : '#c49ef0').lerp(new Color(j === 2 ? '#f7c6e9' : '#efc0e8'), s);
      const r = .05 * (1 - s * .55), jitter = (random() - .5) * .05;
      soft.push(blob([x + jitter, nook.top - .1 - k * .045, z + (random() - .5) * .04], [r, r * .8, r], lavender, 6));
    }
  }
  // Tea nook: stump table, teapot, cups and two floor cushions.
  soft.push(paint(new CylinderGeometry(.17, .2, .34, 14).translate(.95, .27, 1.05), '#94664a'));
  soft.push(paint(new CylinderGeometry(.19, .19, .03, 18).translate(.95, .45, 1.05), '#c69a72'));
  soft.push(blob([.95, .53, 1.05], [.075, .065, .075], '#f4dbe6', 12), blob([.95, .6, 1.05], [.03, .02, .03], '#e8b7c8', 8));
  soft.push(vine([[1.02, .53, 1.05], [1.07, .57, 1.06], [1.1, .6, 1.07]], .012, '#f4dbe6', 6));
  soft.push(paint(new TorusGeometry(.035, .01, 6, 12).translate(.875, .54, 1.05), '#e8b7c8'));
  for (const [x, z] of [[.8, 1.2], [1.1, .92]]) soft.push(paint(new CylinderGeometry(.028, .022, .045, 10).translate(x, .49, z), '#fff5ec'));
  for (const [x, z, tint] of [[.52, 1.36, .35], [1.38, 1.38, .6]] as const) {
    const cushion = room.clone().lerp(new Color('#f7c3d3'), tint);
    soft.push(blob([x, .14, z], [.22, .08, .22], cushion, 14), blob([x, .2, z], [.025, .012, .025], cushion.clone().multiplyScalar(.8), 6));
  }
  // Glowing mushroom lamps by the front edge.
  for (const [x, z, h] of [[-.85, 1.45, .3], [-.68, 1.6, .2], [-1.02, 1.62, .16]] as const) {
    soft.push(paint(new CylinderGeometry(.025, .035, h, 8).translate(x, .1 + h / 2, z), '#f6ead8'));
    const cap = new SphereGeometry(h * .38, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); cap.scale(1, .75, 1); cap.translate(x, .1 + h, z); glow.push(paint(cap, '#ffd59a'));
  }
  // Blossom clusters at the front corners of the rug.
  for (const [cx, cz] of [[-.35, 1.7], [.25, 1.78]] as const) for (let i = 0; i < 4; i++) {
    const a = i * 1.7, p: P = [cx + Math.cos(a) * .1, .14 + random() * .05, cz + Math.sin(a) * .07];
    soft.push(leafBlob([p[0], .12, p[2] + .03], [Math.cos(a), .6, .4], .08, GREENS[i % 3]));
    soft.push(...blossom(p, [0, .7, .7], .05 + random() * .02, BLOSSOMS[(i * 2 + (cx > 0 ? 1 : 0)) % BLOSSOMS.length]));
  }
  return { soft: merge(soft), glow: merge(glow) };
}

export function CozyNook({ id, color }: { id: string; color: string }) {
  const geometry = useMemo(() => decor(id, color), [id, color]);
  useEffect(() => () => { geometry.soft.dispose(); geometry.glow.dispose(); }, [geometry]);
  const map = useMemo(rug, []), tint = useMemo(() => new Color(color).lerp(new Color('#ffffff'), .62), [color]);
  return <group name={`cozy-nook:${id}`}>
    {map && <mesh position={[.1, .064, -.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.2, 48]} /><meshStandardMaterial map={map} color={tint} roughness={.95} polygonOffset polygonOffsetFactor={-1} /></mesh>}
    <mesh geometry={geometry.soft} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.78} /></mesh>
    <mesh geometry={geometry.glow}><meshStandardMaterial vertexColors emissive="#ffc77a" emissiveIntensity={1.4} roughness={.6} /></mesh>
  </group>;
}
