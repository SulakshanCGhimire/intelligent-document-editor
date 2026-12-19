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
- Singleton `Y.Doc`/provider and a single hardcoded room name (blocks multi-document).
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
- Default sync server is the public `wss://demos.yjs.dev/ws`: unauthenticated, not for private content. Overridable via `VITE_YJS_WS_URL`.
- Comment thread data is React state, not Yjs: not synced, not persisted.

## ADR-004: `AGENDA.md` is the product source of truth; MVP is 8 weeks, academic-first (2026-12-19)
**Context:** The owner supplied the main agenda: academic/technical writers first, cloud-based collaboration, structured documents with automatic numbering/captions/TOC, DOCX and PDF interoperability, and AI assistance, all in a two-month MVP.
**Decision:** `ROADMAP.md` is re-sequenced into an 8-week MVP with a stated cut line. This supersedes the earlier phase ordering (which placed AI and layout after collaboration and rich content).
**Open:** backend/hosting model (ROADMAP Open Decision 1), AI provider/cost (2), citations scope (3). Pagination approach to be decided after the Week 1 spike.

<<<<<<< HEAD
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

=======
>>>>>>> 0e51f4fe2102cda465ff9492447258bc7b10c47c
