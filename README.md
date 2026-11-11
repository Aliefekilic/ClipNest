# ClipNest 🪹

> **Dijital Hafızanız, Tek Bir Yerde.**  
> Kod parçacıklarını, bağlantıları, notları, ekran görüntülerini ve PDF belgelerini tek yerde saklayan; içeriklerin içinde arama yapabilen yerel Windows masaüstü uygulaması.

---

## ✨ Özellikler

- 📋 **Otomatik Pano İzleme** — Kopyaladığınız her şey otomatik kaydedilir (metin, kod, link, resim)
- 🔍 **Tam Metin Arama** — Türkçe karakter desteğiyle tüm içeriklerinizde arama
- ⌨️ **Komut Paleti** — `Ctrl+P` ile Spotlight/Raycast tarzı hızlı erişim
- 🎨 **Söz Dizimi Renklendirme** — Kod parçacıkları otomatik renklendirilir
- 📝 **Markdown Görüntüleyici** — Başlıklar, listeler, kalın/italik, checkbox desteği
- 🔗 **Link Önizleme Kartları** — URL'lerin başlık, açıklama ve favicon bilgileri
- 🔒 **PIN Kilidi** — Hassas içeriklerinizi 4-6 haneli PIN ile koruyun
- 🖥️ **Sistem Tepsisi** — Arka planda çalışır, pencere kapatıldığında tepsiye küçülür
- ⭐ **Favoriler & Etiketler** — İçeriklerinizi favorileyip etiketlerle düzenleyin
- 🗑️ **Çöp Kutusu** — Silinen öğeler geri alınabilir
- 🚀 **Windows ile Otomatik Başlatma** — Ayarlardan açılışta otomatik başlatma
- ⚡ **Klavye Navigasyonu** — Ok tuşları, Enter, F (favori), Delete (sil), C (kopyala)

---

## 🚀 Teknolojiler ve Mimari

| Katman | Teknoloji |
|--------|-----------|
| **Arayüz** | React 19 + TypeScript + Tailwind CSS v4 + Lucide Icons |
| **Masaüstü** | Electron (contextIsolation: true, nodeIntegration: false) |
| **Veritabanı** | SQLite (sql.js) — `%APPDATA%/ClipNestData/clipnest.sqlite` |
| **Paketleme** | electron-builder (Windows x64) |

---

## 📂 Proje Yapısı

```
ClipNest/
├── package.json
├── electron-builder.yml
├── tsconfig.json
├── vite.config.mts
├── src/
│   ├── main/                  # Electron Ana Süreç
│   │   ├── main.ts            # Pencere yönetimi, System Tray, kısayollar
│   │   ├── database.ts        # SQLite şeması, FTS, Türkçe normalizasyon
│   │   ├── ipc/               # Güvenli IPC dinleyicileri
│   │   └── services/          # Pano izleyici, URL meta servisi, dosya yönetimi
│   ├── preload/
│   │   └── index.ts           # Güvenli contextBridge API köprüsü
│   └── renderer/              # React Arayüz
│       ├── App.tsx            # Ana uygulama akışı ve durum yönetimi
│       ├── components/        # Header, ItemCard, Modallar, CodeViewer, MarkdownViewer
│       ├── services/          # API köprü adaptörü
│       ├── types/             # TypeScript tip tanımları
│       └── index.css          # Tailwind stilleri ve özel tema
├── public/                    # Statik dosyalar ve ikon
└── tests/                     # Test dosyaları
```

---

## ⚡ Kurulum ve Geliştirme

### Gereksinimler
- Node.js 18+
- npm

### Geliştirme Modunda Çalıştırma
```bash
npm install
npm run dev
```

### Derleme (Build)
```bash
npm run build
```

### Windows Paketleme
```bash
npx electron-builder --win --dir
```

---

## ⌨️ Klavye Kısayolları

| Kısayol | Görev |
|---------|-------|
| `Ctrl + P` | Komut paleti |
| `Ctrl + K` | Arama çubuğuna odaklanma |
| `Ctrl + Shift + S` | Hızlı kayıt penceresi |
| `↑` / `↓` | Kartlar arasında gezinme |
| `Enter` | Seçili kartı açma |
| `F` | Favori ekle/çıkar |
| `Delete` | Çöp kutusuna taşı |
| `C` | Panoya kopyala |
| `Esc` | Açık modalı kapatma |

---

## 📸 Ekran Görüntüleri

*Yakında eklenecek...*

---

## 📄 Lisans

MIT License

---

**ClipNest** — Dijital hafızanızı düzenleyin, arayın, koruyun. 🪹
