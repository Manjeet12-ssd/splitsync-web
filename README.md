<p align="center">
  <img src="./public/og-banner.svg" alt="SplitSync Banner" width="100%" />
</p>

<h1 align="center">SplitSync</h1>

<p align="center">
  An <strong>offline-first</strong>, real-time-feeling collaborative Kanban &amp; Sprint Engine built with <strong>React 19</strong>, <strong>TypeScript</strong>, <strong>TanStack Query v5</strong>, <strong>Zustand</strong>, <strong>dnd-kit</strong>, <strong>TanStack Table</strong>, and <strong>Dexie (IndexedDB)</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/IndexedDB-Dexie_4-22D3EE?style=flat-square" alt="Dexie IndexedDB" />
  <img src="https://img.shields.io/badge/Tests-Vitest_+_Playwright-10B981?style=flat-square" alt="Vitest and Playwright" />
  <img src="https://img.shields.io/badge/License-MIT-6366F1?style=flat-square" alt="MIT License" />
</p>

---

## Why SplitSync?

Instead of a static marketing page, **SplitSync** drops users straight into a utility-first, Linear/Notion-inspired engineering workspace that showcases real frontend systems engineering:

- **Offline-First & Optimistic UI Engine:** Toggle simulated **Offline Mode** in the top bar—every create, edit, drag, bulk update, and delete updates the UI *instantly* and persists the mutation payload in IndexedDB (`syncQueue`). Toggle back **Online** to watch queued mutations replay automatically with simulated network latency (300–800ms) and progress toasts.
- **3 Synchronized Views:**
  1. **Kanban Board (`/board`):** Accessible `@dnd-kit` drag-and-drop across & within 5 columns (`Backlog`, `Todo`, `In Progress`, `In Review`, `Done`), DragOverlay preview, WIP limit alerts (amber/red), and inline quick-add.
  2. **Dense List (`/list`):** `@tanstack/react-table` with multi-column sorting, row checkboxes, and a floating bottom bulk action toolbar (status, priority, assignee, delete).
  3. **Sprint Timeline (`/timeline`):** 4-week horizontal roadmap with status-coded duration bars, Today marker, and click-to-edit drawer.
- **URL-Synced Task Drawer (`?task=SS-104`):** Editable title, **safe zero-XSS Markdown editor & live preview**, status/priority/assignee/sprint controls, labels, subtasks checklist with progress bar, and live `synced` / `pending` activity log.
- **Undo / Redo Stack:** `Cmd+Z` / `Ctrl+Z` and `Cmd+Shift+Z` revert or replay snapshots cleanly.
- **Command Palette (`Cmd+K` / `Ctrl+K`):** Powered by `cmdk` for instant task jumps, view switching, theme toggle, offline toggle, and new task creation.
- **Shareable URL Filters:** Active filters (`?q=`, `?priority=`, `?status=`, `?assignee=`, `?label=`, `?task=`) survive page refreshes.

## Offline Sync Architecture

```mermaid
sequenceDiagram
  participant U as User Action
  participant Q as TanStack Query Cache
  participant Z as Zustand Undo/Redo Stack
  participant DB as IndexedDB (Dexie)
  U->>Z: Snapshot current state
  U->>Q: Apply optimistic update (<10ms)
  Q->>DB: Persist updated tasks
  alt Offline Mode Active
    DB->>DB: Append mutation to syncQueue
  else Back Online
    DB-->>Q: Replay queued items (300-800ms)
    DB->>DB: Clear syncQueue & mark activity synced
  end
```

## Folder Structure

```text
src/
├── app/                 # Providers, AppShell, collapsible Sidebar, TopBar
├── db/                  # Dexie schema, 25 seeded engineering tasks, sync queue
├── features/
│   ├── board/           # Kanban columns, cards, dnd-kit, modal, queue drawer
│   ├── list/            # TanStack Table view & floating bulk action bar
│   ├── timeline/        # Horizontal 4-week sprint roadmap view
│   ├── task-drawer/     # Slide-over details, safe Markdown, subtasks, activity
│   └── command-menu/    # Cmd+K palette (cmdk)
├── store/               # Zustand UI, undo/redo history, network simulation
├── hooks/               # useUrlFilters, useKeyboardShortcuts, useSyncEngine
├── components/ui/       # SplitSyncLogo, Badge, SafeMarkdown, ToastContainer
├── types/               # Strict TypeScript interfaces & Zod schemas
└── __tests__/           # Vitest unit/integration tests & Playwright E2E specs
```

## Quick Start

```bash
npm install
npm run dev

# Verification checks
npm run lint
npm run typecheck
npm test
npm run build

# Optional E2E test (install Chromium once if needed)
npx playwright install chromium
npm run test:e2e
```

## Deployment (Vercel)

`vercel.json` includes SPA route rewrites (`/board`, `/list`, `/timeline`), immutable `/assets/` caching, and strict OWASP security headers (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`).

## License

MIT © [Manjeet Singh](https://github.com/Manjeet12-ssd)
