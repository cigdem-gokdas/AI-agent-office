import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { canShowWorking } from '../src/data/types';
import { LiteWorld, LiteFairy, HelperSprite, perches, rectToPercent, fairyState, STAGE } from '../src/lite/LiteWorld';
import { Header } from '../src/components/Header';
import { useHeadquarters } from '../src/state/store';
import { readWorldMode, saveWorldMode } from '../src/state/worldMode';

it('defaults safely to 2D and validates saved preferences', () => {
  vi.stubGlobal('localStorage', { getItem: () => null }); expect(readWorldMode()).toBe('lite');
  vi.stubGlobal('localStorage', { getItem: () => '3d' }); expect(readWorldMode()).toBe('3d');
  vi.stubGlobal('localStorage', { getItem: () => 'other' }); expect(readWorldMode()).toBe('lite');
  const setItem = vi.fn(); vi.stubGlobal('localStorage', { setItem }); saveWorldMode('3d'); expect(setItem).toHaveBeenCalledWith('fairy-world-mode', '3d');
  vi.unstubAllGlobals();
});
it('keeps hotspot rectangles inside the fixed 1600x1000 stage as percentages', () => {
  expect(STAGE).toEqual({ width: 1600, height: 1000 });
  expect(rectToPercent([160, 100, 800, 500])).toEqual({ left: '10%', top: '10%', width: '50%', height: '50%' });
  expect(Object.keys(perches)).toHaveLength(10);
  for (const rect of Object.values(perches)) { const p = rectToPercent(rect); expect(parseFloat(p.left) + parseFloat(p.width)).toBeLessThanOrEqual(100); expect(parseFloat(p.top) + parseFloat(p.height)).toBeLessThanOrEqual(100); }
});
it('renders ten rooms with status text, hover cards and no canvas or invented activity', () => {
  const html = renderToStaticMarkup(<LiteWorld now={Date.now()} />);
  expect(html.match(/class="lite-room-enter"/g)).toHaveLength(10);
  expect(html).toContain('durum bilinmiyor'); expect(html).toContain('role="tooltip"'); expect(html).toContain('/assets/art105/kingdom.webp');
  expect(html).not.toContain('<canvas'); expect(html).not.toContain('is-working');
});
it('derives halos only from snapshot data and animates only fresh confirmed work', () => {
  const snap = useHeadquarters.getState().snapshot; const now = Date.now(); const a = snap.agents[0];
  expect(fairyState(a, snap, now)).toBe('unknown');
  expect(fairyState({ ...a, status: 'idle' }, snap, now)).toBe('idle');
  expect(fairyState({ ...a, status: 'blocked' }, snap, now)).toBe('waiting');
  const fresh = { ...snap, connection: 'available' as const, asOf: new Date(now).toISOString() };
  const running = { ...a, status: 'running' as const, confirmedRunning: true, activeTask: 'synthetic' };
  expect(fairyState(running, fresh, now)).toBe('working');
  expect(renderToStaticMarkup(<LiteFairy id={a.id} active={canShowWorking(running, fresh, now)} />)).toContain('lite-fairy is-working');
  expect(renderToStaticMarkup(<LiteFairy id={a.id} active={canShowWorking(running, fresh, now + 16000)} />)).not.toContain('is-working');
});
it('draws helper sprites as SVG', () => {
  expect(renderToStaticMarkup(<HelperSprite active={false} />)).toContain('lite-sprite');
});
it('header offers the 2D/3D toggle and today strip with unknowns as dashes', () => {
  const html = renderToStaticMarkup(<Header now={Date.now()} />);
  expect(html).toContain('>2D<'); expect(html).toContain('>3D<'); expect(html).toContain('aria-label="Bilgi"'); expect(html).toContain('canlı veri yok'); expect(html).toContain('—');
});
