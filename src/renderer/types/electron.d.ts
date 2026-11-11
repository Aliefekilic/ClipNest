import { ClipItem, Tag, Collection, UrlMetadata } from './index'

export interface FileSelectResult {
  canceled: boolean
  filePath?: string
  fileName?: string
  fileSize?: number
  dataUrl?: string
  data?: Uint8Array
}

export interface ElectronAPI {
  getItems: (filters?: {
    type?: string
    favorite?: boolean
    collection_id?: string
    tag?: string
    trashed?: boolean
  }) => Promise<ClipItem[]>
  getItemById: (id: string) => Promise<ClipItem | null>
  saveItem: (itemData: Partial<ClipItem>) => Promise<ClipItem>
  updateItem: (id: string, updates: Partial<ClipItem>) => Promise<ClipItem>
  deleteItem: (id: string, permanent?: boolean) => Promise<boolean>
  toggleFavorite: (id: string) => Promise<boolean>

  getTags: () => Promise<Tag[]>
  createTag: (name: string) => Promise<Tag>
  getCollections: () => Promise<Collection[]>
  createCollection: (name: string, icon?: string, color?: string) => Promise<Collection>

  searchItems: (query: string, type?: string) => Promise<ClipItem[]>

  selectFile: (options?: {
    title?: string
    filters?: { name: string; extensions: string[] }[]
  }) => Promise<FileSelectResult | null>
  saveMediaFile: (
    fileData: Uint8Array | string,
    fileName: string
  ) => Promise<{
    filePath: string
    relativePath: string
    fileName: string
    fileSize: number
    dataUrl: string
  }>
  getFileDataUrl: (filePath: string) => Promise<string | null>
  openPath: (filePath: string) => Promise<string>
  showItemInFolder: (filePath: string) => Promise<void>
  copyToClipboard: (text: string) => Promise<void>
  readClipboard: () => Promise<{
    text: string
    hasImage: boolean
    imageBase64?: string
    savedFilePath?: string
  }>

  fetchUrlMeta: (url: string) => Promise<UrlMetadata>
  getClipboardWatcherStatus: () => Promise<boolean>
  toggleClipboardWatcher: () => Promise<boolean>
  onClipboardCaptured: (callback: (item: ClipItem) => void) => () => void

  getAutolaunch: () => Promise<boolean>
  setAutolaunch: (enable: boolean) => Promise<boolean>

  exportBackup: () => Promise<{ success: boolean; path?: string; error?: string }>
  importBackup: () => Promise<{ success: boolean; count?: number; error?: string }>

  onQuickCaptureTrigger: (callback: () => void) => () => void
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}
