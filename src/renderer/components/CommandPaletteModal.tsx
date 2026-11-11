import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  FileText,
  Link2,
  Code2,
  Image,
  FileUp,
  Star,
  Trash2,
  Download,
  Upload,
  Settings,
  ClipboardList,
  Sparkles,
} from 'lucide-react'

export interface CommandItem {
  id: string
  title: string
  subtitle?: string
  icon: React.ReactNode
  category: 'Oluştur' | 'Görünüm' | 'Sistem' | 'Veri'
  shortcut?: string
  action: () => void
}

interface CommandPaletteModalProps {
  isOpen: boolean
  onClose: () => void
  onAction: (actionKey: string) => void
  isWatcherActive: boolean
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onAction,
  isWatcherActive,
}) => {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const commands: CommandItem[] = [
    {
      id: 'new-note',
      title: 'Yeni Not Oluştur',
      subtitle: 'Markdown destekli yeni bir not ekle',
      icon: <FileText className="w-4 h-4 text-emerald-400" />,
      category: 'Oluştur',
      action: () => onAction('new-note'),
    },
    {
      id: 'new-code',
      title: 'Yeni Kod Parçacığı Ekle',
      subtitle: 'Sözdizimi renklendirmeli kod parçacığı',
      icon: <Code2 className="w-4 h-4 text-indigo-400" />,
      category: 'Oluştur',
      action: () => onAction('new-code'),
    },
    {
      id: 'new-link',
      title: 'Yeni Bağlantı Kaydet',
      subtitle: 'Otomatik web önizleme ve favicon çekimi',
      icon: <Link2 className="w-4 h-4 text-sky-400" />,
      category: 'Oluştur',
      action: () => onAction('new-link'),
    },
    {
      id: 'new-image',
      title: 'Görsel Yükle / Yapıştır',
      subtitle: 'Ekran görüntüsü veya dosya seç',
      icon: <Image className="w-4 h-4 text-amber-400" />,
      category: 'Oluştur',
      action: () => onAction('new-image'),
    },
    {
      id: 'new-file',
      title: 'Dosya veya PDF Ekle',
      subtitle: 'Belge ve arşivleri sakla',
      icon: <FileUp className="w-4 h-4 text-violet-400" />,
      category: 'Oluştur',
      action: () => onAction('new-file'),
    },
    {
      id: 'quick-capture',
      title: 'Hızlı Yakalama Modalı',
      subtitle: 'Panodaki son kopyayı doğrudan içe aktar',
      icon: <Sparkles className="w-4 h-4 text-pink-400" />,
      category: 'Oluştur',
      shortcut: 'Ctrl+Shift+S',
      action: () => onAction('quick-capture'),
    },
    {
      id: 'toggle-watcher',
      title: isWatcherActive
        ? 'Otomatik Pano İzleyiciyi Duraklat'
        : 'Otomatik Pano İzleyiciyi Başlat',
      subtitle: isWatcherActive
        ? 'Şu anda kopyalanan her şeyi arka planda otomatik kaydediyor'
        : 'Arka planda kopyalama dinleyicisini aktifleştir',
      icon: <ClipboardList className="w-4 h-4 text-yellow-400" />,
      category: 'Sistem',
      action: () => onAction('toggle-watcher'),
    },
    {
      id: 'nav-favorites',
      title: 'Favorileri Göster',
      subtitle: 'Yıldızlanan önemli içerikleri listele',
      icon: <Star className="w-4 h-4 text-amber-400" />,
      category: 'Görünüm',
      action: () => onAction('nav-favorites'),
    },
    {
      id: 'nav-trash',
      title: 'Çöp Kutusunu Görüntüle',
      subtitle: 'Silinmiş ögeleri incele veya geri yükle',
      icon: <Trash2 className="w-4 h-4 text-rose-400" />,
      category: 'Görünüm',
      action: () => onAction('nav-trash'),
    },
    {
      id: 'backup-export',
      title: 'Yedek Al (JSON Olarak Dışa Aktar)',
      subtitle: 'Tüm not ve koleksiyonlarınızı bilgisayara yedekleyin',
      icon: <Download className="w-4 h-4 text-blue-400" />,
      category: 'Veri',
      action: () => onAction('backup-export'),
    },
    {
      id: 'backup-import',
      title: 'Yedek Yükle (JSON İçe Aktar)',
      subtitle: 'Daha önce aldığınız yedeği geri yükleyin',
      icon: <Upload className="w-4 h-4 text-teal-400" />,
      category: 'Veri',
      action: () => onAction('backup-import'),
    },
    {
      id: 'settings',
      title: 'Ayarları Aç',
      subtitle: 'Uygulama tercihleri, PIN kilidi ve kısayollar',
      icon: <Settings className="w-4 h-4 text-zinc-400" />,
      category: 'Sistem',
      action: () => onAction('settings'),
    },
  ]

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      (c.subtitle && c.subtitle.toLowerCase().includes(query.toLowerCase())) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  if (!isOpen) return null

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action()
        onClose()
      }
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800 bg-zinc-900/90">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ne yapmak istiyorsunuz? Komut veya eylem arayın..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <kbd className="text-[10px] font-mono bg-zinc-800 border border-zinc-700 text-zinc-400 px-1.5 py-0.5 rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              Eşleşen komut bulunamadı.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    item.action()
                    onClose()
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-zinc-100'
                      : 'hover:bg-zinc-800/60 text-zinc-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg ${
                        isSelected ? 'bg-indigo-500/30' : 'bg-zinc-800'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-zinc-200">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-800/80 px-1.5 py-0.2 rounded">
                          {item.category}
                        </span>
                      </div>
                      {item.subtitle && (
                        <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.shortcut && (
                    <kbd className="text-[10px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700 px-1.5 py-0.5 rounded shrink-0">
                      {item.shortcut}
                    </kbd>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-t border-zinc-800 text-[10px] text-zinc-500 select-none">
          <div className="flex items-center gap-3">
            <span>↑↓ Gezin</span>
            <span>↵ Seç</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isWatcherActive ? 'bg-emerald-500' : 'bg-zinc-600'
              }`}
            />
            <span>Pano İzleyici: {isWatcherActive ? 'Aktif' : 'Kapalı'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

