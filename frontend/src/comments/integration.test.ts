import { afterEach, describe, expect, it } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import * as Y from 'yjs'
import { CustomParagraph } from '../extensions/CustomParagraph'
import { CommentMark } from '../extensions/CommentMark'
import { createCommentStore, randomId } from './commentStore'

const editors: Editor[] = []
afterEach(() => editors.splice(0).forEach(e => e.destroy()))

const peer = (ydoc: Y.Doc) => {
  const e = new Editor({
    element: document.createElement('div'),
    extensions: [StarterKit.configure({ paragraph: false, undoRedo: false } as any), CustomParagraph, CommentMark, Collaboration.configure({ document: ydoc })],
  })
  editors.push(e)
  return e
}

describe('comment mark + thread together (what the editor does on "Add comment")', () => {
  it('both the highlight and the thread reach the other collaborator and survive a reload', () => {
    const docA = new Y.Doc()
    const docB = new Y.Doc()
    docA.on('update', (u: Uint8Array, o: unknown) => o !== docB && Y.applyUpdate(docB, u, docA))
    docB.on('update', (u: Uint8Array, o: unknown) => o !== docA && Y.applyUpdate(docA, u, docB))
    const a = peer(docA)
    const b = peer(docB)
    const storeA = createCommentStore(docA)
    const storeB = createCommentStore(docB)

    a.commands.setContent('<p>hello world</p>')
    a.chain().setTextSelection({ from: 1, to: 6 }).run()
    const quoted = a.state.doc.textBetween(1, 6, ' ')
    const id = randomId('comment')
    a.chain().setComment(id).run()
    storeA.addThread({ id, quotedText: quoted, author: { id: 'u1', name: 'Alice' }, text: 'Rephrase' })

    expect(b.getHTML()).toContain(`data-comment-id="${id}"`)
    expect(storeB.list()[0]).toMatchObject({ id, quotedText: 'hello' })

    // "Reload": a fresh doc loaded from the persisted state still has both.
    const reloaded = new Y.Doc()
    Y.applyUpdate(reloaded, Y.encodeStateAsUpdate(docA))
    const c = peer(reloaded)
    expect(c.getHTML()).toContain(`data-comment-id="${id}"`)
    expect(createCommentStore(reloaded).list()).toHaveLength(1)
  })
})
