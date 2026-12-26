# Decision Log

## ADR-001: Normalize line endings to LF (2026-12-19)
**Context:** Development on Windows produced CRLF working files against an LF index, showing ~3,900 phantom changed lines.
**Decision:** Add `.gitattributes` with `* text=auto eol=lf`; renormalize once.
**Consequence:** Diffs show real changes only. Editors should not force CRLF.

## ADR-002: Project roadmap is `ROADMAP.md` (2026-12-19)
**Context:** `PROGRESS.md` held an 8-week plan (pagination, FastAPI backend) that conflicted with the intended direction.
**Decision:** The product thesis is Google Docs-grade collaboration plus Word-grade features. `ROADMAP.md` governs; the old 8-week plan is superseded. `PROGRESS.md` remains the dated engineering log.

## ADR-003: Known risks accepted until Phase 1/2 (2026-12-19)
<<<<<<< HEAD
- ~~Singleton `Y.Doc`/provider~~ resolved in Week 1 (per-document ref-counted sessions); the app still opens one default room until the document list exists (Week 3).
=======
<<<<<<< HEAD
- ~~Singleton `Y.Doc`/provider~~ resolved in Week 1 (per-document ref-counted sessions); the app still opens one default room until the document list exists (Week 3).
=======
<<<<<<< HEAD
- ~~Singleton `Y.Doc`/provider~~ resolved in Week 1 (per-document ref-counted sessions); the app still opens one default room until the document list exists (Week 3).
=======
- Singleton `Y.Doc`/provider and a single hardcoded room name (blocks multi-document).
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
- Default sync server is the public `wss://demos.yjs.dev/ws`: unauthenticated, not for private content. Overridable via `VITE_YJS_WS_URL`.
- Comment thread data is React state, not Yjs: not synced, not persisted.

## ADR-004: `AGENDA.md` is the product source of truth; MVP is 8 weeks, academic-first (2026-12-19)
**Context:** The owner supplied the main agenda: academic/technical writers first, cloud-based collaboration, structured documents with automatic numbering/captions/TOC, DOCX and PDF interoperability, and AI assistance, all in a two-month MVP.
**Decision:** `ROADMAP.md` is re-sequenced into an 8-week MVP with a stated cut line. This supersedes the earlier phase ordering (which placed AI and layout after collaboration and rich content).
**Open:** backend/hosting model (ROADMAP Open Decision 1), AI provider/cost (2), citations scope (3). Pagination approach to be decided after the Week 1 spike.

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
## ADR-005: Google account sign-in; collaboration by Google identity (2026-12-19)
**Decision:** Users sign in with Google. Sharing is by Google account email; permissions are enforced server-side.
**Implications:** This is *authentication only*; it does not integrate with Google Docs/Drive. The client alone cannot enforce access, so a backend must verify Google ID tokens and gate the sync server. "Cross-collaborate" is read as "anyone with a Google account can be invited". Local-first editing (IndexedDB) stays. To confirm in Week 2: Google Cloud OAuth client setup and consent-screen requirements for sign-in-only scopes.

## ADR-006: Citations are core; AI provider decided in Week 7 (2026-12-19)
Citations/bibliography move from stretch to core (Week 5). AI provider, cost model and data-privacy stance are decided at the start of Week 7 so Week 8 can build against a chosen provider.

## ADR-007: Collab sessions are per-document and ref-counted (2026-12-19)
Replaced module-level singletons with `useCollabSession(roomName)` over a ref-counted registry that disposes after a 5 s grace period (needed for React StrictMode mount/unmount/mount). `DEFAULT_ROOM` keeps the original name so existing IndexedDB data still loads. Tests include mutation-checked lifecycle cases.

## ADR-008: Pagination approach (PENDING, spike in progress) (2026-12-19)
**Why it matters:** Week 6 depends on it; it is the highest technical risk.
**Options researched:**
1. **`tiptap-pagination-plus` 3.1.0 (MIT)**: Tiptap 3 compatible, decoration-based (document stays continuous, so compatible with Yjs), updated Apr 2026, single maintainer. **Verified from the installed package:** header/footer are left/right HTML strings with a `{page}` placeholder and per-page overrides, not editable content; no different-first-page, odd/even, sections or footnotes; its README says table splitting requires `TablePlus`/`TableRowPlus`/`TableCellPlus`/`TableHeaderPlus`, but **3.1.0 does not export them**. Not verified: real layout quality (no browser available in the build sandbox).
2. **Tiptap Pages (Pro, paid):** pagination, editable headers/footers (collaborative), footnotes/endnotes, DOCX/PDF round-trip. Third-party summaries list it on the Team plan (about $149/month; 30-day free trial); confirm at tiptap.dev/pricing. Requires their paid table kit; closed source; ties the product's core differentiator to a vendor. Its own changelog shows pagination is hard (a fix for unbounded page creation that froze the tab).
3. **Build our own layout engine:** most control, highest cost and risk for an 8-week MVP.
**Next:** run the harness (`npm run dev`, open `/spike-pagination.html`), report results against its checklist; then decide.

