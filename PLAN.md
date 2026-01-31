# Kanban To-Do App — Implementation Plan

## Tech Stack
- **Framework:** React 19 + TypeScript 5, scaffolded with Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` plugin)
- **State:** Zustand 5 with `persist` middleware → localStorage
- **Drag & Drop:** @dnd-kit (core + sortable) — actively maintained, native TS, accessible
- **Utilities:** uuid, date-fns, lucide-react (icons), react-hot-toast

## Data Model (Normalized)

```
User     { id, email, displayName, passwordHash, createdAt }
Board    { id, userId, title, columnOrder: string[], createdAt, updatedAt }
Column   { id, boardId, title, taskIds: string[] }
Task     { id, columnId, boardId, title, description, labels: Label[], dueDate, createdAt, updatedAt }
Label    { id, name, color }
```

Flat `Record<string, T>` maps in Zustand — O(1) lookups, efficient drag-and-drop state updates.

## Project Structure

```
src/
├── main.tsx, App.tsx, index.css
├── types/index.ts
├── stores/
│   ├── authStore.ts        # Users + session, persisted to "kanban-auth"
│   ├── boardStore.ts       # Boards/columns/tasks, persisted to "kanban-boards"
│   └── uiStore.ts          # Active board, sidebar, modals (not persisted)
├── hooks/
│   ├── useAuth.ts
│   ├── useBoard.ts         # Filters boards by currentUser.id
│   └── useTaskDragAndDrop.ts  # All dnd-kit event handlers
├── utils/
│   ├── auth.ts             # SHA-256 hashing via Web Crypto API
│   ├── id.ts, date.ts
├── components/
│   ├── layout/   (MainLayout, AppHeader, Sidebar)
│   ├── auth/     (AuthPage, LoginForm, SignupForm)
│   ├── board/    (BoardView, BoardSelector, BoardSettings, EmptyBoardState)
│   ├── column/   (Column, ColumnHeader, AddColumnButton)
│   ├── task/     (TaskCard, TaskDetailModal, TaskForm, TaskDragOverlay)
│   └── ui/       (Button, Input, Modal, Badge, ConfirmDialog, DatePicker)
└── constants/    (defaults.ts, colors.ts)
```

## Drag-and-Drop Architecture

- **BoardView** wraps everything in `<DndContext>` with PointerSensor (5px activation threshold) + KeyboardSensor
- Each **Column** wraps its task list in `<SortableContext>` + `useDroppable` (for empty columns)
- Each **TaskCard** uses `useSortable()` for drag handles and transforms
- **TaskDragOverlay** renders inside `<DragOverlay>` as a visual ghost clone
- Cross-column moves happen in `onDragOver` (immediate visual feedback); final reorder in `onDragEnd`
- State mutations go through `boardStore.moveTask()` which updates two `taskIds` arrays + the task's `columnId`

## Auth Approach

- Client-side only: passwords hashed with SHA-256 before storage (demo-grade, not production security)
- Zustand `persist` middleware auto-hydrates session on page load
- `App.tsx` gates on `currentUser`: null → AuthPage, present → MainLayout
- Board data filtered per-user via `useBoard` hook

---

## Phase 1: Project Scaffolding + Auth

**Goal:** Running app with signup/login/logout flow.

1. `npm create vite@latest . -- --template react-ts`
2. Install all dependencies (zustand, @dnd-kit/*, uuid, date-fns, lucide-react, react-hot-toast, tailwindcss, @tailwindcss/vite)
3. Configure `vite.config.ts` with React + Tailwind plugins
4. Set up `src/index.css` with `@import "tailwindcss"`
5. Create `src/types/index.ts` — all interfaces
6. Create `src/utils/auth.ts` (hashPassword) and `src/utils/id.ts`
7. Create `src/stores/authStore.ts` with persist middleware
8. Build UI primitives: `Button.tsx`, `Input.tsx`
9. Build `AuthPage.tsx`, `LoginForm.tsx`, `SignupForm.tsx`
10. Wire `App.tsx` to gate on `currentUser`

**Verify:** `npm run dev` → signup → logout → login → refresh persists session

## Phase 2: Board Management + Static Columns

**Goal:** CRUD for boards/columns/tasks, sidebar navigation. No drag-and-drop yet.

1. Create `src/stores/boardStore.ts` — board/column/task CRUD with persist
2. Create `src/stores/uiStore.ts` — active board, sidebar toggle
3. Create `src/hooks/useBoard.ts` — filters boards by current user
4. Build layout: `MainLayout.tsx`, `Sidebar.tsx`, `AppHeader.tsx`
5. Build board components: `BoardSelector`, `BoardSettings`, `EmptyBoardState`
6. Build column components: `Column` (static), `ColumnHeader`, `AddColumnButton`
7. Build `TaskCard.tsx` (static) and `TaskForm.tsx` (inline add)
8. New boards auto-create 3 default columns: "To Do", "In Progress", "Done"

**Verify:** Create/switch/rename/delete boards → add columns → add tasks → refresh persists all data → different user sees different boards

## Phase 3: Drag-and-Drop

**Goal:** Tasks draggable within and between columns.

1. Create `src/hooks/useTaskDragAndDrop.ts` — sensors, collision detection, onDragStart/Over/End
2. Update `BoardView.tsx` — wrap in `<DndContext>`, add `<DragOverlay>`
3. Update `Column.tsx` — add `<SortableContext>` + `useDroppable`
4. Update `TaskCard.tsx` — add `useSortable()` with transform styles
5. Create `TaskDragOverlay.tsx` — ghost preview during drag
6. Implement `moveTask` / `reorderTask` in boardStore

**Verify:** Drag within column (reorder) → drag between columns → drop on empty column → keyboard drag (Tab/Space/Arrow) → refresh persists new order

## Phase 4: Task Details + Labels

**Goal:** Rich task editing via modal.

1. Build `Modal.tsx` (React portal), `Badge.tsx`, `DatePicker.tsx`, `ConfirmDialog.tsx`
2. Build `TaskDetailModal.tsx` — inline-editable title, description textarea, due date picker, label manager, delete button
3. Create `src/constants/colors.ts` — predefined label color palette
4. Create `src/utils/date.ts` — formatting helpers
5. Update `TaskCard.tsx` — show label badges, due date indicator, click to open modal

**Verify:** Click task → modal opens → edit all fields → changes reflect on card → delete with confirmation → Escape/click-outside closes modal → all persists on refresh

## Phase 5: Polish + Edge Cases

**Goal:** Production-quality feel.

1. Toast notifications (board created, task deleted, auth errors)
2. Empty state messaging (no boards, empty columns)
3. Responsive: sidebar collapses on mobile, horizontal column scroll
4. Column deletion with confirmation, inline column rename (double-click)
5. Keyboard shortcuts (Escape closes modals, Enter submits forms)
6. Form validation (email format, password length, required fields)
7. Welcome flow: auto-create "My First Board" with sample tasks on signup
8. `React.memo` on TaskCard and Column for drag performance
9. Edge cases: deleting active board, last column, long titles (truncation)

**Verify:** Full E2E signup → board → columns → tasks → drag → edit → delete → logout → login. Zero console errors. Responsive on narrow viewport. `npm run build` succeeds with no TS errors.

---

## Phase 6: Automated Regression Testing

**Goal:** Full regression test suite covering critical paths with Vitest (unit/integration) and Playwright (E2E).

> **REGRESSION RULE:** After completing ANY todo, feature, or bug fix, the full test suite MUST be run to ensure no breaking changes were introduced:
> ```bash
> npm run test:run     # All Vitest unit/integration tests
> npm run test:e2e     # All Playwright E2E tests
> ```
> Do NOT consider a task complete until all tests pass. If a test fails, fix the regression before moving on.

### 6.1 — Infrastructure Setup

1. Install dev dependencies: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@vitest/coverage-v8`, `@playwright/test`
2. Create `vitest.config.ts` — jsdom environment, setup file, coverage via v8, `css: false` (skip Tailwind)
3. Create `playwright.config.ts` — Chromium, auto-start dev server on `:5173`, HTML reporter
4. Create `src/test/setup.ts` — jest-dom matchers, localStorage mock, Web Crypto API polyfill, cleanup
5. Create `src/test/helpers.ts` — `resetAllStores()`, `seedUser()`, `seedBoard()`, `seedTask()`
6. Add npm scripts: `test`, `test:run`, `test:coverage`, `test:e2e`, `test:e2e:ui`

