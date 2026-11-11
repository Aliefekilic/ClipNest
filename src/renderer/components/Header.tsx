import React, { useEffect, useRef } from 'react'
import {
  Search,
  Plus,
  Star,
  Database,
  Command,
  ClipboardCheck,
  ClipboardX,
} from 'lucide-react'

interface HeaderProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  totalCount: number
  favoriteCount: number
  onOpenQuickCapture: () => void
  onOpenCommandPalette: () => void
  isWatcherActive: boolean
  onToggleWatcher: () => void
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  totalCount,
  favoriteCount,
  onOpenQuickCapture,
  onOpenCommandPalette,
  isWatcherActive,
  onToggleWatcher,
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <header className="h-14 border-b border-zinc-800/80 bg-zinc-950 px-5 flex items-center justify-between gap-4 z-10 select-none">
      {/* Arama Alanı */}
      <div className="flex-1 max-w-md relative">
        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="İçerik, kod, etiket veya başlıkta ara... (Ctrl + K)"
          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-16 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 transition"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
          <kbd className="text-[10px] bg-zinc-800 border border-zinc-700 text-zinc-400 px-1 py-0.2 rounded font-mono">
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Sağ Bar: Komut Paleti, Pano İzleyici, Sayaçlar & Yeni Kayıt */}
      <div className="flex items-center gap-2.5">
        {/* Komut Paleti Butonu */}
        <button
          onClick={onOpenCommandPalette}
          title="Komut Paletini Aç (Ctrl + P)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs transition"
        >
          <Command className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden md:inline text-[11px]">Komutlar</span>
          <kbd className="hidden md:inline text-[10px] bg-zinc-800 border border-zinc-700 text-zinc-400 px-1 rounded font-mono">
            Ctrl P
          </kbd>
        </button>

        {/* Pano İzleyici Göstergesi & Hızlı Aç/Kapa */}
        <button
          onClick={onToggleWatcher}
          title={
            isWatcherActive
              ? 'Otomatik Pano İzleyici Aktif (Kapatmak için tıklayın)'
              : 'Otomatik Pano İzleyici Kapalı (Açmak için tıklayın)'
          }
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition ${
            isWatcherActive
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {isWatcherActive ? (
            <ClipboardCheck className="w-3.5 h-3.5" />
          ) : (
            <ClipboardX className="w-3.5 h-3.5" />
          )}
          <span className="hidden xl:inline text-[11px]">
            {isWatcherActive ? 'Pano: Aktif' : 'Pano: Kapalı'}
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
          <Database className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[11px] text-zinc-400">Toplam:</span>
          <span className="font-semibold text-zinc-200 text-xs font-mono">
            {totalCount}
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
          <Star className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[11px] text-zinc-400">Favori:</span>
          <span className="font-semibold text-zinc-200 text-xs font-mono">
            {favoriteCount}
          </span>
        </div>

        <button
          onClick={onOpenQuickCapture}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-3 py-1.5 rounded-lg shadow-sm shadow-indigo-600/30 transition active:scale-[0.98]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Yeni Kayıt</span>
          <span className="hidden lg:inline text-[10px] text-indigo-200 font-mono ml-0.5">
            Ctrl+Shift+S
          </span>
        </button>
      </div>
    </header>
  )
}
