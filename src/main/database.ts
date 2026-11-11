import { app } from 'electron'
import initSqlJs, { Database } from 'sql.js'
import fs from 'node:fs'
import path from 'node:path'

let db: Database | null = null
let dbFilePath = ''

// Türkçe karakterleri normalize etme (büyük/küçük harf ve Türkçe karakter toleransı)
export function normalizeSearchText(text: string): string {
  if (!text) return ''
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim()
}

export async function initDatabase(): Promise<Database> {
  if (db) return db

  let locateFile: ((file: string) => string) | undefined = undefined
  const candidates = [
    path.join(__dirname, 'sql-wasm.wasm'),
    path.join(process.resourcesPath || '', 'sql-wasm.wasm'),
    path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist-electron', 'sql-wasm.wasm'),
  ]
  for (const cand of candidates) {
    if (cand && fs.existsSync(cand)) {
      locateFile = () => cand
      break
    }
  }

  const SQL = await initSqlJs(locateFile ? { locateFile } : undefined)
  const userDataDir = app.getPath('userData')
  const storageDir = path.join(userDataDir, 'ClipNestData')
  if (!fs.existsSync(storageDir)) {
    fs.mkdirSync(storageDir, { recursive: true })
  }

  dbFilePath = path.join(storageDir, 'clipnest.sqlite')

  if (fs.existsSync(dbFilePath)) {
    try {
      const fileBuffer = fs.readFileSync(dbFilePath)
      db = new SQL.Database(fileBuffer)
    } catch (err) {
      console.error('Veritabanı okunamadı, yenisi oluşturuluyor:', err)
      db = new SQL.Database()
    }
  } else {
    db = new SQL.Database()
  }

  // Tabloları oluştur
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
      PRIMARY KEY (item_id, tag_id),
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS collections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      icon TEXT,
      color TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS collection_items (
      collection_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      PRIMARY KEY (collection_id, item_id),
      FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
    );
  `)

  // Var olan veritabanı için data_url, is_locked ve meta_info sütunları kontrolü
  try {
    db.run('ALTER TABLE items ADD COLUMN data_url TEXT;')
  } catch {}
  try {
    db.run('ALTER TABLE items ADD COLUMN is_locked INTEGER DEFAULT 0;')
  } catch {}
  try {
    db.run('ALTER TABLE items ADD COLUMN meta_info TEXT;')
  } catch {}

  // Varsayılan koleksiyonları ekle (ilk çalıştırma)
  const collectionsRes = db.exec('SELECT COUNT(*) as count FROM collections')
  const count = collectionsRes[0]?.values[0]?.[0] as number
  if (count === 0) {
    const defaultCols = [
      { id: 'col-web', name: 'Frontend Projeleri', icon: 'Code', color: '#6366f1' },
      { id: 'col-learning', name: 'Python Öğrenme', icon: 'Terminal', color: '#10b981' },
      { id: 'col-design', name: 'İlham Alıcılar', icon: 'Sparkles', color: '#f59e0b' },
      { id: 'col-ideas', name: 'Fikirler', icon: 'Lightbulb', color: '#ec4899' },
    ]
    const now = new Date().toISOString()
    for (const col of defaultCols) {
      db.run('INSERT INTO collections (id, name, icon, color, created_at) VALUES (?, ?, ?, ?, ?)', [
        col.id, col.name, col.icon, col.color, now
      ])
    }
  }

  saveDatabase()
  return db
}

export function saveDatabase(): void {
  if (!db || !dbFilePath) return
  try {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbFilePath, buffer)
  } catch (err) {
    console.error('Veritabanı kaydedilirken hata:', err)
  }
}

// Yardımcı: SQL sonucunu nesne dizisine dönüştür
function formatResults<T = any>(res: any[]): T[] {
  if (!res || res.length === 0) return []
  const columns = res[0].columns
  const values = res[0].values
  return values.map((row: any[]) => {
    const obj: any = {}
    columns.forEach((col: string, index: number) => {
      obj[col] = row[index]
    })
    return obj as T
  })
}

// Etiketleri item nesnelerine bağlama
function populateTags(items: any[]): any[] {
  if (!db || items.length === 0) return items
  for (const item of items) {
    const stmt = db.prepare(`
      SELECT t.name FROM tags t
      INNER JOIN item_tags it ON t.id = it.tag_id
      WHERE it.item_id = ?
    `)
    stmt.bind([item.id])
    const tags: string[] = []
    while (stmt.step()) {
      tags.push(stmt.get()[0] as string)
    }
    stmt.free()
    item.tags = tags
  }
  return items
}

export function getItems(filters: {
  type?: string
  favorite?: boolean
  collection_id?: string
  tag?: string
  trashed?: boolean
} = {}): any[] {
  if (!db) return []

  let query = 'SELECT * FROM items WHERE 1=1'
  const params: any[] = []

  if (filters.trashed) {
    query += ' AND is_trashed = 1'
  } else {
    query += ' AND is_trashed = 0'
  }

  if (filters.type && filters.type !== 'all') {
    query += ' AND type = ?'
    params.push(filters.type)
  }

  if (filters.favorite) {
    query += ' AND is_favorite = 1'
  }

  if (filters.collection_id) {
    query += ' AND collection_id = ?'
    params.push(filters.collection_id)
  }

  query += ' ORDER BY created_at DESC'

  const res = db.exec(query, params)
  let items = formatResults(res)
  items = populateTags(items)

  if (filters.tag) {
    items = items.filter((item: any) => item.tags && item.tags.includes(filters.tag))
  }

  return items
}

export function getItemById(id: string): any | null {
  if (!db) return null
  const res = db.exec('SELECT * FROM items WHERE id = ?', [id])
  const items = formatResults(res)
  if (items.length === 0) return null
  return populateTags(items)[0]
}

export function saveItem(item: any): any {
  if (!db) throw new Error('Veritabanı başlatılmadı')

  const id = item.id || 'item_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8)
  const now = new Date().toISOString()
  const createdAt = item.created_at || now
  const updatedAt = now

  const is_locked = item.is_locked ? 1 : 0
  const meta_info = item.meta_info || ''

  db.run(
    `INSERT INTO items (
      id, type, title, content_text, source_url, file_path, file_name, file_size, language, ocr_text, data_url, created_at, updated_at, is_favorite, is_trashed, collection_id, is_locked, meta_info
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      item.type,
      item.title || 'Başlıksız',
      item.content_text || '',
      item.source_url || '',
      item.file_path || '',
      item.file_name || '',
      item.file_size || 0,
      item.language || '',
      item.ocr_text || '',
      item.data_url || '',
      createdAt,
      updatedAt,
      item.is_favorite ? 1 : 0,
      0,
      item.collection_id || null,
      is_locked,
      meta_info,
    ]
  )

  // Etiketleri kaydet
  if (Array.isArray(item.tags) && item.tags.length > 0) {
    for (const tagName of item.tags) {
      const cleanTag = tagName.trim()
      if (!cleanTag) continue
      
      let tagRes = db.exec('SELECT id FROM tags WHERE name = ?', [cleanTag])
      let tagId = tagRes[0]?.values[0]?.[0] as string
      if (!tagId) {
        tagId = 'tag_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6)
        db.run('INSERT INTO tags (id, name) VALUES (?, ?)', [tagId, cleanTag])
      }
      db.run('INSERT OR IGNORE INTO item_tags (item_id, tag_id) VALUES (?, ?)', [id, tagId])
    }
  }

  saveDatabase()
  return getItemById(id)
}

