import { describe, expect, it } from 'vitest'
import { plainTextToHtml, textToMarkdownBlob } from './text'

describe('plainTextToHtml', () => {
  it('wraps each line in a paragraph', () => {
    expect(plainTextToHtml('a\nb')).toBe('<p>a</p><p>b</p>')
  })
  it('keeps blank lines as empty paragraphs', () => {
    expect(plainTextToHtml('a\n\nb')).toBe('<p>a</p><p><br/></p><p>b</p>')
  })
  it('escapes HTML so imported text cannot inject markup', () => {
    expect(plainTextToHtml('<script>alert("x")</script> & co')).toBe(
      '<p>&lt;script&gt;alert("x")&lt;/script&gt; &amp; co</p>',
    )
  })
})

describe('textToMarkdownBlob', () => {
  it('produces a utf-8 markdown blob with the text', async () => {
    const blob = textToMarkdownBlob('héllo\nworld')
    expect(blob.type).toBe('text/markdown;charset=utf-8')
    expect(await blob.text()).toBe('héllo\nworld')
  })
})
