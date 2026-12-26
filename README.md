<picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="art/hero-mobile-dark.svg">
    <source media="(max-width: 600px)" srcset="art/hero-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="art/hero-dark.svg">
    <img src="art/hero-light.svg" width="860" alt="AI Agent Office. Yapay zekâ ekibimi bir peri ofisi olarak hayal ettim: on oda, on peri. 2D ve 3D arayüz demosu. Asasını kaldıran kanatlı bir peri.">
</picture>

# AI Agent Office

Derslerimi, projelerimi ve fikirlerimi toparlayan yapay zekâ ekibim için tasarladığım ofisin arayüzü. Sıradan bir panel yerine gezilebilen küçük bir dünya: her ajanın bir odası, bir perisi ve bir kartı var.

Bu depo **herkese açık demo**. Sentetik veriyle çalışır, hiçbir ajanı başlatmaz ve internete bağlanmaz. Ajanları yöneten asıl sistem bilgisayarımda, burada değil.

<img src="docs/images/3d-overview.webp" width="860" alt="3D genel bakış: dev bir ağacın dallarına kurulmuş on ağaç ev odası">

## Neler var?

<img src="docs/images/2d-world.webp" width="424" alt="2D dünya: sabit bir ızgarada on oda ve on peri"> <img src="docs/images/2d-agent-card.webp" width="424" alt="Gallery perisinin ajan kartı; canlı veri olmadığı için sayılar bilinmiyor yazıyor">
<img src="docs/images/3d-room-library.webp" width="424" alt="Library odası: kitaplıklar, kara tahta ve masasındaki peri"> <img src="docs/images/3d-working-workshop.webp" width="424" alt="Workshop odasında çalışan peri ve yardımcı tavşanlar, sentetik test verisiyle">

| | 2D (varsayılan) | 3D |
|---|---|---|
| Ne için? | günlük kullanım | gezmek ve keşfetmek |
| Nasıl çizilir? | bir arka plan ve SVG periler | Three.js sahnesi, kodla çizilen periler |
| Yük | hafif, WebGL gerekmez | daha çok bellek ve GPU; kalite ayarlanır |
| Ne zaman yüklenir? | açılışta | yalnızca 3D'ye geçince |

## Çalıştır

Node.js 22.12 veya üstü gerekir.

```bash
git clone https://github.com/cigdem-gokdas/AI-agent-office.git
cd AI-agent-office
npm ci --ignore-scripts
npm run dev
```

Sonra tarayıcıda <http://127.0.0.1:5175> adresini aç.

| Yapmak istediğin | Nasıl? |
|---|---|
| 2D ile 3D arasında geçmek | üst bardaki **2D / 3D** düğmesi |
| Bir odayı seçmek | odaya veya periye tıkla |
| Ajan kartını açmak | seçili odanın altındaki **Kartı aç** |
| 3D'de dönmek ve yakınlaşmak | sürükle, tekerleği çevir |
| Genel görünüme dönmek | **Esc** |

## Ekip

Bunlar özel sistemimde tanımladığım roller. Hepsi henüz çalışan birer uzman değil; o taraf hâlâ gelişiyor.

| Ajan | Görevi |
|---|---|
| Cigdem | koordinasyon ve görev yönlendirme |
| Scholar | matematik, ders notları, sınav hazırlığı |
| Radar | araştırma ve kaynak kontrolü |
| Builder | yazılım geliştirme ve test |
| Creator | içerik planlama ve medya üretimi |
| Career | CV, portfolyo ve kariyer |
| Bekci | güvenlik denetimi ve bağımsız inceleme |
| Kapanis | gün sonu değerlendirmesi ve planlama |
| Depocu | dosya düzeni ve depolama |
| Postaci | önemli e-postaları ve yapılacakları ayıklama |

## Nasıl çalışır?

<picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="art/akis-mobile-dark.svg">
    <source media="(max-width: 600px)" srcset="art/akis-mobile-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="art/akis-dark.svg">
    <img src="art/akis-light.svg" width="860" alt="Akış: sentetik oda kataloğu durumu besler. Aynı durum 2D dünyada SVG perilerle, istenince yüklenen 3D dünyada Three.js ile çizilir. İkisinden de ajan kartına, oradan sabit demo cevabı veren sohbete geçilir.">
</picture>

- **İki dünya, tek veri.** 2D ve 3D aynı kataloğu ve aynı peri paletlerini kullanır.
- **Uydurma sayı yok.** Canlı veri olmadığında kart "bilinmiyor" yazar.
- **Periler modelsiz.** 3D perilerin gövdesi, saçı, tacı ve kanatları kodla kurulur.
- **Erişilebilirlik.** En küçük yazı 12 px, klavye odağı görünür, hareketi azaltma ayarına uyulur.

## Teknolojiler

| Bölüm | Teknoloji | Burada ne yapıyor? |
|---|---|---|
| Arayüz | React 19, TypeScript, Vite | uygulamanın kendisi ve derlemesi |
| Görünüm | Tailwind CSS, Motion | stil ve geçişler |
| 3D sahne | Three.js, React Three Fiber, postprocessing | ağaç evler, periler, ışık |
| Durum | Zustand | seçili oda, 2D/3D tercihi, sohbet |
| Güvenlik araçları | Go | mobil kod taraması ve yalnızca okuyan istemci |
| Test | Vitest, `go test` | arayüz, güvenlik başlıkları, tarama kuralları |

| Klasör | İçinde ne var? |
|---|---|
| `ui/` | 2D ve 3D arayüz, testleri ve görselleri |
| `mobilecheck/`, `cmd/` | [mobil uygulama güvenlik kontrolü](docs/MOBILE_SECURITY_CHECKS.md) |
| `frontend/`, `transport/`, `outbound/` | genel bileşenler; demo bunları kullanmaz |
| `scripts/` | yayın öncesi envanter ve gizlilik kontrolü |

## Geliştir

```bash
npm test
npm run typecheck:ui
npm run build:ui
go test ./...
python3 scripts/check-release.py
```

Go testleri için Go 1.25 veya üstü gerekir. Bir mobil projeyi taramak için: `go run ./cmd/mobile-check yol/uygulama`

## Bu depoda ne yok?

Ajan talimatları, skill'ler, hafıza, hesap bağlantıları, anahtarlar ve kişisel veriler yok. Sohbet kutusu sabit bir demo cevabı verir. Yayın sınırları [EXCLUSIONS.md](EXCLUSIONS.md), inceleme notları [PUBLIC_REVIEW.md](PUBLIC_REVIEW.md) dosyasında. Testler ve desen taramaları güvenlik garantisi değildir.

## Lisans

Kaynak kodun henüz bir lisansı yok; kullanmak istersen önce bana sor. Mobilya ve doğa modelleri Kenney'den, ortam ışığı Poly Haven'dan, ikisi de CC0. Ayrıntı: [ui/ASSETS.json](ui/ASSETS.json).
