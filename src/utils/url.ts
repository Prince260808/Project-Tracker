import type { FilterState, SortState, ViewType, Status, Priority } from '../types'
import { STATUSES, PRIORITIES } from '../types'

export function encodeFiltersToURL(
  filters: FilterState,
  view: ViewType,
  sort: SortState
): string {
  const params = new URLSearchParams()

  if (filters.status.size > 0) {
    params.set('status', [...filters.status].join(','))
  }
  if (filters.priority.size > 0) {
    params.set('priority', [...filters.priority].join(','))
  }
  if (filters.assignee.size > 0) {
    params.set('assignee', [...filters.assignee].join(','))
  }
  if (filters.dateFrom) params.set('from', filters.dateFrom)
  if (filters.dateTo) params.set('to', filters.dateTo)
  if (view !== 'kanban') params.set('view', view)
  if (sort.key !== 'title') params.set('sortKey', sort.key)
  if (sort.dir !== 'asc') params.set('sortDir', sort.dir)

  const qs = params.toString()
  return qs ? `?${qs}` : window.location.pathname
}

export interface DecodedURLState {
  filters: FilterState
  view: ViewType
  sort: SortState
}

export function decodeFiltersFromURL(): DecodedURLState {
  const params = new URLSearchParams(window.location.search)

  const statusParam = params.get('status')
  const priorityParam = params.get('priority')
  const assigneeParam = params.get('assignee')

  const statusSet = new Set<Status>()
  if (statusParam) {
    statusParam.split(',').forEach((s) => {
      if (STATUSES.includes(s as Status)) statusSet.add(s as Status)
    })
  }

  const prioritySet = new Set<Priority>()
  if (priorityParam) {
    priorityParam.split(',').forEach((p) => {
      if (PRIORITIES.includes(p as Priority)) prioritySet.add(p as Priority)
    })
  }

  const assigneeSet = new Set<string>()
  if (assigneeParam) {
    assigneeParam.split(',').forEach((a) => assigneeSet.add(a))
  }

  const viewParam = params.get('view') as ViewType | null
  const view: ViewType =
    viewParam && ['kanban', 'list', 'gantt'].includes(viewParam) ? viewParam : 'kanban'

  const sortKeyParam = params.get('sortKey')
  const sortDirParam = params.get('sortDir')

  return {
    filters: {
      status: statusSet,
      priority: prioritySet,
      assignee: assigneeSet,
      dateFrom: params.get('from') ?? '',
      dateTo: params.get('to') ?? '',
    },
    view,
    sort: {
      key: (sortKeyParam as SortState['key']) ?? 'title',
      dir: (sortDirParam as SortState['dir']) ?? 'asc',
    },
  }
}
