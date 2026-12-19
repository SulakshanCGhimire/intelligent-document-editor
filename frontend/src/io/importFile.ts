import { plainTextToHtml } from './text'

export class UnsupportedFileTypeError extends Error {
  readonly fileName: string
  constructor(fileName: string) {
    super(`Unsupported file type: ${fileName}`)
    this.name = 'UnsupportedFileTypeError'
    this.fileName = fileName
  }
}

/**
 * Convert an uploaded file into editor HTML.
 * Supports .txt, .md and .docx. `mammoth` is loaded lazily.
 */
export async function fileToHtml(file: File): Promise<string> {
  const name = file.name.toLowerCase()
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    return plainTextToHtml(await file.text())
  }
  if (name.endsWith('.docx')) {
    const { default: mammoth } = await import('mammoth')
    const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })
    return result.value
  }
  throw new UnsupportedFileTypeError(file.name)
}
