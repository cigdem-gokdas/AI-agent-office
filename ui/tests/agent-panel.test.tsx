import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { AgentCard, agentToday } from '../src/components/AgentPanel';
import { useHeadquarters } from '../src/state/store';
import { canShowWorking } from '../src/data/types';

const base = () => useHeadquarters.getState().snapshot;
const id = () => base().agents[0].id;
const card = () => <AgentCard now={Date.now()} snapshot={base()} agentId={id()} onClose={() => {}} />;
it('renders the three sections, collapsed technical details and honest unknowns', () => {
  const html = renderToStaticMarkup(card());
  for (const title of ['Kim?', 'Bugün', 'Hızlı görev']) expect(html).toContain(title);
  expect(html).toMatch(/<details class="ap-tech"><summary>Teknik ayrıntılar<\/summary>/);
  expect(html).not.toMatch(/<details[^>]*open/);
  expect(html).toContain('bilinmiyor');
  expect(html).toContain('Sohbet et');
  expect(html).toContain('Public demo');
  expect(html).toContain('aria-label="Paneli kapat"');
});
it('keeps missing counts unknown and never shows work without verified state', () => {
  const snapshot = base();
  const agent = snapshot.agents[0];
  expect(agentToday(agent, snapshot, Date.now())).toMatchObject({ working: false, pendingApprovals: null, pendingInbox: null, task: null });
  const synthetic = { ...snapshot, approvals: [{ id: 'a', agent: agent.id, kind: 'x', status: 'pending', execution: '', at: '' }], inbox: [] };
  expect(agentToday(agent, synthetic, Date.now())).toMatchObject({ pendingApprovals: 1, pendingInbox: 0 });
  expect(canShowWorking(agent, snapshot)).toBe(false);
});
it('makes no network call; callbacks are the only outlet', () => {
  const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
  const html = renderToStaticMarkup(<AgentCard now={Date.now()} snapshot={base()} agentId={id()} onClose={() => {}} onQuickTask={() => {}} onChat={() => {}} />);
  expect(html).toContain('Gönder');
  expect(fetch).not.toHaveBeenCalled(); vi.unstubAllGlobals();
});
