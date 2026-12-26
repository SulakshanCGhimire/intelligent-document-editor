# Development Progress & Roadmap

## 🗺️ Original 8-Week Plan (SUPERSEDED, see ROADMAP.md and DECISIONS.md ADR-002)
- [x] **Week 1:** Product Scope & Architecture Definition
- [ ] **Week 2:** Frontend Foundation & Tiptap Editor Core
- [ ] **Week 3:** Yjs CRDT & Real-Time Collaboration Implementation
- [ ] **Week 4:** Professional Paginated Layout Engine
- [ ] **Week 5:** Semantic Structure & Automatic Numbering
- [ ] **Week 6:** Document Parsing & Import/Export (DOCX/PDF)
- [ ] **Week 7:** Document Intelligence & Analysis
- [ ] **Week 8:** Beta Testing, QA, and Stabilization

---

## 📅 Daily Engineering Log

### Week 1 — Product & Architecture

#### Day 1 (August 11, 2026)
**Objective:** Establish architectural foundation and GitHub repository.
**Status:** Completed
- Finalized MVP scope (MoSCoW method).
- Defined semantic document AST (Abstract Syntax Tree) model.
- Designed system architecture (React + Tiptap + Yjs + FastAPI).
- Initialized Git repository and documentation.
- Separated high-level documentation (`README.md`) from project tracking (`PROGRESS.md`).

#### Day 2 (August 12, 2026)
**Objective:** Initialize frontend and backend projects.
**Status:** Completed
- Configured root `.gitignore` to prevent tracking environments and modules.
- Initialized React + TypeScript frontend using Vite.
- Initialized Python backend with Virtual Environment.
- Installed FastAPI and Uvicorn.
- Verified both development servers are operational.
- Generated Python `requirements.txt`.

#### Day 3 (August 13, 2026)
**Objective:** Integrate Tiptap into the React frontend.
**Status:** Completed
- Cleaned up default Vite React boilerplate.
- Installed Tiptap core and React bindings.
- Implemented `DocumentEditor` headless component.
- Built a temporary toolbar to verify command execution (bold/italic).
- Successfully rendered the rich-text engine in the browser.

#### Day 4 (August 14, 2026)
**Objective:** Implement semantic heading hierarchy (H1, H2, H3) and build a clean, professional toolbar.
**Status:** Completed
- Configured Tiptap to natively support semantic heading hierarchy (H1, H2, H3, H4, H5, H6).
- Built a professional, Word-inspired ribbon toolbar using lucide-react icons.
- Implemented CSS variables to support full application theming.
- Built a dynamic Light/Dark mode state switcher.
- Fixed the flexbox layout shift bug affecting long documents.
- Validated that HTML output matches semantic expectations (<h1>, not <p>).

#### Day 5 (August 15, 2026)
**Objective:** Implement semantic Lists (Bullet & Numbered) and Tables into the document editor.
**Status:** Completed
- Resolved strict versioning conflicts and ES Module import errors across Tiptap core and table extensions.
- Integrated Tiptap extensions to natively support Bullet Lists, Ordered Lists, and semantic Tables.
- Built explicit, user-friendly toolbar controls for custom table insertion (via prompts), adding rows/columns (directional), and deleting rows/columns based on active cursor state.
- Fixed editor focus loss bugs during toolbar interactions by implementing native event prevention (preventDefault()).
- Implemented dedicated high-contrast CSS variables (--table-border) to ensure sharp grid visibility in both Light and Dark themes.
- Updated the table insertion logic to default to standard data cells (<td>) rather than forced structural headers (<th>) for better editing flexibility.

#### Day 6 (August 16, 2026)

**Objective:** Finalize real-time multi-window synchronization, network resilience testing, and collaborative UI polish.
**Status:** Completed

- Stabilized global instances for `Y.Doc` and `WebsocketProvider` to completely prevent React Strict Mode lifecycle issues and HMR disconnections.
- Migrated legacy packages to resolve version collisions, successfully adopting `@tiptap/extension-collaboration-caret` for Tiptap v3 architecture.
- Integrated a real-time active collaborator avatar stack in the top toolbar utilizing Yjs awareness.
- Validated real-time multi-window peer synchronization across typography, bullet/ordered lists, and dynamic table row/column modifications.
- Implemented and verified dynamic Light and Dark theme switching with high-contrast UI variables.

#### Day 7 (August 17, 2026)

**Objective:** Implement local offline persistence, Google Docs-style file export workflows, and granular line & paragraph spacing controls.
**Status:** Completed

- Integrated `y-indexeddb` for robust offline-first state caching and seamless local document restoration.
- Created a Google Docs-style "File" menu dropdown supporting instant Markdown file exports and browser-native PDF printing (`@media print`).
- Developed a custom Tiptap paragraph extension (`CustomParagraph`) to natively manage inline `lineHeight`, `spaceBefore`, and `spaceAfter` attributes.
- Built a dedicated Spacing dropdown menu in the toolbar for dynamic line-height adjustments and precise paragraph margin controls.
- Verified real-time state synchronization of custom spacing and document modifications across active collaborator sessions.

---

## Post-MVP Log

