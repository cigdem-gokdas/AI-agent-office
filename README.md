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

## Görseller

**3D genel bakış:** dev bir ağacın dallarına kurulmuş on ağaç ev odası.

![3D genel bakış](docs/images/3d-overview.webp)

| Library odası | Gallery odası (topuzlu peri) | Studio odası |
| --- | --- | --- |
| ![Library](docs/images/3d-room-library.webp) | ![Gallery](docs/images/3d-room-gallery.webp) | ![Studio](docs/images/3d-room-studio.webp) |

**Çalışırken:** peri masasından kalkıp kanat çırparak süzülüyor, yardımcı tavşanlar uyanıp işe koyuluyor.

![Workshop odasında çalışan peri ve tavşanlar](docs/images/3d-working-workshop.webp)

| 3D: dört peri çalışıyor | 2D: çalışan periler |
| --- | --- |
| ![3D çalışma](docs/images/3d-working-overview.webp) | ![2D çalışma](docs/images/2d-working.webp) |

> Public demo hiçbir ajanı çalıştırmaz; bu üç görsel için tarayıcıda geçici, sentetik bir test verisi kullanıldı.

**2D dünya:** aynı periler, aynı renkler; WebGL olmadan.

![2D dünya](docs/images/2d-world.webp)

![2D dünya ve ajan kartı](docs/images/2d-agent-card.webp)

> Görseller bu depodaki public demo derlemesinden alındı; içlerinde sentetik veri var, gerçek görev veya kişisel bilgi yok.

## Neler yeni

- **Chibi periler (3D).** Her peri kodla, harici model dosyası olmadan çiziliyor: büyük kafa, elle boyanmış gibi yüz (parlak iri gözler, allık, çiller, gülümseme, göz kırpma), sivri kulaklar, yaprak tokalı saçlar, yaprak yapraklı etek ve pırıltılar, suluboya renk geçişli yusufçuk kanatları ve yıldızlı asa. On perinin her birinin kendi saç modeli (topuz, örgü, at kuyruğu, kâkül, dalgalı…), renk paleti ve küçük tacı (güneş, çiçek, yıldız, ay, defne…) var.
- **Ağaç ev odaları.** Dallı yuvarlak pencereler, desenli yuvarlak halılar, duvardan sarkan mor salkım çiçekleri, minderli çay köşesi, parlayan mantar lambalar ve çiçek kümeleri. Her odanın süslemesi birkaç çizim çağrısında birleştiriliyor; ek ışık kullanılmıyor.
- **2D ve 3D aynı ekip.** 2D dünyadaki periler ve ajan kartındaki portre, 3D perinin vektör ikizi: aynı palet, saç modeli ve taç.
- **Kamera düzeltmesi.** Bir odaya tıklayınca oda, açılan panelin arkasında kalmıyor; görünür alanın ortasına geliyor.
- **Alacakaranlık atölyesi tasarım sistemi.** Mürekkep-erik gecesi, fener altını ve parşömen renkleri `tokens.css` içinde. En küçük yazı 12 px, görünür odak halkası ve `prefers-reduced-motion` desteği var.
- **Ajan kartı ve sohbet (demo).** *Kim?* / *Bugün* / *Hızlı görev* bölümleri ve "Sohbet et" düğmesi. Sohbetin arkasında hiçbir şey yok; cevap sabit bir demo metni.

## Neden hem 2D hem 3D?

İki mod aynı veriyi gösteriyor; aralarında üst bardaki **2D | 3D** düğmesiyle geçiliyor ve tercih tarayıcıda saklanıyor.

- **2D (varsayılan): daha az RAM, daha çok kullanışlılık.** WebGL, 3D modeller, gölge haritaları veya post-processing yüklenmiyor; yalnızca bir arka plan görseli ve SVG periler var. Bu yüzden eski bilgisayarlarda, pil modunda ya da arka planda açık dururken bile hafif çalışır. Odalar sabit bir ızgarada, tek bakışta okunur; tıklamak, klavyeyle gezinmek ve ekran okuyucuyla kullanmak daha kolaydır. Günlük kullanım için bu modu seçiyorum.
- **3D: atmosfer ve keşif.** Odaları döndürerek, yakınlaşarak gezmek, perilerin çalışırken süzülüp kanat çırpmasını görmek için. Daha fazla bellek ve GPU kullanır; grafik kalitesi (düşük / dengeli / yüksek) ayarlardan değiştirilebilir. 3D sahne ayrı bir parça olarak tembel yükleniyor, yani 2D'de hiç indirilmiyor.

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

