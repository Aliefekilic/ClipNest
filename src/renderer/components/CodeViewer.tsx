import React, { useState } from 'react'
import { Copy, Check, Terminal } from 'lucide-react'
import { api } from '../services/api'

interface CodeViewerProps {
  code: string
  language?: string
  showLineNumbers?: boolean
  maxHeight?: string
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
  code,
  language = 'javascript',
  showLineNumbers = true,
  maxHeight = 'max-h-96',
}) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await api.copyToClipboard(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Hafif ve hızlı sözdizimi renklendirmesi
  const highlightSyntax = (line: string): React.ReactNode[] => {
    // String, yorum, anahtar kelime, sayı ayrıştırması
    const tokens: React.ReactNode[] = []
    let remaining = line
    let keyIdx = 0

    // Yorum satırı kontrolü
    if (/^\s*(\/\/|#|\/\*)/.test(remaining)) {
      return [<span key={0} className="text-zinc-500 italic">{remaining}</span>]
    }

    const regex =
      /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:const|let|var|function|return|if|else|for|while|import|from|export|default|class|extends|interface|type|def|async|await|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|GROUP|BY|ORDER|null|undefined|true|false)\b)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*(?=\s*\()|\bconsole\b)/g

    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(remaining)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(
          <span key={keyIdx++} className="text-zinc-200">
            {remaining.substring(lastIndex, match.index)}
          </span>
        )
      }

      if (match[1]) {
        // String
        tokens.push(
          <span key={keyIdx++} className="text-emerald-400">
            {match[1]}
          </span>
        )
      } else if (match[2]) {
        // Keyword
        tokens.push(
          <span key={keyIdx++} className="text-indigo-400 font-semibold">
            {match[2]}
          </span>
        )
      } else if (match[3]) {
        // Number
        tokens.push(
          <span key={keyIdx++} className="text-amber-400">
            {match[3]}
          </span>
        )
      } else if (match[4]) {
        // Function / Method
        tokens.push(
          <span key={keyIdx++} className="text-sky-300">
            {match[4]}
          </span>
        )
      }

      lastIndex = regex.lastIndex
    }

    if (lastIndex < remaining.length) {
      tokens.push(
        <span key={keyIdx++} className="text-zinc-200">
          {remaining.substring(lastIndex)}
        </span>
      )
    }

    return tokens.length > 0 ? tokens : [<span key={0} className="text-zinc-200">{line}</span>]
  }

  const lines = code.split('\n')

  return (
    <div className="relative rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden font-mono text-xs shadow-inner">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900/80 border-b border-zinc-800/80 text-[11px] text-zinc-400 select-none">
        <div className="flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span className="uppercase tracking-wider font-semibold text-zinc-300">
            {language}
          </span>
          <span className="text-[10px] text-zinc-500 font-sans">
            ({lines.length} satır)
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
          title="Kodu Kopyala"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 text-[10px]">Kopyalandı</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="text-[10px]">Kopyala</span>
            </>
          )}
        </button>
      </div>

      {/* Code Container */}
      <div className={`p-3 overflow-x-auto overflow-y-auto ${maxHeight} text-zinc-200 leading-relaxed font-mono`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-zinc-900/40 transition-colors">
                {showLineNumbers && (
                  <td className="pr-4 text-right text-zinc-600 select-none text-[10px] align-top w-8">
                    {idx + 1}
                  </td>
                )}
                <td className="whitespace-pre font-mono text-[11px]">
                  {highlightSyntax(line)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