export function updateItem(id: string, updates: any): any {
  if (!db) throw new Error('Veritabanı başlatılmadı')

  const existing = getItemById(id)
  if (!existing) throw new Error('Kayıt bulunamadı')

  const now = new Date().toISOString()
  const title = updates.title !== undefined ? updates.title : existing.title
  const content_text = updates.content_text !== undefined ? updates.content_text : existing.content_text
  const source_url = updates.source_url !== undefined ? updates.source_url : existing.source_url
  const ocr_text = updates.ocr_text !== undefined ? updates.ocr_text : existing.ocr_text
  const data_url = updates.data_url !== undefined ? updates.data_url : existing.data_url
  const language = updates.language !== undefined ? updates.language : existing.language
  const is_favorite = updates.is_favorite !== undefined ? (updates.is_favorite ? 1 : 0) : existing.is_favorite
  const is_trashed = updates.is_trashed !== undefined ? (updates.is_trashed ? 1 : 0) : existing.is_trashed
  const collection_id = updates.collection_id !== undefined ? updates.collection_id : existing.collection_id
  const is_locked = updates.is_locked !== undefined ? (updates.is_locked ? 1 : 0) : (existing.is_locked ? 1 : 0)
  const meta_info = updates.meta_info !== undefined ? updates.meta_info : (existing.meta_info || '')

  db.run(
    `UPDATE items SET
      title = ?, content_text = ?, source_url = ?, ocr_text = ?, data_url = ?, language = ?, is_favorite = ?, is_trashed = ?, collection_id = ?, is_locked = ?, meta_info = ?, updated_at = ?
     WHERE id = ?`,
    [title, content_text, source_url, ocr_text, data_url, language, is_favorite, is_trashed, collection_id, is_locked, meta_info, now, id]
  )

  if (Array.isArray(updates.tags)) {
    db.run('DELETE FROM item_tags WHERE item_id = ?', [id])
    for (const tagName of updates.tags) {
      const cleanTag = tagName.trim()
      if (!cleanTag) continue
      let tagRes = db.exec('SELECT id FROM tags WHERE name = ?', [cleanTag])
      let tagId = tagRes[0]?.values[0]?.[0] as string
      if (!tagId) {
        tagId = 'tag_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6)
        db.run('INSERT INTO tags (id, name) VALUES (?, ?)', [tagId, cleanTag])
      }
      db.run('INSERT OR IGNORE INTO item_tags (item_id, tag_id) VALUES (?, ?)', [id, tagId])
    }
  }

  saveDatabase()
  return getItemById(id)
}

