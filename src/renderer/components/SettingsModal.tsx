import React, { useState, useEffect } from 'react'
import {
  X,
  Settings,
  Download,
  Upload,
  ShieldCheck,
  HardDrive,
  Keyboard,
  CheckCircle2,
  ClipboardList,
  Power,
  Lock,
  KeyRound,
} from 'lucide-react'
import { api } from '../services/api'
import { PinModal } from './PinModal'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  onDataImported: () => void
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  onDataImported,
}) => {
  const [exportStatus, setExportStatus] = useState<string | null>(null)
  const [importStatus, setImportStatus] = useState<string | null>(null)
  const [isWatcherActive, setIsWatcherActive] = useState(true)
  const [isAutolaunchActive, setIsAutolaunchActive] = useState(false)
  const [hasPin, setHasPin] = useState(false)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false)

  useEffect(() => {
    if (isOpen) {
      api.getClipboardWatcherStatus().then(setIsWatcherActive)
      api.getAutolaunch().then(setIsAutolaunchActive)
      setHasPin(api.hasMasterPin())
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleToggleWatcher = async () => {
    const newState = await api.toggleClipboardWatcher()
    setIsWatcherActive(newState)
  }

  const handleToggleAutolaunch = async () => {
    const target = !isAutolaunchActive
    const ok = await api.setAutolaunch(target)
    if (ok) setIsAutolaunchActive(target)
  }

  const handleRemovePin = () => {
    if (window.confirm('Güvenlik PIN kodunu kaldırmak istediğinize emin misiniz?')) {
      api.setMasterPin('')
      setHasPin(false)
    }
  }

  const handleExport = async () => {
    setExportStatus('Yedek hazırlanıyor...')
    const res = await api.exportBackup()
    if (res.success) {
      setExportStatus(
        res.path ? `Yedek kaydedildi: ${res.path}` : 'Yedek başarıyla indirildi.'
      )
    } else {
      setExportStatus(res.error || 'Dışa aktarma iptal edildi.')
    }
    setTimeout(() => setExportStatus(null), 5000)
  }

  const handleImport = async () => {
    setImportStatus('Yedek yükleniyor...')
    const res = await api.importBackup()
    if (res.success) {
      setImportStatus(`${res.count || 0} adet kayıt başarıyla içe aktarıldı.`)
      onDataImported()
    } else {
      setImportStatus(res.error || 'İçe aktarma yapılamadı.')
    }
    setTimeout(() => setImportStatus(null), 5000)
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-150">
        <div className="w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
          {/* Başlık */}
          <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-100">
                Uygulama Ayarları
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 p-1 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Gövde */}
          <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Sistem ve Pano Tercihleri */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <ClipboardList className="w-4 h-4 text-indigo-400" />
                <span>Pano ve Arka Plan Entegrasyonu</span>
              </div>

              {/* Pano İzleyici Toggle */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div>
                  <p className="text-xs text-zinc-200 font-medium">
                    Otomatik Pano İzleyici
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Kopyaladığınız her metin, link ve görseli otomatik hafızaya alır.
                  </p>
                </div>
                <button
                  onClick={handleToggleWatcher}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 ${
                    isWatcherActive ? 'bg-indigo-600 justify-end' : 'bg-zinc-800 justify-start'
                  }`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                </button>
              </div>

              {/* Auto-launch Toggle */}
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-zinc-900">
                <div>
                  <p className="text-xs text-zinc-200 font-medium">
                    Windows Açılışında Başlat
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Bilgisayar açıldığında sistem tepsisinde sessizce çalışmaya başlar.
                  </p>
                </div>
                <button
                  onClick={handleToggleAutolaunch}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 ${
                    isAutolaunchActive ? 'bg-indigo-600 justify-end' : 'bg-zinc-800 justify-start'
                  }`}
                >
                  <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                </button>
              </div>
            </div>

            {/* Güvenlik & PIN Kilidi */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Güvenlik ve PIN Kilidi</span>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                    hasPin
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {hasPin ? 'PIN Aktif' : 'PIN Belirlenmedi'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Hassas notlarınızı ve şifrelerinizi korumak için 4-6 haneli bir PIN kodu kullanabilirsiniz.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => setIsPinModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>{hasPin ? 'PIN Kodunu Değiştir' : 'PIN Kodu Belirle'}</span>
                </button>
                {hasPin && (
                  <button
                    onClick={handleRemovePin}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 text-xs font-medium border border-zinc-800 transition"
                  >
                    Kaldır
                  </button>
                )}
              </div>
            </div>

            {/* Yedekleme */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <HardDrive className="w-4 h-4 text-sky-400" />
                <span>Veri Yedekleme ve Taşıma</span>
              </div>
              <p className="text-xs text-zinc-400">
                Tüm kayıtlarınızı, koleksiyonlarınızı ve etiketlerinizi JSON formatında dışa aktarın veya geri yükleyin.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition"
                >
                  <Download className="w-3.5 h-3.5 text-sky-400" />
                  <span>Yedek İndir (JSON)</span>
                </button>

                <button
                  onClick={handleImport}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Yedek Yükle</span>
                </button>
              </div>

              {exportStatus && (
                <div className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{exportStatus}</span>
                </div>
              )}

              {importStatus && (
                <div className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{importStatus}</span>
                </div>
              )}
            </div>

            {/* Klavye Kısayolları Rehberi */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <Keyboard className="w-4 h-4 text-violet-400" />
                <span>Klavye Kısayolları</span>
              </div>
              <div className="space-y-1.5 text-xs text-zinc-400 pt-1">
                <div className="flex items-center justify-between">
                  <span>Komut Paleti & Eylemler</span>
                  <span className="font-mono bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">
                    Ctrl + P
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Hızlı Arama</span>
                  <span className="font-mono bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">
                    Ctrl + K
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Global Hızlı Kayıt (Pencereyi Öne Getir)</span>
                  <span className="font-mono bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">
                    Ctrl + Shift + S
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Kartlar Arasında Gezinme</span>
                  <span className="font-mono bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-zinc-300 text-[11px]">
                    ↑ ↓ ← → Ok Tuşları
                  </span>
                </div>
              </div>
            </div>

            {/* Gizlilik */}
            <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 flex items-center gap-2.5 text-xs text-zinc-400">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                ClipNest %100 yereldir. Tüm veriler yalnızca bilgisayarınızda SQLite veritabanında saklanır.
              </span>
            </div>

            <div className="text-center pt-1 text-[11px] text-zinc-600 font-mono">
              ClipNest Desktop v1.2.0 • Gelişmiş Pano & Dijital Hafıza
            </div>
          </div>
        </div>
      </div>

      <PinModal
        isOpen={isPinModalOpen}
        mode="set"
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={() => setHasPin(true)}
      />
    </>
  )
}
