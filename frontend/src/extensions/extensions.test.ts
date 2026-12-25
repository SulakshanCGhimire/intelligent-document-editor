import { afterEach, describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import * as Y from 'yjs'
import { CustomParagraph } from './CustomParagraph'
import { CommentMark } from './CommentMark'

const editors: Editor[] = []
afterEach(() => editors.splice(0).forEach(e => e.destroy()))

const makeEditor = (content = '', extra: any[] = []) => {
  const e = new Editor({
    element: document.createElement('div'),
    extensions: [StarterKit.configure({ paragraph: false, undoRedo: false } as any), CustomParagraph, CommentMark, ...extra],
    content,
  })
  editors.push(e)
  return e
}

describe('CustomParagraph', () => {
  it('parses spacing attributes from inline styles', () => {
    const e = makeEditor('<p style="line-height: 1.5; margin-top: 12pt; margin-bottom: 6pt">x</p>')
    expect(e.getJSON().content?.[0].attrs).toMatchObject({
      lineHeight: '1.5',
      spaceBefore: '12pt',
      spaceAfter: '6pt',
    })
  })

  it('renders spacing attributes back to inline styles', () => {
    const e = makeEditor('<p>x</p>')
    e.chain().updateAttributes('paragraph', { lineHeight: '2', spaceBefore: '10pt', spaceAfter: '4pt' }).run()
    const html = e.getHTML()
    expect(html).toContain('line-height: 2')
    expect(html).toContain('margin-top: 10pt')
    expect(html).toContain('margin-bottom: 4pt')
  })

  it('renders plain paragraphs with no style when attributes are unset', () => {
    expect(makeEditor('<p>x</p>').getHTML()).toBe('<p>x</p>')
  })
})

describe('CommentMark', () => {
  it('parses and re-renders a comment span with its id', () => {
    const e = makeEditor('<p>hello <span data-comment-id="c1">world</span></p>')
    const marks = e.getJSON().content?.[0].content?.[1].marks
    expect(marks?.[0]).toMatchObject({ type: 'comment', attrs: { commentId: 'c1' } })
    expect(e.getHTML()).toContain('data-comment-id="c1"')
  })

  it('setComment marks the selection and unsetComment removes it', () => {
    const e = makeEditor('<p>hello world</p>')
    e.chain().setTextSelection({ from: 1, to: 6 }).setComment('c9').run()
    expect(e.getHTML()).toContain('data-comment-id="c9"')
    e.chain().setTextSelection({ from: 1, to: 6 }).unsetComment().run()
    expect(e.getHTML()).not.toContain('data-comment-id')
  })
})

describe('Yjs sync of custom attributes and marks between two peers', () => {
  const peer = (ydoc: Y.Doc) => makeEditor(undefined, [Collaboration.configure({ document: ydoc })])

  const link = (a: Y.Doc, b: Y.Doc) => {
    a.on('update', (u: Uint8Array, origin: unknown) => origin !== b && Y.applyUpdate(b, u, a))
    b.on('update', (u: Uint8Array, origin: unknown) => origin !== a && Y.applyUpdate(a, u, b))
  }

  it('propagates paragraph spacing and comment marks', () => {
    const docA = new Y.Doc()
    const docB = new Y.Doc()
    link(docA, docB)
    const a = peer(docA)
    const b = peer(docB)

    a.commands.setContent('<p>hello world</p>')
    a.chain().setTextSelection({ from: 1, to: 6 }).setComment('c1').run()
    a.chain().updateAttributes('paragraph', { lineHeight: '1.5', spaceAfter: '8pt' }).run()

    expect(b.getText()).toBe('hello world')
    expect(b.getJSON().content?.[0].attrs).toMatchObject({ lineHeight: '1.5', spaceAfter: '8pt' })
    expect(b.getHTML()).toContain('data-comment-id="c1"')
  })
})
