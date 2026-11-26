import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useHeadquarters } from '../state/store';
import { useChat } from '../state/chat';
import { profileFor } from '../data/agentProfiles';
import { canShowWorking, type AgentSnapshot, type HeadquartersSnapshot } from '../data/types';
import { roomDesign } from '../scene/layout';
import { FairyPortrait } from './FairyPortrait';
import { Icon } from './Icon';

export const UNKNOWN = 'bilinmiyor';
export const QUICK_LIMIT = 1000;
export const DEMO_NOTE = 'Public demo: görev hiçbir yere gönderilmez.';
const words = (text: string) => text.replaceAll('_', ' ').replaceAll('-', ' ');
const count = (value: number | null) => value === null ? UNKNOWN : String(value);

export interface AgentToday { task: string | null; working: boolean; pendingApprovals: number | null; pendingInbox: number | null }
/** Read from the provided snapshot only; missing data stays null, never 0. */
export function agentToday(agent: AgentSnapshot, snapshot: HeadquartersSnapshot, now: number): AgentToday {
  const working = canShowWorking(agent, snapshot, now);
  return {
    task: working ? agent.activeTask : null, working,
    pendingApprovals: snapshot.approvals ? snapshot.approvals.filter(item => item.agent === agent.id && item.status === 'pending').length : null,
    pendingInbox: snapshot.inbox ? snapshot.inbox.filter(item => item.agent === agent.id && item.review === 'suggested').length : null,
  };
}

/** Store-connected wrapper; the card itself is props-driven so it renders identically in 2D, 3D and tests. */
export function AgentPanel({ now }: { now: number }) {
  const { snapshot, focused, closeAgentPanel } = useHeadquarters();
  const chat = () => { useChat.getState().openChat(focused ?? undefined); useHeadquarters.getState().setPanel(false); };
  return <AgentCard now={now} snapshot={snapshot} agentId={focused} onClose={closeAgentPanel} onChat={chat} />;
}

/** Demo-only: `onQuickTask` and `onChat` are optional callbacks; nothing is sent anywhere by default. */
export function AgentCard({ now, snapshot, agentId, onClose, onQuickTask, onChat }: { now: number; snapshot: HeadquartersSnapshot; agentId: string | null; onClose: () => void; onQuickTask?: (agentId: string, text: string) => void; onChat?: (agentId: string) => void }) {
  const agent = snapshot.agents.find(item => item.id === agentId);
  const sheet = useRef<HTMLElement>(null);
  const [text, setText] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheet.current?.querySelector<HTMLElement>('button')?.focus();
    return () => { previous?.focus?.(); };
  }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 4500); return () => clearTimeout(timer); }, [toast]);
  if (!agent) return null;
  const profile = profileFor(agent.id, agent.role);
  const today = agentToday(agent, snapshot, now);
  const accent = { ['--accent' as string]: roomDesign(agent.id).color } as CSSProperties;
  const trap = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !sheet.current) return;
    const items = Array.from(sheet.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), summary, a[href]')).filter(item => item.offsetParent !== null || item === document.activeElement);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  const send = () => {
    const clean = text.trim().slice(0, QUICK_LIMIT);
    if (!clean) return;
    onQuickTask?.(agent.id, clean);
    setText('');
    setToast('Demo: görev kaydedilmedi ve hiçbir yere gönderilmedi.');
  };
  return <aside className="agent-panel" ref={sheet} role="dialog" aria-modal="false" aria-label={`${agent.name} kartı`} style={accent} onKeyDown={trap} data-agent={agent.id}>
    <header className="ap-head">
      <div className="ap-portrait"><FairyPortrait color={roomDesign(agent.id).color} /></div>
      <div className="ap-title"><h2>{agent.name}</h2><p>{roomDesign(agent.id).title}</p></div>
      <button className="ap-close" aria-label="Paneli kapat" title="Kapat (Esc)" onClick={onClose}><Icon name="close" size={17} /></button>
    </header>
    <div className="ap-body">
      <section className="ap-section" aria-labelledby="ap-who">
        <h3 id="ap-who">Kim?</h3>
        <p className="ap-summary">{profile.summary}</p>
        {!!profile.tasks.length && <ul className="ap-tasks" aria-label="Neler yapar">{profile.tasks.map(task => <li key={task}>{task}</li>)}</ul>}
        <details className="ap-tech"><summary>Teknik ayrıntılar</summary>
          <dl>
            <div><dt>Çalışma biçimi</dt><dd>{words(agent.runtime) || UNKNOWN}</dd></div>
            <div><dt>Dosya erişimi</dt><dd>{agent.filesystemAccess || UNKNOWN}</dd></div>
            <div><dt>Beceriler</dt><dd>{agent.skills.length ? agent.skills.map(words).join(', ') : UNKNOWN}</dd></div>
            <div><dt>İzinler</dt><dd>{agent.permissions?.length ? agent.permissions.map(words).join(', ') : UNKNOWN}</dd></div>
          </dl>
          <p className="ap-note">Bu odada çalışan bir ajan yok; bilgiler yalnızca görsel katalogdan gelir.</p>
        </details>
      </section>

      <section className="ap-section" aria-labelledby="ap-today">
        <h3 id="ap-today">Bugün</h3>
        <div className={`ap-now ${today.working ? 'is-working' : ''}`}>
          <span className="ap-dot" aria-hidden="true" />
          {today.working && today.task
            ? <p><strong>{words(today.task)}</strong><small>Doğrulanmış çalışma</small></p>
            : <p><strong>Şu an doğrulanmış görev yok</strong><small>{agent.status === 'idle' ? 'Boşta' : agent.status === 'blocked' ? 'Onay bekliyor' : 'Durum ' + UNKNOWN}</small></p>}
        </div>
        <dl className="ap-counts">
          <div><dt>Onay bekleyen</dt><dd>{count(today.pendingApprovals)}</dd></div>
          <div><dt>Inbox’ta bekleyen</dt><dd>{count(today.pendingInbox)}</dd></div>
        </dl>
        <p className="ap-note">Canlı veri yok; sayılar bilinmiyor ve uydurulmaz.</p>
      </section>

      <section className="ap-section" aria-labelledby="ap-quick">
        <h3 id="ap-quick">Hızlı görev</h3>
        <form className="ap-form" onSubmit={event => { event.preventDefault(); send(); }}>
          <input value={text} maxLength={QUICK_LIMIT} onChange={event => setText(event.target.value)} aria-label={`${agent.name} için görev`} placeholder="Tek satırda ne yapılsın?" />
          <button type="submit" className="ap-send" disabled={!text.trim()}>Gönder</button>
        </form>
        <p className="ap-note">{DEMO_NOTE}</p>
        {toast && <p className="ap-toast is-ok" role="status">{toast}</p>}
        <button className="ap-chat" onClick={() => onChat?.(agent.id)}>Sohbet et <Icon name="arrow" size={14} /></button>
      </section>
    </div>
  </aside>;
}
