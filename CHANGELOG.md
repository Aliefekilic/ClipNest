# Sürüm Notları (Changelog) 🚀

## [1.0.0] - 2026-11-10

### ✨ Eklenen Özellikler
- **Masaüstü Kabuğu:** Electron tabanlı, Windows 10 ve 11 ile tam uyumlu masaüstü uygulaması.
- **5 Temel İçerik Türü:** Görsel/Ekran Görüntüsü, Kod Parçacığı, Bağlantı (URL), Not (Markdown) ve PDF belgesi desteği.
- **Pano (Clipboard) Entegrasyonu:** `Ctrl + V` ve *"Panodan Yapıştır"* butonu ile ekran alıntılarını ve metinleri anında içeri aktarma.
- **Yerel OCR Motoru:** Tesseract tabanlı görsel metin tanıma; görseldeki yazıları kopyalayabilme ve aramalarda indeksleme.
- **Türkçe Karakter Uyumlu Arama:** `Ctrl + K` hızlı arama çubuğu; büyük/küçük harf ve Türkçe karakter toleranslı tam metin arama.
- **Koleksiyonlar & Etiketler:** Renkli koleksiyon grupları ve çoklu etiket yönetimi.
- **Yerel SQLite Veritabanı:** Kullanıcı veri klasöründe izole, güvenli ve çevrimdışı veri saklama.
- **Yedekleme ve Geri Yükleme:** Tek tıkla JSON dışa aktarma ve içe aktarma aracı.
- **Windows Kurulum Dosyası (NSIS):** Otomatik masaüstü kısayolu oluşturan Windows kurulum sihirbazı (`ClipNest Setup 1.0.0.exe`).

### 🐛 Düzeltmeler ve İyileştirmeler
- **ES Module __dirname Hatası Çözüldü:** Node.js ESM derlemesinde tesseract.js bağımlılığından kaynaklanan `ReferenceError: __dirname is not defined` hatası `import.meta.dirname` tanımı ile kalıcı olarak giderildi.
- **Chromium Dosya Yolu Güvenliği (`file://`) Çözüldü:** Yerel görsellerin yüklenmesini engelleyen güvenlik kısıtlaması, güvenli IPC dataUrl köprüsü ile aşıldı.
- **Tasarım Sadeleştirmesi:** Yapay zeka klişesi neon renkler, abartılı parlamalar ve mor gradyanlar kaldırılarak Linear/Obsidian standartlarında mat, profesyonel bir koyu masaüstü temasına geçildi.

