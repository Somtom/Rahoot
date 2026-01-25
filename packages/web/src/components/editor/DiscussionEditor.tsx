"use client"

import { DiscussionSlide } from "@rahoot/common/types/game"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import clsx from "clsx"

type Props = {
  discussion: DiscussionSlide
  onChange: (discussion: DiscussionSlide) => void
}

const MenuButton = ({
  onClick,
  active,
  children,
}: {
  onClick: () => void
  active?: boolean
  children: React.ReactNode
}) => (
  <button
    type="button"
    onClick={onClick}
    className={clsx(
      "rounded px-2 py-1 text-sm font-medium transition-colors",
      active ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    )}
  >
    {children}
  </button>
)

const DiscussionEditor = ({ discussion, onChange }: Props) => {
  const editor = useEditor({
    extensions: [StarterKit],
    content: simpleMarkdownToHtml(discussion.content),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      // Convert HTML to simple markdown-like format for display
      const html = editor.getHTML()
      onChange({ ...discussion, content: htmlToSimpleMarkdown(html) })
    },
  })

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div className="mb-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Discussion Title
        </label>
        <input
          type="text"
          value={discussion.title}
          onChange={(e) => onChange({ ...discussion, title: e.target.value })}
          placeholder="Enter discussion slide title..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="mb-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Image URL (optional)
        </label>
        <input
          type="text"
          value={discussion.image || ""}
          onChange={(e) =>
            onChange({ ...discussion, image: e.target.value || undefined })
          }
          placeholder="https://example.com/image.jpg"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Content
        </label>
        {editor && (
          <div className="mb-2 flex flex-wrap gap-1">
            <MenuButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
            >
              Bold
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
            >
              Italic
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor.isActive("heading", { level: 2 })}
            >
              Heading
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive("bulletList")}
            >
              Bullet List
            </MenuButton>
            <MenuButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive("orderedList")}
            >
              Numbered List
            </MenuButton>
          </div>
        )}
        <div className="tiptap-editor overflow-hidden rounded-lg border border-gray-300 bg-white">
          <EditorContent editor={editor} />
          <style jsx global>{`
            .tiptap-editor .ProseMirror {
              min-height: 150px;
              padding: 0.75rem 1rem;
              outline: none;
            }
            .tiptap-editor .ProseMirror ul {
              list-style-type: disc;
              padding-left: 1.5rem;
              margin: 0.5rem 0;
            }
            .tiptap-editor .ProseMirror ol {
              list-style-type: decimal;
              padding-left: 1.5rem;
              margin: 0.5rem 0;
            }
            .tiptap-editor .ProseMirror li {
              margin: 0.25rem 0;
            }
            .tiptap-editor .ProseMirror li p {
              margin: 0;
            }
            .tiptap-editor .ProseMirror h2 {
              font-size: 1.25rem;
              font-weight: 700;
              margin: 0.75rem 0 0.5rem;
            }
            .tiptap-editor .ProseMirror h3 {
              font-size: 1.1rem;
              font-weight: 600;
              margin: 0.5rem 0 0.25rem;
            }
            .tiptap-editor .ProseMirror p {
              margin: 0.25rem 0;
            }
          `}</style>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Use the toolbar or type directly. Content will be displayed on the discussion slide.
        </p>
      </div>
    </div>
  )
}

// Helper to convert simple markdown to HTML for TipTap
function simpleMarkdownToHtml(markdown: string): string {
  if (!markdown) return ""

  const lines = markdown.split("\n")
  const result: string[] = []
  let inList = false

  for (const line of lines) {
    const trimmed = line.trim()

    if (!trimmed) {
      if (inList) {
        result.push("</ul>")
        inList = false
      }
      continue
    }

    // Headings
    if (trimmed.startsWith("## ")) {
      if (inList) {
        result.push("</ul>")
        inList = false
      }
      const text = processInlineFormatting(trimmed.slice(3))
      result.push(`<h2>${text}</h2>`)
    }
    else if (trimmed.startsWith("### ")) {
      if (inList) {
        result.push("</ul>")
        inList = false
      }
      const text = processInlineFormatting(trimmed.slice(4))
      result.push(`<h3>${text}</h3>`)
    }
    // List items
    else if (trimmed.startsWith("- ")) {
      if (!inList) {
        result.push("<ul>")
        inList = true
      }
      const text = processInlineFormatting(trimmed.slice(2))
      result.push(`<li><p>${text}</p></li>`)
    }
    // Regular paragraph
    else {
      if (inList) {
        result.push("</ul>")
        inList = false
      }
      const text = processInlineFormatting(trimmed)
      result.push(`<p>${text}</p>`)
    }
  }

  if (inList) {
    result.push("</ul>")
  }

  return result.join("")
}

// Process bold and italic
function processInlineFormatting(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
}

// Helper to convert TipTap HTML to simple markdown-like format
function htmlToSimpleMarkdown(html: string): string {
  return html
    .replace(/<h2>(.*?)<\/h2>/g, "## $1\n")
    .replace(/<h3>(.*?)<\/h3>/g, "### $1\n")
    .replace(/<strong>(.*?)<\/strong>/g, "**$1**")
    .replace(/<em>(.*?)<\/em>/g, "*$1*")
    .replace(/<li><p>(.*?)<\/p><\/li>/g, "- $1\n")
    .replace(/<li>(.*?)<\/li>/g, "- $1\n")
    .replace(/<ul>/g, "")
    .replace(/<\/ul>/g, "")
    .replace(/<ol>/g, "")
    .replace(/<\/ol>/g, "")
    .replace(/<p>(.*?)<\/p>/g, "$1\n")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .trim()
}

export default DiscussionEditor
