import type { Task, FilterState, SortState } from '../types'
import { PRIORITY_ORDER } from '../types'

export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
  return tasks.filter((task) => {
    if (filters.status.size > 0 && !filters.status.has(task.status)) return false
    if (filters.priority.size > 0 && !filters.priority.has(task.priority)) return false
    if (filters.assignee.size > 0 && !filters.assignee.has(task.assignee.id)) return false
    if (filters.dateFrom && task.dueDate < filters.dateFrom) return false
    if (filters.dateTo && task.dueDate > filters.dateTo) return false
    return true
  })
}

export function applySorting(tasks: Task[], sort: SortState): Task[] {
  return [...tasks].sort((a, b) => {
    let valA: string | number = 0
    let valB: string | number = 0

    switch (sort.key) {
      case 'title':
        valA = a.title.toLowerCase()
        valB = b.title.toLowerCase()
        break
      case 'priority':
        valA = PRIORITY_ORDER[a.priority]
        valB = PRIORITY_ORDER[b.priority]
        break
      case 'due':
        valA = a.dueDate
        valB = b.dueDate
        break
      case 'status':
        valA = a.status
        valB = b.status
        break
      case 'assignee':
        valA = a.assignee.name.toLowerCase()
        valB = b.assignee.name.toLowerCase()
        break
    }

    if (valA < valB) return sort.dir === 'asc' ? -1 : 1
    if (valA > valB) return sort.dir === 'asc' ? 1 : -1
    return 0
  })
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.status.size > 0 ||
    filters.priority.size > 0 ||
    filters.assignee.size > 0 ||
    !!filters.dateFrom ||
    !!filters.dateTo
  )
}
