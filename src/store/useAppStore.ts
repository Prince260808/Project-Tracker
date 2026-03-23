/**
 * State Management: Zustand
 *
 * Chose Zustand over React Context + useReducer because:
 * 1. Zustand avoids unnecessary re-renders via selector-based subscriptions —
 *    only components subscribed to specific slices re-render when those slices change.
 * 2. The flat, action-based API is far less boilerplate than Context + useReducer
 *    (no Provider wrapping, no dispatch, no action creators).
 * 3. Zustand's devtools middleware gives excellent Redux-style debugging out of the box.
 * 4. Performance at scale (500+ tasks, multiple views) benefits greatly from
 *    Zustand's fine-grained reactivity compared to a single Context value.
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type {
  Task,
  FilterState,
  SortState,
  ViewType,
  Status,
  Priority,
  SimUser,
} from '../types'
import { generateTasks} from '../data/seed'
import { applyFilters, applySorting, hasActiveFilters } from '../utils/filter'
import { encodeFiltersToURL, decodeFiltersFromURL } from '../utils/url'

// ---------- Simulated presence users ----------
const SIM_USERS: SimUser[] = [
  { id: 'su1', name: 'Mia',  initials: 'MI', color: '#f05252', currentTaskId: null },
  { id: 'su2', name: 'Tom',  initials: 'TO', color: '#4f7ef8', currentTaskId: null },
  { id: 'su3', name: 'Zara', initials: 'ZA', color: '#9b72f8', currentTaskId: null },
  { id: 'su4', name: 'Ben',  initials: 'BE', color: '#22d3a4', currentTaskId: null },
]

// ---------- Store shape ----------
interface AppState {
  // Data
  allTasks: Task[]
  filteredTasks: Task[]
  sortedTasks: Task[]

  // View
  currentView: ViewType

  // Filters
  filters: FilterState
  hasFilters: boolean

  // Sort (list view)
  sort: SortState

  // Collaboration simulation
  simUsers: SimUser[]
  activeSimUserCount: number

  // Actions
  moveTask: (taskId: string, newStatus: Status) => void
  updateTaskStatus: (taskId: string, newStatus: Status) => void
  setView: (view: ViewType) => void
  toggleFilterStatus: (status: Status) => void
  toggleFilterPriority: (priority: Priority) => void
  toggleFilterAssignee: (userId: string) => void
  setDateFrom: (date: string) => void
  setDateTo: (date: string) => void
  clearFilters: () => void
  setSort: (key: SortState['key']) => void
  tickSimUsers: () => void
  initFromURL: () => void
  syncURL: () => void
}

const initialTasks = generateTasks(500)
const emptyFilters: FilterState = {
  status: new Set(),
  priority: new Set(),
  assignee: new Set(),
  dateFrom: '',
  dateTo: '',
}

function recompute(
  tasks: Task[],
  filters: FilterState,
  sort: SortState
): { filteredTasks: Task[]; sortedTasks: Task[] } {
  const filtered = applyFilters(tasks, filters)
  const sorted = applySorting(filtered, sort)
  return { filteredTasks: filtered, sortedTasks: sorted }
}

export const useAppStore = create<AppState>()(
  devtools(
    (set, get) => ({
      allTasks: initialTasks,
      ...recompute(initialTasks, emptyFilters, { key: 'title', dir: 'asc' }),
      currentView: 'kanban',
      filters: emptyFilters,
      hasFilters: false,
      sort: { key: 'title', dir: 'asc' },
      simUsers: SIM_USERS,
      activeSimUserCount: 0,

      moveTask: (taskId, newStatus) =>
        set((state) => {
          const allTasks = state.allTasks.map((t) =>
            t.id === taskId ? { ...t, status: newStatus } : t
          )
          return {
            allTasks,
            ...recompute(allTasks, state.filters, state.sort),
          }
        }),

      updateTaskStatus: (taskId, newStatus) => {
        get().moveTask(taskId, newStatus)
        get().syncURL()
      },

      setView: (view) =>
        set(() => {
          setTimeout(() => get().syncURL(), 0)
          return { currentView: view }
        }),

      toggleFilterStatus: (status) =>
        set((state) => {
          const next = new Set(state.filters.status)
          next.has(status) ? next.delete(status) : next.add(status)
          const filters = { ...state.filters, status: next }
          const computed = recompute(state.allTasks, filters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters, hasFilters: hasActiveFilters(filters), ...computed }
        }),

      toggleFilterPriority: (priority) =>
        set((state) => {
          const next = new Set(state.filters.priority)
          next.has(priority) ? next.delete(priority) : next.add(priority)
          const filters = { ...state.filters, priority: next }
          const computed = recompute(state.allTasks, filters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters, hasFilters: hasActiveFilters(filters), ...computed }
        }),

      toggleFilterAssignee: (userId) =>
        set((state) => {
          const next = new Set(state.filters.assignee)
          next.has(userId) ? next.delete(userId) : next.add(userId)
          const filters = { ...state.filters, assignee: next }
          const computed = recompute(state.allTasks, filters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters, hasFilters: hasActiveFilters(filters), ...computed }
        }),

      setDateFrom: (date) =>
        set((state) => {
          const filters = { ...state.filters, dateFrom: date }
          const computed = recompute(state.allTasks, filters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters, hasFilters: hasActiveFilters(filters), ...computed }
        }),

      setDateTo: (date) =>
        set((state) => {
          const filters = { ...state.filters, dateTo: date }
          const computed = recompute(state.allTasks, filters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters, hasFilters: hasActiveFilters(filters), ...computed }
        }),

      clearFilters: () =>
        set((state) => {
          const computed = recompute(state.allTasks, emptyFilters, state.sort)
          setTimeout(() => get().syncURL(), 0)
          return { filters: emptyFilters, hasFilters: false, ...computed }
        }),

      setSort: (key) =>
        set((state) => {
          const dir =
            state.sort.key === key && state.sort.dir === 'asc' ? 'desc' : 'asc'
          const sort: SortState = { key, dir }
          const sortedTasks = applySorting(state.filteredTasks, sort)
          setTimeout(() => get().syncURL(), 0)
          return { sort, sortedTasks }
        }),

      tickSimUsers: () =>
        set((state) => {
          const allTaskIds = state.allTasks.slice(0, 100).map((t) => t.id)
          const pickRandom = () =>
            allTaskIds[Math.floor(Math.random() * allTaskIds.length)]

          // Randomly move 1-2 users
          const moveCount = 1 + Math.floor(Math.random() * 2)
          const indices = [...Array(SIM_USERS.length).keys()]
            .sort(() => Math.random() - 0.5)
            .slice(0, moveCount)

          const simUsers = state.simUsers.map((u, i) =>
            indices.includes(i) ? { ...u, currentTaskId: pickRandom() } : u
          )

          // Decide active count (2-4)
          const activeSimUserCount = 2 + Math.floor(Math.random() * 3)

          return { simUsers, activeSimUserCount }
        }),

      initFromURL: () => {
        const { filters, view, sort } = decodeFiltersFromURL()
        const allTasks = get().allTasks
        const computed = recompute(allTasks, filters, sort)
        set({
          filters,
          sort,
          currentView: view,
          hasFilters: hasActiveFilters(filters),
          ...computed,
        })
      },

      syncURL: () => {
        const { filters, currentView, sort } = get()
        const url = encodeFiltersToURL(filters, currentView, sort)
        window.history.replaceState({}, '', url)
      },
    }),
    { name: 'VelozityStore' }
  )
)

// Selectors for use in components
export const selectTasksByStatus = (status: Status) => (state: AppState) =>
  state.filteredTasks.filter((t) => t.status === status)

export const selectSimUsersOnTask = (taskId: string) => (state: AppState) =>
  state.simUsers.filter((u) => u.currentTaskId === taskId)

export const selectActiveSimUsers = (state: AppState) =>
  state.simUsers.slice(0, state.activeSimUserCount)
