# Roadmap

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
Governed by [`AGENDA.md`](AGENDA.md).

## Vision
**An editor as good as Microsoft Word and Google Docs combined:** Docs-grade real-time collaboration *and* Word-grade authoring power, local-first and open about formats.

**Principles**
1. **Both halves, always.** Every architectural choice is checked against Docs-level collaboration *and* Word-level features. If a shortcut would close off one of them later, we say so before taking it.
2. **Parity is measured, not claimed.** A parity matrix (`FEATURES.md`, to be created) lists the Word and Docs features that matter, with phase and status. Releases are judged against it.
3. **Fidelity over novelty.** Real documents (round-trip corpus) and real concurrency (soak tests) are the exit tests, not demos.
4. **Own the core.** The layout engine and document model are ours (ADR-008); we do not rent the differentiator.
5. **Design-ahead rule.** Features that change the document schema (suggestions/track changes, styles, fields, sections) get their schema decided *before* dependent work, even if built later.

## Release train
| Release | Theme | Target | Contents |
|---|---|---|---|
| **R1: Academic MVP+** | Structured academic documents, real collaboration, review workflow | 14 Mar 2027 | The 12-week plan below (widened from 8 weeks, ADR-010) |
| **R2: Docs-grade collaboration** | Match Google Docs where it is strongest | after R1 | Follow-a-collaborator; email notifications and comment assignment; link sharing and access admin; offline-merge soak tests; mobile apps; organization workspaces; templates marketplace |
| **R3: Word-grade authoring** | Match Word where it is strongest | after R2 | Advanced styles manager; track changes at full Word fidelity; fields engine; mail merge; content controls and fillable forms; drawing and shapes; index, table of authorities, CSL bibliography styles; compare/combine documents; document protection; accessibility checker and document inspector; RTL and complex scripts |
| **R4: Intelligence** | AI woven through the whole product | rolling | Deeper analysis, style and consistency checking, AI-assisted revision review, citation checking |
| **R5: Ecosystem and enterprise** | Extensibility and trust | later | Plugin/add-in API, integrations (Zotero, Drive, LaTeX), SSO, audit logs, admin controls, desktop and mobile apps |

Release dates after R1 are not committed; they are set once R1 ships and we have real velocity data.

**Honest scope note:** Word represents decades of features and Docs years of collaboration polish. R1 is a deliberate first slice aimed where the two products leave the biggest gap for academic writers. "Combined" is the direction every release is judged against, not a property of R1.

## Release 1: Academic MVP+
**Target:** 12 weeks, 21 Dec 2026 to 14 Mar 2027 (assumed start). Academic and technical writers first. Weeks 1-8 are the original MVP; Weeks 9-12 add review workflow, document management, equations and layout extras.

**Re-plan checkpoint:** at the end of Week 4 we re-estimate using real velocity. If behind, Weeks 9-12 content is dropped first (latest week first), then stretch items.
<<<<<<< HEAD
=======
=======
Governed by [`AGENDA.md`](AGENDA.md). **Audience:** academic and technical writers first. **MVP target:** 8 weeks, 21 Dec 2026 to 14 Feb 2027 (assumed start; adjust if different).
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a

Legend: `[x]` done, `[~]` in progress, `[ ]` planned. A week is done only when its **exit check** is verified.

## Cut line
<<<<<<< HEAD
R1 = everything in Weeks 1-12 marked **core**. Items marked *stretch* slip first. Slip order after that: Week 12 extras, Week 11, Week 10, Week 9 (the added scope goes before the original MVP), then AI breadth (keep one working AI action), then PDF *import* fidelity. Never slip: collaboration correctness, structure/numbering, DOCX export.
=======
<<<<<<< HEAD
R1 = everything in Weeks 1-12 marked **core**. Items marked *stretch* slip first. Slip order after that: Week 12 extras, Week 11, Week 10, Week 9 (the added scope goes before the original MVP), then AI breadth (keep one working AI action), then PDF *import* fidelity. Never slip: collaboration correctness, structure/numbering, DOCX export.
=======
MVP = everything in Weeks 1-8 marked **core**. Items marked *stretch* slip to post-MVP first if we fall behind. Slip order: stretch items, then AI breadth (keep one working AI action), then PDF *import* fidelity. Never slip: collaboration correctness, structure/numbering, DOCX export.
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a

