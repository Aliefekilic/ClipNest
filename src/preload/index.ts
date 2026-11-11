import { contextBridge, ipcRenderer } from 'electron'

// Sınırlı ve güvenli IPC köprüsü
contextBridge.exposeInMainWorld('electronAPI', {
  // İçerik İşlemleri
  getItems: (filters?: any) => ipcRenderer.invoke('db:get-items', filters),
  getItemById: (id: string) => ipcRenderer.invoke('db:get-item-by-id', id),
  saveItem: (itemData: any) => ipcRenderer.invoke('db:save-item', itemData),
  updateItem: (id: string, updates: any) => ipcRenderer.invoke('db:update-item', id, updates),
  deleteItem: (id: string, permanent?: boolean) => ipcRenderer.invoke('db:delete-item', id, permanent),
  toggleFavorite: (id: string) => ipcRenderer.invoke('db:toggle-favorite', id),

  // Etiket ve Koleksiyonlar
  getTags: () => ipcRenderer.invoke('db:get-tags'),
  createTag: (name: string) => ipcRenderer.invoke('db:create-tag', name),
  getCollections: () => ipcRenderer.invoke('db:get-collections'),
  createCollection: (name: string, icon?: string, color?: string) =>
    ipcRenderer.invoke('db:create-collection', name, icon, color),

  // Arama (FTS5)
  searchItems: (query: string, type?: string) => ipcRenderer.invoke('db:search-items', query, type),

  // Dosya ve Sistem İşlemleri
  selectFile: (options?: { title?: string; filters?: { name: string; extensions: string[] }[] }) =>
    ipcRenderer.invoke('system:select-file', options),
  saveMediaFile: (fileData: Uint8Array | string, fileName: string) =>
    ipcRenderer.invoke('system:save-media-file', fileData, fileName),
  getFileDataUrl: (filePath: string) => ipcRenderer.invoke('system:get-file-data-url', filePath),
  openPath: (filePath: string) => ipcRenderer.invoke('system:open-path', filePath),
  showItemInFolder: (filePath: string) => ipcRenderer.invoke('system:show-in-folder', filePath),
  copyToClipboard: (text: string) => ipcRenderer.invoke('system:copy-to-clipboard', text),
  readClipboard: () => ipcRenderer.invoke('system:read-clipboard'),

  // Link Önizleme & Meta Bilgisi
  fetchUrlMeta: (url: string) => ipcRenderer.invoke('system:fetch-url-meta', url),

  // Otomatik Pano İzleyici Kontrolü
  getClipboardWatcherStatus: () => ipcRenderer.invoke('clipboard:get-watcher-status'),
  toggleClipboardWatcher: () => ipcRenderer.invoke('clipboard:toggle-watcher'),
  onClipboardCaptured: (callback: (item: any) => void) => {
    const handler = (_event: any, item: any) => callback(item)
    ipcRenderer.on('clipboard-captured', handler)
    return () => ipcRenderer.removeListener('clipboard-captured', handler)
  },

  // Otomatik Başlatma (Auto-launch)
  getAutolaunch: () => ipcRenderer.invoke('system:get-autolaunch'),
  setAutolaunch: (enable: boolean) => ipcRenderer.invoke('system:set-autolaunch', enable),

  // Yedekleme & Dışa Aktarma
  exportBackup: () => ipcRenderer.invoke('backup:export'),
  importBackup: () => ipcRenderer.invoke('backup:import'),

  // Hızlı yakalama kısayol tetikleyicisi
  onQuickCaptureTrigger: (callback: () => void) => {
    ipcRenderer.on('quick-capture-triggered', callback)
    return () => ipcRenderer.removeListener('quick-capture-triggered', callback)
  },
})
