import { useId } from 'react';
import { fairyProfile } from '../scene/fairyProfiles';

/*
 * Flat vector twin of the 3D chibi fairy (FairyResident): same palette, hairstyle and crown,
 * so 2D Lite, the agent panel and 3D read as one cast. Original artwork, no external assets.
 */
function star(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? inner : outer, a = -Math.PI / 2 + i * Math.PI / 5; return `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`; }).join(' ');
}
const LEAF = '#7fb35f', LEAF_DARK = '#5d9447';
const UPPER_WING = 'M48 53C38 38 22 18 12 16C6 16 7 26 14 32C24 42 38 50 48 54Z';
const LOWER_WING = 'M48 57C38 60 26 66 22 74C20 79 26 80 30 77C37 71 44 63 48 58Z';

function Crown({ kind, accent }: { kind: string; accent: string }) {
  const x = 37.5, y = 21.5;
  switch (kind) {
    case 'sun': return <g><circle cx={x} cy={y} r="2.3" fill="#f2c661" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x + Math.cos(i * .785) * 3.6} cy={y + Math.sin(i * .785) * 3.6} r=".9" fill="#ffe39a" />)}</g>;
    case 'flowers': return <g>{Array.from({ length: 5 }, (_, i) => <circle key={i} cx={x + Math.cos(i * 1.257) * 2} cy={y + Math.sin(i * 1.257) * 2} r="1.7" fill="#f7a8c9" />)}<circle cx={x} cy={y} r="1.1" fill="#ffd56b" /></g>;
    case 'stars': return <g fill="#f2c661"><polygon points={star(x, y - 1, 2.6, 1.1)} /><polygon points={star(x + 3.6, y + 2.4, 1.7, .7)} /></g>;
    case 'leaves': return <g><ellipse cx={x - 1.5} cy={y} rx="1.3" ry="3.2" transform={`rotate(-30 ${x - 1.5} ${y})`} fill={LEAF_DARK} /><ellipse cx={x + 1.5} cy={y - .5} rx="1.3" ry="3.2" transform={`rotate(25 ${x + 1.5} ${y - .5})`} fill={LEAF} /></g>;
    case 'laurel': return <g fill="#c9b25c">{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={x - 3 + i * 1.6} cy={y + Math.abs(i - 2) * .8} rx=".8" ry="2" transform={`rotate(${(i - 2) * 22} ${x - 3 + i * 1.6} ${y})`} />)}</g>;
    case 'runes': return <g fill="#8fe0d6"><polygon points={`${x},${y - 2.6} ${x + 1.8},${y} ${x},${y + 2.6} ${x - 1.8},${y}`} /><circle cx={x + 3} cy={y - 2} r=".9" /><circle cx={x - 3} cy={y - 2} r=".9" /></g>;
    case 'moon': return <path d={`M${x + 1.5} ${y - 3}a3.3 3.3 0 1 0 0 6a2.6 2.6 0 1 1 0-6z`} fill="#f2c661" />;
    default: return <g>{Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={x + Math.cos(i * 1.571 + .4) * 1.6} cy={y + Math.sin(i * 1.571 + .4) * 1.6} rx="1.2" ry="2" transform={`rotate(${i * 90 + 23} ${x + Math.cos(i * 1.571 + .4) * 1.6} ${y + Math.sin(i * 1.571 + .4) * 1.6})`} fill={accent === '#ffffff' ? '#f7a8c9' : '#f4a1b5'} />)}<circle cx={x} cy={y} r=".8" fill="#ffe08a" /></g>;
  }
}

