import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { useChat, CHAT_LIMIT, demoSend, type OnSend } from '../state/chat';
import { useHeadquarters } from '../state/store';
import { roomDesign } from '../scene/layout';
import { SafeMarkdown } from './SafeMarkdown';
import { FairyMark, Icon } from './Icon';

export const accentOf = (id: string): CSSProperties => ({ ['--accent' as string]: roomDesign(id).color });

export function ChatLauncher() {
  const open = useChat(state => state.open);
  if (open) return null;
  return <button className="chat-launch" onClick={() => useChat.getState().openChat()}>
    <FairyMark size={22} /><span>Perilere bir not yaz…</span><span className="chat-launch-hint">Demo</span>
  </button>;
}

/** Presentation-only drawer. `onSend` is the only way a reply is produced; the default is a canned demo reply. */
export function ChatDrawer({ onSend = demoSend }: { onSend?: OnSend }) {
  const chat = useChat();
  const agents = useHeadquarters(state => state.snapshot.agents);
  const thread = chat.threads[chat.agent] ?? [];
  const busy = chat.phase === 'thinking';
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [thread.length, chat.phase]);
  if (!chat.open) return null;
  const agent = agents.find(item => item.id === chat.agent);
  const canSend = !!chat.text.trim() && !busy;
  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (canSend) void chat.send(onSend); }
  };
  return <section className="chat-drawer" aria-label="Perilerle sohbet" style={accentOf(chat.agent)}>
    <header className="chat-head">
      <span className="chat-title"><FairyMark size={20} /> {agent?.name ?? 'Peri'} ile konuş</span>
      <button className="chat-close" aria-label="Sohbeti kapat" onClick={chat.closeChat}><Icon name="close" size={16} /></button>
    </header>
    <div className="chat-agents" role="radiogroup" aria-label="Ajan seç">
      {agents.map(item => <button key={item.id} role="radio" aria-checked={item.id === chat.agent} disabled={busy} className="chat-agent" style={accentOf(item.id)} onClick={() => chat.setAgent(item.id)}>
        <span className="chat-dot" aria-hidden="true" />{item.name}
      </button>)}
    </div>
    <p className="chat-session">Public demo: gerçek ajan bağlantısı yok. Cevaplar sabit demo metnidir.</p>
    <div className="chat-thread" role="log" aria-live="polite" aria-label="Mesajlar">
      {!thread.length && <p className="chat-empty">Henüz mesaj yok. Bir soru ya da küçük bir kıvılcım yaz.</p>}
      {thread.map((turn, index) => <article key={index} className={`chat-msg ${turn.role === 'owner' ? 'from-owner' : 'from-agent'} ${turn.error ? 'is-error' : ''}`}>
        <small>{turn.role === 'owner' ? 'Sen' : agent?.name ?? 'Peri'}</small>
        {turn.role === 'agent' && !turn.error ? <SafeMarkdown text={turn.text} /> : <p>{turn.text}</p>}
      </article>)}
      {busy && <p className="chat-status" role="status"><span className="chat-pulse" aria-hidden="true" />düşünüyor…</p>}
      <div ref={end} />
    </div>
    <form className="chat-form" onSubmit={event => { event.preventDefault(); if (canSend) void chat.send(onSend); }}>
      <label className="sr-only" htmlFor="chat-text">Mesajın</label>
      <textarea id="chat-text" rows={3} maxLength={CHAT_LIMIT} value={chat.text} disabled={busy} placeholder="Mesajını yaz… (Enter gönderir, Shift+Enter yeni satır)" onChange={event => chat.setText(event.target.value)} onKeyDown={onKey} />
      <div className="chat-actions">
        <small className={chat.text.length > CHAT_LIMIT - 200 ? 'is-near' : ''}>{chat.text.length}/{CHAT_LIMIT}</small>
        <button type="submit" className="chat-send" disabled={!canSend}>Gönder <Icon name="arrow" size={14} /></button>
      </div>
    </form>
  </section>;
}
