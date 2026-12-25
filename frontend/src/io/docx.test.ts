import { describe, expect, it } from 'vitest'
import mammoth from 'mammoth'
import { textToDocxBlob } from './docx'

describe('textToDocxBlob', () => {
  it('produces a valid .docx (zip) file', async () => {
    const bytes = new Uint8Array(await (await textToDocxBlob('hello')).arrayBuffer())
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe('PK')
  })

  it('round-trips every line as a paragraph (read back with mammoth)', async () => {
    const lines = ['First line', 'Second, with unicode: नमस्ते é', '', 'Last line']
    const blob = await textToDocxBlob(lines.join('\n'))
    const html = (await mammoth.convertToHtml({ arrayBuffer: await blob.arrayBuffer() })).value
    expect(html).toContain('<p>First line</p>')
    expect(html).toContain('<p>Second, with unicode: नमस्ते é</p>')
    expect(html).toContain('<p>Last line</p>')
  })
})
