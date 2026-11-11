import React from 'react'
import {
  Home,
  Image as ImageIcon,
  Code2,
  Link2,
  FileText,
  Star,
  Trash2,
  Settings,
  Plus,
  Tag as TagIcon,
  Layers
} from 'lucide-react'
import { ActiveNav, Collection, Tag } from '../types'

interface SidebarProps {
  activeNav: ActiveNav
  selectedCollection: string | null
  selectedTag: string | null
  collections: Collection[]
  tags: Tag[]
  onSelectNav: (nav: ActiveNav) => void
  onSelectCollection: (colId: string | null) => void
  onSelectTag: (tagName: string | null) => void
  onOpenNewCollection: () => void
  onOpenNewTag: () => void
  onOpenSettings: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  selectedCollection,
  selectedTag,
  collections,
  tags,
  onSelectNav,
  onSelectCollection,
  onSelectTag,
  onOpenNewCollection,
  onOpenNewTag,
  onOpenSettings,
}) => {
  const mainNavItems = [
    { id: 'all', label: 'Tüm Kayıtlar', icon: Home },
    { id: 'image', label: 'Ekran Görüntüleri', icon: ImageIcon },
    { id: 'code', label: 'Kod Parçacıkları', icon: Code2 },
    { id: 'link', label: 'Bağlantılar', icon: Link2 },
    { id: 'note', label: 'Notlar', icon: FileText },
    { id: 'favorites', label: 'Favoriler', icon: Star },
    { id: 'trash', label: 'Çöp Kutusu', icon: Trash2 },
  ]

  return (
    <aside className="w-60 bg-zinc-950 border-r border-zinc-800/80 flex flex-col h-screen select-none z-20">
      {/* Logo & Başlık */}
      <div className="px-4 py-4 flex items-center gap-2.5 border-b border-zinc-800/80">
        <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
          <Layers className="w-4 h-4" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-sm text-zinc-100">ClipNest</span>
          <span className="text-[10px] text-zinc-500 font-mono">v1.0</span>
        </div>
      </div>

      {/* Menü */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        <div>
          <div className="text-[10px] font-semibold text-zinc-500 px-2 uppercase tracking-wider mb-1.5">
            Kütüphane
          </div>
          <nav className="space-y-0.5">
            {mainNavItems.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.id && !selectedCollection && !selectedTag
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectCollection(null)
                    onSelectTag(null)
                    onSelectNav(item.id as ActiveNav)
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
                    isActive
                      ? 'bg-zinc-800 text-white font-semibold'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Koleksiyonlar */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Koleksiyonlar
            </span>
            <button
              onClick={onOpenNewCollection}
              title="Yeni Koleksiyon"
              className="text-zinc-500 hover:text-zinc-300 p-0.5 rounded hover:bg-zinc-800 transition"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-0.5">
            {collections.map((col) => {
              const isSelected = selectedCollection === col.id
              return (
                <button
                  key={col.id}
                  onClick={() => {
                    onSelectTag(null)
                    onSelectCollection(col.id)
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1 rounded-md text-xs transition ${
                    isSelected
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: col.color || '#71717a' }}
                    />
                    <span className="truncate">{col.name}</span>
                  </div>
                  {typeof col.count === 'number' && (
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {col.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Etiketler */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              Etiketler
            </span>
            <button
              onClick={onOpenNewTag}
              title="Yeni Etiket"
              className="text-zinc-500 hover:text-zinc-300 p-0.5 rounded hover:bg-zinc-800 transition"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1 px-1">
            {tags.map((tag) => {
              const isSelected = selectedTag === tag.name
              return (
                <button
                  key={tag.id}
                  onClick={() => {
                    onSelectCollection(null)
                    onSelectTag(isSelected ? null : tag.name)
                  }}
                  className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded transition ${
                    isSelected
                      ? 'bg-zinc-700 text-white'
                      : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 border border-zinc-800'
                  }`}
                >
                  <TagIcon className="w-2.5 h-2.5 text-zinc-500" />
                  <span>{tag.name}</span>
                </button>
              )
            })}
            {tags.length === 0 && (
              <p className="text-[11px] text-zinc-600 px-1 py-0.5">Etiket yok</p>
            )}
          </div>
        </div>
      </div>

      {/* Alt Bölüm */}
      <div className="p-2 border-t border-zinc-800/80">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition"
        >
          <Settings className="w-3.5 h-3.5 text-zinc-500" />
          <span>Ayarlar & Yedek</span>
        </button>
      </div>
    </aside>
  )
}
