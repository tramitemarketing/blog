'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import { editorExtensions, BUTTON_CLASS } from './tiptapExtensions'

interface TiptapEditorProps {
  content: string
  onChange: (html: string) => void
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: editorExtensions,
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[400px] font-serif text-imperial-blue leading-[1.85] text-[17px]',
      },
    },
  })

  if (!editor) return null

  const e = editor

  function toggleBold() { e.chain().focus().toggleBold().run() }
  function toggleItalic() { e.chain().focus().toggleItalic().run() }
  function toggleBlockquote() { e.chain().focus().toggleBlockquote().run() }
  function toggleH2() { e.chain().focus().toggleHeading({ level: 2 }).run() }
  function toggleH3() { e.chain().focus().toggleHeading({ level: 3 }).run() }

  function setLink() {
    const url = prompt('URL del link:')
    if (url) {
      e.chain().focus().setLink({ href: url }).run()
    } else {
      e.chain().focus().unsetLink().run()
    }
  }

  function toggleButton() {
    if (e.isActive('link')) {
      const isButton = e.getAttributes('link').class === BUTTON_CLASS
      e.chain().focus().extendMarkRange('link').updateAttributes('link', { class: isButton ? null : BUTTON_CLASS }).run()
      return
    }
    const url = prompt('URL del link:')
    if (url) {
      e.chain().focus().setLink({ href: url, class: BUTTON_CLASS } as { href: string }).run()
    }
  }

  function insertImage() {
    const url = prompt('URL immagine (ImgBB / Cloudinary):')
    if (url) e.chain().focus().setImage({ src: url }).run()
  }

  const btnBase = 'px-3 py-1.5 font-sans text-[10px] uppercase tracking-[2px] border transition-colors'
  const btnActive = 'border-imperial-blue text-imperial-blue bg-imperial-blue/10'
  const btnInactive = 'border-[rgba(17,41,107,0.2)] text-[rgba(17,41,107,0.5)] hover:border-[rgba(17,41,107,0.4)]'

  return (
    <div className="border border-[rgba(17,41,107,0.2)] rounded-sm overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-3 border-b border-[rgba(17,41,107,0.1)] bg-platinum-warm">
        <button type="button" onClick={toggleBold} className={`${btnBase} ${editor.isActive('bold') ? btnActive : btnInactive} font-bold`}>B</button>
        <button type="button" onClick={toggleItalic} className={`${btnBase} ${editor.isActive('italic') ? btnActive : btnInactive} italic`}>I</button>
        <button type="button" onClick={toggleBlockquote} className={`${btnBase} ${editor.isActive('blockquote') ? btnActive : btnInactive}`}>&ldquo;&rdquo;</button>
        <button type="button" onClick={toggleH2} className={`${btnBase} ${editor.isActive('heading', { level: 2 }) ? btnActive : btnInactive}`}>H2</button>
        <button type="button" onClick={toggleH3} className={`${btnBase} ${editor.isActive('heading', { level: 3 }) ? btnActive : btnInactive}`}>H3</button>
        <button type="button" onClick={setLink} className={`${btnBase} ${editor.isActive('link') ? btnActive : btnInactive}`}>Link</button>
        <button type="button" onClick={toggleButton} className={`${btnBase} ${editor.isActive('link', { class: BUTTON_CLASS }) ? btnActive : btnInactive}`}>Bottone</button>
        <button type="button" onClick={insertImage} className={`${btnBase} ${btnInactive}`}>Img</button>
      </div>

      {/* Editor area */}
      <div className="p-6 bg-white min-h-[400px]">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