function BackHair({ style, color }: { style: string; color: string }) {
  switch (style) {
    case 'waves': return <path d="M35 28Q29 44 33 56Q30 62 36 66Q42 63 44 66Q50 62 56 66Q58 63 64 66Q70 62 67 56Q71 44 65 28Z" fill={color} />;
    case 'cascade': return <path d="M35 28Q27 46 31 60Q29 68 37 70Q41 66 45 70Q50 66 55 70Q59 66 63 70Q71 68 69 60Q73 46 65 28Z" fill={color} />;
    case 'straight': return <path d="M35 28Q32 48 34 64H66Q68 48 65 28Z" fill={color} />;
    case 'bob': return <path d="M34 28Q32 42 37 47H63Q68 42 66 28Z" fill={color} />;
    case 'wavybob': return <path d="M34 28Q31 42 35 46Q38 49 41 46Q44 49 47 46H53Q56 49 59 46Q62 49 65 46Q69 42 66 28Z" fill={color} />;
    case 'ponytail': return <path d="M58 19Q74 20 71 38Q69 50 62 55Q66 40 60 26Z" fill={color} />;
    case 'braid': return <g fill={color}>{[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} cx={36.5 - i * .3} cy={44 + i * 4} rx={3.2 - i * .25} ry="2.6" />)}</g>;
    default: return null;
  }
}

