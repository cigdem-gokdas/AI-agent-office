# AI Agent Office / Fairy Headquarters 🧚

**Yapay zekâ ekibimi bir peri ofisi olarak hayal ettim: alacakaranlık atölyesi, on oda, on peri.** Bu depo o ofisin herkese açık, sentetik verili arayüz demosu.

Matematik öğrencisiyim; yazılım geliştirmeyi ve yapay zekâyla denemeler yapmayı seviyorum. Derslerimi, projelerimi ve fikirlerimi toparlamak için tek asistan yerine küçük bir ekip kurmak istedim. Bu, hem kişisel bir araç hem de öğrenme projem.

## Ekiple tanışın

Bunlar özel yerel sistemde tanımladığım roller; hepsi çalışan birer yapay zekâ uzmanı değil.

| Ajan | Görevi |
| --- | --- |
| Cigdem | Koordinasyon ve görev yönlendirme |
| Scholar | Matematik, ders notları ve sınav hazırlığı |
| Radar | Araştırma ve kaynak kontrolü |
| Builder | Yazılım geliştirme ve test |
| Creator | İçerik planlama ve medya üretimi |
| Career | CV, portfolyo ve kariyer çalışmaları |
| Bekci | Güvenlik denetimi ve bağımsız inceleme |
| Kapanis | Gün sonu değerlendirmesi ve planlama |
| Depocu | Dosya düzeni ve depolama incelemesi |
| Postaci | Önemli e-postaları ve yapılacakları ayıklama |

Özel mimaride **13 yardımcı profil** (Builder: 4, Creator: 5, Bekci: 4) ve gerektiğinde yüklenen **11 skill tanımı** var. Rol sorumluluğu, yardımcı alt işi, skill yaklaşımı tanımlar; araç işlemi yapan koddur. Profil veya skill, çalışan süreç ya da hesap erişimi demek değil.

## Neler yeni

- **Alacakaranlık atölyesi tasarım sistemi.** Mürekkep-erik gecesi, fener altını ve parşömen renkleri; tek bir `tokens.css` içinde. En küçük yazı 12 px, her etkileşimli öğede görünür odak halkası ve `prefers-reduced-motion` desteği.
- **2D dünya.** Sabit en-boy oranlı (1600×1000), kenar boşluklu sahne; tıklanabilir alanlar yüzde olarak tanımlı, bu yüzden her ekran boyutunda hizalı kalır. Perilerin nefes alma ve kanat çırpma animasyonu, durum halesi, SVG yardımcı sprite'ları ve üzerine gelince açılan bilgi kartı var.
- **Üst bar.** 2D | 3D geçişi, "bugün" şeridi ve ⓘ açıklama kutusu. 3D sahne eskisi gibi duruyor; tercih tarayıcıda saklanıyor.
- **Ajan kartı.** *Kim?* / *Bugün* / *Hızlı görev* bölümleri ve "Sohbet et" düğmesi. Sentetik verilerle çalışır; bilinmeyen değerler sıfır değil, "bilinmiyor" olarak görünür.
- **Sohbet arayüzü (demo).** Mesaj akışı, ajan seçici, durumlar ve güvenli bir Markdown çizici (`SafeMarkdown`: ham HTML, bağlantı ve görsel çizilmez). Arkada hiçbir şey yok; cevap sabit bir demo metni: *"Bu public demo; gerçek ajan bağlantısı yok."*

## Neden peri ofisi?

Klasik panel yerine küçük bir dünya istedim: on oda, farklı periler, orman atmosferi, kanat/süzülme animasyonları, kamera ve oda yakınlaşması, inceleme paneli ve grafik ayarları.

Çalışma animasyonu yalnızca doğrulanmış yürütme için tasarlandı. Tavşanlar yardımcıları temsil eder; public katalogda yardımcı tanımlı olmadığından görünmezler. **Public sürüm ajan çalıştırmaz; görev veya token kullanımı uydurmaz.**

## Bu depoda ne var / ne yok

**Var:** React + TypeScript arayüzü (2D ve 3D dünya, üst bar, ajan kartı, sohbet arayüzü), sentetik oda kataloğu, genel Go/frontend bileşenleri, sentetik testler ve incelenmiş asset'ler ([ui/ASSETS.json](ui/ASSETS.json)).

**Yok:**
- Çalışan ajan, model bağlantısı, hesap veya e-posta/takvim/not bağlantısı. Bu bir **public demo**.
- Özel motor, ajan talimatları, skill'ler, hafıza, günlük, görev/takvim kayıtları ve yapılandırma. Bunlar yerelde kalıyor; **tam backend burada yok.**
- Anahtar, token veya oturum bilgisi.

Özel projede yerel görev kaydı, yönlendirme ve deterministik denetimler var; tam uzman yürütmesi hâlâ geliştirme aşamasında.

## Çalıştırma

Node.js **22.12+** ve npm gerekiyor. Go bileşenlerini test etmek için ayrıca **Go 1.25+** kullanıyorum.

```sh
git clone https://github.com/cigdem-gokdas/AI-agent-office.git
cd AI-agent-office
npm ci --ignore-scripts
npm run dev
```

Tarayıcı: **http://127.0.0.1:5175**. GitHub Pages yayını yok; bu komut özel ajanları başlatmaz.

```sh
npm run build:ui       # Arayüz derlemesi
npm run preview:ui     # Derlemeyi 127.0.0.1:4175'te önizle
npm test               # Frontend, arayüz ve güvenlik testleri
npm run typecheck:ui   # TypeScript kontrolü
go test ./...          # Genel Go bileşenleri
python3 scripts/check-release.py   # Yayın envanteri ve gizlilik kontrolü
```

## Güvenlik ve gizlilik

Kimse bu depodan benim Claude'umu veya hesaplarımı kullanamaz; çünkü bunun için gereken hiçbir şey yok: kimlik bilgisi, anahtar, token veya eşleşme dosyası yok; Claude/model, MCP ya da köprü entegrasyon kodu yok. Yeni arayüzdeki sohbet bileşeni yalnızca bir `onSend` fonksiyonu alır ve varsayılan olarak sabit demo cevabı döndürür; ajan kartının görev ve sohbet düğmeleri de yalnızca demo geri çağrılarıdır. Arayüz ağ isteği yapmaz, CDN'den kaynak çekmez; her şey yerelde, `127.0.0.1` üzerinde çalışır.

`frontend/` ve `transport/` altındaki eski, genel yerel-oturum bileşenleri (taşıma ve istemci taslağı) bu demo tarafından kullanılmaz; karşılarında bir backend olmadan hiçbir şey yapmazlar.

Ajanların bilgisayarımda serbestçe dolaşmasını istemiyorum: elle başlatma, yerel kayıtlar, sınırlı izinler ve ayrı onay/uygulama durumları kullanıyorum. Testler güvenlik garantisi veya sertifika değil. Yayın sınırları: [EXCLUSIONS.md](EXCLUSIONS.md), inceleme notları: [PUBLIC_REVIEW.md](PUBLIC_REVIEW.md).

## Teknoloji

React 19, TypeScript, Vite, Tailwind CSS, Zustand, Motion, Three.js / React Three Fiber (3D sahne), Vitest; genel bileşenler için Go. Özel altyapı da Go ile yazılı ama burada yayınlanmıyor.

## Lisans

Henüz kaynak lisansı seçmedim; public olmak otomatik açık kaynak lisansı sağlamaz. Üçüncü taraf asset'ler kendi lisanslarıyla ([ui/ASSETS.json](ui/ASSETS.json)) gelir.
