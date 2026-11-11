import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  Image as ImageIcon,
  Code2,
  Link2,
  FileText,
  FileCheck2,
  Clipboard,
  Upload,
  Trash2,
  RefreshCw
} from 'lucide-react'
import { ClipType, Collection } from '../types'
import { api } from '../services/api'

interface QuickCaptureModalProps {
  isOpen: boolean
  onClose: () => void
  onSaved: () => void
  collections: Collection[]
}

export const QuickCaptureModal: React.FC<QuickCaptureModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  collections,
}) => {
  const [type, setType] = useState<ClipType>('note')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [tagsInput, setTagsInput] = useState('')
  const [selectedCollection, setSelectedCollection] = useState('')
  
  // Dosya & Görsel Durumları
  const [filePath, setFilePath] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Modal kapandığında formu sıfırla
  useEffect(() => {
    if (!isOpen) {
      setTitle('')
      setContent('')
      setSourceUrl('')
      setTagsInput('')
      setFilePath('')
      setFileName('')
      setFileSize(0)
      setImagePreview(null)
      setIsSaving(false)
    }
  }, [isOpen])

  // Panodan otomatik yapıştırma
  const handlePasteFromClipboard = async () => {
    const clip = await api.readClipboard()
    if (clip.hasImage && clip.imageBase64) {
      setType('image')
      setTitle((prev) => prev || `Ekran Görüntüsü - ${new Date().toLocaleTimeString('tr-TR')}`)
      setImagePreview(clip.imageBase64)
      
      // Dosyayı diske kaydet
      const saved = await api.saveMediaFile(clip.imageBase64, 'screenshot.png')
      setFilePath(saved.filePath)
      setFileName('screenshot.png')
      setFileSize(saved.fileSize)
    } else if (clip.text) {
      const trimmed = clip.text.trim()
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        setType('link')
        setSourceUrl(trimmed)
        setTitle((prev) => prev || trimmed.slice(0, 40))
        api.fetchUrlMeta(trimmed).then((meta) => {
          if (meta?.title) setTitle(meta.title)
          if (meta?.description) setContent(meta.description)
        })
      } else if (
        trimmed.includes('{') ||
        trimmed.includes('function') ||
        trimmed.includes('const ') ||
        trimmed.includes('import ') ||
        trimmed.includes('def ') ||
        trimmed.includes('class ')
      ) {
        setType('code')
        setContent(trimmed)
        setTitle((prev) => prev || `Kod Parçası - ${new Date().toLocaleTimeString('tr-TR')}`)
      } else {
        setType('note')
        setContent(trimmed)
        setTitle((prev) => prev || trimmed.slice(0, 35) + (trimmed.length > 35 ? '...' : ''))
      }
    }
  }

  // Global Ctrl+V dinleyicisi (Modal açıkken görsel yapıştırmayı anında yakalar)
  useEffect(() => {
    if (!isOpen) return
    const handleWindowPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile()
          if (file) {
            e.preventDefault()
            handleFileSelected(file)
            break
          }
        }
      }
    }
    window.addEventListener('paste', handleWindowPaste)
    return () => window.removeEventListener('paste', handleWindowPaste)
  }, [isOpen])

  // Dosyayı (File nesnesini) okuma ve kaydetme
  const handleFileSelected = (file: File) => {
    const reader = new FileReader()
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string
      if (file.type.startsWith('image/')) {
        setType('image')
        setImagePreview(dataUrl)
        setFileName(file.name)
        setFileSize(file.size)
        setTitle((prev) => prev || file.name.replace(/\.[^/.]+$/, ''))

        // Electron veya yerel depolamaya kaydet
        try {
          const saved = await api.saveMediaFile(dataUrl, file.name)
          setFilePath(saved.filePath)
        } catch {
          setFilePath(dataUrl)
        }
      } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setType('pdf')
        setFileName(file.name)
        setFileSize(file.size)
        setTitle((prev) => prev || file.name.replace(/\.[^/.]+$/, ''))
        try {
          const saved = await api.saveMediaFile(dataUrl, file.name)
          setFilePath(saved.filePath)
        } catch {
          setFilePath(dataUrl)
        }
      }
    }
    reader.readAsDataURL(file)
  }

  // Electron yerel dosya seçici penceresi
  const handleOpenFileDialog = async () => {
    if (window.electronAPI) {
      const res = await api.selectFile({
        title: type === 'image' ? 'Görsel Seç' : 'PDF Belgesi Seç',
        filters:
          type === 'image'
            ? [{ name: 'Görseller', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }]
            : [{ name: 'PDF Belgeleri', extensions: ['pdf'] }],
      })

      if (res && !res.canceled && res.filePath) {
        setFilePath(res.filePath)
        setFileName(res.fileName || '')
        setFileSize(res.fileSize || 0)
        if (res.dataUrl) {
          setImagePreview(res.dataUrl)
        } else {
          const dataUrl = await api.getFileDataUrl(res.filePath)
          if (dataUrl) setImagePreview(dataUrl)
        }

        setTitle((prev) => prev || res.fileName?.replace(/\.[^/.]+$/, '') || 'Dosya Kaydı')
      }
    } else {
      // Tarayıcı fallback
      fileInputRef.current?.click()
    }
  }

  // Sürükle-bırak desteği
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelected(e.dataTransfer.files[0])
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() && !content.trim() && !filePath && !imagePreview && !sourceUrl.trim()) return

    setIsSaving(true)
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean)

      let meta_info: string | undefined = undefined
      if (type === 'link' && sourceUrl.trim()) {
        try {
          const meta = await api.fetchUrlMeta(sourceUrl.trim())
          if (meta) meta_info = JSON.stringify(meta)
        } catch {}
      }

      await api.saveItem({
        type,
        title: title.trim() || 'Başlıksız Kayıt',
        content_text: content.trim(),
        source_url: sourceUrl.trim(),
        file_path: filePath,
        file_name: fileName,
        file_size: fileSize,
        data_url: imagePreview || undefined,
        language: type === 'code' ? language : undefined,
        tags: parsedTags,
        collection_id: selectedCollection || undefined,
        meta_info,
        is_favorite: 0,
      })

      onSaved()
      onClose()
    } catch (err) {
      console.error('Kaydetme hatası:', err)
    } finally {
      setIsSaving(false)
    }
  }

  if (!isOpen) return null

  const types = [
    { id: 'image', label: 'Görsel', icon: ImageIcon },
    { id: 'code', label: 'Kod Parçası', icon: Code2 },
    { id: 'link', label: 'Bağlantı', icon: Link2 },
    { id: 'note', label: 'Not', icon: FileText },
    { id: 'pdf', label: 'PDF', icon: FileCheck2 },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Başlık Çubuğu */}
        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-100">Yeni İçerik Ekle</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePasteFromClipboard}
              type="button"
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-2.5 py-1 rounded-md border border-zinc-700/60 transition"
              title="Panodaki metin veya görseli algıla"
            >
              <Clipboard className="w-3.5 h-3.5 text-zinc-400" />
              <span>Panodan Yapıştır</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tür Seçici Sekmeler (Sade, Profesyonel Butonlar) */}
        <div className="px-4 py-2.5 grid grid-cols-5 gap-1.5 border-b border-zinc-800 bg-zinc-900/50">
          {types.map((t) => {
            const Icon = t.icon
            const isSelected = type === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id as ClipType)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition ${
                  isSelected
                    ? 'bg-zinc-800 text-white border border-zinc-700'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        {/* Form Alanı */}
        <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Başlık */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Başlık
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Login Ekran Tasarımı"
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 transition"
            />
          </div>

          {/* Görsel Alanı */}
          {type === 'image' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Görsel
              </label>

              {/* Gizli Standart File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileSelected(e.target.files[0])
                  }
                }}
              />

              {imagePreview ? (
                <div className="relative rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden">
                  <div className="max-h-56 flex items-center justify-center p-2 bg-black/40">
                    <img
                      src={imagePreview}
                      alt="Seçilen görsel"
                      className="max-h-52 w-auto object-contain rounded"
                    />
                  </div>
                  <div className="p-2 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                    <span className="truncate max-w-[200px] text-zinc-300">{fileName || 'Görsel'}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleOpenFileDialog}
                        className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                      >
                        <RefreshCw className="w-3 h-3" /> Değiştir
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null)
                          setFilePath('')
                          setFileName('')
                        }}
                        className="p-1 rounded text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={handleOpenFileDialog}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragOver(true)
                  }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={handleDrop}
                  className={`border border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition ${
                    isDragOver
                      ? 'border-indigo-500 bg-zinc-800/40'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700 hover:bg-zinc-900/50'
                  }`}
                >
                  <Upload className="w-5 h-5 text-zinc-400 mb-2" />
                  <span className="text-xs text-zinc-300 font-medium">
                    Görsel yüklemek için tıklayın veya sürükleyin
                  </span>
                  <span className="text-[11px] text-zinc-500 mt-1">
                    PNG, JPG, WEBP • Panodan Ctrl+V ile de yapıştırabilirsiniz
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Kod Alanı */}
          {type === 'code' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-zinc-300">Kod</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-zinc-800 text-zinc-300 text-xs rounded-md px-2 py-0.5 border border-zinc-700 focus:outline-none"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="html">HTML</option>
                  <option value="css">CSS</option>
                  <option value="sql">SQL</option>
                  <option value="rust">Rust</option>
                  <option value="go">Go</option>
                  <option value="json">JSON</option>
                  <option value="bash">Bash / Shell</option>
                </select>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="Kodunuzu buraya yapıştırın..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
              />
            </div>
          )}

          {/* Bağlantı Alanı */}
          {type === 'link' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  URL
                </label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://github.com"
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Açıklama (Opsiyonel)
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={2}
                  placeholder="Bağlantı hakkında kısa not..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                />
              </div>
            </>
          )}

          {/* Not Alanı */}
          {type === 'note' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Not
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                placeholder="Not içeriğinizi buraya yazın..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
              />
            </div>
          )}

          {/* PDF Alanı */}
          {type === 'pdf' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                PDF Belgesi
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileSelected(e.target.files[0])
                  }
                }}
              />
              <div
                onClick={handleOpenFileDialog}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragOver(true)
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className="border border-dashed border-zinc-800 rounded-lg p-5 flex flex-col items-center justify-center cursor-pointer bg-zinc-950 hover:border-zinc-700 transition"
              >
                <FileCheck2 className="w-5 h-5 text-zinc-400 mb-1.5" />
                <span className="text-xs text-zinc-300 font-medium">
                  {fileName ? fileName : 'PDF belgesi seçmek için tıklayın'}
                </span>
                <span className="text-[11px] text-zinc-500 mt-0.5">
                  Maksimum 50 MB
                </span>
              </div>
            </div>
          )}

          {/* Koleksiyon & Etiketler */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Koleksiyon
              </label>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="">Koleksiyon Yok</option>
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Etiketler
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="tasarım, react, notlar..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
              />
            </div>
          </div>

          {/* Butonlar */}
          <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-semibold shadow-sm transition disabled:opacity-50"
            >
              {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
