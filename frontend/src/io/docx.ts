/**
 * Plain-text .docx export (one Word paragraph per line).
 * NOTE: formatting is intentionally not mapped yet; rich export is planned for Week 7.
 * `docx` is loaded lazily so it stays out of the main bundle.
 */
export async function textToDocxBlob(text: string): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun } = await import('docx')
  const paragraphs = text.split('\n').map(
    line => new Paragraph({ children: [new TextRun({ text: line || '', size: 24 })] }),
  )
  const doc = new Document({ sections: [{ properties: {}, children: paragraphs }] })
  return Packer.toBlob(doc)
}
