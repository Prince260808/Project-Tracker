import type { Priority } from '../../types'
import { PRIORITY_LABELS } from '../../types'

interface PriorityBadgeProps {
  priority: Priority
  className?: string
}

const BADGE_STYLES: Record<Priority, string> = {
  critical: 'priority-critical',
  high: 'priority-high',
  medium: 'priority-medium',
  low: 'priority-low',
}

export function PriorityBadge({ priority, className = '' }: PriorityBadgeProps) {
  return (
    <span className={`priority-badge ${BADGE_STYLES[priority]} ${className}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  )
}
