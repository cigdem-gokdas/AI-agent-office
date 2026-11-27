# Mobil uygulama güvenlik kontrolleri

Bir mobil (veya web) uygulama yazıldıktan sonra kodda hangi güvenlik kısımlarına bakıldığını gösteren küçük, salt okunur bir kontrol aracı. Kurallar [`mobilecheck/rules.go`](../mobilecheck/rules.go) dosyasında, tarayıcı [`mobilecheck/scan.go`](../mobilecheck/scan.go) dosyasında, testler [`mobilecheck/mobilecheck_test.go`](../mobilecheck/mobilecheck_test.go) dosyasında.

## Çalıştırma

```sh
go run ./cmd/mobile-check yol/uygulama-klasoru
go test ./mobilecheck/
```

Çıktı JSON rapordur: tanınan proje türleri, okunan dosya sayısı ve bulgular (dosya + satır + kural). Eşleşen değerin kendisi (ör. bir anahtar) asla yazdırılmaz. Orta veya yüksek bir bulgu varsa çıkış kodu `1` olur, yani CI'da "engelle" diye kullanılabilir.

## Neye bakıyor

### Platform ve ağ ayarları (orta)

| Kural | Ne arar | Neden |
|---|---|---|
| `android_debug_enabled` | `android:debuggable="true"` | Yayın sürümünde debug açık kalmamalı |
| `android_cleartext_enabled` | `android:usesCleartextTraffic="true"` | Şifresiz HTTP trafiğine izin verir |
| `ios_arbitrary_network_loads` | Info.plist'te `NSAllowsArbitraryLoads` = true | iOS ATS korumasını kapatır |
| `tls_certificate_verification_disabled` | Go `InsecureSkipVerify: true`, Dart `badCertificateCallback => true` | Sertifika doğrulaması kapalı, araya girme saldırısına açık |
| `dynamic_eval_candidate` | `eval(` | Dışarıdan gelen metni kod olarak çalıştırabilir |
| `cors_wildcard_candidate` | `Access-Control-Allow-Origin: *` | Her sitenin API'ye erişmesine izin verir |
| `debug_configuration_candidate` | `"debug": true` | Üretimde debug modu |

### Koda gömülü sırlar (yüksek)

| Kural | Ne arar |
|---|---|
| `private_key_marker` | `BEGIN ... PRIVATE KEY` blokları |
| `provider_token_pattern` | Anthropic, OpenAI, GitHub ve AWS anahtar biçimleri |
| `literal_secret_assignment` | Koda yazılmış `api_key`, `access_token`, `client_secret`, `password` değerleri |

### Hassas Android izinleri (inceleme)

`AndroidManifest.xml` içinde mikrofon (`RECORD_AUDIO`), hassas konum (`ACCESS_FINE_LOCATION`), rehber (`READ_CONTACTS`), tüm uygulamaları listeleme (`QUERY_ALL_PACKAGES`) ve APK yükleme (`REQUEST_INSTALL_PACKAGES`) izinleri "neden gerekli, kullanıcıdan izin isteniyor mu?" diye işaretlenir. Bu tek başına açık sayılmaz.

### Proje türü

`pubspec.yaml` → Flutter, `AndroidManifest.xml` → Android, `Info.plist` → iOS, `package.json` / `.html` → web, `go.mod` → Go, `project.godot` / `ProjectSettings.asset` → oyun.

`.git`, `node_modules`, `build`, `.dart_tool`, `Pods`, `.gradle`, `dist` klasörleri, sembolik bağlantılar ve 1 MiB'tan büyük dosyalar atlanır.

## Neye bakmıyor

Bu bir metin kalıbı denetimidir, güvenlik sertifikası değildir:

- Bağımlılıklardaki bilinen açıklar (CVE) taranmaz; bunun için `govulncheck`, `npm audit`, `dart pub outdated` gibi araçlar ayrıca çalıştırılmalı.
- OWASP MASVS'in tamamı uygulanmaz; güvensiz yerel depolama, sertifika sabitleme, root/jailbreak tespiti, kod gizleme kapsam dışı.
- Uygulama çalıştırılmaz; dinamik test, sızma testi, veri akışı ve iş mantığı hataları incelenmez.
- Yanlış pozitif olabilir; her bulgu bir insan tarafından bağlamıyla değerlendirilmeli.
