import { memo, type CSSProperties } from 'react';
import { useHeadquarters } from '../state/store';
import { canShowWorking, canShowHelperWorking, type AgentSnapshot, type HeadquartersSnapshot } from '../data/types';
import { ChibiFairy } from '../components/ChibiFairy';
import './lite.css';

export type FairyState = 'working' | 'waiting' | 'idle' | 'unknown';
export const stateLabel: Record<FairyState, string> = { working: 'çalışıyor', waiting: 'onay bekliyor', idle: 'boşta', unknown: 'durum bilinmiyor' };
/** Derived only from snapshot data already in the store; nothing is invented. */
export function fairyState(agent: AgentSnapshot, snapshot: HeadquartersSnapshot, now: number): FairyState {
  if (canShowWorking(agent, snapshot, now)) return 'working';
  if (agent.status === 'blocked' || snapshot.approvals?.some(item => item.agent === agent.id && item.status === 'pending')) return 'waiting';
  if (agent.status === 'idle') return 'idle';
  return 'unknown';
}

export function LiteFairy({ id, active, state }: { id: string; active: boolean; state?: FairyState }) {
  return <ChibiFairy id={id} className={`lite-fairy ${active ? 'is-working' : ''}`} state={state} active={active} />;
}

// The stage is a fixed 1600 × 1000 canvas; rooms are laid out on a 5 × 2 grid of perches over the scenery.
export const STAGE = { width: 1600, height: 1000 } as const;
type Rect = [number, number, number, number];
export const perches: Record<string, Rect> = Object.fromEntries(
  ['coordinator', 'library', 'observatory', 'workshop', 'studio', 'gallery', 'guardian', 'moonlight', 'archive', 'post'].map((id, n) => {
    const x = 70 + n % 5 * 296; const y = n < 5 ? 130 : 520;
    return [id, [x, y, 270, 330] as Rect];
  }));
/** Hotspot rectangles are percentages of the fixed-aspect stage, so they stay aligned at any size. */
export function rectToPercent([x, y, width, height]: Rect) {
  return { left: `${+(x / STAGE.width * 100).toFixed(3)}%`, top: `${+(y / STAGE.height * 100).toFixed(3)}%`, width: `${+(width / STAGE.width * 100).toFixed(3)}%`, height: `${+(height / STAGE.height * 100).toFixed(3)}%` };
}
const words = (text: string) => text.replaceAll('_', ' ').replaceAll('-', ' ');

export function HelperSprite({ active }: { active: boolean }) {
  return <svg viewBox="0 0 28 28" className={`lite-sprite ${active ? 'is-working' : ''}`} aria-hidden="true">
    <ellipse className="sprite-ear" cx="10" cy="7" rx="2.6" ry="6" /><ellipse className="sprite-ear" cx="17" cy="7" rx="2.6" ry="6" />
    <ellipse className="sprite-body" cx="13.5" cy="18" rx="8" ry="7" />
    {active ? <><circle className="sprite-eye" cx="11" cy="16" r="1.2" /><circle className="sprite-eye" cx="16" cy="16" r="1.2" /></>
      : <path className="sprite-eyes-closed" d="M9.5 16q1.5 1.4 3 0M14.5 16q1.5 1.4 3 0" />}
    {active ? <path className="sprite-spark" d="M24 3l1 2.4 2.4 1-2.4 1L24 10l-1-2.6-2.4-1 2.4-1z" /> : <path className="sprite-z" d="M22 3h4l-4 4h4" />}
  </svg>;
}

export const LiteWorld = memo(function LiteWorld({ now }: { now: number }) {
  const { snapshot, focused, panelOpen, inspect, focusRoom, inspectHelper, resetView } = useHeadquarters();
  return <section className="lite-world" aria-label="2D Lite peri karargâhı">
    <picture className="lite-backdrop" aria-hidden="true"><source media="(max-width: 759px)" type="image/webp" srcSet="/assets/art105/kingdom-mobile.webp" /><source type="image/webp" srcSet="/assets/art105/kingdom.webp" /><img src="/assets/art105/kingdom.jpg" alt="" decoding="async" draggable={false} /></picture>
    <div className="lite-stage" onDoubleClick={event => { if (event.target === event.currentTarget) resetView(); }}>
      <picture className="lite-art" aria-hidden="true"><source media="(max-width: 759px)" type="image/webp" srcSet="/assets/art105/kingdom-mobile.webp" /><source type="image/webp" srcSet="/assets/art105/kingdom.webp" /><img src="/assets/art105/kingdom.jpg" alt="" decoding="async" draggable={false} /></picture>
      <div className="lite-dusk" aria-hidden="true" />
      {snapshot.agents.map(agent => {
        const state = fairyState(agent, snapshot, now);
        const working = state === 'working';
        const bounds = rectToPercent(perches[agent.id] || [0, 0, 270, 330]) as CSSProperties;
        const cardId = `lite-card-${agent.id}`;
        return <article key={agent.id} style={bounds} data-agent={agent.id} data-state={state}
          className={`lite-room ${agent.id === 'coordinator' ? 'lite-ceo' : ''} ${focused === agent.id ? 'lite-selected' : ''}`}>
          <button className="lite-room-enter" onClick={() => focused === agent.id ? inspect(agent.id) : focusRoom(agent.id)} aria-describedby={cardId}
            aria-label={`${agent.name} odasını incele · ${stateLabel[state]}`} aria-pressed={focused === agent.id}>
            <span className="lite-sign">{agent.name}</span>
            <span className="lite-halo" aria-hidden="true" />
            <LiteFairy id={agent.id} active={working} state={state} />
            <span className="lite-status" aria-hidden="true"><span className="lite-pip" />{stateLabel[state]}</span>
          </button>
          {focused === agent.id && !panelOpen && <button className="open-card-chip lite-open-card" onClick={() => inspect(agent.id)}>Kartı aç</button>}
          <div className="lite-card" id={cardId} role="tooltip">
            <strong>{agent.name}</strong><span className="lite-card-state"><span className="lite-pip" />{stateLabel[state]}</span>
            <p>{agent.role}</p>
            <small>{working && agent.activeTask ? `Görev: ${agent.activeTask}` : 'Şu an doğrulanmış görev yok'}</small>
          </div>
          {!!agent.helpers?.length && <div className="lite-helpers" aria-label={`${agent.name} yardımcıları`}>
            {agent.helpers.map((helper, index) => {
              const active = canShowHelperWorking(helper, agent, snapshot, now);
              const task = agent.helperObservations?.[helper.id]?.activeTask;
              return <span key={helper.id} className="lite-helper" style={{ left: `${8 + index * 17}%` }}>
                <button className={active ? 'is-working' : ''} onClick={() => inspectHelper(agent.id, helper.id)}
                  aria-label={`Yardımcıyı incele: ${helper.id}`}>
                  <HelperSprite active={active} />
                </button>
                <span className="lite-card lite-card-helper" role="tooltip">
                  <strong>{words(helper.id)}</strong><span className="lite-card-state"><span className="lite-pip" />{active ? 'çalışıyor' : 'uyuyor'}</span>
                  <small>{helper.role}</small>
                  <small>{active && task ? `Görev: ${task}` : 'Doğrulanmış görev yok'}</small>
                </span>
              </span>;
            })}
          </div>}
        </article>;
      })}
    </div>
  </section>;
});
