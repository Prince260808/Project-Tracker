import type { Task, User, Priority, Status } from '../types'
import { PRIORITIES, STATUSES } from '../types'

export const USERS: User[] = [
  { id: 'u1', name: 'Alex Morgan',   initials: 'AM', color: '#4f7ef8', avatarBg: 'rgba(79,126,248,0.15)' },
  { id: 'u2', name: 'Sarah Kim',     initials: 'SK', color: '#9b72f8', avatarBg: 'rgba(155,114,248,0.15)' },
  { id: 'u3', name: 'David Chen',    initials: 'DC', color: '#22d3a4', avatarBg: 'rgba(34,211,164,0.15)' },
  { id: 'u4', name: 'Priya Patel',   initials: 'PP', color: '#f5a623', avatarBg: 'rgba(245,166,35,0.15)' },
  { id: 'u5', name: 'James Wilson',  initials: 'JW', color: '#f05252', avatarBg: 'rgba(240,82,82,0.15)' },
  { id: 'u6', name: 'Luna Torres',   initials: 'LT', color: '#06b6d4', avatarBg: 'rgba(6,182,212,0.15)' },
]

const TASK_VERBS = [
  'Implement', 'Fix', 'Design', 'Review', 'Update', 'Create', 'Refactor',
  'Test', 'Deploy', 'Migrate', 'Optimize', 'Analyze', 'Document', 'Build',
  'Configure', 'Integrate', 'Audit', 'Debug', 'Prototype', 'Validate',
  'Automate', 'Monitor', 'Investigate', 'Resolve', 'Upgrade',
]

const TASK_NOUNS = [
  'authentication flow', 'main dashboard', 'REST API endpoints', 'PostgreSQL schema',
  'UI component library', 'data pipeline', 'payment gateway', 'user onboarding',
  'search functionality', 'notification system', 'reporting module', 'CSV export',
  'admin panel', 'caching layer', 'error handling', 'CI/CD pipeline',
  'webhook integration', 'input validation', 'RBAC permissions', 'mobile layout',
  'dark mode support', 'analytics tracker', 'email templates', 'rate limiting',
  'API documentation', 'unit test coverage', 'accessibility audit', 'load balancer config',
  'Stripe integration', 'OAuth2 login', 'WebSocket handler', 'Redis caching',
  'GraphQL schema', 'Docker deployment', 'Kubernetes manifests', 'S3 file uploads',
  'PDF generation', 'multi-language support', 'audit logging', 'data encryption',
]

const DESCRIPTIONS = [
  'This task requires careful attention to edge cases and backwards compatibility.',
  'Coordinate with the design team before starting implementation.',
  'Blocked on API from backend team — follow up before proceeding.',
  'High visibility — stakeholder review required on completion.',
  'Refer to Figma specs in the shared workspace before implementation.',
  undefined, undefined, undefined, // some tasks have no description
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

function toISO(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function generateTasks(count: number = 500): Task[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tasks: Task[] = []

  for (let i = 0; i < count; i++) {
    const priority = pick(PRIORITIES) as Priority
    const status = pick(STATUSES) as Status
    const user = pick(USERS)
    const hasStartDate = Math.random() > 0.2

    // Spread dates: some overdue, some future, some today
    const dueDelta = Math.floor(Math.random() * 60) - 20  // -20 to +40 days
    const dueDate = addDays(today, dueDelta)

    let startDate: string | null = null
    if (hasStartDate) {
      const startDelta = dueDelta - Math.floor(Math.random() * 14) - 1
      startDate = toISO(addDays(today, startDelta))
    }

    const verb = pick(TASK_VERBS)
    const noun = pick(TASK_NOUNS)
    const suffix = Math.random() > 0.6 ? ` v${Math.floor(Math.random() * 3) + 2}` : ''
    const title = `${verb} ${noun}${suffix}`

    tasks.push({
      id: `task-${i}`,
      title,
      status,
      priority,
      assignee: user,
      startDate,
      dueDate: toISO(dueDate),
      description: pick(DESCRIPTIONS) as string | undefined,
      createdAt: toISO(addDays(today, -Math.floor(Math.random() * 60))),
    })
  }

  return tasks
}
