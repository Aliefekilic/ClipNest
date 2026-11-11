import React, { useState, useEffect } from 'react'
import { ExternalLink, Globe, Copy, Check } from 'lucide-react'
import { UrlMetadata } from '../types'
import { api } from '../services/api'

interface LinkPreviewCardProps {
  url: string
  title?: string
  metaJson?: string
  compact?: boolean
}

export const LinkPreviewCard: React.FC<LinkPreviewCardProps> = ({
  url,
  title,
  metaJson,
  compact = false,
}) => {
  const [meta, setMeta] = useState<UrlMetadata | null>(() => {
    if (metaJson) {
      try {
        return JSON.parse(metaJson)
      } catch {}
    }
    return null
  })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!meta && url) {
      api.fetchUrlMeta(url).then((res) => {
        if (res) setMeta(res)
      })
    }
  }, [url, meta])

  let domain = ''
  try {
    domain = new URL(url).hostname
  } catch {
    domain = url
  }

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation()
    api.openPath(url)
  }

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await api.copyToClipboard(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition">
        {meta?.favicon ? (
          <img
            src={meta.favicon}
            alt=""
            className="w-4 h-4 rounded shrink-0 object-contain"
            onError={(e) => {
              ;(e.target as HTMLElement).style.display = 'none'
            }}
          />
        ) : (
          <Globe className="w-4 h-4 text-zinc-500 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-zinc-200 truncate">
            {meta?.title || title || domain}
          </p>
          <p className="text-[10px] text-zinc-500 truncate">{domain}</p>
        </div>
        <button
          onClick={handleOpen}
          className="p-1 text-zinc-400 hover:text-indigo-400 transition"
          title="Tarayıcıda Aç"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 overflow-hidden hover:border-zinc-700 transition shadow-md">
      {/* Cover Image if present */}
      {meta?.image && (
        <div className="w-full h-36 bg-zinc-950 overflow-hidden relative border-b border-zinc-800">
          <img
            src={meta.image}
            alt=""
            className="w-full h-full object-cover"
            onError={(e) => {
              ;(e.target as HTMLElement).style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
        </div>
      )}

      {/* Content */}
      <div className="p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {meta?.favicon ? (
              <img
                src={meta.favicon}
                alt=""
                className="w-4 h-4 rounded shrink-0 object-contain"
                onError={(e) => {
                  ;(e.target as HTMLElement).style.display = 'none'
                }}
              />
            ) : (
              <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
            )}
            <span className="text-[11px] font-mono text-zinc-400 truncate">
              {domain}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleCopy}
              className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
              title="Bağlantıyı Kopyala"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={handleOpen}
              className="p-1 rounded text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 transition"
              title="Tarayıcıda Aç"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <h4 className="text-sm font-semibold text-zinc-100 line-clamp-2 leading-snug">
          {meta?.title || title || domain}
        </h4>

        {meta?.description && (
          <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
            {meta.description}
          </p>
        )}

        <div className="pt-1">
          <a
            href={url}
            onClick={handleOpen}
            className="text-[11px] text-indigo-400 hover:text-indigo-300 font-mono truncate block hover:underline"
          >
            {url}
          </a>
        </div>
      </div>
    </div>
  )
}

