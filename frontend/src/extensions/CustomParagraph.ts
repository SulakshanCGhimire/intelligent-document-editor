import Paragraph from '@tiptap/extension-paragraph'

/**
 * Paragraph node extended with spacing attributes that are stored in the
 * document (and therefore synced through Yjs).
 *
 * - lineHeight  -> CSS line-height   (e.g. "1.5")
 * - spaceBefore -> CSS margin-top    (e.g. "12pt")
 * - spaceAfter  -> CSS margin-bottom (e.g. "12pt")
 */
export const CustomParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      lineHeight: {
        default: null,
        parseHTML: element => element.style.lineHeight || null,
        renderHTML: attributes => {
          if (!attributes.lineHeight) return {}
          return { style: `line-height: ${attributes.lineHeight};` }
        },
      },
      spaceBefore: {
        default: null,
        parseHTML: element => element.style.marginTop || null,
        renderHTML: attributes => {
          if (!attributes.spaceBefore) return {}
          return { style: `margin-top: ${attributes.spaceBefore};` }
        },
      },
      spaceAfter: {
        default: null,
        parseHTML: element => element.style.marginBottom || null,
        renderHTML: attributes => {
          if (!attributes.spaceAfter) return {}
          return { style: `margin-bottom: ${attributes.spaceAfter};` }
        },
      },
    }
  },
})
