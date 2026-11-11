# ClipNest — Kullanım Kılavuzu 📖

ClipNest, bilgisayarınızdaki tüm dijital materyalleri (ekran görüntüleri, kod parçaları, bağlantılar, notlar ve PDF belgeleri) tek bir merkezde toplayan, %100 yerel ve çevrimdışı çalışan bir Windows masaüstü uygulamasıdır.

---

## 📥 1. Kurulum ve Başlatma

İki farklı şekilde kullanabilirsiniz:
1. **Windows Kurulum Dosyası (Önerilen):**
   - `release/ClipNest Setup 1.0.0.exe` dosyasına çift tıklayarak kurulum sihirbazını başlatın. Masaüstünüze ve Başlat menünüze otomatik kısayol oluşturulacaktır.
2. **Taşınabilir (Portable) Sürüm:**
   - `release/win-unpacked/ClipNest.exe` dosyasını doğrudan çalıştırabilirsiniz.

---

## 🎯 2. Temel Kullanım

### Hızlı Kayıt (Ctrl + Shift + S)
- Uygulama açıkken veya arka plandayken `Ctrl + Shift + S` tuşlarına basarak hızlı kayıt penceresini açın.
- Üstteki 5 içerik türünden birini seçin:
  - **Görsel:** Ekran görüntüsü veya resim yükleyin. Sürükle-bırak veya `Ctrl+V` ile yapıştırabilirsiniz.
  - **Kod Parçası:** Yazılım dilini (JS, TS, Python, HTML, CSS vb.) seçip kodunuzu yapıştırın.
  - **Bağlantı:** Kaydetmek istediğiniz web adresini ve varsa kısa notunuzu girin.
  - **Not:** Hızlı notlarınızı, fikirlerinizi veya markdown metinlerinizi kaydedin.
  - **PDF:** PDF belgesi ekleyin.

### Panodan Yapıştırma
- Windows Ekran Alıntısı Aracı (`Win + Shift + S`) ile bir ekran görüntüsü aldığınızda veya bir metin kopyaladığınızda, ClipNest'te **"Panodan Yapıştır"** butonuna basmanız veya modal içinde `Ctrl + V` yapmanız yeterlidir. Görsel ve metin otomatik algılanır.

---

## 🔍 3. OCR (Görselden Metin Okuma) ve Türkçe Arama

- **Otomatik OCR:** Eklenen tüm görseller arka planda yerel Tesseract OCR motoru ile taranır. Görselin içindeki yazılar otomatik olarak veritabanına indekslenir.
- **Hızlı Arama (`Ctrl + K`):** Arama çubuğuna yazdığınız herhangi bir kelime; başlıklar, not içerikleri, kodlar, web adresleri, etiketler ve **görsellerin içindeki OCR metinlerinde** eşzamanlı olarak aranır.
- **Türkçe Karakter Desteği:** Arama motoru `İ/i`, `ı/I`, `ş/s`, `ç/c`, `ğ/g`, `ü/u`, `ö/o` karakter farklarını otomatik tolere eder.

---

## 🗂️ 4. Koleksiyonlar ve Etiketler

- **Koleksiyonlar:** Sol menüdeki `+` butonuna basarak projeleriniz için özel koleksiyonlar (örn. *Frontend Projeleri*, *İlham Kaynakları*) oluşturabilirsiniz.
- **Etiketler:** Kayıtlarınıza virgülle etiket ekleyebilir (`tasarım, react, api`), sol menüden tek tıkla filtreleyebilirsiniz.

---

## 💾 5. Veri Güvenliği ve Yedekleme

- **%100 Yerel Depolama:** Verileriniz asla harici bir bulut sunucusuna gönderilmez. SQLite veritabanınız ve dosyalarınız `%APPDATA%/ClipNestData/` dizininde saklanır.
- **Yedek Dışa Aktarma:** Sol alttaki **"Ayarlar & Yedek"** menüsünden tek tıkla tüm arşivi JSON olarak dışa aktarabilir veya başka bir bilgisayara taşıyabilirsiniz.

---

## ⌨️ Kısayol Tuşları

| Kısayol | Fonksiyon |
|---|---|
| `Ctrl + K` | Hızlı arama çubuğuna odaklan |
| `Ctrl + Shift + S` | Yeni kayıt ekleme penceresini aç |
| `Ctrl + V` | Pano içeriğini (resim veya metin) forma yapıştır |
| `Esc` | Açık olan pencereyi veya önizlemeyi kapat |

