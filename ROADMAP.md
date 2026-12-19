# Roadmap

Governed by [`AGENDA.md`](AGENDA.md). **Audience:** academic and technical writers first. **MVP target:** 8 weeks, 21 Dec 2026 to 14 Feb 2027 (assumed start; adjust if different).

Legend: `[x]` done, `[~]` in progress, `[ ]` planned. A week is done only when its **exit check** is verified.

## Cut line
MVP = everything in Weeks 1-8 marked **core**. Items marked *stretch* slip to post-MVP first if we fall behind. Slip order: stretch items, then AI breadth (keep one working AI action), then PDF *import* fidelity. Never slip: collaboration correctness, structure/numbering, DOCX export.

## Phase 0: Hygiene `[x]`
Green build, LF line endings, docs. (Done 2026-12-19.)

## MVP (8 weeks)

<<<<<<< HEAD
### Week 1 (21-27 Dec): Foundation + pagination spike `[~]`
- [x] **core** Extract `CustomParagraph`, collab session, import/export into modules (no behavior change)
- [x] **core** Vitest (22 tests: extensions, Yjs peer sync of spacing + comment marks, import/export round-trips, session registry); CI workflow written (`.github/workflows/ci.yml`, **not yet run on GitHub**)
- [x] **core** Per-document `Y.Doc` factory (`useCollabSession(roomName)`, ref-counted, StrictMode-safe); default room unchanged so existing local data still loads
- [x] Code-split `mammoth` and `docx`: main bundle 1,630 kB to 785 kB
- [~] **core** Pagination spike: research done, standalone harness built (`spike-pagination.html`); **needs a browser run by you** (see ADR-008). Decision pending.
=======
### Week 1 (21-27 Dec): Foundation + pagination spike
- [ ] **core** Extract `CustomParagraph`, collab, import/export into modules; Vitest + CI; per-document `Y.Doc` factory
- [ ] **core** **Pagination spike:** prove a feasible approach (CSS paged layout vs. measured page-break plugin) on a 20-page sample. This is our largest technical risk; decide early
- [ ] Code-split heavy libraries
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
**Exit:** behavior unchanged, CI green, pagination approach chosen and recorded in `DECISIONS.md`.

### Week 2 (28 Dec-3 Jan): Collaboration core + backend
- [ ] **core** Comments, replies and resolve state moved into Yjs (currently local state; not synced or persisted)
- [ ] **core** User identity (name/color), presence
<<<<<<< HEAD
- [ ] **core** **Google sign-in** (Google Identity Services ID token, verified server-side) and an authenticated sync server replacing the public demo server (ADR-005)
- [ ] **core** Share-by-Google-email model (identity = Google account email)
=======
- [ ] **core** Backend: authenticated sync server replacing the public demo server (see Open Decision 1)
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
**Exit:** two browsers converge; comments survive reload and sync; no unauthenticated access.

### Week 3 (4-10 Jan): Documents, sharing, history
- [ ] **core** Document list, create/open/rename/delete, server persistence
- [ ] **core** Sharing with view/comment/edit permissions
- [ ] **core** Version history: automatic + named snapshots, restore
- [ ] *stretch* Revision compare, suggesting mode (track changes)
**Exit:** user B opens a shared document with the right permission; a prior version can be restored.

### Week 4 (11-17 Jan): Semantic structure
- [ ] **core** Styles system (Title, Heading 1-6, Body, custom); apply and modify
- [ ] **core** Multilevel heading numbering (1, 1.1, 1.1.1) computed, not typed
- [ ] **core** Navigation/outline pane
**Exit:** reordering or inserting a heading renumbers everything automatically.

### Week 5 (18-24 Jan): References and TOC
- [ ] **core** Captions for figures and tables with automatic numbering
- [ ] **core** Cross-references that update when numbering changes
- [ ] **core** Automatic table of contents (plus list of figures/tables)
- [ ] **core** Footnotes
<<<<<<< HEAD
- [ ] **core** Citations and bibliography (BibTeX import, in-text citations, reference list; promoted from stretch, ADR-006)
=======
- [ ] *stretch* Citations and bibliography (BibTeX import)
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
**Exit:** insert a section above a figure; the caption, cross-reference and TOC all update.

### Week 6 (25-31 Jan): Page layout
- [ ] **core** Page size, margins, orientation; paginated view
- [ ] **core** Headers, footers, page numbers; different first page
- [ ] **core** Page and section breaks
- [ ] *stretch* Columns; thesis template (front matter in roman numerals, double spacing)
- [ ] **core** Images (inline) with captions; tables (merge cells, widths, repeat header row)
**Exit:** a 30-page document shows the same page breaks on screen and in exported PDF.

### Week 7 (1-7 Feb): Interoperability
- [ ] **core** DOCX export carrying styles, numbering, tables, images, headers/footers, comments
- [ ] **core** DOCX import preserving the same
- [ ] **core** PDF export matching on-screen pagination
- [ ] **core** PDF import (text and headings via `pdfjs-dist`)
- [ ] Round-trip test corpus of Word- and Docs-authored files
**Exit:** corpus opens and re-exports in Word without visible structural loss.

### Week 8 (8-14 Feb): AI assistance + stabilization
- [ ] **core** Provider-agnostic AI interface; AI results appear as reviewable suggestions, never silent edits
- [ ] **core** Actions: rewrite, summarize, document analysis (structure/consistency/formatting recommendations)
- [ ] *stretch* Contextual help, translation
- [ ] **core** Beta testing with real students, bug-fix, performance on 100-page documents
**Exit:** five target users complete a short-report task unaided; no data-loss bugs open.

## Post-MVP
<<<<<<< HEAD
Mail merge, equations/LaTeX, shapes and drawings, content controls, templates marketplace, accessibility audit (screen reader, contrast), mobile/touch pass, right-to-left and complex scripts, PWA/offline polish, organization workspaces, reference-manager integrations (Zotero), revision compare and suggesting mode if slipped.

## Decisions
- **Resolved:** login and cross-collaboration via Google accounts (ADR-005); citations are core in Week 5 (ADR-006).
- **Deferred to start of Week 7:** AI provider, who pays, and whether document text may leave the device (ADR-006).
- **Open:** pagination approach (ADR-008): adopt MIT `tiptap-pagination-plus`, buy Tiptap Pages (Pro), or build our own layout engine. Needs the spike run and your call before Week 6 planning.
- **Open:** sync server technology for Week 2 (Hocuspocus/Node vs. Python Yjs inside FastAPI); I'll bring a recommendation at Week 2 start.

## Known limits of the plan
- Page breaks on screen and in our exported **PDF** can match (same engine). A **.docx** is re-paginated by Word using Word's own layout, so its page breaks will not be identical. Week 6's exit check is deliberately screen-vs-PDF.
=======
Mail merge, equations/LaTeX, shapes and drawings, content controls, templates marketplace, accessibility audit (screen reader, contrast), mobile/touch pass, right-to-left and complex scripts, PWA/offline polish, organization workspaces, reference-manager integrations (Zotero), revision compare and suggesting mode if slipped.
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
