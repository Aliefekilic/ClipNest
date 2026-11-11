import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

export function getStorageDirectory(): string {
  const userDataDir = app.getPath('userData')
  const filesDir = path.join(userDataDir, 'ClipNestData', 'files')
  if (!fs.existsSync(filesDir)) {
    fs.mkdirSync(filesDir, { recursive: true })
  }
  return filesDir
}

export function saveMediaFile(
  fileData: Uint8Array | Buffer | string,
  originalFileName: string
): { filePath: string; relativePath: string; fileName: string; fileSize: number; dataUrl: string } {
  const dir = getStorageDirectory()
  const ext = path.extname(originalFileName) || '.png'
  const safeBase = path.basename(originalFileName, ext).replace(/[^a-zA-Z0-9_\-]/g, '_')
  const timestamp = Date.now()
  const uniqueName = `${safeBase}_${timestamp}${ext}`
  const targetPath = path.join(dir, uniqueName)

  let buffer: Buffer
  if (typeof fileData === 'string') {
    // data:image/png;base64,... veya doğrudan base64
    const base64Clean = fileData.replace(/^data:[^;]+;base64,/, '')
    buffer = Buffer.from(base64Clean, 'base64')
  } else if (Buffer.isBuffer(fileData)) {
    buffer = fileData
  } else {
    buffer = Buffer.from(fileData)
  }

  fs.writeFileSync(targetPath, buffer)

  const extClean = ext.toLowerCase().replace('.', '')
  const mimeMap: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    pdf: 'application/pdf',
  }
  const mime = mimeMap[extClean] || 'application/octet-stream'
  const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`

  return {
    filePath: targetPath,
    relativePath: uniqueName,
    fileName: originalFileName,
    fileSize: buffer.length,
    dataUrl,
  }
}

export function copyLocalFile(sourcePath: string): {
  filePath: string
  relativePath: string
  fileName: string
  fileSize: number
  dataUrl: string
} {
  if (!fs.existsSync(sourcePath)) {
    throw new Error('Kaynak dosya bulunamadı')
  }

  const stat = fs.statSync(sourcePath)
  const originalFileName = path.basename(sourcePath)
  const dir = getStorageDirectory()
  const ext = path.extname(originalFileName) || '.bin'
  const safeBase = path.basename(originalFileName, ext).replace(/[^a-zA-Z0-9_\-]/g, '_')
  const uniqueName = `${safeBase}_${Date.now()}${ext}`
  const targetPath = path.join(dir, uniqueName)

  fs.copyFileSync(sourcePath, targetPath)

  const buffer = fs.readFileSync(targetPath)
  const extClean = ext.toLowerCase().replace('.', '')
  const mimeMap: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    pdf: 'application/pdf',
  }
  const mime = mimeMap[extClean] || 'application/octet-stream'
  const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`

  return {
    filePath: targetPath,
    relativePath: uniqueName,
    fileName: originalFileName,
    fileSize: stat.size,
    dataUrl,
  }
}

export function getFileDataUrl(filePath: string): string | null {
  if (!filePath || !fs.existsSync(filePath)) return null
  try {
    const ext = path.extname(filePath).toLowerCase().replace('.', '')
    const mimeMap: Record<string, string> = {
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      gif: 'image/gif',
      svg: 'image/svg+xml',
      pdf: 'application/pdf',
    }
    const mime = mimeMap[ext] || 'application/octet-stream'
    const buffer = fs.readFileSync(filePath)
    return `data:${mime};base64,${buffer.toString('base64')}`
  } catch (e) {
    console.error('Dosya dataUrl okunurken hata:', e)
    return null
  }
}