## Phase 0: Hygiene `[x]`
Green build, LF line endings, docs. (Done 2026-12-19.)

<<<<<<< HEAD
## Weekly plan (12 weeks)

### Week 1 (21-27 Dec): Foundation + pagination spike `[x]`
=======
<<<<<<< HEAD
## Weekly plan (12 weeks)

### Week 1 (21-27 Dec): Foundation + pagination spike `[x]`
=======
## MVP (8 weeks)

<<<<<<< HEAD
### Week 1 (21-27 Dec): Foundation + pagination spike `[~]`
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- [x] **core** Extract `CustomParagraph`, collab session, import/export into modules (no behavior change)
- [x] **core** Vitest (22 tests: extensions, Yjs peer sync of spacing + comment marks, import/export round-trips, session registry); CI workflow written (`.github/workflows/ci.yml`, **not yet run on GitHub**)
- [x] **core** Per-document `Y.Doc` factory (`useCollabSession(roomName)`, ref-counted, StrictMode-safe); default room unchanged so existing local data still loads
- [x] Code-split `mammoth` and `docx`: main bundle 1,630 kB to 785 kB
<<<<<<< HEAD
- [x] **core** Pagination spike: run in a real browser; provisional decision recorded (ADR-008): vendor and own the MIT library, with gates
**Exit:** behavior unchanged, CI green, pagination approach chosen and recorded in `DECISIONS.md`.

### Week 2 (28 Dec-3 Jan): Collaboration core + backend `[~]`
- [x] **core** Comments, replies, resolve/reopen in Yjs (shared, persisted); sidebar input bug fixed
- [x] **core** User identity from Google (id, name, stable colour); presence uses it
- [x] **core** Google sign-in + our own session tokens; Hocuspocus sync server with deny-by-default access (ADR-011)
- [x] **core** Share-by-Google-email: allow-list in place (per-document permissions come in Week 3)
- [x] Suggestions data model decided (ADR-012, proposed)
- [ ] **needs your browser check:** Google button, sign-in, two users syncing (checklist in PROGRESS.md)
**Exit:** two browsers converge; comments survive reload and sync; no unauthenticated access. (Verified at protocol level by automated tests; browser run pending.)
=======
<<<<<<< HEAD
- [x] **core** Pagination spike: run in a real browser; provisional decision recorded (ADR-008): vendor and own the MIT library, with gates
=======
- [~] **core** Pagination spike: research done, standalone harness built (`spike-pagination.html`); **needs a browser run by you** (see ADR-008). Decision pending.
=======
### Week 1 (21-27 Dec): Foundation + pagination spike
- [ ] **core** Extract `CustomParagraph`, collab, import/export into modules; Vitest + CI; per-document `Y.Doc` factory
- [ ] **core** **Pagination spike:** prove a feasible approach (CSS paged layout vs. measured page-break plugin) on a 20-page sample. This is our largest technical risk; decide early
- [ ] Code-split heavy libraries
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
**Exit:** behavior unchanged, CI green, pagination approach chosen and recorded in `DECISIONS.md`.

