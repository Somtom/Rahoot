"use client"

import { ManagerStatusDataMap } from "@rahoot/common/types/game/status"

type Props = {
  data: ManagerStatusDataMap["SHOW_DISCUSSION"]
}

// Parse inline formatting (bold, italic)
const parseInline = (text: string): React.ReactNode => {
  const parts: React.ReactNode[] = []
  let remaining = text
  let key = 0

  while (remaining.length > 0) {
    // Bold: **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/)
    // Italic: *text*
    const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/)

    if (boldMatch && (!italicMatch || boldMatch.index! <= italicMatch.index!)) {
      if (boldMatch.index! > 0) {
        parts.push(remaining.slice(0, boldMatch.index))
      }
      parts.push(<strong key={key++}>{boldMatch[1]}</strong>)
      remaining = remaining.slice(boldMatch.index! + boldMatch[0].length)
    } else if (italicMatch) {
      if (italicMatch.index! > 0) {
        parts.push(remaining.slice(0, italicMatch.index))
      }
      parts.push(<em key={key++}>{italicMatch[1]}</em>)
      remaining = remaining.slice(italicMatch.index! + italicMatch[0].length)
    } else {
      parts.push(remaining)
      break
    }
  }

  return parts.length === 1 ? parts[0] : parts
}

// Parse markdown content into React elements
const parseMarkdown = (content: string): React.ReactNode[] => {
  const lines = content.split("\n")
  const elements: React.ReactNode[] = []
  let listItems: React.ReactNode[] = []
  let key = 0

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key++} className="my-2 ml-6 list-disc space-y-1">
          {listItems}
        </ul>
      )
      listItems = []
    }
  }

  for (const line of lines) {
    if (line.startsWith("## ")) {
      flushList()
      elements.push(
        <h3 key={key++} className="mb-3 mt-4 text-xl font-bold text-gray-900">
          {parseInline(line.slice(3))}
        </h3>
      )
    } else if (line.startsWith("### ")) {
      flushList()
      elements.push(
        <h4 key={key++} className="mb-2 mt-3 text-lg font-semibold text-gray-900">
          {parseInline(line.slice(4))}
        </h4>
      )
    } else if (line.startsWith("- ")) {
      listItems.push(
        <li key={key++} className="text-lg">
          {parseInline(line.slice(2))}
        </li>
      )
    } else if (line.trim() === "") {
      flushList()
    } else {
      flushList()
      elements.push(
        <p key={key++} className="mb-2 text-lg">
          {parseInline(line)}
        </p>
      )
    }
  }

  flushList()
  return elements
}

const Discussion = ({ data: { title, content, image } }: Props) => {
  return (
    <div className="flex h-full flex-1 flex-col justify-center">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4">
        <h2 className="text-center text-3xl font-bold text-white drop-shadow-lg md:text-4xl lg:text-5xl">
          {title}
        </h2>

        {image && (
          <div className="w-full max-w-2xl overflow-hidden rounded-lg">
            <img
              src={image}
              alt={title}
              className="h-auto w-full object-contain"
            />
          </div>
        )}

        <div className="w-full max-w-3xl rounded-lg bg-white/95 p-6 shadow-xl">
          <div className="max-w-none text-gray-800">
            {parseMarkdown(content)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Discussion
