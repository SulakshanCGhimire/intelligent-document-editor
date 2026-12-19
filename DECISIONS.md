# Decision Log

## ADR-001: Normalize line endings to LF (2026-12-19)
**Context:** Development on Windows produced CRLF working files against an LF index, showing ~3,900 phantom changed lines.
**Decision:** Add `.gitattributes` with `* text=auto eol=lf`; renormalize once.
**Consequence:** Diffs show real changes only. Editors should not force CRLF.

## ADR-002: Project roadmap is `ROADMAP.md` (2026-12-19)
**Context:** `PROGRESS.md` held an 8-week plan (pagination, FastAPI backend) that conflicted with the intended direction.
**Decision:** The product thesis is Google Docs-grade collaboration plus Word-grade features. `ROADMAP.md` governs; the old 8-week plan is superseded. `PROGRESS.md` remains the dated engineering log.

## ADR-003: Known risks accepted until Phase 1/2 (2026-12-19)
- Singleton `Y.Doc`/provider and a single hardcoded room name (blocks multi-document).
- Default sync server is the public `wss://demos.yjs.dev/ws`: unauthenticated, not for private content. Overridable via `VITE_YJS_WS_URL`.
- Comment thread data is React state, not Yjs: not synced, not persisted.

## ADR-004: `AGENDA.md` is the product source of truth; MVP is 8 weeks, academic-first (2026-12-19)
**Context:** The owner supplied the main agenda: academic/technical writers first, cloud-based collaboration, structured documents with automatic numbering/captions/TOC, DOCX and PDF interoperability, and AI assistance, all in a two-month MVP.
**Decision:** `ROADMAP.md` is re-sequenced into an 8-week MVP with a stated cut line. This supersedes the earlier phase ordering (which placed AI and layout after collaboration and rich content).
**Open:** backend/hosting model (ROADMAP Open Decision 1), AI provider/cost (2), citations scope (3). Pagination approach to be decided after the Week 1 spike.

