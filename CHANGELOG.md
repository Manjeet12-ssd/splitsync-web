# Changelog

All notable changes to **SplitSync** (`splitsync-web`) are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-12-19

### Changed (Refactor from VeloceCloud to SplitSync)
- Pivoted from a static SaaS marketing landing page into an offline-first, real-time-feeling collaborative Kanban & Sprint Engine.
- Redesigned visual identity with interlocking split-pane SVG logo, razor-sharp 1px borders, obsidian dark default + light mode, and `Plus Jakarta Sans` / `Inter` / `JetBrains Mono` typography.

### Added
- **Dexie (IndexedDB)** persistence seeded with 25 realistic engineering tasks and a persistent `syncQueue` table.
- **Offline Simulation & Optimistic Sync Engine** powered by TanStack Query v5 with automatic queue replay (300–800ms simulated latency), progress toasts, and Queue Inspector drawer.
- **3 Synchronized Workspace Views**: Kanban Board (`@dnd-kit` with WIP limits & quick-add), Dense List (`@tanstack/react-table` with sorting & bulk actions), and 4-week Sprint Timeline Roadmap.
- **URL-Synced Slide-Over Task Drawer** (`?task=SS-104`) with safe zero-XSS Markdown editor/preview, labels, subtasks checklist + progress bar, and synced/pending activity log.
- **Undo / Redo Stack** (`Cmd+Z` / `Cmd+Shift+Z`) in Zustand and **`Cmd+K` Command Palette** (`cmdk`).
- **URL Filter Syncing** (`?q=`, `?priority=`, `?status=`, `?assignee=`, `?label=`, `?task=`).
- Vitest + `fake-indexeddb` unit/integration tests and Playwright E2E drag-and-drop spec.
