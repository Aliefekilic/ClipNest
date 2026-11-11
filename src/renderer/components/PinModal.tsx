import React, { useState, useEffect, useRef } from 'react'
import { Lock, KeyRound, X, AlertCircle } from 'lucide-react'
import { api } from '../services/api'

interface PinModalProps {
  isOpen: boolean
  mode: 'unlock' | 'set'
  onClose: () => void
  onSuccess: () => void
}

export const PinModal: React.FC<PinModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setPin('')
      setConfirmPin('')
      setError(null)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (pin.length < 4) {
      setError('PIN en az 4 haneli olmalıdır.')
      return
    }

    if (mode === 'set') {
      if (pin !== confirmPin) {
        setError('Girdiğiniz PIN kodları birbiriyle eşleşmiyor.')
        return
      }
      api.setMasterPin(pin)
      onSuccess()
      onClose()
    } else {
      // Unlock
      if (api.verifyMasterPin(pin)) {
        onSuccess()
        onClose()
      } else {
        setError('Hatalı PIN kodu girdiniz!')
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2 text-zinc-100 font-semibold text-sm">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              {mode === 'set' ? (
                <KeyRound className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
            <span>{mode === 'set' ? 'Güvenlik PIN Kodu Belirle' : 'Korumalı İçerik Kilidi'}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-zinc-400 leading-relaxed">
            {mode === 'set'
              ? 'Hassas notlarınızı ve şifrelerinizi kilitlemek için 4-6 haneli bir PIN kodu belirleyin.'
              : 'Bu içeriği görüntülemek için belirlediğiniz güvenlik PIN kodunu girin.'}
          </p>

          {error && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">
              {mode === 'set' ? 'Yeni PIN Kodu' : 'PIN Kodunu Girin'}
            </label>
            <input
              ref={inputRef}
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full text-center tracking-widest text-lg font-mono bg-zinc-950 border border-zinc-800 rounded-lg py-2 text-zinc-100 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {mode === 'set' && (
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                PIN Kodunu Onaylayın
              </label>
              <input
                type="password"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full text-center tracking-widest text-lg font-mono bg-zinc-950 border border-zinc-800 rounded-lg py-2 text-zinc-100 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition"
            >
              İptal
            </button>
            <button
              type="submit"
              className="flex-1 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition shadow-md shadow-indigo-600/30"
            >
              {mode === 'set' ? 'Kaydet' : 'Kilidi Aç'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

