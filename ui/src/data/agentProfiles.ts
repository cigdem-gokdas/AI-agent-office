/** Generic, static Turkish descriptions for the agent card. Synthetic demo copy; no operational data. */
export interface AgentProfile { summary: string; tasks: string[] }
export const agentProfiles: Record<string, AgentProfile> = {
  coordinator: { summary: 'Koordinasyon ve görev yönlendirme odası.', tasks: ['Dağınık bir isteği sıralı bir plana çevirmeyi hedefler', 'İşi doğru uzmana yönlendirmeyi önerir'] },
  library: { summary: 'Matematik, ders notları ve sınav hazırlığı odası.', tasks: ['Konu özeti ve çalışma planı fikri sunar', 'Notları bozmadan ayrı çıktıda zenginleştirmeyi hedefler'] },
  observatory: { summary: 'Araştırma ve kaynak kontrolü odası.', tasks: ['Bir konuyu kaynaklarıyla araştırmayı hedefler', 'Bulguları kısa özete dönüştürmeyi önerir'] },
  workshop: { summary: 'Yazılım geliştirme ve test odası.', tasks: ['Bir özelliğin planını çıkarmayı hedefler', 'Başarısız bir testi incelemeyi önerir'] },
  studio: { summary: 'İçerik planlama ve medya üretimi odası.', tasks: ['Bir konudan içerik taslağı çıkarmayı hedefler', 'Paylaşım ritmi önermeyi hedefler'] },
  gallery: { summary: 'CV, portfolyo ve kariyer çalışmaları odası.', tasks: ['CV maddelerini toparlamayı hedefler', 'Portfolyo bölümleri önerir'] },
  guardian: { summary: 'Güvenlik denetimi ve bağımsız inceleme odası.', tasks: ['Yapılan işi bağımsız gözle incelemeyi hedefler', 'İzin ve sızıntı kontrolü önerir'] },
  moonlight: { summary: 'Gün sonu değerlendirmesi ve planlama odası.', tasks: ['Günün özetini çıkarmayı hedefler', 'Ertesi günün ilk adımlarını önerir'] },
  archive: { summary: 'Dosya düzeni ve depolama incelemesi odası.', tasks: ['Klasör düzeni önerisi hazırlamayı hedefler', 'Yalnızca inceleme yapar; hiçbir şeyi silmez'] },
  post: { summary: 'Önemli e-postaları ve yapılacakları ayıklama odası.', tasks: ['Gelen iletileri özetlemeyi hedefler', 'Göndermeden önce senin onayını bekler'] },
};
/** Falls back to the catalog role when an agent has no static profile. */
export function profileFor(id: string, role: string): AgentProfile {
  return agentProfiles[id] ?? { summary: role || 'Bu oda hakkında kısa bir tanım yok.', tasks: [] };
}