### Week 2 (28 Dec-3 Jan): Collaboration core + backend
- [ ] **core** Comments, replies and resolve state moved into Yjs (currently local state; not synced or persisted)
- [ ] **core** User identity (name/color), presence
<<<<<<< HEAD
- [ ] **core** **Google sign-in** (Google Identity Services ID token, verified server-side) and an authenticated sync server replacing the public demo server (ADR-005)
- [ ] **core** Share-by-Google-email model (identity = Google account email)
=======
<<<<<<< HEAD
- [ ] **core** **Google sign-in** (Google Identity Services ID token, verified server-side) and an authenticated sync server replacing the public demo server (ADR-005)
- [ ] **core** Share-by-Google-email model (identity = Google account email)
=======
- [ ] **core** Backend: authenticated sync server replacing the public demo server (see Open Decision 1)
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
**Exit:** two browsers converge; comments survive reload and sync; no unauthenticated access.
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a

### Week 3 (4-10 Jan): Documents, sharing, history
- [ ] **core** Document list, create/open/rename/delete, server persistence
- [ ] **core** Sharing with view/comment/edit permissions
- [ ] **core** Version history: automatic + named snapshots, restore
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
- [ ] *stretch* Revision compare, suggesting mode (track changes)
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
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
=======
<<<<<<< HEAD
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- [ ] **core** Citations and bibliography (BibTeX import, in-text citations, reference list; promoted from stretch, ADR-006)
**Exit:** insert a section above a figure; the caption, cross-reference and TOC all update.

### Week 6 pagination gates (from ADR-008)
Work in this order; if a gate fails, switch to the Tiptap Pages fallback instead of sinking more time.
1. Convergence guard (iteration cap and stable-value stop) plus a runaway test. **Gate:** 100-page text document never loops.
2. Fit-aware breaking: keep-with-next for headings, no cut lines. **Gate:** no stranded headings on the 20-page sample.
3. Table row splitting with repeated header row. **Gate:** a table taller than a page paginates without runaway.
4. Real headers/footers (first-page-different, page-number fields) outside the continuous document.

<<<<<<< HEAD
=======
=======
<<<<<<< HEAD
- [ ] **core** Citations and bibliography (BibTeX import, in-text citations, reference list; promoted from stretch, ADR-006)
=======
- [ ] *stretch* Citations and bibliography (BibTeX import)
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
**Exit:** insert a section above a figure; the caption, cross-reference and TOC all update.

>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
### Week 6 (25-31 Jan): Page layout
- [ ] **core** Page size, margins, orientation; paginated view
- [ ] **core** Headers, footers, page numbers; different first page
- [ ] **core** Page and section breaks
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
- [ ] *stretch* Columns; thesis template (front matter in roman numerals, double spacing)
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- [ ] **core** Images (inline) with captions; tables (merge cells, widths, repeat header row)
**Exit:** a 30-page document shows the same page breaks on screen and in exported PDF.

### Week 7 (1-7 Feb): Interoperability
- [ ] **core** DOCX export carrying styles, numbering, tables, images, headers/footers, comments
- [ ] **core** DOCX import preserving the same
- [ ] **core** PDF export matching on-screen pagination
- [ ] **core** PDF import (text and headings via `pdfjs-dist`)
- [ ] Round-trip test corpus of Word- and Docs-authored files
**Exit:** corpus opens and re-exports in Word without visible structural loss.

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
### Week 8 (8-14 Feb): AI assistance
- [ ] **core** Provider-agnostic AI interface; AI results appear as reviewable suggestions, never silent edits
- [ ] **core** Actions: rewrite, summarize, document analysis (structure/consistency/formatting recommendations)
- [ ] *stretch* Contextual help, translation
**Exit:** summarize/rewrite/analyze work end to end on a real 30-page document, each result reviewable and undoable.

### Week 9 (15-21 Feb): Review workflow
- [ ] **core** **Suggesting mode** (track changes for collaboration): insertions/deletions attributed to author and time, accept/reject per change and in bulk. *Data model decided before Week 4 (ADR-009).*
- [ ] **core** Comment workflow: @mentions, assign to a person, in-app notifications
- [ ] **core** Resolved-thread history; comments appear in DOCX export/import
**Exit:** a supervisor suggests edits and comments on a student's chapter; the student accepts/rejects them; two clients stay in sync including while one is offline.

