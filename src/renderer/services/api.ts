import { ClipItem, Tag, Collection } from '../types'

// Mock başlangıç verileri (Tarayıcı önizleme / fallback için)
const INITIAL_MOCK_ITEMS: ClipItem[] = [
  {
    id: 'demo-1',
    type: 'image',
    title: 'Doğa Manzarası Tasarımı',
    content_text: 'UI/UX ilham görseli ve renk paleti referansı',
    ocr_text: 'MODERN MINIMALIST INTERFACE DESIGN 2026',
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: 1,
    is_trashed: 0,
    tags: ['Tasarım', 'UI', 'İlham'],
    collection_id: 'col-design',
  },
  {
    id: 'demo-2',
    type: 'code',
    title: 'React Custom Hook - useLocalStorage',
    content_text: `import { useState, useEffect } from 'react';\n\nexport function useLocalStorage<T>(key: string, initialValue: T) {\n  const [value, setValue] = useState<T>(() => {\n    const saved = localStorage.getItem(key);\n    return saved ? JSON.parse(saved) : initialValue;\n  });\n\n  useEffect(() => {\n    localStorage.setItem(key, JSON.stringify(value));\n  }, [key, value]);\n\n  return [value, setValue] as const;\n}`,
    language: 'typescript',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: 1,
    is_trashed: 0,
    tags: ['React', 'TypeScript', 'Hook'],
    collection_id: 'col-web',
  },
  {
    id: 'demo-3',
    type: 'link',
    title: 'Tailwind CSS Resmi Dokümantasyonu',
    source_url: 'https://tailwindcss.com/docs',
    content_text: 'Hızlı modern CSS geliştirme kılavuzu ve yardımcı sınıflar.',
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: 0,
    is_trashed: 0,
    tags: ['CSS', 'Frontend'],
    collection_id: 'col-web',
  },
  {
    id: 'demo-4',
    type: 'note',
    title: 'ClipNest Proje Notları & Yol Haritası',
    content_text: `## ClipNest Özellikleri\n- SQLite yerel depolama\n- Hızlı not ve görsel yakalama\n- Tam metin Türkçe arama\n- Windows masaüstü paketi (.exe)`,
    created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: 1,
    is_trashed: 0,
    tags: ['Proje', 'Yol Haritası'],
    collection_id: 'col-ideas',
  },
  {
    id: 'demo-5',
    type: 'code',
    title: 'Python Async Web Scraping Şablonu',
    content_text: `import asyncio\nimport aiohttp\n\nasync def fetch(url):\n    async with aiohttp.ClientSession() as session:\n        async with session.get(url) as response:\n            return await response.text()\n\nasyncio.run(fetch("https://api.github.com"))`,
    language: 'python',
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    updated_at: new Date().toISOString(),
    is_favorite: 0,
    is_trashed: 0,
    tags: ['Python', 'Async'],
    collection_id: 'col-learning',
  }
]

class ApiService {
  private isElectron(): boolean {
    return typeof window !== 'undefined' && !!window.electronAPI
  }

  private getLocalItems(): ClipItem[] {
    const raw = localStorage.getItem('clipnest_items')
    if (!raw) {
      localStorage.setItem('clipnest_items', JSON.stringify(INITIAL_MOCK_ITEMS))
      return INITIAL_MOCK_ITEMS
    }
    return JSON.parse(raw)
  }

  private saveLocalItems(items: ClipItem[]): void {
    localStorage.setItem('clipnest_items', JSON.stringify(items))
  }

