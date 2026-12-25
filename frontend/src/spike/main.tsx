/**
 * THROWAWAY SPIKE (Week 1): evaluates `tiptap-pagination-plus` against our
 * needs. Not imported by the app and not part of the production build.
 * Open with `npm run dev` -> http://localhost:5173/spike-pagination.html
 *
 * Controlled experiment via URL params (to separate harness effects from library effects):
 *   ?strict=1        wrap in React StrictMode (default: off)
 *   ?css=det         deterministic typography: no block margins (spacing via padding), fixed line-height
 *   (default css = plain browser defaults)
 *   ?table=0         omit the long table (bisects whether the table triggers the runaway loop)
 *
 * A runaway guard disables pagination if page-break elements exceed RUNAWAY_LIMIT,
 * because the library has no convergence check and can multiply pages forever.
 * Page count / drift are written straight to the DOM (no React re-render during editing).
 */
import { StrictMode, useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import { PaginationPlus, PAGE_SIZES } from 'tiptap-pagination-plus'

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

function sampleDocument(includeTable: boolean): string {
  const parts: string[] = ['<h1>Pagination Spike Document</h1>']
  for (let chapter = 1; chapter <= 6; chapter++) {
    parts.push(`<h2>Chapter ${chapter}</h2>`)
    for (let i = 0; i < 6; i++) parts.push(`<p>${LOREM} ${LOREM}</p>`)
    parts.push(`<h3>Section ${chapter}.1 (heading near a page end tests keep-with-next)</h3>`)
    for (let i = 0; i < 3; i++) parts.push(`<p>${LOREM}</p>`)
    if (chapter === 3 && includeTable) {
      // A long table: does it split across pages? Do rows get cut?
      const rows = Array.from({ length: 45 }, (_, r) =>
        `<tr><td>Row ${r + 1}</td><td>${LOREM.slice(0, 60)}</td><td>${r * 7}</td></tr>`).join('')
      parts.push(`<table><tbody><tr><th>#</th><th>Description</th><th>Value</th></tr>${rows}</tbody></table><p></p>`)
    }
  }
  return parts.join('')
}

// oxlint-disable-next-line react/only-export-components
const params = new URLSearchParams(window.location.search)
const STRICT = params.get('strict') === '1'
const TABLE = params.get('table') !== '0'
const RUNAWAY_LIMIT = 60
const CSS_MODE = params.get('css') === 'det' ? 'det' : 'default'

// Deterministic typography: margins collapse between blocks and make pixel-based
// height measurement unreliable, so spacing is done with padding instead.
const DETERMINISTIC_CSS = `
  .ProseMirror { font: 16px/24px Georgia, serif; }
  .ProseMirror p { margin: 0; padding: 0 0 12px; }
  .ProseMirror h1 { margin: 0; padding: 0 0 16px; font-size: 32px; line-height: 40px; }
  .ProseMirror h2 { margin: 0; padding: 12px 0 12px; font-size: 24px; line-height: 32px; }
  .ProseMirror h3 { margin: 0; padding: 8px 0 8px; font-size: 19px; line-height: 28px; }
  .ProseMirror table { border-collapse: collapse; width: 100%; margin: 0; }
  .ProseMirror td, .ProseMirror th { border: 1px solid #999; padding: 4px 8px; line-height: 24px; vertical-align: top; }
`

function makeExtensions() {
  return [
    StarterKit,
    Table.configure({ resizable: false }),
    TableRow,
    TableHeader,
    TableCell,
    PaginationPlus.configure({
      ...PAGE_SIZES.A4,
      pageGap: 24,
      headerLeft: 'Spike Document',
      headerRight: 'Draft',
      footerLeft: 'Intelligent Document Editor',
      footerRight: 'Page {page}',
    }),
  ]
}

// oxlint-disable-next-line react/only-export-components
function Spike() {
  const extensions = useMemo(makeExtensions, [])
  const content = useMemo(() => sampleDocument(TABLE), [])
  const editor = useEditor({ extensions, content }, [])
  const readout = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let tripped = false
    const measure = () => {
      const all = document.querySelectorAll<HTMLElement>('.rm-page-break')
      if (all.length > RUNAWAY_LIMIT && !tripped && editor) {
        tripped = true
        editor.commands.disablePagination() // stop the feedback loop so the tab stays usable
      }
      if (tripped) {
        if (readout.current) {
          readout.current.textContent = `RUNAWAY DETECTED: page-break elements reached ${all.length} (limit ${RUNAWAY_LIMIT}). Pagination was switched off to stop the loop. Reload to retry. table=${TABLE}`
        }
        return
      }
      const tops = Array.from(all, el => Math.round(el.getBoundingClientRect().top + window.scrollY))
      const pitch = tops.slice(1).map((t, i) => t - tops[i])
      const spread = pitch.length ? Math.max(...pitch) - Math.min(...pitch) : 0
      if (readout.current) {
        readout.current.textContent =
          `table=${TABLE} | page-break elements: ${all.length} | spacing between consecutive breaks (px): [${pitch.join(', ')}] | ` +
          `spread (max-min): ${spread}px ${spread > 2 ? ' <-- NOT UNIFORM (drift)' : ' (uniform)'}`
      }
    }
    const id = window.setInterval(measure, 500)
    measure()
    return () => window.clearInterval(id)
  }, [editor])

  return (
    <div style={{ fontFamily: 'system-ui', background: '#e5e7eb', minHeight: '100vh', padding: 16 }}>
      {CSS_MODE === 'det' && <style>{DETERMINISTIC_CSS}</style>}
      <div style={{ position: 'sticky', top: 0, zIndex: 5, background: '#fff', padding: 12, marginBottom: 16, border: '1px solid #ccc', borderRadius: 6, fontSize: 13 }}>
        <strong>Pagination spike</strong> | strict={String(STRICT)} | css={CSS_MODE}
        <div ref={readout} style={{ fontFamily: 'monospace', margin: '6px 0', wordBreak: 'break-all' }} />
        <button onClick={() => window.print()}>Print / Save as PDF</button>{' '}
        <a href="?strict=0&css=default&table=0">NO TABLE</a> |{' '}
        <a href="?strict=0&css=det&table=0">NO TABLE + det css</a> |{' '}
        <a href="?strict=0&css=default">strict off / default css</a> |{' '}
        <a href="?strict=1&css=default">strict on / default css</a> |{' '}
        <a href="?strict=0&css=det">strict off / deterministic css</a> |{' '}
        <a href="?strict=1&css=det">strict on / deterministic css</a>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}

const app = <Spike />
createRoot(document.getElementById('root')!).render(STRICT ? <StrictMode>{app}</StrictMode> : app)
