import { create } from 'zustand';

/** Presentation-only chat state. There is no backend: `send` calls an injectable responder. */
export const CHAT_LIMIT = 4000;
export const DEMO_REPLY = 'Bu public demo; gerçek ajan bağlantısı yok.';
export type ChatPhase = 'idle' | 'thinking';
export interface Turn { role: 'owner' | 'agent'; text: string; error?: string }
/** Resolves to the reply text. The public build never talks to a model or network. */
export type OnSend = (agent: string, text: string, history: Turn[]) => Promise<string>;
export const demoSend: OnSend = async () => DEMO_REPLY;

interface ChatState {
  open: boolean; agent: string; text: string; threads: Record<string, Turn[]>; phase: ChatPhase;
  openChat(agent?: string, prefill?: string): void; closeChat(): void; setAgent(id: string): void; setText(text: string): void;
  send(onSend?: OnSend): Promise<void>; reset(): void;
}
const initial = { open: false, agent: 'coordinator', text: '', threads: {}, phase: 'idle' as ChatPhase };
export const useChat = create<ChatState>((set, get) => {
  const append = (agent: string, turn: Turn) => set(state => ({ threads: { ...state.threads, [agent]: [...(state.threads[agent] ?? []), turn] } }));
  return {
    ...initial,
    openChat: (agent, prefill) => set(state => ({ open: true, agent: agent ?? state.agent, text: prefill ?? state.text })),
    closeChat: () => set({ open: false }),
    setAgent: agent => { if (get().phase === 'thinking') return; set({ agent }); },
    setText: text => set({ text: text.slice(0, CHAT_LIMIT) }),
    reset: () => set({ ...initial }),
    send: async (onSend = demoSend) => {
      const { agent, text, phase, threads } = get();
      const clean = text.trim();
      if (!clean || phase === 'thinking') return;
      const history = threads[agent] ?? [];
      append(agent, { role: 'owner', text: clean });
      set({ text: '', phase: 'thinking' });
      try { append(agent, { role: 'agent', text: await onSend(agent, clean, history) }); }
      catch { append(agent, { role: 'agent', text: 'Cevap alınamadı.', error: 'failed' }); }
      set({ phase: 'idle' });
    },
  };
});
