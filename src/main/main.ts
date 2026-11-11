import { app, BrowserWindow, globalShortcut, Tray, Menu, nativeImage } from 'electron'
import path from 'node:path'
import { initDatabase } from './database'
import { registerIpcHandlers } from './ipc'
import { startClipboardWatcher, isClipboardWatcherActive, toggleClipboardWatcher } from './services/clipboardWatcher'

process.env.APP_ROOT = path.join(__dirname, '..')
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

function createTrayIcon(): Electron.NativeImage {
  // 16x16 PNG indigo tray icon
  const iconBase64 =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAAEAAAAAA0YuksAAAAU0lEQVQ4T2NkoBAwUqifYdQAUgygxADGBgYGsxUrVvyHYkZcCnAYiU8RzIZpBikGqccwA5cZ2AwgNwCSWnxhQ1fASG7sUhhE6RuoYwBZEzEAcQAAl7Qj6W73m2QAAAAASUVORK5CYII='
  return nativeImage.createFromDataURL(iconBase64)
}

function updateTrayMenu() {
  if (!tray) return
  const watcherActive = isClipboardWatcherActive()
  const contextMenu = Menu.buildFromTemplate([
    {
      label: mainWindow?.isVisible() ? "ClipNest'i Gizle" : "ClipNest'i Göster",
      click: () => {
        if (mainWindow?.isVisible()) {
          mainWindow.hide()
        } else {
          mainWindow?.show()
          mainWindow?.focus()
        }
      },
    },
    {
      label: 'Hızlı Yakala (Ctrl+Shift+S)',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
          mainWindow.webContents.send('quick-capture-triggered')
        }
      },
    },
    { type: 'separator' },
    {
      label: watcherActive ? '✓ Otomatik Pano İzleyici Açık' : '○ Otomatik Pano İzleyici Kapalı',
      click: () => {
        toggleClipboardWatcher()
        updateTrayMenu()
      },
    },
    { type: 'separator' },
    {
      label: 'Çıkış',
      click: () => {
        isQuitting = true
        app.quit()
      },
    },
  ])
  tray.setContextMenu(contextMenu)
}

function setupTray() {
  try {
    const icon = createTrayIcon()
    tray = new Tray(icon)
    tray.setToolTip('ClipNest - Dijital Hafızanız')

    tray.on('click', () => {
      if (mainWindow?.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow?.show()
        mainWindow?.focus()
      }
    })

    updateTrayMenu()
  } catch (err) {
    console.error('Tray oluşturulamadı:', err)
  }
}

async function createWindow() {
  const preloadPath = path.join(__dirname, 'index.js')

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 640,
    title: 'ClipNest - Dijital Hafızanız',
    backgroundColor: '#09090b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  })

  // Pencereyi kapatırken tamamen çıkmak yerine sistem tepsisine küçült
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
      updateTrayMenu()
    }
  })

  mainWindow.on('show', () => {
    updateTrayMenu()
  })

  mainWindow.on('hide', () => {
    updateTrayMenu()
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

function registerShortcuts() {
  try {
    const ret = globalShortcut.register('CommandOrControl+Shift+S', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.show()
        mainWindow.focus()
        mainWindow.webContents.send('quick-capture-triggered')
      }
    })

    if (!ret) {
      console.warn('Global kısayol kaydedilemedi.')
    }
  } catch (err) {
    console.error('Kısayol kaydedilirken hata:', err)
  }
}

app.whenReady().then(async () => {
  await initDatabase()
  registerIpcHandlers()
  await createWindow()
  setupTray()
  startClipboardWatcher(() => mainWindow)
  registerShortcuts()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (isQuitting) {
      app.quit()
    }
  }
})
