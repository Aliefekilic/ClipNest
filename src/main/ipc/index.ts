import { ipcMain, dialog, shell, clipboard, BrowserWindow, app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import * as db from '../database'
import * as fileService from '../services/fileService'
import { fetchUrlMetadata } from '../services/metaService'
import { setInternalCopyFlag, isClipboardWatcherActive, toggleClipboardWatcher } from '../services/clipboardWatcher'

export function registerIpcHandlers(): void {
  // --- VERİTABANI İŞLEMLERİ ---
  ipcMain.handle('db:get-items', async (_event, filters) => {
    return db.getItems(filters)
  })

  ipcMain.handle('db:get-item-by-id', async (_event, id) => {
    return db.getItemById(id)
  })

  ipcMain.handle('db:save-item', async (_event, itemData) => {
    return db.saveItem(itemData)
  })

  ipcMain.handle('db:update-item', async (_event, id, updates) => {
    return db.updateItem(id, updates)
  })

  ipcMain.handle('db:delete-item', async (_event, id, permanent) => {
    return db.deleteItem(id, permanent)
  })

  ipcMain.handle('db:toggle-favorite', async (_event, id) => {
    return db.toggleFavorite(id)
  })

  ipcMain.handle('db:get-tags', async () => {
    return db.getTags()
  })

  ipcMain.handle('db:create-tag', async (_event, name) => {
    return db.createTag(name)
  })

  ipcMain.handle('db:get-collections', async () => {
    return db.getCollections()
  })

  ipcMain.handle('db:create-collection', async (_event, name, icon, color) => {
    return db.createCollection(name, icon, color)
  })

  ipcMain.handle('db:search-items', async (_event, query, type) => {
    return db.searchItems(query, type)
  })

  // --- DOSYA VE SİSTEM İŞLEMLERİ ---
  ipcMain.handle('system:select-file', async (event, options) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win || (undefined as any), {
      title: options?.title || 'Dosya Seç',
      properties: ['openFile'],
      filters: options?.filters || [
        {
          name: 'Desteklenen Dosyalar',
          extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'txt', 'md', 'json', 'ts', 'js'],
        },
        { name: 'Görseller', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] },
        { name: 'PDF Belgeleri', extensions: ['pdf'] },
        { name: 'Tüm Dosyalar', extensions: ['*'] },
      ],
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true }
    }

    const selectedPath = result.filePaths[0]
    const saved = fileService.copyLocalFile(selectedPath)

    return {
      canceled: false,
      filePath: saved.filePath,
      fileName: saved.fileName,
      fileSize: saved.fileSize,
      dataUrl: saved.dataUrl,
    }
  })

  ipcMain.handle('system:save-media-file', async (_event, fileData, fileName) => {
    return fileService.saveMediaFile(fileData, fileName)
  })

  ipcMain.handle('system:get-file-data-url', async (_event, filePath) => {
    return fileService.getFileDataUrl(filePath)
  })

  ipcMain.handle('system:open-path', async (_event, filePath) => {
    if (!filePath || !fs.existsSync(filePath)) {
      throw new Error('Dosya bulunamadı')
    }
    return shell.openPath(filePath)
  })

  ipcMain.handle('system:show-in-folder', async (_event, filePath) => {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath)
    }
  })

  ipcMain.handle('system:copy-to-clipboard', async (_event, text) => {
    setInternalCopyFlag()
    clipboard.writeText(text || '')
  })

  ipcMain.handle('system:fetch-url-meta', async (_event, url: string) => {
    return fetchUrlMetadata(url)
  })

  ipcMain.handle('clipboard:get-watcher-status', async () => {
    return isClipboardWatcherActive()
  })

  ipcMain.handle('clipboard:toggle-watcher', async () => {
    return toggleClipboardWatcher()
  })

  ipcMain.handle('system:get-autolaunch', async () => {
    try {
      const settings = app.getLoginItemSettings()
      return settings.openAtLogin
    } catch {
      return false
    }
  })

  ipcMain.handle('system:set-autolaunch', async (_event, enable: boolean) => {
    try {
      app.setLoginItemSettings({
        openAtLogin: enable,
      })
      return true
    } catch {
      return false
    }
  })

  ipcMain.handle('system:read-clipboard', async () => {
    const text = clipboard.readText()
    const image = (clipboard as any).readImage ? (clipboard as any).readImage() : null
    const hasImage = image && !image.isEmpty()
    let imageBase64: string | undefined = undefined
    let savedFilePath: string | undefined = undefined

    if (hasImage) {
      const dataUrl = image.toDataURL()
      imageBase64 = dataUrl
      // Panodaki görseli hemen disk dosyasına da kaydet
      try {
        const saved = fileService.saveMediaFile(dataUrl, 'clipboard_image.png')
        savedFilePath = saved.filePath
      } catch (err) {
        console.error('Panodaki görsel kaydedilirken hata:', err)
      }
    }

    return {
      text,
      hasImage,
      imageBase64,
      savedFilePath,
    }
  })

  // --- YEDEKLEME VE DIŞA AKTARMA ---
  ipcMain.handle('backup:export', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showSaveDialog(win || (undefined as any), {
      title: 'ClipNest Yedeğini Kaydet',
      defaultPath: `clipnest_yedek_${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON Dosyası', extensions: ['json'] }],
    })

    if (result.canceled || !result.filePath) {
      return { success: false, error: 'İptal edildi' }
    }

    const backupData = db.exportData()
    fs.writeFileSync(result.filePath, JSON.stringify(backupData, null, 2), 'utf-8')
    return { success: true, path: result.filePath }
  })

  ipcMain.handle('backup:import', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win || (undefined as any), {
      title: 'ClipNest Yedeğini Seç',
      properties: ['openFile'],
      filters: [{ name: 'JSON Yedek Dosyası', extensions: ['json'] }],
    })

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, error: 'İptal edildi' }
    }

    try {
      const content = fs.readFileSync(result.filePaths[0], 'utf-8')
      const parsed = JSON.parse(content)
      const count = db.importData(parsed)
      return { success: true, count }
    } catch (err: any) {
      return { success: false, error: err.message || 'Yedek yüklenirken hata oluştu' }
    }
  })
}
