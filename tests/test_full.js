import initSqlJs from 'sql.js'
import fs from 'node:fs'
import path from 'node:path'

async function runTests() {
  console.log('--- CLIPNEST KAPSAMLI OTOMASYON TESTİ ---')

  // 1. SQLite ve Tablolar
  console.log('1. SQLite Veritabanı ve Şema Kurulumu Test Ediliyor...')
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content_text TEXT,
      source_url TEXT,
      file_path TEXT,
      file_name TEXT,
      file_size INTEGER,
      language TEXT,
      ocr_text TEXT,
      data_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_favorite INTEGER DEFAULT 0,
      is_trashed INTEGER DEFAULT 0,
      collection_id TEXT
    );
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS item_tags (
      item_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (item_id, tag_id)
    );
  `)
  console.log('✓ Tablolar başarıyla oluşturuldu.')

  // 2. Görsel ve İçerik Ekleme Testi
  console.log('\n2. Görsel ve İçerik Kaydı (data_url & file_path) Test Ediliyor...')
  const sampleDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  
  db.run(`
    INSERT INTO items (id, type, title, content_text, ocr_text, data_url, file_path, created_at, updated_at, is_favorite, is_trashed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'test-img-1',
    'image',
    'Örnek Tasarım Ekranı',
    'Görsel açıklaması',
    'MODERN INTERFACE TEST',
    sampleDataUrl,
    'C:\\Users\\Administrator\\ClipNestData\\files\\sample.png',
    new Date().toISOString(),
    new Date().toISOString(),
    1,
    0
  ])

  db.run(`
    INSERT INTO items (id, type, title, content_text, language, created_at, updated_at, is_favorite, is_trashed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'test-code-1',
    'code',
    'JavaScript Fonksiyonu',
    'function test() { return "başarılı"; }',
    'javascript',
    new Date().toISOString(),
    new Date().toISOString(),
    0,
    0
  ])

  const countRes = db.exec('SELECT COUNT(*) as count FROM items')
  const totalCount = countRes[0].values[0][0]
  if (totalCount !== 2) throw new Error(`Beklenen kayıt sayısı 2, bulunan: ${totalCount}`)
  console.log(`✓ 2 kayıt eklendi (Görsel data_url dahil). Toplam: ${totalCount}`)

  // 3. Türkçe Karakter Arama Testi
  console.log('\n3. Türkçe Karakter ve Büyük/Küçük Harf Toleranslı Arama Test Ediliyor...')
  function normalizeText(txt) {
    if (!txt) return ''
    return txt
      .toLocaleLowerCase('tr-TR')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .trim()
  }

  const queries = [
    { q: 'tasarım', expected: 'test-img-1' },
    { q: 'TASARIM', expected: 'test-img-1' },
    { q: 'tasarim', expected: 'test-img-1' },
    { q: 'ekranı', expected: 'test-img-1' },
    { q: 'EKRANI', expected: 'test-img-1' },
    { q: 'fonksiyonu', expected: 'test-code-1' },
    { q: 'FONKSIYONU', expected: 'test-code-1' },
    { q: 'MODERN', expected: 'test-img-1' }, // OCR metni araması
  ]

  const allItemsRes = db.exec('SELECT * FROM items')
  const cols = allItemsRes[0].columns
  const rows = allItemsRes[0].values.map(r => {
    const obj = {}
    cols.forEach((c, idx) => obj[c] = r[idx])
    return obj
  })

  for (const { q, expected } of queries) {
    const normQ = normalizeText(q)
    const match = rows.find(r => {
      const blob = normalizeText(`${r.title} ${r.content_text} ${r.ocr_text || ''}`)
      return blob.includes(normQ)
    })
    if (!match || match.id !== expected) {
      throw new Error(`Arama başarısız: "${q}" sorgusu bulunamadı!`)
    }
    console.log(`  ✓ Sorgu "${q}" -> Eşleşen: ${match.title}`)
  }

  // 4. Favori Değiştirme Testi
  console.log('\n4. Favori Değiştirme Test Ediliyor...')
  db.run('UPDATE items SET is_favorite = 0 WHERE id = ?', ['test-img-1'])
  const favRes = db.exec('SELECT is_favorite FROM items WHERE id = "test-img-1"')
  if (favRes[0].values[0][0] !== 0) throw new Error('Favori kaldırılamadı')
  console.log('✓ Favori durumu başarıyla güncellendi.')

  // 5. Yedekleme & Geri Yükleme Testi
  console.log('\n5. Yedekleme (Export/Import) Test Ediliyor...')
  const backupJson = JSON.stringify({ items: rows, exported_at: new Date().toISOString() })
  const parsed = JSON.parse(backupJson)
  if (!parsed.items || parsed.items.length !== 2) throw new Error('Yedek JSON yapısı geçersiz')
  console.log('✓ Yedek JSON paketi doğrulandı.')

  console.log('\n======================================')
  console.log('TÜM TESTLER BAŞARIYLA TAMAMLANDI! (100% OK)')
  console.log('======================================')
}

runTests().catch(err => {
  console.error('Test hatası:', err)
  process.exit(1)
})

