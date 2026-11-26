import { useState } from 'react';
import { useHeadquarters } from '../state/store';
import { canShowWorking, isFreshSnapshot, type HeadquartersSnapshot } from '../data/types';
import { FairyMark } from './Icon';

export function todayCounts(snapshot: HeadquartersSnapshot, now: number) {
  return {
    agents: snapshot.agents.length,
    working: snapshot.agents.filter(agent => canShowWorking(agent, snapshot, now)).length,
    approvals: snapshot.approvals ? snapshot.approvals.filter(item => item.status === 'pending').length : null,
    inbox: snapshot.inbox ? snapshot.inbox.length : null,
  };
}
const show = (value: number | null) => value === null ? '—' : String(value);

export function Header({ now }: { now: number }) {
  const { worldMode, setWorldMode, snapshot } = useHeadquarters();
  const [info, setInfo] = useState(false);
  const counts = todayCounts(snapshot, now);
  const time = snapshot.asOf ? new Date(snapshot.asOf).toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }) : null;
  return <header className="hq-header">
    <div className="hq-brand"><FairyMark size={30} /><div><strong>Peri Karargâhı</strong><small>Public demo · sentetik veri</small></div></div>
    <div className="hq-mode" role="group" aria-label="Dünya görünümü">
      <button aria-pressed={worldMode === 'lite'} onClick={() => setWorldMode('lite')}>2D</button>
      <button aria-pressed={worldMode === '3d'} onClick={() => setWorldMode('3d')}>3D</button>
    </div>
    <ul className="hq-today" aria-label="Bugün">
      <li><span className={`snapshot-dot ${snapshot.connection === 'available' ? 'connected' : ''}`} aria-hidden="true" /><strong>{counts.agents}</strong> oda</li>
      <li><strong>{counts.working}</strong> çalışıyor</li>
      <li><strong>{show(counts.approvals)}</strong> onay bekliyor</li>
      <li><strong>{show(counts.inbox)}</strong> inbox</li>
      <li className="hq-time">{time ? `${time}${isFreshSnapshot(snapshot, now) ? '' : ' · yenile'}` : 'canlı veri yok'}</li>
    </ul>
    <div className="hq-info">
      <button aria-label="Bilgi" aria-expanded={info} aria-controls="hq-info-pop" onClick={() => setInfo(!info)}>ⓘ</button>
      {info && <div id="hq-info-pop" className="hq-info-pop" role="dialog" aria-label="Nasıl çalışır">
        <p><strong>Bu bir public demo.</strong> Hiçbir ajan çalışmaz; model, hesap veya anahtar bağlantısı yoktur.</p>
        <p>Süslü ışıklar dekoratiftir. Doğrulanmış bir çalışma görünmedikçe hiçbir oda çalışıyor sayılmaz.</p>
        <p>Veri: yalnızca sentetik oda kataloğu.</p>
      </div>}
    </div>
  </header>;
}