### Week 10 (22-28 Feb): Compare, organize, templates
- [ ] **core** **Version compare:** visual diff between any two versions
- [ ] **core** Folders, search (title and full text), recent/starred
- [ ] **core** Templates: thesis (front matter in roman numerals, double spacing, chapters), journal paper, report
**Exit:** open a thesis template, write, compare against yesterday's version, find it by searching a phrase.

### Week 11 (1-7 Mar): Equations and layout extras
- [ ] **core** **Equations:** LaTeX input, inline and display, numbered and cross-referenceable; exported as native Word equations (OMML)
- [ ] **core** Columns, text boxes, watermarks
- [ ] *stretch* Basic shapes/drawing
**Exit:** a document with numbered equations and a two-column section exports to DOCX and PDF faithfully.

### Week 12 (8-14 Mar): Accessibility, scale, beta
- [ ] **core** Accessibility pass (keyboard, screen reader, contrast) and an accessibility checker for documents
- [ ] **core** Right-to-left and complex-script basics (Devanagari, Arabic); IME input
- [ ] **core** Performance on 100-page documents with multiple collaborators
- [ ] **core** Beta with real students and supervisors; bug-fix; data-loss audit
**Exit:** five target users complete a short-report and a thesis-chapter task unaided; no data-loss bugs open.

## After R1
See the release train above. Items that slip from R1 (revision compare, suggesting mode, columns, thesis template) go to the front of R2/R3.
<<<<<<< HEAD
=======
=======
### Week 8 (8-14 Feb): AI assistance + stabilization
- [ ] **core** Provider-agnostic AI interface; AI results appear as reviewable suggestions, never silent edits
- [ ] **core** Actions: rewrite, summarize, document analysis (structure/consistency/formatting recommendations)
- [ ] *stretch* Contextual help, translation
- [ ] **core** Beta testing with real students, bug-fix, performance on 100-page documents
**Exit:** five target users complete a short-report task unaided; no data-loss bugs open.

## Post-MVP
<<<<<<< HEAD
Mail merge, equations/LaTeX, shapes and drawings, content controls, templates marketplace, accessibility audit (screen reader, contrast), mobile/touch pass, right-to-left and complex scripts, PWA/offline polish, organization workspaces, reference-manager integrations (Zotero), revision compare and suggesting mode if slipped.
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a

## Decisions
- **Resolved:** login and cross-collaboration via Google accounts (ADR-005); citations are core in Week 5 (ADR-006).
- **Deferred to start of Week 7:** AI provider, who pays, and whether document text may leave the device (ADR-006).
<<<<<<< HEAD
- **Provisional (ADR-008):** vendor the MIT pagination library (1,165 lines) into our repo and own it. Tiptap Pages (paid) is the fallback if the Week 6 gates fail.
=======
<<<<<<< HEAD
- **Provisional (ADR-008):** vendor the MIT pagination library (1,165 lines) into our repo and own it. Tiptap Pages (paid) is the fallback if the Week 6 gates fail.
=======
- **Open:** pagination approach (ADR-008): adopt MIT `tiptap-pagination-plus`, buy Tiptap Pages (Pro), or build our own layout engine. Needs the spike run and your call before Week 6 planning.
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- **Open:** sync server technology for Week 2 (Hocuspocus/Node vs. Python Yjs inside FastAPI); I'll bring a recommendation at Week 2 start.

## Known limits of the plan
- Page breaks on screen and in our exported **PDF** can match (same engine). A **.docx** is re-paginated by Word using Word's own layout, so its page breaks will not be identical. Week 6's exit check is deliberately screen-vs-PDF.
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
Mail merge, equations/LaTeX, shapes and drawings, content controls, templates marketplace, accessibility audit (screen reader, contrast), mobile/touch pass, right-to-left and complex scripts, PWA/offline polish, organization workspaces, reference-manager integrations (Zotero), revision compare and suggesting mode if slipped.
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
