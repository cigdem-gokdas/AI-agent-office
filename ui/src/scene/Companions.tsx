import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, Color, DoubleSide, Float32BufferAttribute, SphereGeometry, Shape } from 'three';
import type { Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Orb, Ring, Stem } from './Primitives';
import { CharacterBase } from './Assets';

function Sphere({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={position} scale={scale} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={color} roughness={.85} /></mesh>;
}
let sleepingRabbit: ReturnType<typeof mergeGeometries>;
function sleepingRabbitGeometry() {
  if (!sleepingRabbit) {
    const pieces: (SphereGeometry | BoxGeometry)[] = [];
    const part = (position: [number, number, number], scale: [number, number, number], color: string) => {
      const geometry = new SphereGeometry(1, 12, 8); geometry.scale(...scale); geometry.translate(...position); const c = new Color(color); geometry.setAttribute('color', new Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3)); pieces.push(geometry);
    };
    part([0, .27, 0], [.28, .23, .38], '#eee1ca'); part([0, .43, .25], [.22, .21, .22], '#f5e9d6'); part([0, .29, -.36], [.12, .12, .12], '#fbefda');
    for (const side of [-1, 1]) { part([side * .1, .7, .17], [.065, .23, .065], '#eee1ca'); part([side * .1, .71, .222], [.032, .17, .018], '#d9bfb5'); const eye = new BoxGeometry(.065, .014, .018).rotateZ(side * .13).translate(side * .13, .46, .437); const c = new Color('#685e54'); eye.setAttribute('color', new Float32BufferAttribute(Array.from({ length: eye.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3)); pieces.push(eye); }
    part([0, .39, .46], [.028, .021, .017], '#c99f93'); sleepingRabbit = mergeGeometries(pieces); pieces.forEach(piece => piece.dispose());
  }
  return sleepingRabbit!;
}
export function RestingRabbit() {
  return <mesh rotation={[0, -.25, 0]} geometry={sleepingRabbitGeometry()} dispose={null}><meshStandardMaterial vertexColors roughness={.85} /></mesh>;
}
// Decorative presence is separate from confirmed operational work.
export function Fairy({ color, animate, working = false, central = false, variant = 'a' }: { color: string; animate: boolean; working?: boolean; central?: boolean; variant?: 'a' | 'e' }) {
  const body = useRef<Group>(null), wings = useRef<Group>(null), dust = useRef<Group>(null);
  const wing = useMemo(() => {
    const shape = new Shape(); shape.moveTo(0, 0);
    shape.bezierCurveTo(.1, .7, .66, 1.48, .9, 1.35);
    shape.bezierCurveTo(1.16, 1.1, .92, .4, .35, .06);
    shape.bezierCurveTo(.2, -.02, .1, -.04, 0, 0); return shape;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (body.current) body.current.position.y = animate && !working ? Math.sin(t * .85) * .045 : 0;
    if (wings.current) wings.current.rotation.y = animate ? Math.sin(t * (working ? 4 : 1.2)) * (working ? .22 : .07) : 0;
    if (dust.current && animate) dust.current.rotation.y = t * .09;
  });
  return <group scale={central ? 1.25 : .9}>
    <group ref={body}>
      <group ref={wings} position={[0, .85, -.16]}>{[-1, 1].flatMap(side => [0, 1].map(part => <group key={`${side}-${part}`} scale={[side * (part ? .55 : .78), part ? -.5 : .8, 1]} rotation={[0, side * -.18, side * .12]}>
        <mesh><shapeGeometry args={[wing, 16]} /><meshPhysicalMaterial color={part ? '#edbedc' : '#c3dded'} transparent opacity={.68} metalness={.25} roughness={.22} iridescence={1} iridescenceIOR={1.3} side={DoubleSide} emissive={color} emissiveIntensity={.2} depthWrite={false} /></mesh>
        {[0, 1, 2].map(i => <Stem key={i} from={[.04, .04, .012]} to={[.4 + i * .18, .5 + i * .34, .012]} radius={.009} color="#f7dfc7" />)}
        <Orb position={[.65, 1.15, .015]} scale={[.027, .027, .027]} color="#fff0cc" glow={1} />
      </group>))}</group>
      <CharacterBase variant={variant} animate={animate} working={working} />
      {Array.from({ length: 7 }, (_, i) => <mesh key={`petal-${i}`} position={[Math.sin(i * .897) * .15, .47, Math.cos(i * .897) * .15]} rotation={[0, i * .897, -.1]} scale={[.13, .26, .065]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#dfb9cb' : color} metalness={.15} roughness={.55} /></mesh>)}
      <Ring radius={.18} position={[0, 1.38, 0]} width={.018} color="#f1d58e" />
      {[-1, 1].map(side => <Orb key={side} position={[side * .14, 1.38, .02]} scale={[.04, .035, .04]} color={color} glow={.2} />)}

    </group>
    <group ref={dust} visible={working || central}>{Array.from({ length: central ? 15 : 7 }, (_, i) => <Orb key={i} position={[Math.sin(i * 2.4) * .7, .1 + i * .09, Math.cos(i * 2.4) * .55]} scale={[.014, .014, .014]} color="#ffe1a4" glow={2} />)}</group>
  </group>;
}
