import React from 'react'
import { Plus } from 'lucide-react'

interface DashboardBannerProps {
  todayCount: number
  onOpenQuickCapture: () => void
}

export const DashboardBanner: React.FC<DashboardBannerProps> = ({
  todayCount,
  onOpenQuickCapture,
}) => {
  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div>
        <h1 className="text-sm font-semibold text-zinc-100">
          Dijital Hafıza Merkezi
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          {todayCount > 0
            ? `Bugün ${todayCount} yeni içerik kaydettiniz. Tüm verileriniz yerel cihazınızda güvende.`
            : 'Ekran görüntülerini, kod parçalarını, bağlantıları ve belgeleri tek tıkla arşivleyin.'}
        </p>
      </div>

      <button
        onClick={onOpenQuickCapture}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>İçerik Ekle</span>
      </button>
    </div>
  )
}
