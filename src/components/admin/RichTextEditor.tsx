'use client'

import { Extension } from '@tiptap/core'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Youtube from '@tiptap/extension-youtube'
import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useRef, useState, type ReactNode } from 'react'

import { uploadImage } from '@/lib/upload-client'
import { getYouTubeId } from '@/lib/youtube'
import { FieldError } from './fields'
import { MediaLibrary } from './MediaLibrary'
import { hintClass, labelClass } from './styles'

/**
 * Adds dir="auto" to every paragraph/heading/list item, so each block follows the direction of
 * the language typed in it — Arabic and Urdu flow right-to-left, Tamil/English left-to-right,
 * even when mixed in one article.
 */
const AutoDirection = Extension.create({
  name: 'autoDirection',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'listItem', 'blockquote'],
        attributes: {
          dir: {
            default: 'auto',
            parseHTML: (el) => el.getAttribute('dir') || 'auto',
            renderHTML: (attrs) => ({ dir: attrs.dir || 'auto' }),
          },
        },
      },
    ]
  },
})

function ToolButton({
  onClick,
  active = false,
  label,
  children,
  disabled = false,
}: {
  onClick: () => void
  active?: boolean
  label: string
  children: ReactNode
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      className={`inline-flex h-9 min-w-9 items-center justify-center rounded px-2 text-sm font-semibold transition ${
        active ? 'bg-navy text-white' : 'text-slate-700 hover:bg-slate-200'
      } disabled:opacity-40`}
    >
      {children}
    </button>
  )
}

const Sep = () => <span aria-hidden className="mx-1 h-6 w-px bg-slate-300" />

function Toolbar({ editor, onImage, onLibrary, uploading }: { editor: Editor; onImage: () => void; onLibrary: () => void; uploading: boolean }) {
  const setLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Link address (leave empty to remove the link):', previous ?? 'https://')
    if (url === null) return
    if (url === '' || url === 'https://') editor.chain().focus().extendMarkRange('link').unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const addYouTube = () => {
    const url = window.prompt('Paste a YouTube link:')
    if (!url) return
    if (!getYouTubeId(url)) {
      window.alert('That does not look like a YouTube link.')
      return
    }
    editor.chain().focus().setYoutubeVideo({ src: url }).run()
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 p-1.5">
      <ToolButton label="Paragraph" active={editor.isActive('paragraph')} onClick={() => editor.chain().focus().setParagraph().run()}>
        ¶
      </ToolButton>
      <ToolButton label="Heading" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        H2
      </ToolButton>
      <ToolButton label="Sub-heading" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        H3
      </ToolButton>
      <Sep />
      <ToolButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
        <strong>B</strong>
      </ToolButton>
      <ToolButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <em>I</em>
      </ToolButton>
      <ToolButton label="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <s>S</s>
      </ToolButton>
      <ToolButton label="Link" active={editor.isActive('link')} onClick={setLink}>
        🔗
      </ToolButton>
      <Sep />
      <ToolButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        • List
      </ToolButton>
      <ToolButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        1. List
      </ToolButton>
      <ToolButton label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        ❝
      </ToolButton>
      <ToolButton label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        ―
      </ToolButton>
      <Sep />
      <ToolButton label="Upload image" onClick={onImage} disabled={uploading}>
        {uploading ? '…' : '🖼 Image'}
      </ToolButton>
      <ToolButton label="Image from library" onClick={onLibrary}>
        📁
      </ToolButton>
      <ToolButton label="YouTube video" onClick={addYouTube}>
        ▶ YouTube
      </ToolButton>
      <Sep />
      <ToolButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
        ↶
      </ToolButton>
      <ToolButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
        ↷
      </ToolButton>
    </div>
  )
}

type Props = {
  name: string
  label: string
  initialHtml?: string
  placeholder?: string
  hint?: string
}

/**
 * Rich-text editor for article bodies and pages. Type in any language with your keyboard
 * (Tamil, Sinhala, English, Arabic …). The HTML goes into a hidden input named `name`
 * and is cleaned on the server before saving.
 */
export function RichTextEditor({ name, label, initialHtml = '', placeholder = 'Start writing the story…', hint }: Props) {
  const [html, setHtml] = useState(initialHtml)
  const [uploading, setUploading] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ inline: false, allowBase64: false }),
      Youtube.configure({ nocookie: true, width: 640, height: 360, modestBranding: true }),
      Placeholder.configure({ placeholder }),
      AutoDirection,
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: 'article-body px-4 py-3',
        'aria-label': label,
        'aria-multiline': 'true',
        role: 'textbox',
        spellcheck: 'true',
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? '' : editor.getHTML()),
  })

  async function onFile(file: File | undefined) {
    if (!file || !editor) return
    setUploading(true)
    try {
      const alt = window.prompt('Describe the image in a few words:', '') ?? ''
      const img = await uploadImage(file, alt)
      editor.chain().focus().setImage({ src: img.url, alt: img.alt }).run()
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <input type="hidden" name={name} value={html} />
      <div className="editor-content mt-1 overflow-hidden rounded-md border border-slate-300 bg-white focus-within:border-navy-bright focus-within:ring-2 focus-within:ring-navy-bright/20">
        {editor ? (
          <>
            <Toolbar editor={editor} uploading={uploading} onImage={() => fileRef.current?.click()} onLibrary={() => setLibraryOpen(true)} />
            <EditorContent editor={editor} />
          </>
        ) : (
          <div className="min-h-[400px] p-4 text-slate-400">Loading editor…</div>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {hint && <p className={hintClass}>{hint}</p>}
      <FieldError name={name} />
      <MediaLibrary
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onSelect={(img) => editor?.chain().focus().setImage({ src: img.url, alt: img.alt }).run()}
      />
    </div>
  )
}
