import React, { useState, useEffect } from 'react'
import {
  X,
  Star,
  Trash2,
  FolderOpen,
  Edit2,
  Save,
  Image as ImageIcon,
  Lock,
  Unlock,
} from 'lucide-react'
import { ClipItem, Collection } from '../types'
import { api } from '../services/api'
import { CodeViewer } from './CodeViewer'
import { MarkdownViewer } from './MarkdownViewer'
import { LinkPreviewCard } from './LinkPreviewCard'
import { PinModal } from './PinModal'

interface ItemDetailModalProps {
  item: ClipItem | null
  isOpen: boolean
  onClose: () => void
  onUpdate: (updated: ClipItem) => void
  onDelete: (id: string) => void
  collections: Collection[]
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  collections,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(item?.title || '')
  const [contentText, setContentText] = useState(item?.content_text || '')
  const [tagsInput, setTagsInput] = useState((item?.tags || []).join(', '))
  const [collectionId, setCollectionId] = useState(item?.collection_id || '')
  const [imgSrc, setImgSrc] = useState<string | null>(item?.data_url || null)

  // PIN Kilidi Durumu
  const [isUnlocked, setIsUnlocked] = useState(!item?.is_locked)
  const [pinModalMode, setPinModalMode] = useState<'unlock' | 'set' | null>(null)

  useEffect(() => {
    if (!item) return

    setTitle(item.title)
    setContentText(item.content_text || '')
    setTagsInput((item.tags || []).join(', '))
    setCollectionId(item.collection_id || '')
    setIsEditing(false)
    setIsUnlocked(!item.is_locked)

    if (item.data_url) {
      setImgSrc(item.data_url)
    } else if (item.file_path) {
      api.getFileDataUrl(item.file_path).then((url) => {
        if (url) setImgSrc(url)
      })
    } else {
      setImgSrc(null)
    }
  }, [item])

  if (!isOpen || !item) return null

  const handleToggleFavorite = async () => {
    const newFav = await api.toggleFavorite(item.id)
    onUpdate({ ...item, is_favorite: newFav ? 1 : 0 })
  }

  const handleSaveEdit = async () => {
    const updatedTags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean)

    const updated = await api.updateItem(item.id, {
      title,
      content_text: contentText,
      tags: updatedTags,
      collection_id: collectionId || undefined,
    })

