import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { AnimationMixer, Box3, LoopRepeat, Vector3 } from 'three';
import type { BufferGeometry, Group, Material, Mesh, MeshStandardMaterial, SkinnedMesh, Texture } from 'three';
import { Group as ThreeGroup, Mesh as ThreeMesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import type { Point } from './Primitives';
export type ModelName = 'books' | 'desk' | 'deskcorner' | 'bookcaseclosedwide' | 'bookcaseopen' | 'chaircushion' | 'chairdesk' | 'laptop' | 'computerkeyboard' | 'computerscreen' | 'lamproundtable' | 'lamproundfloor' | 'loungechairrelax' | 'tree-detailed' | 'tree-oak' | 'flower-purpleb' | 'flower-redc' | 'mushroom-redgroup' | 'mushroom-tangroup' | 'bridge-woodround' | 'cliff-waterfall-rock' | 'q-CommonTree_1' | 'q-CommonTree_3' | 'q-TwistedTree_1' | 'q-TwistedTree_3' | 'q-Bush_Common_Flowers' | 'q-Fern_1' | 'q-Flower_3_Group' | 'q-Mushroom_Common' | 'q-Rock_Medium_1';
const path = (name: string) => name.startsWith('q-') ? `/assets/vendor/quaternius/${name.slice(2)}.glb` : `/assets/vendor/kenney/${name}.glb`;
const requestedModels = new Set<string>();
const loadedModels = new Map<string, Group>();
// Prepared templates: one geometry-merged group per GLB (draw calls = materials, not meshes) shared by every placement.
const templates = new Map<string, Group>();
const mergedGeometries = new Set<BufferGeometry>();
const fits = new Map<string, { scale: number; offset: Point }>();
export function releaseModelAssets() {
  for (const [url, scene] of loadedModels) {
    scene.traverse(object => { const mesh = object as Mesh; mesh.geometry?.dispose(); if (mesh.material) for (const material of (Array.isArray(mesh.material) ? mesh.material : [mesh.material])) { for (const value of Object.values(material)) if (value && typeof value === 'object' && 'isTexture' in value) (value as Texture).dispose(); material.dispose(); } });
    useGLTF.clear(url);
  }
  for (const url of requestedModels) useGLTF.clear(url);
  for (const geometry of mergedGeometries) geometry.dispose();
  mergedGeometries.clear(); templates.clear(); fits.clear();
  requestedModels.clear(); loadedModels.clear(); sharedTextures.clear();
}
const sharedTextures = new Map<string, Texture>();
function sharePlantTextures(mesh: Mesh, name: string) {
  const materials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as MeshStandardMaterial[];
  for (const material of materials) for (const slot of ['map', 'normalMap'] as const) {
    const texture = material[slot]; if (!texture?.name) continue;
    const key = `${slot}:${texture.name}`, existing = sharedTextures.get(key);
    if (existing && existing !== texture) { material[slot] = existing; texture.dispose(); } else sharedTextures.set(key, texture);
  }
  for (const material of materials) if (material.name.startsWith('Leaves_')) {
    const tint = name.includes('TwistedTree_3') ? 'vec3(.73,.44,.61)' : name.includes('TwistedTree') ? 'vec3(.43,.61,.36)' : 'vec3(.4,.56,.29)';
    material.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = ' + tint + ' * (.5 + max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))*1.8);'); };
    material.customProgramCacheKey = () => 'woodland-leaf-' + tint;
  }
}
function normalized(scene: Group, height: number) {
  const box = new Box3().setFromObject(scene), size = box.getSize(new Vector3()), center = box.getCenter(new Vector3());
  if (!Number.isFinite(size.y) || size.y <= 0) throw new Error('Invalid local model dimensions');
  return { scale: height / size.y, offset: [-center.x, -box.min.y, -center.z] as Point };
}
function mergeStatic(source: Group): Group | null {
  const byMaterial = new Map<Material, BufferGeometry[]>();
  let ok = true;
  source.updateWorldMatrix(true, true);
  source.traverse(object => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    if ((mesh as SkinnedMesh).isSkinnedMesh || Array.isArray(mesh.material) || mesh.morphTargetInfluences?.length || mesh.geometry.groups.length > 1) { ok = false; return; }
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const list = byMaterial.get(mesh.material) ?? []; list.push(geometry); byMaterial.set(mesh.material, list);
  });
  if (!ok || !byMaterial.size) { for (const list of byMaterial.values()) list.forEach(geometry => geometry.dispose()); return null; }
  const merged = new ThreeGroup(), made: BufferGeometry[] = [];
  for (const [material, list] of byMaterial) {
    let geometry: BufferGeometry | null = list[0];
    if (list.length > 1) {
      const common = Object.keys(list[0].attributes).filter(key => list.every(item => item.attributes[key]));
      const indexed = list.every(item => item.index);
      const flat = list.map(item => { for (const key of Object.keys(item.attributes)) if (!common.includes(key)) item.deleteAttribute(key); item.morphAttributes = {}; return indexed || !item.index ? item : item.toNonIndexed(); });
      geometry = mergeGeometries(flat);
      list.forEach(item => item.dispose()); flat.forEach(item => item.dispose());
      if (!geometry) { made.forEach(item => item.dispose()); return null; }
    }
    made.push(geometry);
    const mesh = new ThreeMesh(geometry, material); mesh.castShadow = true; mesh.receiveShadow = true; merged.add(mesh);
  }
  made.forEach(geometry => mergedGeometries.add(geometry));
  return merged;
}
function prepare(name: string, source: Group) {
  const url = path(name), cached = templates.get(url); if (cached) return cached;
  source.traverse(object => { if ((object as Mesh).isMesh) { object.castShadow = true; object.receiveShadow = true; if (name.startsWith('q-')) sharePlantTextures(object as Mesh, name); if (name.startsWith('bookcase') || name.startsWith('desk')) { const mesh = object as Mesh; for (const mat of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as MeshStandardMaterial[]) mat.color.set('#ba987b'); } } });
  const template = mergeStatic(source) ?? source;
  templates.set(url, template); return template;
}
export function Model({ name, position = [0, 0, 0], height = 1, rotation = 0, scale = [1, 1, 1] }: { name: ModelName; position?: Point; height?: number; rotation?: number; scale?: Point }) {
  requestedModels.add(path(name));
  const gltf = useGLTF(path(name), false, false);
  loadedModels.set(path(name), gltf.scene);
  const instance = useMemo(() => {
    const template = prepare(name, gltf.scene), key = `${path(name)}@${height}`;
    // Clones share geometry and materials with the template; only lightweight Object3D wrappers are per placement.
    const scene = template.clone(true);
    let fit = fits.get(key); if (!fit) { fit = normalized(scene, height); fits.set(key, fit); }
    return { scene, ...fit };
  }, [gltf.scene, height, name]);
  return <group name={`licensed-model:${name}`} position={position} rotation={[0, rotation, 0]} scale={scale} dispose={null}>
    <group scale={instance.scale}><primitive object={instance.scene} position={instance.offset} /></group>
  </group>;
}
export function CharacterBase({ variant = 'a', animate, working }: { variant?: 'a' | 'e'; animate: boolean; working: boolean }) {
  requestedModels.add(path(`character-female-${variant}`));
  const gltf = useGLTF(path(`character-female-${variant}`), false, false);
  loadedModels.set(path(`character-female-${variant}`), gltf.scene);
  const instance = useMemo(() => { const scene = clone(gltf.scene) as Group; return { scene, ...normalized(scene, 1.42), mixer: new AnimationMixer(scene) }; }, [gltf]);
  const current = useRef(working);
  useEffect(() => {
    const clip = gltf.animations.find(clip => clip.name === (working ? 'interact-right' : 'idle'));
    instance.mixer.stopAllAction();
    if (clip) { const action = instance.mixer.clipAction(clip).setLoop(LoopRepeat, Infinity); action.play(); instance.mixer.update(0); }
    current.current = working;
    return () => { instance.mixer.stopAllAction(); instance.mixer.uncacheRoot(instance.scene); };
  }, [instance, gltf.animations, working]);
  useFrame((_, delta) => { if (animate) instance.mixer.update(Math.min(delta, .06)); });
  return <group name={`licensed-character:${variant}`} scale={instance.scale} dispose={null}><primitive object={instance.scene} position={instance.offset} /></group>;
}