### ADR-008 update: spike result, `tiptap-pagination-plus` (2026-12-19)
**Observed in a real browser (Windows, owner):** page 4+ drifted; heavy flicker; page-break elements multiplied without bound and the tab became unusable.
**Cause found in source** (`dist/PaginationPlus.js`, plugin `view.update`): it computes the needed page count from DOM measurements, compares it with the number of page-break elements already rendered, and if they differ dispatches another transaction on the next animation frame, which re-enters `update`. There is no iteration cap or convergence guard, so content that never settles produces unbounded page creation. (Tiptap's own Pages changelog fixed the same class of bug in 0.29.1.)
**Suspected trigger (to be confirmed with `?table=0`):** a 45-row table taller than one page, which cannot split because the table extensions the README requires are not exported by 3.1.0.
**Status:** library judged not production-viable as-is. Remaining options: Tiptap Pages (trial first) or own engine.

<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
### ADR-008 decision: vendor and own the pagination engine, with gates (2026-12-19)
**Spike evidence:** with the long table removed (`?table=0`) the owner reported the layout "looked good" in a real browser; with the table it ran away (page count grew without bound). Reading the source: the page count is `ceil(total height / page height)` (src/PaginationPlus.ts:700), re-run from `view.update` via `requestAnimationFrame` with no convergence guard. Cloning the repo showed it contains **no table-splitting extensions** (the README names `TablePlus` etc., but no source exists in the repo or npm package).
**Decision (provisional):** copy the MIT library (about 1,165 lines, 5 files) into `src/pagination/` with its license notice and develop it ourselves, rather than depend on a single-maintainer package that cannot do tables. Fallback: Tiptap Pages (paid), trialled if Week 6 gates fail. Gates and order are in ROADMAP.
**Not yet verified:** which exact variant "looked good" (assumed NO TABLE), screen-vs-print page counts, and typing latency on long text.
**Consequence:** Week 6 carries real risk; table row splitting and fit-aware breaking are the hard parts. Paragraph spacing currently uses margins, which collapse and can disturb measurement; may need to move to padding.

## ADR-009: Vision is Word + Docs combined; roadmap is a release train (2026-12-19)
**Decision:** The product goal is an editor as good as Microsoft Word and Google Docs combined. R1 (the 8-week academic MVP) remains the first release; R2 to R5 carry the rest of the ambition (see ROADMAP). A parity matrix (`FEATURES.md`) will be the measure.
**Design-ahead rule:** schema-affecting features (suggestions/track changes, styles, fields, sections) are designed before dependent work. Suggesting mode in particular affects how edits are stored in the CRDT, so its data model is to be decided before Week 4 even if the UI ships in R2.

## ADR-010: R1 widened from 8 to 12 weeks (2026-12-19)
**Decision:** R1 target moves from 14 Feb to 14 Mar 2027. Added: suggesting mode, comment workflow (mentions, assignment, notifications), version compare, folders/search/templates, equations, columns/text boxes/watermarks, accessibility, RTL/complex scripts.
**Risk accepted:** more scope on an unproven velocity; Week 6 (pagination) and Week 7 (DOCX fidelity) remain the hard weeks and gate everything after. A re-plan checkpoint after Week 4 re-estimates with real data; added scope (Weeks 9-12) is dropped first if we fall behind.

<<<<<<< HEAD
## ADR-011: Sync server and authentication design (2026-12-19)
**Decision:** Hocuspocus (Node) sync server in `sync-server/`. Google ID token is exchanged at `POST /auth/google` for our own HS256 session token (default 7 days); the WebSocket uses the session token, never the Google token (Google tokens expire in about an hour and would drop live sessions). Access is deny-by-default via `ALLOWED_EMAILS`; `authorize()` is the single seam Week 3 replaces with per-document permissions. Replaced `y-websocket` and the public demo server. Documents persist as files (atomic write, hashed names). Local-first is preserved: edits go to IndexedDB first, and a stored unexpired session opens the editor offline; only a definite 401/403 signs the user out.
**Security properties tested (and mutation-checked):** forged, expired, garbage and revoked-user tokens are rejected; unauthenticated clients receive no content; oversize bodies rejected; CORS limited to configured origins.
**Known limits:** no rate limiting; plain ws/http (TLS required in production); one process; client session in localStorage; IndexedDB cache is not per-user, so on a shared computer a signed-out user's cached documents remain on disk.
**Bug found by testing:** a double-response bug in `/auth/me` (throwing the "handled" signal inside `try`); fixed.

## ADR-012: Suggested edits stored as marks, aligned with OOXML (PROPOSED, 2026-12-19)
**Why now:** ADR-009 requires the data model before Week 4; it affects how every edit is stored.
**Proposal:** suggestions live *in the document* as ProseMirror marks/attributes, mirroring Word's `w:ins`/`w:del`/`w:rPrChange`:
- `suggestInsert {id, authorId, createdAt}` on inserted text; `suggestDelete {id, authorId, createdAt}` on text proposed for deletion (text stays in the document, shown struck through).
- Formatting changes: `suggestFormat {id, authorId, createdAt, from, to}` recording prior attributes. Block-level (paragraph attribute, inserted/deleted paragraph or table row): a node attribute carrying the same record.
- **Accept** = remove the mark (insert) or delete the text (delete); **Reject** = the reverse. Both are ordinary edits, so they sync and merge like any other change.
- Author and time are stored in the mark so attribution survives merges and exports to DOCX as native tracked changes (round-trip fidelity is the main reason for this model).
**Alternatives considered:** a separate Yjs "suggestions" map holding diffs (simpler schema, but anchors drift under concurrent edits and does not map to OOXML); a shadow copy of the document per suggester (heavy, hard to merge).
**Open risks:** concurrent edits inside someone else's suggested insertion; marks carry a client-asserted author (the server cannot verify it today; revisit with server-side validation); bulk accept performance on large documents.
**Next:** a spike in Week 4 to validate against concurrent editing before UI work in Week 9.

=======
=======
=======
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
>>>>>>> ad150e669a76cb70748632887bfff3be44a19a72
>>>>>>> 3d5d415de9ed4b6e4050b3f3327689c3341feb1a