    onUpdate(updated)
    setIsEditing(false)
  }

  const handleTodoToggle = async (newContent: string) => {
    setContentText(newContent)
    const updated = await api.updateItem(item.id, {
      content_text: newContent,
    })
    onUpdate(updated)
  }

  const handleToggleLock = () => {
    if (item.is_locked) {
      // Kilidi kaldır
      api.updateItem(item.id, { is_locked: 0 }).then((updated) => {
        onUpdate(updated)
        setIsUnlocked(true)
      })
    } else {
      // Kilitlemek istiyor: PIN var mı kontrol et
      if (!api.hasMasterPin()) {
        setPinModalMode('set')
      } else {
        api.updateItem(item.id, { is_locked: 1 }).then((updated) => {
          onUpdate(updated)
          setIsUnlocked(false)
        })
      }
    }
  }

  const handleOpenFile = async () => {
    if (item.file_path) {
      await api.openPath(item.file_path)
    }
  }

  const handleShowInFolder = async () => {
    if (item.file_path) {
      await api.showItemInFolder(item.file_path)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-150">
        <div className="w-full max-w-2xl rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
          {/* Başlık Çubuğu */}
          <div className="px-5 py-3 border-b border-zinc-800 flex items-center justify-between gap-3 bg-zinc-900">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 border border-zinc-700">
                {item.type}
              </span>
              {isEditing ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1 text-xs text-white w-full focus:outline-none focus:border-indigo-500"
                />
              ) : (
                <h2 className="text-sm font-semibold text-zinc-100 truncate">
                  {item.title}
                </h2>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Kilit Butonu */}
              <button
                onClick={handleToggleLock}
                title={item.is_locked ? 'Kilidi Kaldır' : 'PIN ile Kilitle'}
                className={`p-1.5 rounded-lg transition ${
                  item.is_locked
                    ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                {item.is_locked ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <Unlock className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={handleToggleFavorite}
                title="Favori"
                className={`p-1.5 rounded-lg transition ${
                  item.is_favorite
                    ? 'text-amber-400'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                <Star
                  className={`w-4 h-4 ${
                    item.is_favorite ? 'fill-amber-400' : ''
                  }`}
                />
              </button>

              {isEditing ? (
                <button
                  onClick={handleSaveEdit}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition shadow-md shadow-indigo-600/20"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Kaydet</span>
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  title="Düzenle"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => {
                  onDelete(item.id)
                  onClose()
                }}
                title="Sil"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Gövde Alanı */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {item.is_locked && !isUnlocked ? (
              <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Lock className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Bu Kayıt PIN Kodu ile Kilitlenmiş
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 max-w-sm">
                    İçeriği görüntülemek ve düzenlemek için güvenlik PIN kodunuzu girmelisiniz.
                  </p>
                </div>
                <button
                  onClick={() => setPinModalMode('unlock')}
                  className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition shadow-lg shadow-indigo-600/30"
                >
                  Kilidi Aç
                </button>
              </div>
            ) : (
              <>
                {/* Görsel Detayı */}
                {item.type === 'image' && (
                  <div className="space-y-3">
                    <div className="rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 flex items-center justify-center p-2 max-h-96">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={item.title}
                          className="max-h-80 w-auto object-contain rounded-lg"
                        />
                      ) : (
                        <div className="p-8 text-zinc-600 text-xs flex flex-col items-center">
                          <ImageIcon className="w-8 h-8 mb-2" />
                          <span>Görsel yüklenemedi</span>
                        </div>
                      )}
                    </div>

                    {item.file_path && (
                      <div className="flex items-center justify-end">
                        <button
                          onClick={handleShowInFolder}
                          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Klasörde Göster</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Kod Detayı */}
                {item.type === 'code' && (
                  <div className="space-y-2">
                    {isEditing ? (
                      <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3">
                        <textarea
                          value={contentText}
                          onChange={(e) => setContentText(e.target.value)}
                          rows={12}
                          className="w-full bg-transparent border-0 font-mono text-xs text-zinc-200 focus:outline-none resize-y"
                        />
                      </div>
                    ) : (
                      <CodeViewer
                        code={item.content_text || ''}
                        language={item.language || 'javascript'}
                        showLineNumbers={true}
                        maxHeight="max-h-[50vh]"
                      />
                    )}
                  </div>
                )}

                {/* Bağlantı Detayı */}
                {item.type === 'link' && item.source_url && (
                  <LinkPreviewCard
                    url={item.source_url}
                    title={item.title}
                    metaJson={item.meta_info}
                    compact={false}
                  />
                )}

                {/* Not Detayı */}
                {item.type === 'note' && (
                  <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4">
                    {isEditing ? (
                      <textarea
                        value={contentText}
                        onChange={(e) => setContentText(e.target.value)}
                        rows={10}
                        placeholder="Markdown destekli not metni..."
                        className="w-full bg-transparent border-0 text-xs text-zinc-200 focus:outline-none resize-y"
                      />
                    ) : (
                      <MarkdownViewer
                        content={item.content_text || ''}
                        onTodoToggle={handleTodoToggle}
                      />
                    )}
                  </div>
                )}

                {/* PDF Detayı */}
                {item.type === 'pdf' && (
                  <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-medium text-zinc-200">
                        {item.file_name || 'PDF Belgesi'}
                      </h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">
                        {item.file_size
                          ? `${(item.file_size / 1024 / 1024).toFixed(2)} MB`
                          : 'PDF'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleOpenFile}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                      >
                        Aç
                      </button>
                      <button
                        onClick={handleShowInFolder}
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 transition"
                        title="Klasörde Göster"
                      >
                        <FolderOpen className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Meta Bilgileri */}
                <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-500 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span>Kayıt Tarihi:</span>
                    <span className="font-mono text-zinc-400">
                      {new Date(item.created_at).toLocaleString('tr-TR')}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">
                          Koleksiyon
                        </label>
                        <select
                          value={collectionId}
                          onChange={(e) => setCollectionId(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
                        >
                          <option value="">Koleksiyon Yok</option>
                          {collections.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">
                          Etiketler (Virgülle ayırın)
                        </label>
                        <input
                          type="text"
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          placeholder="İş, Kod, Proje"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>Etiketler:</span>
                      <div className="flex flex-wrap gap-1">
                        {item.tags && item.tags.length > 0 ? (
                          item.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md"
                            >
                              #{t}
                            </span>
                          ))
                        ) : (
                          <span className="text-zinc-600 italic">Yok</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* PIN Doğrulama / Belirleme Modalı */}
      <PinModal
        isOpen={Boolean(pinModalMode)}
        mode={pinModalMode || 'unlock'}
        onClose={() => setPinModalMode(null)}
        onSuccess={() => {
          if (pinModalMode === 'set') {
            api.updateItem(item.id, { is_locked: 1 }).then((updated) => {
              onUpdate(updated)
              setIsUnlocked(true)
            })
          } else {
            setIsUnlocked(true)
          }
        }}
      />
    </>
  )
}
