import { describe, expect, it } from 'vitest'
import { fileToHtml, UnsupportedFileTypeError } from './importFile'
import { textToDocxBlob } from './docx'

describe('fileToHtml', () => {
  it('imports .txt preserving lines', async () => {
    const html = await fileToHtml(new File(['one\ntwo'], 'a.txt'))
    expect(html).toBe('<p>one</p><p>two</p>')
  })
  it('imports .md the same way, case-insensitive extension', async () => {
    expect(await fileToHtml(new File(['x'], 'NOTES.MD'))).toBe('<p>x</p>')
  })
  it('imports .docx', async () => {
    const blob = await textToDocxBlob('from word')
    const file = new File([await blob.arrayBuffer()], 'doc.docx')
    // jsdom File lacks arrayBuffer in some versions; polyfill from the blob bytes
    if (!file.arrayBuffer) Object.defineProperty(file, 'arrayBuffer', { value: () => blob.arrayBuffer() })
    expect(await fileToHtml(file)).toContain('from word')
  })
  it('rejects unsupported types', async () => {
    await expect(fileToHtml(new File(['x'], 'pic.png'))).rejects.toBeInstanceOf(UnsupportedFileTypeError)
  })
})
