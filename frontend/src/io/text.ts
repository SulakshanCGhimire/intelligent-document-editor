/** Escape text and map every line to a <p>, keeping blank lines as empty paragraphs. */
export function plainTextToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .split('\n')
    .map(line => `<p>${line || '<br/>'}</p>`)
    .join('')
}

export function textToMarkdownBlob(text: string): Blob {
  return new Blob([text], { type: 'text/markdown;charset=utf-8' })
}
