import React from 'react'
import { CheckSquare, Square, ExternalLink } from 'lucide-react'

interface MarkdownViewerProps {
  content: string
  onTodoToggle?: (newContent: string) => void
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({
  content,
  onTodoToggle,
}) => {
  const lines = content.split('\n')

  const handleToggleTodo = (lineIndex: number) => {
    if (!onTodoToggle) return
    const newLines = [...lines]
    const line = newLines[lineIndex]
    if (line.includes('- [ ] ')) {
      newLines[lineIndex] = line.replace('- [ ] ', '- [x] ')
    } else if (line.includes('- [x] ') || line.includes('- [X] ')) {
      newLines[lineIndex] = line.replace(/- \[[xX]\] /, '- [ ] ')
    }
    onTodoToggle(newLines.join('\n'))
  }

  const renderInline = (text: string): React.ReactNode => {
    // Bold, Italic, Inline Code, Link
    const elements: React.ReactNode[] = []
    let remaining = text
    let k = 0

    const regex =
      /(\*\*[^*]+\*\*)|(\*[^*]+\*)|(`[^`]+`)|(\[[^\]]+\]\([^)]+\))/g

    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(remaining)) !== null) {
      if (match.index > lastIndex) {
        elements.push(remaining.substring(lastIndex, match.index))
      }

      const val = match[0]
      if (val.startsWith('**') && val.endsWith('**')) {
        elements.push(
          <strong key={k++} className="font-semibold text-zinc-100">
            {val.slice(2, -2)}
          </strong>
        )
      } else if (val.startsWith('*') && val.endsWith('*')) {
        elements.push(
          <em key={k++} className="italic text-zinc-300">
            {val.slice(1, -1)}
          </em>
        )
      } else if (val.startsWith('`') && val.endsWith('`')) {
        elements.push(
          <code
            key={k++}
            className="px-1.5 py-0.5 rounded bg-zinc-800 text-indigo-300 font-mono text-[11px]"
          >
            {val.slice(1, -1)}
          </code>
        )
      } else if (val.startsWith('[')) {
        const linkMatch = val.match(/\[([^\]]+)\]\(([^)]+)\)/)
        if (linkMatch) {
          elements.push(
            <a
              key={k++}
              href={linkMatch[2]}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-400 hover:text-indigo-300 underline inline-flex items-center gap-0.5 font-medium"
            >
              {linkMatch[1]}
              <ExternalLink className="w-2.5 h-2.5 inline" />
            </a>
          )
        }
      }

      lastIndex = regex.lastIndex
    }

    if (lastIndex < remaining.length) {
      elements.push(remaining.substring(lastIndex))
    }

    return elements.length > 0 ? elements : text
  }

  return (
    <div className="space-y-2 text-zinc-300 text-xs leading-relaxed font-sans select-text">
      {lines.map((line, idx) => {
        const trimmed = line.trim()

        // Başlıklar
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-sm font-semibold text-zinc-100 mt-3 mb-1">
              {renderInline(trimmed.slice(4))}
            </h4>
          )
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-base font-semibold text-zinc-100 mt-4 mb-1.5 pb-1 border-b border-zinc-800">
              {renderInline(trimmed.slice(3))}
            </h3>
          )
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={idx} className="text-lg font-bold text-zinc-50 mt-4 mb-2 pb-1.5 border-b border-zinc-700">
              {renderInline(trimmed.slice(2))}
            </h2>
          )
        }

        // Yapılacaklar (Checklist / Todos)
        if (trimmed.startsWith('- [ ] ')) {
          return (
            <div
              key={idx}
              onClick={() => handleToggleTodo(idx)}
              className="flex items-start gap-2 cursor-pointer group py-0.5 select-none hover:text-zinc-100 transition"
            >
              <Square className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 shrink-0 mt-0.5 transition" />
              <span className="text-zinc-200">
                {renderInline(trimmed.slice(6))}
              </span>
            </div>
          )
        }
        if (trimmed.startsWith('- [x] ') || trimmed.startsWith('- [X] ')) {
          return (
            <div
              key={idx}
              onClick={() => handleToggleTodo(idx)}
              className="flex items-start gap-2 cursor-pointer group py-0.5 select-none hover:text-zinc-300 transition"
            >
              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="line-through text-zinc-500">
                {renderInline(trimmed.slice(6))}
              </span>
            </div>
          )
        }

        // Normal Liste Elemanı
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-indigo-400 font-bold leading-none mt-1.5">•</span>
              <span className="flex-1">{renderInline(trimmed.slice(2))}</span>
            </div>
          )
        }

        // Alıntı
        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-indigo-500/60 pl-3 py-1 my-1.5 text-zinc-400 bg-zinc-900/40 rounded-r italic"
            >
              {renderInline(trimmed.slice(2))}
            </blockquote>
          )
        }

        // Boş satır
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />
        }

        // Düz paragraf
        return (
          <p key={idx} className="leading-relaxed">
            {renderInline(line)}
          </p>
        )
      })}
    </div>
  )
}

