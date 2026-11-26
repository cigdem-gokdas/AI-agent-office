import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { useChat, DEMO_REPLY } from '../src/state/chat';
import { ChatDrawer } from '../src/components/ChatDrawer';

beforeEach(() => useChat.getState().reset());
it('answers with the canned demo reply and never touches the network', async () => {
  const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
  const chat = useChat.getState(); chat.openChat('library'); chat.setText('  merhaba  ');
  await useChat.getState().send();
  const thread = useChat.getState().threads.library;
  expect(thread).toEqual([{ role: 'owner', text: 'merhaba' }, { role: 'agent', text: DEMO_REPLY }]);
  expect(DEMO_REPLY).toBe('Bu public demo; gerçek ajan bağlantısı yok.');
  expect(useChat.getState().phase).toBe('idle');
  expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals();
});
it('uses the onSend prop when provided and reports failures', async () => {
  const onSend = vi.fn().mockResolvedValueOnce('**tamam**').mockRejectedValueOnce(new Error('x'));
  const chat = useChat.getState(); chat.setText('bir'); await chat.send(onSend);
  useChat.getState().setText('iki'); await useChat.getState().send(onSend);
  const thread = useChat.getState().threads[useChat.getState().agent];
  expect(onSend).toHaveBeenCalledTimes(2);
  expect(thread[1].text).toBe('**tamam**');
  expect(thread[3]).toMatchObject({ role: 'agent', error: 'failed' });
});
it('ignores empty input and renders the drawer with agent picker and demo notice', () => {
  const chat = useChat.getState(); chat.setText('   ');
  return chat.send().then(() => {
    expect(useChat.getState().threads).toEqual({});
    // Server rendering reads zustand's initial state, so open it there for this check.
    Object.assign(useChat.getInitialState(), { open: true });
    const html = renderToStaticMarkup(<ChatDrawer />);
    Object.assign(useChat.getInitialState(), { open: false });
    expect(html).toContain('role="radiogroup"'); expect(html).toContain('Public demo'); expect(html).toContain('Henüz mesaj yok');
  });
});
