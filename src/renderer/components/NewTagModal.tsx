import React, { useState } from 'react'
import { X, Tag as TagIcon } from 'lucide-react'

interface NewTagModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (name: string) => void
}

export const NewTagModal: React.FC<NewTagModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const [name, setName] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreated(name.trim().replace(/^#/, ''))
    setName('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-xl bg-zinc-900 border border-zinc-800 shadow-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TagIcon className="w-4 h-4 text-zinc-400" />
            <h3 className="text-xs font-semibold text-zinc-100">Yeni Etiket</h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Etiket Adı
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: tasarim, react, notlar"
              autoFocus
              required
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-md text-xs text-zinc-400 hover:text-white"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-3 py-1 rounded-md bg-zinc-100 hover:bg-white text-zinc-900 text-xs font-medium transition"
            >
              Ekle
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