**Verify:** `npm test` starts Vitest in watch mode with no errors.

### 6.2 — Utility Unit Tests (co-located)

| Test File | Tests | What's Covered |
|-----------|-------|----------------|
| `src/utils/auth.test.ts` | 5 | SHA-256 hashing: format, determinism, known values, empty string |
| `src/utils/date.test.ts` | 10 | `formatDueDate` (Today/Tomorrow/formatted), `isDueDateOverdue` (past/present/future) |
| `src/utils/id.test.ts` | 3 | UUID v4 format, uniqueness across 100 calls |

### 6.3 — Zustand Store Tests (co-located)

| Test File | Tests | What's Covered |
|-----------|-------|----------------|
| `src/stores/authStore.test.ts` | 9 | signup, login, logout, duplicate email, wrong password, currentUser computed |
| `src/stores/boardStore.test.ts` | 20 | All 11 actions: board/column/task CRUD, moveTask, reorderTask, cascade deletes |
| `src/stores/uiStore.test.ts` | 8 | setActiveBoard, toggleSidebar, setSidebarOpen, openTaskDetail, closeTaskDetail |

### 6.4 — Custom Hook Tests (co-located, renderHook)

| Test File | Tests | What's Covered |
|-----------|-------|----------------|
| `src/hooks/useBoard.test.ts` | 7 | userBoards filtering, activeBoard selection, activeColumns ordering, getTasksForColumn |
| `src/hooks/useKeyboardShortcuts.test.ts` | 6 | 'b' toggles sidebar, Escape closes modal, suppressed on input/textarea/contentEditable |