  async getItems(filters?: { type?: string; favorite?: boolean; collection_id?: string; tag?: string; trashed?: boolean }): Promise<ClipItem[]> {
    if (this.isElectron()) {
      return window.electronAPI!.getItems(filters)
    }

    let items = this.getLocalItems()
    if (filters?.trashed) {
      items = items.filter(i => i.is_trashed === 1)
    } else {
      items = items.filter(i => !i.is_trashed)
    }

    if (filters?.type && filters.type !== 'all') {
      items = items.filter(i => i.type === filters.type)
    }
    if (filters?.favorite) {
      items = items.filter(i => i.is_favorite === 1)
    }
    if (filters?.collection_id) {
      items = items.filter(i => i.collection_id === filters.collection_id)
    }
    if (filters?.tag) {
      items = items.filter(i => i.tags && i.tags.includes(filters.tag!))
    }

    return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  async getItemById(id: string): Promise<ClipItem | null> {
    if (this.isElectron()) {
      return window.electronAPI!.getItemById(id)
    }
    const items = this.getLocalItems()
    return items.find(i => i.id === id) || null
  }

  async saveItem(item: Partial<ClipItem>): Promise<ClipItem> {
    if (this.isElectron()) {
      return window.electronAPI!.saveItem(item)
    }

    const items = this.getLocalItems()
    const now = new Date().toISOString()
    const newItem: ClipItem = {
      id: item.id || 'item_' + Date.now(),
      type: item.type || 'note',
      title: item.title || 'Başlıksız Kayıt',
      content_text: item.content_text || '',
      source_url: item.source_url || '',
      file_path: item.file_path || '',
      file_name: item.file_name || '',
      file_size: item.file_size || 0,
      language: item.language || '',
      ocr_text: item.ocr_text || '',
      data_url: item.data_url || '',
      created_at: now,
      updated_at: now,
      is_favorite: item.is_favorite ? 1 : 0,
      is_trashed: 0,
      tags: item.tags || [],
      collection_id: item.collection_id || undefined,
    }
    items.unshift(newItem)
    this.saveLocalItems(items)
    return newItem
  }

  async updateItem(id: string, updates: Partial<ClipItem>): Promise<ClipItem> {
    if (this.isElectron()) {
      return window.electronAPI!.updateItem(id, updates)
    }
    const items = this.getLocalItems()
    const index = items.findIndex(i => i.id === id)
    if (index === -1) throw new Error('Kayıt bulunamadı')

    const updated = {
      ...items[index],
      ...updates,
      updated_at: new Date().toISOString()
    }
    items[index] = updated
    this.saveLocalItems(items)
    return updated
  }

  async deleteItem(id: string, permanent: boolean = false): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.deleteItem(id, permanent)
    }
    let items = this.getLocalItems()
    if (permanent) {
      items = items.filter(i => i.id !== id)
    } else {
      items = items.map(i => i.id === id ? { ...i, is_trashed: 1 } : i)
    }
    this.saveLocalItems(items)
    return true
  }

  async toggleFavorite(id: string): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.toggleFavorite(id)
    }
    const items = this.getLocalItems()
    const item = items.find(i => i.id === id)
    if (!item) return false
    item.is_favorite = item.is_favorite ? 0 : 1
    this.saveLocalItems(items)
    return item.is_favorite === 1
  }

  async getTags(): Promise<Tag[]> {
    if (this.isElectron()) {
      return window.electronAPI!.getTags()
    }
    const items = this.getLocalItems().filter(i => !i.is_trashed)
    const tagMap = new Map<string, number>()
    items.forEach(i => {
      (i.tags || []).forEach(t => {
        tagMap.set(t, (tagMap.get(t) || 0) + 1)
      })
    })
    return Array.from(tagMap.entries()).map(([name, count], index) => ({
      id: 'tag_' + index,
      name,
      count
    }))
  }

  async getCollections(): Promise<Collection[]> {
    if (this.isElectron()) {
      return window.electronAPI!.getCollections()
    }
    const raw = localStorage.getItem('clipnest_collections')
    if (raw) return JSON.parse(raw)

    const defaultCols: Collection[] = [
      { id: 'col-web', name: 'Frontend Projeleri', icon: 'Code', color: '#6366f1', created_at: new Date().toISOString(), count: 2 },
      { id: 'col-learning', name: 'Python Öğrenme', icon: 'Terminal', color: '#10b981', created_at: new Date().toISOString(), count: 1 },
      { id: 'col-design', name: 'İlham Alıcılar', icon: 'Sparkles', color: '#f59e0b', created_at: new Date().toISOString(), count: 1 },
      { id: 'col-ideas', name: 'Fikirler', icon: 'Lightbulb', color: '#ec4899', created_at: new Date().toISOString(), count: 1 },
    ]
    localStorage.setItem('clipnest_collections', JSON.stringify(defaultCols))
    return defaultCols
  }

  async searchItems(query: string, type?: string): Promise<ClipItem[]> {
    if (this.isElectron()) {
      return window.electronAPI!.searchItems(query, type)
    }
    let items = await this.getItems({ type, trashed: false })
    if (!query || !query.trim()) return items

    const q = query.toLowerCase()
    return items.filter(item => {
      const title = (item.title || '').toLowerCase()
      const content = (item.content_text || '').toLowerCase()
      const ocr = (item.ocr_text || '').toLowerCase()
      const url = (item.source_url || '').toLowerCase()
      const tags = (item.tags || []).join(' ').toLowerCase()
      return title.includes(q) || content.includes(q) || ocr.includes(q) || url.includes(q) || tags.includes(q)
    })
  }

  async copyToClipboard(text: string): Promise<void> {
    if (this.isElectron()) {
      return window.electronAPI!.copyToClipboard(text)
    }
    await navigator.clipboard.writeText(text)
  }

  async readClipboard(): Promise<{ text: string; hasImage: boolean; imageBase64?: string }> {
    if (this.isElectron()) {
      return window.electronAPI!.readClipboard()
    }
    try {
      const text = await navigator.clipboard.readText()
      return { text, hasImage: false }
    } catch {
      return { text: '', hasImage: false }
    }
  }

  async selectFile(options?: any) {
    if (this.isElectron()) {
      return window.electronAPI!.selectFile(options)
    }
    return null
  }

  async saveMediaFile(fileData: Uint8Array | string, fileName: string) {
    if (this.isElectron()) {
      return window.electronAPI!.saveMediaFile(fileData, fileName)
    }
    const dataUrl = typeof fileData === 'string' ? fileData : ''
    return {
      filePath: 'local_' + fileName,
      relativePath: fileName,
      fileName,
      fileSize: typeof fileData === 'string' ? fileData.length : fileData.byteLength,
      dataUrl,
    }
  }

  async getFileDataUrl(filePath: string): Promise<string | null> {
    if (this.isElectron()) {
      return window.electronAPI!.getFileDataUrl(filePath)
    }
    return null
  }

  async exportBackup(): Promise<{ success: boolean; path?: string; error?: string }> {
    if (this.isElectron()) {
      return window.electronAPI!.exportBackup()
    }
    const data = {
      items: this.getLocalItems(),
      collections: await this.getCollections(),
      tags: await this.getTags(),
      exported_at: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `clipnest_yedek_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    return { success: true }
  }

  async importBackup(): Promise<{ success: boolean; count?: number; error?: string }> {
    if (this.isElectron()) {
      return window.electronAPI!.importBackup()
    }
    return { success: false, error: 'İçe aktarma masaüstü uygulamasında tam desteklenir' }
  }

  async openPath(path: string): Promise<string> {
    if (this.isElectron()) {
      return window.electronAPI!.openPath(path)
    }
    window.open(path, '_blank')
    return ''
  }

  async showItemInFolder(path: string): Promise<void> {
    if (this.isElectron()) {
      return window.electronAPI!.showItemInFolder(path)
    }
  }

  async fetchUrlMeta(url: string) {
    if (this.isElectron()) {
      return window.electronAPI!.fetchUrlMeta(url)
    }
    try {
      const domain = new URL(url).hostname
      return {
        url,
        domain,
        title: domain,
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
      }
    } catch {
      return { url, domain: url }
    }
  }

  async getClipboardWatcherStatus(): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.getClipboardWatcherStatus()
    }
    return false
  }

  async toggleClipboardWatcher(): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.toggleClipboardWatcher()
    }
    return false
  }

  onClipboardCaptured(callback: (item: ClipItem) => void) {
    if (this.isElectron() && window.electronAPI?.onClipboardCaptured) {
      return window.electronAPI.onClipboardCaptured(callback)
    }
    return () => {}
  }

  async getAutolaunch(): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.getAutolaunch()
    }
    return false
  }

  async setAutolaunch(enable: boolean): Promise<boolean> {
    if (this.isElectron()) {
      return window.electronAPI!.setAutolaunch(enable)
    }
    return false
  }

  // Güvenlik & PIN Yönetimi (Local Storage bazlı şifreleme anahtarı)
  getMasterPin(): string | null {
    return localStorage.getItem('clipnest_master_pin')
  }

  setMasterPin(pin: string): void {
    if (!pin) {
      localStorage.removeItem('clipnest_master_pin')
    } else {
      localStorage.setItem('clipnest_master_pin', pin)
    }
  }

  hasMasterPin(): boolean {
    return Boolean(localStorage.getItem('clipnest_master_pin'))
  }

  verifyMasterPin(pin: string): boolean {
    const saved = localStorage.getItem('clipnest_master_pin')
    return Boolean(saved && saved === pin)
  }
}

export const api = new ApiService()

