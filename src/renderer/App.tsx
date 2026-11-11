import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { DashboardBanner } from './components/DashboardBanner'
import { FilterBar } from './components/FilterBar'
import { ItemCard } from './components/ItemCard'
import { QuickCaptureModal } from './components/QuickCaptureModal'
import { ItemDetailModal } from './components/ItemDetailModal'
import { NewCollectionModal } from './components/NewCollectionModal'
import { NewTagModal } from './components/NewTagModal'
import { SettingsModal } from './components/SettingsModal'
import { CommandPaletteModal } from './components/CommandPaletteModal'
import { ClipItem, Collection, Tag, ActiveNav } from './types'
import { api } from './services/api'
import { Inbox, Check, Sparkles } from 'lucide-react'

export function App() {
  const [items, setItems] = useState<ClipItem[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)

  // Filtreler
  const [activeNav, setActiveNav] = useState<ActiveNav>('all')
  const [activeType, setActiveType] = useState<string>('all')
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Modallar & Seçim
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ClipItem | null>(null)
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false)
  const [isNewTagOpen, setIsNewTagOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Klavye Gezinme İndeksi
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(-1)

  // Otomatik Pano İzleyici Durumu
  const [isWatcherActive, setIsWatcherActive] = useState(true)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Verileri çek
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [fetchedItems, fetchedCols, fetchedTags] = await Promise.all([
        searchQuery ? api.searchItems(searchQuery) : api.getItems(),
        api.getCollections(),
        api.getTags(),
      ])
      setItems(fetchedItems)
      setCollections(fetchedCols)
      setTags(fetchedTags)
    } catch (err) {
      console.error('Veri yükleme hatası:', err)
    } finally {
      setLoading(false)
    }
  }, [searchQuery])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Pano İzleyici başlangıç durumunu al
  useEffect(() => {
    api.getClipboardWatcherStatus().then((active) => {
      setIsWatcherActive(active)
    })
  }, [])

  // Arka Plandan Pano İçeriği Yakalandığında Canlı Dinle
  useEffect(() => {
    const cleanup = api.onClipboardCaptured((newItem: ClipItem) => {
      setItems((prev) => {
        // Zaten listede var mı kontrol et
        if (prev.some((i) => i.id === newItem.id)) return prev
        return [newItem, ...prev]
      })
      showToast(`Pano hafızaya alındı: ${newItem.title.slice(0, 32)}`)
    })
    return cleanup
  }, [])

  // Global Kısayol Dinleyicisi
  useEffect(() => {
    if (window.electronAPI) {
      const cleanup = window.electronAPI.onQuickCaptureTrigger(() => {
        setIsQuickCaptureOpen(true)
      })
      return cleanup
    }
  }, [])

  // Klavye Kısayolları (Ctrl+P Komut Paleti & Ok Tuşları Navigasyonu)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Input veya Textarea içindeyken ok tuşlarını engelleme
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      const isInput = tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable

      // Ctrl + P -> Komut Paleti
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
        return
      }

      // Modallar açıksa kart navigasyonunu çalıştırma
      if (
        isQuickCaptureOpen ||
        isSettingsOpen ||
        isNewCollectionOpen ||
        isNewTagOpen ||
        isCommandPaletteOpen ||
        Boolean(selectedItem)
      ) {
        return
      }

      if (isInput) return

      // Ok Tuşlarıyla Kartlar Arasında Gezinme
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault()
        setSelectedCardIndex((prev) =>
          prev < filteredItems.length - 1 ? prev + 1 : 0
        )
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault()
        setSelectedCardIndex((prev) =>
          prev > 0 ? prev - 1 : filteredItems.length - 1
        )
      } else if (e.key === 'Enter') {
        if (selectedCardIndex >= 0 && filteredItems[selectedCardIndex]) {
          e.preventDefault()
          setSelectedItem(filteredItems[selectedCardIndex])
        }
      } else if (e.key.toLowerCase() === 'f') {
        if (selectedCardIndex >= 0 && filteredItems[selectedCardIndex]) {
          e.preventDefault()
          handleToggleFavorite(filteredItems[selectedCardIndex].id)
        }
      } else if (e.key === 'Delete') {
        if (selectedCardIndex >= 0 && filteredItems[selectedCardIndex]) {
          e.preventDefault()
          handleDelete(filteredItems[selectedCardIndex].id)
        }
      } else if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) {
        if (selectedCardIndex >= 0 && filteredItems[selectedCardIndex]) {
          e.preventDefault()
          handleCopy(filteredItems[selectedCardIndex])
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    isQuickCaptureOpen,
    isSettingsOpen,
    isNewCollectionOpen,
    isNewTagOpen,
    isCommandPaletteOpen,
    selectedItem,
    selectedCardIndex,
    items,
  ])

  // Sayaçlar
  const totalCount = useMemo(() => items.filter((i) => !i.is_trashed).length, [items])
  const favoriteCount = useMemo(
    () => items.filter((i) => i.is_favorite === 1 && !i.is_trashed).length,
    [items]
  )

  const todayCount = useMemo(() => {
    const today = new Date().toDateString()
    return items.filter(
      (i) => !i.is_trashed && new Date(i.created_at).toDateString() === today
    ).length
  }, [items])

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: totalCount }
    items.forEach((i) => {
      if (!i.is_trashed) {
        counts[i.type] = (counts[i.type] || 0) + 1
      }
    })
    return counts
  }, [items, totalCount])

  // Filtrelenmiş liste
  const filteredItems = useMemo(() => {
    let result = [...items]

    if (activeNav === 'trash') {
      result = result.filter((i) => i.is_trashed === 1)
    } else {
      result = result.filter((i) => !i.is_trashed)

      if (activeNav === 'favorites') {
        result = result.filter((i) => i.is_favorite === 1)
      } else if (activeNav !== 'all') {
        result = result.filter((i) => i.type === activeNav)
      }
    }

    if (activeType !== 'all') {
      result = result.filter((i) => i.type === activeType)
    }

    if (selectedCollection) {
      result = result.filter((i) => i.collection_id === selectedCollection)
    }

    if (selectedTag) {
      result = result.filter((i) => i.tags && i.tags.includes(selectedTag))
    }

    return result
  }, [items, activeNav, activeType, selectedCollection, selectedTag])

  // Favori Değiştir
  const handleToggleFavorite = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const newFav = await api.toggleFavorite(id)
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, is_favorite: newFav ? 1 : 0 } : i))
    )
    showToast(newFav ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı')
  }

  // Sil
  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const isTrashView = activeNav === 'trash'
    await api.deleteItem(id, isTrashView)
    if (isTrashView) {
      setItems((prev) => prev.filter((i) => i.id !== id))
      showToast('Kalıcı olarak silindi')
    } else {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_trashed: 1 } : i))
      )
      showToast('Çöp kutusuna taşındı')
    }
  }

  // Kopyala
  const handleCopy = async (item: ClipItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    const textToCopy =
      item.content_text || item.source_url || item.ocr_text || item.title
    await api.copyToClipboard(textToCopy)
    showToast('Panoya kopyalandı')
  }

  // Pano İzleyici Aç/Kapat
  const handleToggleWatcher = async () => {
    const newState = await api.toggleClipboardWatcher()
    setIsWatcherActive(newState)
    showToast(
      newState
        ? '✓ Otomatik Pano İzleyici Aktifleştirildi'
        : '○ Otomatik Pano İzleyici Duraklatıldı'
    )
  }

  // Koleksiyon Oluştur
  const handleCreateCollection = async (name: string, color: string) => {
    if (window.electronAPI) {
      await window.electronAPI.createCollection(name, 'Folder', color)
    } else {
      const newCol: Collection = {
        id: 'col_' + Date.now(),
        name,
        color,
        created_at: new Date().toISOString(),
        count: 0,
      }
      setCollections((prev) => [...prev, newCol])
    }
    loadData()
    showToast(`"${name}" koleksiyonu oluşturuldu`)
  }

  // Etiket Oluştur
  const handleCreateTag = async (name: string) => {
    if (window.electronAPI) {
      await window.electronAPI.createTag(name)
    } else {
      const newTag: Tag = {
        id: 'tag_' + Date.now(),
        name,
        count: 0,
      }
      setTags((prev) => [...prev, newTag])
    }
    loadData()
    showToast(`#${name} eklendi`)
  }

  // Komut Paletinden Eylem Çalıştırma
  const handleCommandAction = async (actionKey: string) => {
    switch (actionKey) {
      case 'new-note':
      case 'new-code':
      case 'new-link':
      case 'new-image':
      case 'new-file':
      case 'quick-capture':
        setIsQuickCaptureOpen(true)
        break
      case 'toggle-watcher':
        handleToggleWatcher()
        break
      case 'nav-favorites':
        setActiveNav('favorites')
        break
      case 'nav-trash':
        setActiveNav('trash')
        break
      case 'backup-export': {
        const res = await api.exportBackup()
        showToast(res.success ? 'Yedek başarıyla alındı' : 'Yedekleme iptal edildi')
        break
      }
      case 'backup-import': {
        const res = await api.importBackup()
        if (res.success) {
          showToast(`${res.count || 0} kayıt başarıyla yüklendi`)
          loadData()
        }
        break
      }
      case 'settings':
        setIsSettingsOpen(true)
        break
      default:
        break
    }
  }

  const selectedColObj = collections.find((c) => c.id === selectedCollection)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans">
      {/* Sol Sidebar */}
      <Sidebar
        activeNav={activeNav}
        selectedCollection={selectedCollection}
        selectedTag={selectedTag}
        collections={collections}
        tags={tags}
        onSelectNav={(nav) => {
          setActiveNav(nav)
          setActiveType('all')
          setSelectedCardIndex(-1)
        }}
        onSelectCollection={(colId) => {
          setSelectedCollection(colId)
          setActiveNav('all')
          setSelectedCardIndex(-1)
        }}
        onSelectTag={(tagName) => {
          setSelectedTag(tagName)
          setActiveNav('all')
          setSelectedCardIndex(-1)
        }}
        onOpenNewCollection={() => setIsNewCollectionOpen(true)}
        onOpenNewTag={() => setIsNewTagOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Ana Ekran */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Üst Bar */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalCount={totalCount}
          favoriteCount={favoriteCount}
          onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          isWatcherActive={isWatcherActive}
          onToggleWatcher={handleToggleWatcher}
        />

        {/* İçerik */}
        <main className="flex-1 overflow-y-auto px-6 py-5">
          <div className="max-w-6xl mx-auto">
            {/* Banner */}
            {!searchQuery &&
              activeNav === 'all' &&
              !selectedCollection &&
              !selectedTag && (
                <DashboardBanner
                  todayCount={todayCount}
                  onOpenQuickCapture={() => setIsQuickCaptureOpen(true)}
                />
              )}

            {/* Filtre Barı */}
            <FilterBar
              activeType={activeType}
              onTypeChange={(t) => {
                setActiveType(t)
                setSelectedCardIndex(-1)
              }}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              selectedTag={selectedTag}
              onClearTag={() => setSelectedTag(null)}
              selectedCollectionName={selectedColObj?.name}
              onClearCollection={() => setSelectedCollection(null)}
              counts={typeCounts}
            />

            {/* İçerik Listesi */}
            {loading ? (
              <div className="py-20 text-center text-xs text-zinc-500">
                Yükleniyor...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-3">
                  <Inbox className="w-6 h-6" />
                </div>
                <h3 className="text-xs font-semibold text-zinc-300">
                  Kayıt Bulunamadı
                </h3>
                <p className="text-xs text-zinc-500 max-w-xs mt-1">
                  {searchQuery
                    ? `"${searchQuery}" için sonuç bulunamadı.`
                    : 'Henüz bu kategoride içerik eklenmemiş.'}
                </p>
                <button
                  onClick={() => setIsQuickCaptureOpen(true)}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md shadow-indigo-600/30"
                >
                  Yeni Kayıt Ekle
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filteredItems.map((item, idx) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    viewMode="grid"
                    isSelected={idx === selectedCardIndex}
                    onSelect={(it) => setSelectedItem(it)}
                    onToggleFavorite={(id, e) => handleToggleFavorite(id, e)}
                    onDelete={(id, e) => handleDelete(id, e)}
                    onCopy={(it, e) => handleCopy(it, e)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredItems.map((item, idx) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    viewMode="list"
                    isSelected={idx === selectedCardIndex}
                    onSelect={(it) => setSelectedItem(it)}
                    onToggleFavorite={(id, e) => handleToggleFavorite(id, e)}
                    onDelete={(id, e) => handleDelete(id, e)}
                    onCopy={(it, e) => handleCopy(it, e)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modallar */}
      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
        onSaved={loadData}
        collections={collections}
      />

      <ItemDetailModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        onUpdate={(updated) => {
          setSelectedItem(updated)
          setItems((prev) =>
            prev.map((i) => (i.id === updated.id ? updated : i))
          )
        }}
        onDelete={(id) => {
          setItems((prev) => prev.filter((i) => i.id !== id))
        }}
        collections={collections}
      />

      <NewCollectionModal
        isOpen={isNewCollectionOpen}
        onClose={() => setIsNewCollectionOpen(false)}
        onCreated={handleCreateCollection}
      />

      <NewTagModal
        isOpen={isNewTagOpen}
        onClose={() => setIsNewTagOpen(false)}
        onCreated={handleCreateTag}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onDataImported={loadData}
      />

      {/* Raycast / Spotlight Stili Komut Paleti */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onAction={handleCommandAction}
        isWatcherActive={isWatcherActive}
      />

      {/* Bildirim Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-zinc-900 border border-zinc-700/80 text-zinc-100 text-xs px-3.5 py-2.5 rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 duration-150">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

export default App
