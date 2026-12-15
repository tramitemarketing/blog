import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'

export const BUTTON_CLASS = 'bottone'

// Link che conserva la classe "bottone" (e nessun'altra classe).
export const ButtonLink = Link.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      class: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('class')?.trim() === BUTTON_CLASS ? BUTTON_CLASS : null,
        renderHTML: (attributes: { class?: string | null }) =>
          attributes.class === BUTTON_CLASS ? { class: BUTTON_CLASS } : {},
      },
    }
  },
})

export const editorExtensions = [
  // Il Link di StarterKit è disattivato: usiamo ButtonLink al suo posto.
  StarterKit.configure({ link: false }),
  ButtonLink.configure({ openOnClick: false }),
  Image,
]
