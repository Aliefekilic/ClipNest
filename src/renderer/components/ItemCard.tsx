import React, { useState, useEffect } from 'react'
import {
  Image as ImageIcon,
  Code2,
  Link2,
  FileText,
  FileCheck2,
  Star,
  Copy,
  Trash2,
  Lock,
} from 'lucide-react'
import { ClipItem } from '../types'
import { api } from '../services/api'
import { CodeViewer } from './CodeViewer'
import { MarkdownViewer } from './MarkdownViewer'
import { LinkPreviewCard } from './LinkPreviewCard'

interface ItemCardProps {
  item: ClipItem
  viewMode: 'grid' | 'list'
  isSelected?: boolean
  onSelect: (item: ClipItem) => void
  onToggleFavorite: (id: string, e: React.MouseEvent) => void
  onDelete: (id: string, e: React.MouseEvent) => void
  onCopy: (item: ClipItem, e: React.MouseEvent) => void
}

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Az önce'
  if (mins < 60) return `${mins} dk önce`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} sa önce`
  const days = Math.floor(hours / 24)
  return `${days} gün önce`
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  viewMode,
  isSelected = false,
  onSelect,
  onToggleFavorite,
  onDelete,
  onCopy,
}) => {
  const [imgSrc, setImgSrc] = useState<string | null>(item.data_url || null)

  useEffect(() => {
    if (item.data_url) {
      setImgSrc(item.data_url)
    } else if (item.file_path) {
      api.getFileDataUrl(item.file_path).then((url) => {
        if (url) setImgSrc(url)
      })
    }
  }, [item.data_url, item.file_path])

  const getTypeInfo = () => {
    switch (item.type) {
      case 'image':
        return { label: 'Görsel', icon: ImageIcon }
      case 'code':
        return { label: 'Kod', icon: Code2 }
      case 'link':
        return { label: 'Bağlantı', icon: Link2 }
      case 'note':
        return { label: 'Not', icon: FileText }
      case 'pdf':
        return { label: 'PDF', icon: FileCheck2 }
      default:
        return { label: 'Kayıt', icon: FileText }
    }
  }

  const typeInfo = getTypeInfo()
  const Icon = typeInfo.icon

  // Kilitli İçerik Kartı
  const renderLockedPlaceholder = () => (
    <div className="rounded-lg bg-zinc-950/80 border border-zinc-800 p-4 flex flex-col items-center justify-center text-center gap-1.5 py-6">
      <div className="p-2 rounded-full bg-indigo-500/10 text-indigo-400">
        <Lock className="w-4 h-4" />
      </div>
      <span className="text-xs font-medium text-zinc-300">PIN Korumalı İçerik</span>
      <span className="text-[10px] text-zinc-500">Görüntülemek için tıklayın</span>
    </div>
  )

  if (viewMode === 'list') {
    return (
      <div
        onClick={() => onSelect(item)}
        className={`group flex items-center justify-between gap-4 px-3.5 py-2.5 rounded-xl border transition cursor-pointer select-none ${
          isSelected
            ? 'bg-zinc-800/90 border-indigo-500 ring-1 ring-indigo-500'
            : 'bg-zinc-900/60 hover:bg-zinc-800/60 border-zinc-800/80 hover:border-zinc-700'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 shrink-0">
            {item.is_locked ? (
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Icon className="w-3.5 h-3.5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-medium text-zinc-200 truncate">
                {item.title}
              </h3>
              {item.is_locked && (
                <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1 rounded">
                  Kilitli
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {item.tags && item.tags.length > 0 && (
            <div className="hidden md:flex items-center gap-1">
              {item.tags.slice(0, 2).map((t) => (
                <span
                  key={t}
                  className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}

          <span className="text-[11px] text-zinc-500 font-mono">
            {timeAgo(item.created_at)}
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => onCopy(item, e)}
              title="Kopyala"
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-700 transition"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => onToggleFavorite(item.id, e)}
              title="Favori"
              className={`p-1 rounded transition ${
                item.is_favorite
                  ? 'text-amber-400'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  item.is_favorite ? 'fill-amber-400' : ''
                }`}
              />
            </button>
            <button
              onClick={(e) => onDelete(item.id, e)}
              title="Sil"
              className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Grid Mode (Gelişmiş, zengin kart)
  return (
    <div
      onClick={() => onSelect(item)}
      className={`group relative flex flex-col justify-between rounded-2xl border p-3.5 transition cursor-pointer select-none shadow-sm ${
        isSelected
          ? 'bg-zinc-900 border-indigo-500 ring-2 ring-indigo-500/50'
          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
      }`}
    >
      <div>
        {/* Üst Bar */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Icon className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium text-zinc-400">
              {typeInfo.label}
            </span>
            {item.language && (
              <span className="text-[10px] uppercase font-mono px-1 rounded bg-zinc-800 text-zinc-400">
                {item.language}
              </span>
            )}
            {item.is_locked && (
              <span className="flex items-center gap-0.5 text-[10px] text-amber-400 bg-amber-500/10 px-1 py-0.2 rounded border border-amber-500/20 font-mono">
                <Lock className="w-2.5 h-2.5" /> Kilitli
              </span>
            )}
          </div>

          <button
            onClick={(e) => onToggleFavorite(item.id, e)}
            title="Favorilere Ekle"
            className={`p-1 rounded transition ${
              item.is_favorite
                ? 'text-amber-400'
                : 'text-zinc-600 hover:text-zinc-300'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                item.is_favorite ? 'fill-amber-400' : ''
              }`}
            />
          </button>
        </div>

        {/* Başlık */}
        <h3 className="font-medium text-zinc-200 text-xs line-clamp-1 mb-2.5 group-hover:text-white transition">
          {item.title}
        </h3>

        {/* İçerik Alanı */}
        <div className="mb-3">
          {item.is_locked ? (
            renderLockedPlaceholder()
          ) : (
            <>
              {item.type === 'image' && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800/80 h-32 flex items-center justify-center overflow-hidden relative">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-zinc-600">
                      <ImageIcon className="w-6 h-6 mb-1" />
                      <span className="text-[10px]">Önizleme Yok</span>
                    </div>
                  )}
                </div>
              )}

              {item.type === 'code' && item.content_text && (
                <CodeViewer
                  code={item.content_text}
                  language={item.language || 'javascript'}
                  showLineNumbers={false}
                  maxHeight="max-h-28"
                />
              )}

              {item.type === 'link' && item.source_url && (
                <LinkPreviewCard
                  url={item.source_url}
                  title={item.title}
                  metaJson={item.meta_info}
                  compact={true}
                />
              )}

              {item.type === 'note' && item.content_text && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800/80 p-2.5 max-h-32 overflow-hidden relative">
                  <MarkdownViewer content={item.content_text} />
                  <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
                </div>
              )}

              {item.type === 'pdf' && (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800/80 p-3 flex items-center gap-2.5">
                  <FileCheck2 className="w-5 h-5 text-zinc-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-zinc-200 truncate">
                      {item.file_name || 'PDF Belgesi'}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      {item.file_size
                        ? `${(item.file_size / 1024 / 1024).toFixed(2)} MB`
                        : 'PDF'}
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Etiketler */}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {item.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] bg-zinc-800/90 text-zinc-400 px-1.5 py-0.5 rounded-md"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Alt Bar */}
      <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
        <span className="font-mono text-[10px]">{timeAgo(item.created_at)}</span>

        <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition">
          <button
            onClick={(e) => onCopy(item, e)}
            title="Kopyala"
            className="p-1 rounded-md hover:text-white hover:bg-zinc-800 transition"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => onDelete(item.id, e)}
            title="Sil"
            className="p-1 rounded-md hover:text-red-400 hover:bg-zinc-800 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
