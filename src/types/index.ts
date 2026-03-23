export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type Status = 'todo' | 'inprogress' | 'inreview' | 'done'
export type ViewType = 'kanban' | 'list' | 'gantt'
export type SortKey = 'title' | 'priority' | 'due' | 'status' | 'assignee'
export type SortDir = 'asc' | 'desc'

export interface User {
  id: string
  name: string
  initials: string
  color: string
  avatarBg: string
}

export interface Task {
  id: string
  title: string
  status: Status
  priority: Priority
  assignee: User
  startDate: string | null   // ISO date string YYYY-MM-DD
  dueDate: string            // ISO date string YYYY-MM-DD
  description?: string
  createdAt: string
}

export interface FilterState {
  status: Set<Status>
  priority: Set<Priority>
  assignee: Set<string>       // user IDs
  dateFrom: string
  dateTo: string
}

export interface SortState {
  key: SortKey
  dir: SortDir
}

export interface SimUser {
  id: string
  name: string
  initials: string
  color: string
  currentTaskId: string | null
}

export const STATUSES: Status[] = ['todo', 'inprogress', 'inreview', 'done']

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do',
  inprogress: 'In Progress',
  inreview: 'In Review',
  done: 'Done',
}

export const STATUS_COLORS: Record<Status, string> = {
  todo: '#9b72f8',
  inprogress: '#4f7ef8',
  inreview: '#f5a623',
  done: '#22d3a4',
}

export const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']

export const PRIORITY_LABELS: Record<Priority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  critical: '#f05252',
  high: '#f5a623',
  medium: '#4f7ef8',
  low: '#22d3a4',
}