Tarayıcıda **http://127.0.0.1:5175** adresini açın. Sayfa 2D modda açılır; üst bardaki **3D** düğmesiyle ağaç evlere geçebilirsiniz. Bir odaya veya periye tıklayınca oda seçilir; altında çıkan **Kartı aç** düğmesiyle ajan kartını açabilirsiniz. 3D'de fareyle sürükleyerek odayı döndürebilir, tekerlekle yakınlaşabilirsiniz. **Esc** genel bakışa döner.

GitHub Pages yayını yok; bu komut özel ajanları başlatmaz ve internete bağlanmaz. Her şey sentetik demo verisiyle, bilgisayarınızda çalışır.

```sh
npm run build:ui       # Arayüz derlemesi
npm run preview:ui     # Derlemeyi 127.0.0.1:4175'te önizle
npm test               # Frontend, arayüz ve güvenlik testleri
npm run typecheck:ui   # TypeScript kontrolü
go test ./...          # Genel Go bileşenleri
go run ./cmd/mobile-check yol/uygulama   # Mobil uygulama güvenlik kontrolü
python3 scripts/check-release.py   # Yayın envanteri ve gizlilik kontrolü
```

## Güvenlik ve gizlilik

Kimse bu depodan benim Claude'umu veya hesaplarımı kullanamaz; çünkü bunun için gereken hiçbir şey yok: kimlik bilgisi, anahtar, token veya eşleşme dosyası yok; Claude/model, MCP ya da köprü entegrasyon kodu yok. Yeni arayüzdeki sohbet bileşeni yalnızca bir `onSend` fonksiyonu alır ve varsayılan olarak sabit demo cevabı döndürür; ajan kartının görev ve sohbet düğmeleri de yalnızca demo geri çağrılarıdır. Arayüz ağ isteği yapmaz, CDN'den kaynak çekmez; her şey yerelde, `127.0.0.1` üzerinde çalışır.

`frontend/` ve `transport/` altındaki eski, genel yerel-oturum bileşenleri (taşıma ve istemci taslağı) bu demo tarafından kullanılmaz; karşılarında bir backend olmadan hiçbir şey yapmazlar.

Ajanların bilgisayarımda serbestçe dolaşmasını istemiyorum: elle başlatma, yerel kayıtlar, sınırlı izinler ve ayrı onay/uygulama durumları kullanıyorum. Testler güvenlik garantisi veya sertifika değil. Yayın sınırları: [EXCLUSIONS.md](EXCLUSIONS.md), inceleme notları: [PUBLIC_REVIEW.md](PUBLIC_REVIEW.md).

## Mobil uygulama güvenlik kontrolleri

Bir mobil (Flutter/Android/iOS) veya web uygulaması yazıldıktan sonra koda hangi güvenlik açılarından bakıldığını [mobilecheck/](mobilecheck/) gösterir: debug ve şifresiz HTTP ayarları, iOS ATS istisnaları, kapatılmış sertifika doğrulaması, `eval`, joker CORS, koda gömülü anahtar/token/şifreler ve hassas Android izinleri. Ne kontrol edildiği ve neyin kapsam dışında kaldığı: [docs/MOBILE_SECURITY_CHECKS.md](docs/MOBILE_SECURITY_CHECKS.md).

## Teknoloji

React 19, TypeScript, Vite, Tailwind CSS, Zustand, Motion, Three.js / React Three Fiber / postprocessing (3D sahne ve hafif bloom), Vitest; genel bileşenler için Go. Özel altyapı da Go ile yazılı ama burada yayınlanmıyor.

## Lisans

Henüz kaynak lisansı seçmedim; public olmak otomatik açık kaynak lisansı sağlamaz. Üçüncü taraf asset'ler kendi lisanslarıyla ([ui/ASSETS.json](ui/ASSETS.json)) gelir.
