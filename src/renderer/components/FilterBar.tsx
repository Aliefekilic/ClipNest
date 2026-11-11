import React from 'react'
import {
  Layers,
  Image as ImageIcon,
  Code2,
  Link2,
  FileText,
  FileCheck2,
  LayoutGrid,
  List,
  X
} from 'lucide-react'

interface FilterBarProps {
  activeType: string
  onTypeChange: (type: string) => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
  selectedTag: string | null
  onClearTag: () => void
  selectedCollectionName?: string | null
  onClearCollection: () => void
  counts: Record<string, number>
}

export const FilterBar: React.FC<FilterBarProps> = ({
  activeType,
  onTypeChange,
  viewMode,
  onViewModeChange,
  selectedTag,
  onClearTag,
  selectedCollectionName,
  onClearCollection,
  counts,
}) => {
  const tabs = [
    { id: 'all', label: 'Tümü', icon: Layers },
    { id: 'image', label: 'Görseller', icon: ImageIcon },
    { id: 'code', label: 'Kod', icon: Code2 },
    { id: 'link', label: 'Bağlantılar', icon: Link2 },
    { id: 'note', label: 'Notlar', icon: FileText },
    { id: 'pdf', label: 'PDF', icon: FileCheck2 },
  ]

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5 select-none">
      {/* Tür Sekmeleri */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeType === tab.id
          const count = counts[tab.id] || 0
          return (
            <button
              key={tab.id}
              onClick={() => onTypeChange(tab.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                isActive
                  ? 'bg-zinc-800 text-white font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {count > 0 && (
                <span className="text-[10px] text-zinc-500 font-mono">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Aktif Filtre Bilgisi */}
      {(selectedTag || selectedCollectionName) && (
        <div className="flex items-center gap-2">
          {selectedTag && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs">
              <span>Etiket: #{selectedTag}</span>
              <button onClick={onClearTag} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          {selectedCollectionName && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs">
              <span>Koleksiyon: {selectedCollectionName}</span>
              <button onClick={onClearCollection} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Görünüm Modu */}
      <div className="flex items-center gap-0.5 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
        <button
          onClick={() => onViewModeChange('grid')}
          title="Kart Görünümü"
          className={`p-1 rounded-md transition ${
            viewMode === 'grid'
              ? 'bg-zinc-800 text-white'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onViewModeChange('list')}
          title="Liste Görünümü"
          className={`p-1 rounded-md transition ${
            viewMode === 'list'
              ? 'bg-zinc-800 text-white'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <List className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
