import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useHeadquarters } from './state/store';
import { FairyMark, Icon } from './components/Icon';
import { CinematicBackdrop } from './components/CinematicBackdrop';
import { Inspector } from './components/Inspector';
import { AgentPanel } from './components/AgentPanel';
import { Header } from './components/Header';
import { ChatDrawer, ChatLauncher } from './components/ChatDrawer';
import { LiteWorld } from './lite/LiteWorld';
import { RoomMap } from './scene/RoomMap';
import { useChat } from './state/chat';
const HeadquartersScene = lazy(() => import('./scene/HeadquartersScene'));
function HeadquartersApp() {
  const { worldMode, page, sceneMode, setScene, panelOpen, setPanel, resetView, snapshot, refresh, navigate, reducedMotion, setReducedMotion, focused, selectedHelper } = useHeadquarters();
  const chatOpen = useChat(state => state.open);
  const [hidden, setHidden] = useState(false);
  useEffect(() => { const update = () => setHidden(document.visibilityState === 'hidden'); document.addEventListener('visibilitychange', update); return () => document.removeEventListener('visibilitychange', update); }, []);
  const preference = useReducedMotion(); const [now, setNow] = useState(Date.now());
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { setReducedMotion(!!preference); }, [preference, setReducedMotion]);
  useEffect(() => { setNow(Date.now()); if (!snapshot.asOf) return; const expiry = Date.parse(snapshot.asOf) + 15000 - Date.now(); if (expiry <= 0) return; const timer = setTimeout(() => setNow(Date.now()), expiry + 1); return () => clearTimeout(timer); }, [snapshot]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key !== 'Escape') return; const state = useHeadquarters.getState(); if (useChat.getState().open) useChat.getState().closeChat(); else if (state.sceneMode === 'map') state.setScene('3d'); else if (state.focused && state.panelOpen && state.page === 'headquarters' && !state.selectedHelper) state.closeAgentPanel(); else if (state.focused) state.resetView(); else state.setPanel(false); };
    window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape);
  }, []);
  const agentCard = panelOpen && page === 'headquarters' && !!focused && !selectedHelper;
  const pending = snapshot.approvals?.filter(item => item.status === 'pending').length;
  return <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}><main className={`world-app mode-${worldMode} ${panelOpen ? 'inspector-open' : ''} ${chatOpen ? 'chat-open' : ''} ${hidden ? 'is-hidden' : ''}`} aria-label="Fairy Headquarters">
    {worldMode === '3d' && <CinematicBackdrop />}<div className="world-canvas" aria-label="Interactive woodland headquarters"><Suspense fallback={<div className="world-loading"><FairyMark size={48} /><p>Orman kapıları açılıyor…</p></div>}>{worldMode === 'lite' ? <LiteWorld now={now} /> : <HeadquartersScene now={now} />}</Suspense></div>
    <Header now={now} />
    <nav className="world-tools" aria-label="World controls">
      <button aria-label="Genel bakışa dön" title="Genel bakışa dön" onClick={() => { resetView(); setScene('3d'); }}><Icon name="grid" /><span>Genel bakış</span></button>
      <button aria-label="Oda haritası" title="Oda haritası" aria-pressed={sceneMode === 'map'} onClick={() => setScene(sceneMode === 'map' ? '3d' : 'map')}><Icon name="leaf" /><span>Oda haritası</span></button>
      <button aria-label="Onaylar" title="Onaylar" aria-pressed={page === 'approvals' && panelOpen} onClick={() => navigate('approvals')}><Icon name="shield" /><span>Onaylar</span><i>{pending ?? '—'}</i></button>
      <button aria-label="Ayarlar" title="Ayarlar" onClick={() => navigate('usage')}><Icon name="spark" /><span>Ayarlar</span></button>
    </nav>
    <button className="inspector-toggle" aria-label={panelOpen ? 'Paneli daralt' : 'Paneli aç'} aria-expanded={panelOpen} onClick={() => setPanel(!panelOpen)}><Icon name={panelOpen ? 'close' : 'eye'} size={17} /><span>{panelOpen ? 'Paneli kapat' : 'Büyüteç'}</span></button>
    {sceneMode === 'map' && <section className="world-map" aria-label="Room map overlay"><div><p className="eyebrow">ORMAN ŞİRKETİN</p><h2>Bir oda seç</h2><button aria-label="Haritayı kapat" onClick={() => setScene('3d')}><Icon name="close" /></button></div><RoomMap /></section>}
    {agentCard && <AgentPanel now={now} />}
    <AnimatePresence>{panelOpen && !agentCard && <motion.div className="inspector-host" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 18 }} transition={{ duration: .2 }}><Inspector now={now} /></motion.div>}</AnimatePresence>
    <ChatLauncher />
    <ChatDrawer />
  </main></MotionConfig>;
}

export default function App() {
  return <HeadquartersApp />;
}