#### Undated catch-up (from git history, previously unlogged)
- Underline extension and toolbar button.
- File import: `.txt`, `.md` (newline-aware paragraphs), `.docx` (`mammoth`).
- Replaced broken `html-docx-js` with `docx` for native `.docx` export.
- Inline comments: `CommentMark` extension, sidebar, quoted-snippet context, line comments.
- `pdfjs-dist` installed in anticipation of PDF import (not yet used).

#### Session 2026-12-19: Milestone 0 (Hygiene)
**Objective:** Restore a green build and clean diffs; create the new roadmap.
**Status:** Completed
- Fixed TS6133 (unused `Heading4-6` imports); `tsc -b`, `oxlint`, `vite build` all pass after clean `npm ci`.
- Added `.gitattributes` (LF) and renormalized: working-tree diff dropped from ~3,900 lines to the single real change.
- Audit finding: comment threads are local React state (not synced or persisted). Scheduled first in Phase 2.
- Audit finding: bundle is 1.6 MB single chunk. Scheduled in Phase 1.
- Added `ROADMAP.md`, `DECISIONS.md`.
**Next:** Phase 1, modularization + tests.
- Recorded the main product agenda (`AGENDA.md`); re-sequenced `ROADMAP.md` to an 8-week academic-first MVP (ADR-004).
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a

#### Session 2026-12-19: Week 1 (Foundation)
**Objective:** modularize with no behavior change, add tests and CI, per-document collab, code-split, pagination spike.
**Status:** Completed (CI not yet executed on GitHub)
<<<<<<< HEAD
=======
=======
<<<<<<< HEAD

#### Session 2026-12-19: Week 1 (Foundation)
**Objective:** modularize with no behavior change, add tests and CI, per-document collab, code-split, pagination spike.
**Status:** In progress (spike awaiting browser run)
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- Extracted `extensions/CustomParagraph.ts`, `collab/session.ts`, `lib/refCountedRegistry.ts`, `io/{text,docx,importFile,download}.ts`; `DocumentEditor.tsx` shrank by ~120 lines. Room name unchanged.
- Vitest 5 + jsdom: 22 tests passing. Includes first real verification that paragraph spacing and comment marks sync between two Yjs peers. Mutation-checked: deliberate bugs in `CustomParagraph` and the registry make the tests fail.
- `mammoth` and `docx` lazy-loaded: main chunk 1,630 kB to 785 kB.
- CI workflow added (typecheck, lint, test, build); not yet executed on GitHub.
- **Correction to blueprint:** `.docx` and `.md` export currently use `editor.getText()` only (plain text; headings, bold, tables, spacing are not exported). Rich export is scheduled for Week 7.
- Pagination spike: researched options (ADR-008); standalone harness at `/spike-pagination.html`; not browser-verified.
- Typecheck, lint (0 warnings), and production build verified green after changes.
<<<<<<< HEAD
- Spike result: plain text paginates acceptably; long table causes unbounded page growth; library has no table source. Decision: vendor and own (ADR-008). Runaway guard and bisect switches added to the harness.
**Next:** Week 2, Google sign-in, authenticated sync, comments into Yjs.

#### Session 2026-12-19: Week 2 (Collaboration core + backend)
**Objective:** shared comments, real identity, authenticated sync.
**Status:** Implemented and tested at protocol level; browser verification pending (owner).
- Comments now live in the Yjs document (`src/comments/commentStore.ts`): threads, replies, resolve/reopen, ISO timestamps, structured authors. Fixed the sidebar input that was ignored. 13 store tests + a mark+thread sync/reload test.
- New `sync-server/` (Hocuspocus, Google token verification, own session tokens, deny-by-default allow-list, file persistence). 32 tests incl. an end-to-end test that runs the frontend's real sign-in and comment code against the real server (live sync, resolve, server restart, offline merge, forged-token rejection). Mutation-checked: removing token verification, the allow-list, persistence loading or the WebSocket allow-list check each fails tests.
- Frontend: Google sign-in screen, auth provider (local-first session restore), Hocuspocus provider replacing y-websocket, identity feeding presence and comment authors, sign-out button. 49 frontend tests.
- Bugs caught by tests this session: double response in `/auth/me`; duplicate-Yjs-build test setup problem.
- ADR-011 (sync/auth design), ADR-012 (suggestions model, proposed).
**Not verified in a real browser:** Google button rendering and sign-in, offline restore UX, sign-out, two-browser sync, avatars.
**Manual browser checklist:**
1. Start sync-server and frontend; open http://localhost:5173: sign-in screen appears.
2. Sign in with an allowed Google account: editor loads, green sync dot.
3. Second browser profile (or private window) signed in as another allowed account: both avatars appear; typing syncs both ways.
4. Add a comment in one; it appears in the other; reply; resolve; reload both: thread persists.
5. Stop the sync server: dot turns red, you can still type; restart it: edits merge.
6. Sign out, then try signing in with a non-allowed account: sees "has not been invited".

=======
<<<<<<< HEAD
- Spike result: plain text paginates acceptably; long table causes unbounded page growth; library has no table source. Decision: vendor and own (ADR-008). Runaway guard and bisect switches added to the harness.
**Next:** Week 2, Google sign-in, authenticated sync, comments into Yjs.
=======

=======
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