### 6.5 — Component Integration Tests (co-located)

| Test File | Tests | What's Covered |
|-----------|-------|----------------|
| `src/components/auth/LoginForm.test.tsx` | 6 | Renders inputs, validation errors, successful login, switch to signup |
| `src/components/auth/SignupForm.test.tsx` | 7 | Validation (name/email/password), creates user + welcome board + 5 tasks, duplicate email |
| `src/components/task/TaskCard.test.tsx` | 7 | Renders title/labels/dueDate, opens detail on click, overdue styling (mocks @dnd-kit) |
| `src/components/task/TaskDetailModal.test.tsx` | 7 | Edit title/description on blur, add label, delete with confirm, close modal |

### 6.6 — E2E Tests (Playwright, in `e2e/` directory)

| Test File | Tests | What's Covered |
|-----------|-------|----------------|
| `e2e/auth.spec.ts` | 5 | Signup flow, login, wrong password, logout, form switching |
| `e2e/board.spec.ts` | 6 | Default columns, create board, switch boards, rename, delete, add column |
| `e2e/task-crud.spec.ts` | 6 | Create task, open modal, edit title, add description, add label, delete task |
| `e2e/drag-and-drop.spec.ts` | 3 | Cross-column drag, within-column reorder, drag overlay visibility |

### 6.7 — CI (Optional)

- `.github/workflows/test.yml` — unit tests, E2E tests, build check on push/PR to main

**Verify:** `npm run test:run` — all ~95 Vitest tests pass. `npm run test:e2e` — all ~20 Playwright tests pass. `npm run build` still succeeds.

---

## Key Files (in order of complexity)
- `src/stores/boardStore.ts` — most complex store, normalized CRUD + drag mutations
- `src/hooks/useTaskDragAndDrop.ts` — hardest logic, dnd-kit event orchestration
- `src/components/board/BoardView.tsx` — composes DndContext + columns + overlay
- `src/types/index.ts` — foundational, all other files depend on it
- `src/components/column/Column.tsx` — bridges DndContext ↔ SortableContext
- `vitest.config.ts` — Vitest test runner configuration (jsdom, setup, coverage)
- `playwright.config.ts` — Playwright E2E configuration (Chromium, dev server)
- `src/test/setup.ts` — global test setup (localStorage mock, Web Crypto polyfill)
- `src/test/helpers.ts` — shared test utilities (store reset, data seeding)
