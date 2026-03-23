# Velozity Global Solutions — Project Tracker

A fully functional multi-view project management frontend built with React, TypeScript, Zustand, and Tailwind CSS.

---

## Live Demo

Deploy to Vercel: `vercel --prod` (see Deployment section below)

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build for Production

```bash
npm run build
npm run preview
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Or connect the GitHub repository to [vercel.com](https://vercel.com) for automatic deploys.

### Deploy to Netlify

```bash
npm run build
# Drag-and-drop the dist/ folder to netlify.com/drop
```

Or set build command to `npm run build` and publish directory to `dist`.

---

## State Management Decision: Zustand

**Why Zustand over React Context + useReducer:**

1. **Performance at scale** — With 500+ tasks and three concurrent views, Context re-renders every subscriber on every change. Zustand uses fine-grained selector subscriptions: `useAppStore(s => s.filteredTasks)` only re-renders when `filteredTasks` changes, not on unrelated state updates (e.g. simulated presence ticking).

2. **Zero boilerplate** — No Provider wrapping, no action creators, no dispatch. Actions are plain functions in the store definition. Adding a new action is 3 lines instead of 15+.

3. **Devtools** — The `devtools` middleware integrates with Redux DevTools for time-travel debugging with zero extra setup.

4. **Colocation** — The full state machine (tasks, filters, sort, presence, URL sync) lives in one readable file (`src/store/useAppStore.ts`) with clear types and comments.

5. **Immutable updates made easy** — Zustand's `set()` merges partials automatically; no need to spread the entire state tree on every update.

---

## Virtual Scrolling Implementation

**File:** `src/hooks/useVirtualScroll.ts` + `src/components/list/ListView.tsx`

The list view handles 500+ tasks without performance degradation by never rendering all rows simultaneously.

### How it works

1. The scroll container is a fixed-height `div` with `overflow-y: auto`.
2. A single inner `div` is sized to `totalRows × ROW_HEIGHT` pixels — this gives the scrollbar the correct proportions even when only a few rows are in the DOM.
3. On every `scroll` event (throttled via `requestAnimationFrame` for 60fps), we compute:
   ```
   startIndex = Math.floor(scrollTop / ROW_HEIGHT) - BUFFER
   endIndex   = Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + BUFFER
   ```
   where `BUFFER = 5` rows above and below the visible area.
4. Only rows in `[startIndex, endIndex]` are rendered into the DOM, each absolutely positioned at `top = index × ROW_HEIGHT`.
5. A `ResizeObserver` on the container recomputes the visible range when the viewport changes (e.g. filter bar expands).

### Why no blank gaps or flicker

- The ±5 row buffer means rows are pre-rendered before they scroll into view.
- `requestAnimationFrame` ensures layout calculations happen once per paint cycle.
- Rows are `position: absolute` with a pre-calculated `top` — no reflow cascade.

---

## Drag-and-Drop Implementation

**File:** `src/hooks/useDragAndDrop.ts`

Custom drag-and-drop built entirely with native browser APIs. No external libraries.

### Mouse / Desktop (HTML5 Drag Events)

1. **`dragstart`** — Clones the card as a ghost image, injects it into `<body>`, and uses `dataTransfer.setDragImage()` so the cursor shows the card. A `placeholder` div (dashed border, matching height) is inserted before the original card to hold its space. The card fades to 30% opacity.
2. **`dragover`** — Sets `dropEffect = 'move'` and adds a highlight class to the target column.
3. **`dragleave`** — Removes highlight only when the pointer truly exits the column (checked with `contains(relatedTarget)`).
4. **`drop`** — Reads `taskId` from `dataTransfer`, calls `moveTask(id, newStatus)` in the store.
5. **`dragend`** — Cleans up the placeholder and opacity. If no valid drop occurred, React re-renders the card in its original column (snap-back behavior).

### Touch / Mobile (Pointer Events)

1. **`pointerdown`** — Clones the card as a ghost, injects into `<body>`, inserts placeholder, captures the pointer.
2. **`pointermove`** — Moves the ghost by updating `top`/`left`. Uses `elementsFromPoint()` to detect which column is under the finger and highlights it.
3. **`pointerup`** — Uses `elementsFromPoint()` to find the target column. If found, calls `moveTask`. If not, the placeholder is removed and React restores the card.

### Placeholder without layout shift

The placeholder is given `height: card.offsetHeight` **before** the card is hidden. Since it's inserted `before` the card in the same flexbox column, it occupies exactly the card's original space. When the card's `opacity` is set to 0.2 (not `display: none`), the card itself still occupies space too — so we rely on the combined placeholder + ghosted card approach. On `dragend`, both are cleaned up simultaneously before React re-renders.

---

## Things I'd Refactor With More Time

1. **Virtualize the Kanban columns** — Currently all cards within a column are rendered. For columns with 100+ tasks, a virtual scroll per column would improve performance further.

2. **Extract drag state into a React context** — Currently each `TaskCard` instantiates `useDragAndDrop()` independently. Sharing a single drag context would reduce hook overhead and enable richer drag previews.

3. **Persist tasks to localStorage** — Currently all changes (status moves, etc.) are lost on refresh. A lightweight persistence layer via Zustand's `persist` middleware would make the app feel production-ready.

---

## Lighthouse Performance

> Screenshot to be added after deployment.
> Target: 85+ on Desktop Performance.

Optimizations applied:
- Virtual scrolling keeps DOM nodes < 50 in list view regardless of dataset size
- `React.memo` on `TaskCard` and `KanbanColumn` prevents unnecessary re-renders
- Zustand selectors prevent cross-slice re-renders
- `requestAnimationFrame` throttles virtual scroll calculations
- Google Fonts loaded with `display=swap` to avoid render-blocking

---

## Project Structure

```
src/
├── components/
│   ├── filters/       FilterBar.tsx
│   ├── gantt/         GanttView.tsx
│   ├── kanban/        KanbanView, KanbanColumn, TaskCard, CollabAvatars
│   ├── layout/        TopBar, ViewTabs
│   ├── list/          ListView, ListHeader, ListRow
│   └── ui/            Avatar, PriorityBadge, DueDateChip, StatusSelect
├── data/
│   └── seed.ts        500-task generator with randomized edge cases
├── hooks/
│   ├── useCollabSimulation.ts
│   ├── useDragAndDrop.ts
│   └── useVirtualScroll.ts
├── store/
│   └── useAppStore.ts  Zustand store — all state, actions, selectors
├── types/
│   └── index.ts        All TypeScript types and enums
└── utils/
    ├── date.ts
    ├── filter.ts
    └── url.ts
```

---

## Explanation (150–250 words)

**Hardest UI problem:** The custom drag-and-drop system was the most complex piece. The core challenge was making the card's placeholder hold its exact layout position without causing a reflow cascade across the entire column. The solution was to insert the placeholder div *before* hiding the original card, then use `card.offsetHeight` (captured synchronously before any layout changes) as the placeholder height. This meant the column never "collapsed" while dragging.

**Handling the drag placeholder without layout shift:** The placeholder is inserted into the DOM before the original card's opacity is reduced. Since both elements initially occupy space in the same flex column, the total column height stays constant. On `dragend`, both are cleaned up atomically — the placeholder is removed and the card's opacity is restored — before React's next render cycle, preventing any visible jump.

**One thing I'd refactor:** The `useDragAndDrop` hook is instantiated inside every `TaskCard`, which means each card independently sets up and tears down drag event bindings. I'd refactor this into a single `DragContext` provider at the board level, with a global pointer event listener on the document that delegates to whichever card initiated the drag. This would halve the number of event listeners and enable cross-column drag previews.