export function ChibiFairy({ id, className, state, crop = false, active = false }: { id: string; className?: string; state?: string; crop?: boolean; active?: boolean }) {
  const p = fairyProfile(id), uid = useId().replace(/:/g, '');
  const wing = `w${uid}`, skirt = `s${uid}`, glow = `g${uid}`;
  return <svg viewBox={crop ? '20 6 60 60' : '0 0 100 100'} className={className} data-state={state} data-active={active || undefined} aria-hidden="true">
    <defs>
      <linearGradient id={wing} x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor={p.wing} stopOpacity=".95" /><stop offset="1" stopColor={p.aura} stopOpacity=".55" /></linearGradient>
      <linearGradient id={skirt} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.dress} /><stop offset=".6" stopColor={p.dress} /><stop offset="1" stopColor={p.accent} /></linearGradient>
      <radialGradient id={glow}><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></radialGradient>
    </defs>
    <g className="lite-wings" stroke="#ffffff" strokeOpacity=".7" strokeWidth=".6">
      {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? 'translate(100 0) scale(-1 1)' : undefined}>
        <path d={UPPER_WING} fill={`url(#${wing})`} /><path d={LOWER_WING} fill={`url(#${wing})`} fillOpacity=".85" />
        <path d="M48 53L16 21M47 52L22 34M48 57L26 73" fill="none" strokeOpacity=".55" />
      </g>)}
    </g>
    <BackHair style={p.hairStyle} color={p.hair} />
    <g stroke={p.skin} strokeWidth="2.2" strokeLinecap="round"><path d="M47 86V94M53 86V94" /></g>
    <ellipse cx="46.6" cy="95" rx="2.4" ry="1.5" fill={p.hair} opacity=".85" /><ellipse cx="53.4" cy="95" rx="2.4" ry="1.5" fill={p.hair} opacity=".85" />
    <path d="M42 60H58Q66 72 74 84L67 82L66 90L58 84L50 93L42 84L34 90L33 82L26 84Q34 72 42 60Z" fill={`url(#${skirt})`} />
    <path d="M43 61H57Q62 70 66 78L60 77L56 84L50 79L44 84L40 77L34 78Q38 70 43 61Z" fill="#ffffff" fillOpacity=".22" />
    <g fill="#ffffff">{[[38, 80], [45, 74], [55, 78], [61, 83], [50, 86], [41, 87]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".7" />)}</g>
    <path d="M44 49Q50 47 56 49L57.5 60H42.5Z" fill={p.dress} />
    <rect x="42.3" y="58.2" width="15.4" height="2.6" rx="1.3" fill={p.accent} />
    <g fill={p.accent}><ellipse cx="45" cy="49.4" rx="2.2" ry="1.3" /><ellipse cx="50" cy="48.8" rx="2.2" ry="1.3" /><ellipse cx="55" cy="49.4" rx="2.2" ry="1.3" /></g>
    <path d="M44 51Q40 57 39 64" stroke={p.skin} strokeWidth="3" strokeLinecap="round" fill="none" /><circle cx="39" cy="65" r="1.9" fill={p.skin} />
    <rect x="48.3" y="44" width="3.4" height="5.5" rx="1.5" fill={p.skin} />
    <path d="M35.6 30.5L27 22.5L36.5 35.5Z M64.4 30.5L73 22.5L63.5 35.5Z" fill={p.skin} />
    <path d="M34.5 29.5L30 25.2L35 33Z M65.5 29.5L70 25.2L65 33Z" fill="#f2a5a5" opacity=".55" />
    <ellipse cx="50" cy="32" rx="15" ry="14.4" fill={p.skin} />
    <ellipse cx="40.5" cy="38.5" rx="3.4" ry="2.1" fill="#ff8f96" opacity=".45" /><ellipse cx="59.5" cy="38.5" rx="3.4" ry="2.1" fill="#ff8f96" opacity=".45" />
    {[44, 56].map(x => <g key={x}>
      <ellipse cx={x} cy="34.5" rx="2.7" ry="3.5" fill="#2a1a18" />
      <path d={`M${x - 3} 32.3Q${x} 29.6 ${x + 3} 32.3`} stroke="#1b1212" strokeWidth=".9" fill="none" strokeLinecap="round" />
      <circle cx={x - .9} cy="33.2" r="1" fill="#ffffff" /><circle cx={x + 1} cy="35.8" r=".5" fill="#ffffff" />
    </g>)}
    <path d="M48.6 40.6Q50 41.9 51.4 40.6" stroke="#a8524d" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <path d="M35 33C34 21 42 16 50 16C58 16 66 21 65 33L63.5 28L61 25.5Q58.5 30 55.5 25.5Q52.5 30.5 49 25Q45.5 30 42.5 25.5L39.5 29L37 27Z" fill={p.hair} />
    {['waves', 'straight', 'cascade'].includes(p.hairStyle) && <path d="M35 29Q33 41 36 50L38.6 48.5Q36.6 40 38 30ZM65 29Q67 41 64 50L61.4 48.5Q63.4 40 62 30Z" fill={p.hair} />}
    {p.hairStyle === 'bun' && <g><circle cx="50" cy="14" r="6.4" fill={p.hair} /><ellipse cx="46.6" cy="8.2" rx="1.4" ry="3.4" transform="rotate(-28 46.6 8.2)" fill={LEAF_DARK} /><ellipse cx="53.4" cy="8.2" rx="1.4" ry="3.4" transform="rotate(28 53.4 8.2)" fill={LEAF} /></g>}
    {p.hairStyle === 'crown' && <g fill={p.hair}><circle cx="38.5" cy="17.5" r="4.6" /><circle cx="61.5" cy="17.5" r="4.6" /></g>}
    {p.hairStyle === 'sidebraid' && <g fill={p.hair}>{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={62 - i * .4} cy={44 + i * 4} rx={3 - i * .25} ry="2.5" />)}</g>}
    <g><ellipse cx="61.5" cy="21" rx="1.4" ry="3.3" transform="rotate(35 61.5 21)" fill={LEAF_DARK} /><ellipse cx="64" cy="23.5" rx="1.2" ry="2.8" transform="rotate(70 64 23.5)" fill={LEAF} /></g>
    <Crown kind={p.crown} accent={p.accent} />
    <path d="M56 51Q62 52 65 47" stroke={p.skin} strokeWidth="3" strokeLinecap="round" fill="none" />
    <path d="M65 49L71 30" stroke="#c9a46a" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="65.5" cy="47" r="1.9" fill={p.skin} />
    <circle cx="71.5" cy="28.5" r={active ? 7.5 : 5.5} fill={`url(#${glow})`} />
    <polygon points={star(71.5, 28.5, 4, 1.7)} fill="#ffd86e" stroke="#f0b94a" strokeWidth=".5" strokeLinejoin="round" />
  </svg>;
}
