import { clipboard, BrowserWindow } from 'electron'
import * as db from '../database'
import * as fileService from './fileService'
import { fetchUrlMetadata } from './metaService'

let watcherInterval: NodeJS.Timeout | null = null
let lastText = ''
let lastImageHash = ''
let isInternalCopy = false
let internalCopyTimeout: NodeJS.Timeout | null = null
let isEnabled = true

export function setInternalCopyFlag(): void {
  isInternalCopy = true
  if (internalCopyTimeout) clearTimeout(internalCopyTimeout)
  internalCopyTimeout = setTimeout(() => {
    isInternalCopy = false
  }, 1200)
}

function detectCodeLanguage(text: string): string | null {
  const trimmed = text.trim()
  if (trimmed.length < 15) return null

  // HTML / XML
  if (/^<(!DOCTYPE|html|div|span|p|a|svg|script|template)[^>]*>/i.test(trimmed)) {
    return 'html'
  }
  // Python
  if (/(def\s+\w+\s*\(|import\s+\w+|from\s+\w+\s+import|elif\s+|print\(|:\s*\n\s+)/.test(trimmed)) {
    return 'python'
  }
  // SQL
  if (/\b(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|WHERE|JOIN)\b/i.test(trimmed) && trimmed.length < 500) {
    return 'sql'
  }
  // JSON
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed)
      return 'json'
    } catch {}
  }
  // JavaScript / TypeScript / C# / Java / C++
  if (
    /(const|let|var|function|return|=>|interface|type\s+\w+\s*=|class\s+\w+|console\.log|async\s+function|export\s+(default|const|let))/.test(
      trimmed
    )
  ) {
    return 'typescript'
  }

  // Semicolons with braces
  const curlyCount = (trimmed.match(/{|}/g) || []).length
  const semicolonCount = (trimmed.match(/;/g) || []).length
  if (curlyCount >= 2 && semicolonCount >= 2) {
    return 'javascript'
  }

  return null
}

export function startClipboardWatcher(getMainWindow: () => BrowserWindow | null): void {
  if (watcherInterval) return

  // İlk açılışta mevcut panoyu al ki açılır açılmaz önceki kopyayı tekrar kaydetmesin
  try {
    const rawText = (clipboard as any).readText ? (clipboard as any).readText() : ''
    lastText = typeof rawText === 'string' ? rawText.trim() : ''
    const img = (clipboard as any).readImage ? (clipboard as any).readImage() : null
    if (img && !img.isEmpty()) {
      lastImageHash = img.toBitmap().toString('hex').slice(0, 40)
    }
  } catch {}

  watcherInterval = setInterval(async () => {
    if (!isEnabled || isInternalCopy) return

    try {
      // 1. Metin kontrolü
      const raw = (clipboard as any).readText ? (clipboard as any).readText() : ''
      const currentText = typeof raw === 'string' ? raw.trim() : ''
      if (currentText && currentText !== lastText && currentText.length > 1) {
        lastText = currentText

        // Link mi?
        const isUrl = /^https?:\/\/[^\s]+$/i.test(currentText)
        if (isUrl) {
          const meta = await fetchUrlMetadata(currentText)
          const newItem = db.saveItem({
            type: 'link',
            title: meta.title || meta.domain || 'Bağlantı',
            source_url: currentText,
            content_text: meta.description || '',
            meta_info: JSON.stringify(meta),
            tags: ['Pano', 'Web'],
          })
          const win = getMainWindow()
          if (win && !win.isDestroyed()) {
            win.webContents.send('clipboard-captured', newItem)
          }
          return
        }

        // Kod mu?
        const detectedLang = detectCodeLanguage(currentText)
        if (detectedLang) {
          const firstLine = currentText.split('\n')[0].slice(0, 45)
          const newItem = db.saveItem({
            type: 'code',
            title: `${detectedLang.toUpperCase()} Parçacığı: ${firstLine}`,
            content_text: currentText,
            language: detectedLang,
            tags: ['Pano', detectedLang.toUpperCase()],
          })
          const win = getMainWindow()
          if (win && !win.isDestroyed()) {
            win.webContents.send('clipboard-captured', newItem)
          }
          return
        }

        // Normal not / metin
        if (currentText.length >= 2) {
          const firstLine = currentText.split('\n')[0].slice(0, 50)
          const newItem = db.saveItem({
            type: 'note',
            title: firstLine || 'Pano Notu',
            content_text: currentText,
            tags: ['Pano'],
          })
          const win = getMainWindow()
          if (win && !win.isDestroyed()) {
            win.webContents.send('clipboard-captured', newItem)
          }
          return
        }
      }

      // 2. Görsel kontrolü
      const currentImage = (clipboard as any).readImage ? (clipboard as any).readImage() : null
      if (currentImage && !currentImage.isEmpty()) {
        const bmp = currentImage.toBitmap()
        const hash = bmp.toString('hex').slice(0, 40)
        if (hash !== lastImageHash) {
          lastImageHash = hash
          const dataUrl = currentImage.toDataURL()
          const saved = fileService.saveMediaFile(dataUrl, 'clipboard_capture.png')
          const newItem = db.saveItem({
            type: 'image',
            title: `Pano Ekran Alıntısı (${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })})`,
            file_path: saved.filePath,
            file_name: saved.fileName,
            file_size: saved.fileSize,
            data_url: dataUrl,
            tags: ['Pano', 'Ekran Görüntüsü'],
          })
          const win = getMainWindow()
          if (win && !win.isDestroyed()) {
            win.webContents.send('clipboard-captured', newItem)
          }
        }
      }
    } catch (err) {
      // Hata durumunda sessizce devam et
    }
  }, 900)
}

export function stopClipboardWatcher(): void {
  if (watcherInterval) {
    clearInterval(watcherInterval)
    watcherInterval = null
  }
}

export function toggleClipboardWatcher(): boolean {
  isEnabled = !isEnabled
  return isEnabled
}

export function isClipboardWatcherActive(): boolean {
  return isEnabled
}