export function deleteItem(id: string, permanent: boolean = false): boolean {
  if (!db) return false
  if (permanent) {
    db.run('DELETE FROM item_tags WHERE item_id = ?', [id])
    db.run('DELETE FROM collection_items WHERE item_id = ?', [id])
    db.run('DELETE FROM items WHERE id = ?', [id])
  } else {
    // Çöp kutusuna taşı
    db.run('UPDATE items SET is_trashed = 1 WHERE id = ?', [id])
  }
  saveDatabase()
  return true
}

export function toggleFavorite(id: string): boolean {
  if (!db) return false
  const item = getItemById(id)
  if (!item) return false
  const newFav = item.is_favorite ? 0 : 1
  db.run('UPDATE items SET is_favorite = ? WHERE id = ?', [newFav, id])
  saveDatabase()
  return newFav === 1
}

export function getTags(): any[] {
  if (!db) return []
  const res = db.exec(`
    SELECT t.id, t.name, COUNT(it.item_id) as count
    FROM tags t
    LEFT JOIN item_tags it ON t.id = it.tag_id
    GROUP BY t.id, t.name
    ORDER BY count DESC, t.name ASC
  `)
  return formatResults(res)
}

export function createTag(name: string): any {
  if (!db) throw new Error('Veritabanı başlatılmadı')
  const clean = name.trim()
  const existing = db.exec('SELECT * FROM tags WHERE name = ?', [clean])
  const items = formatResults(existing)
  if (items.length > 0) return items[0]

  const id = 'tag_' + Date.now()
  db.run('INSERT INTO tags (id, name) VALUES (?, ?)', [id, clean])
  saveDatabase()
  return { id, name: clean, count: 0 }
}

export function getCollections(): any[] {
  if (!db) return []
  const res = db.exec(`
    SELECT c.*, COUNT(i.id) as count
    FROM collections c
    LEFT JOIN items i ON c.id = i.collection_id AND i.is_trashed = 0
    GROUP BY c.id
    ORDER BY c.created_at ASC
  `)
  return formatResults(res)
}

export function createCollection(name: string, icon: string = 'Folder', color: string = '#6366f1'): any {
  if (!db) throw new Error('Veritabanı başlatılmadı')
  const id = 'col_' + Date.now()
  const now = new Date().toISOString()
  db.run('INSERT INTO collections (id, name, icon, color, created_at) VALUES (?, ?, ?, ?, ?)', [
    id, name.trim(), icon, color, now
  ])
  saveDatabase()
  return { id, name: name.trim(), icon, color, created_at: now, count: 0 }
}

// Tam metin ve Türkçe toleranslı arama fonksiyonu
export function searchItems(query: string, type?: string): any[] {
  if (!db) return []
  const allItems = getItems({ type: type && type !== 'all' ? type : undefined, trashed: false })
  if (!query || query.trim() === '') return allItems

  const normalizedQuery = normalizeSearchText(query)
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean)

  return allItems.filter((item) => {
    const normTitle = normalizeSearchText(item.title || '')
    const normContent = normalizeSearchText(item.content_text || '')
    const normOcr = normalizeSearchText(item.ocr_text || '')
    const normUrl = normalizeSearchText(item.source_url || '')
    const normTags = (item.tags || []).map((t: string) => normalizeSearchText(t)).join(' ')

    const fullBlob = `${normTitle} ${normContent} ${normOcr} ${normUrl} ${normTags}`
    // Her bir aranan kelimenin blob içinde geçip geçmediğini kontrol et
    return tokens.every((token) => fullBlob.includes(token))
  })
}

// Yedek Dışa Aktarma
export function exportData(): any {
  const items = getItems({ trashed: false })
  const tags = getTags()
  const collections = getCollections()
  return {
    version: '1.0',
    exported_at: new Date().toISOString(),
    items,
    tags,
    collections,
  }
}

// Yedek İçe Aktarma
export function importData(data: any): number {
  if (!data || !Array.isArray(data.items)) {
    throw new Error('Geçersiz yedek dosyası yapısı')
  }

  let count = 0
  for (const item of data.items) {
    try {
      saveItem(item)
      count++
    } catch (e) {
      console.warn('İçe aktarılırken hata oluşan öğe:', e)
    }
  }
  return count
}

