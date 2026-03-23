import { memo } from 'react'
import type { Task } from '../../types'
import { Avatar } from '../ui/Avatar'
import { PriorityBadge } from '../ui/PriorityBadge'
import { DueDateChip } from '../ui/DueDateChip'
import { StatusSelect } from '../ui/StatusSelect'
import { ROW_HEIGHT } from '../../hooks/useVirtualScroll'

interface ListRowProps {
  task: Task
  index: number
}

export const ListRow = memo(function ListRow({ task, index }: ListRowProps) {
  return (
    <div
      className="
        absolute left-0 right-0 flex items-center
        border-b border-slate-800/70
        hover:bg-slate-800/40 transition-colors duration-100
        px-5
      "
      style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
    >
      {/* Title */}
      <div className="flex-[3] min-w-0 pr-4">
        <span className="text-sm text-slate-200 font-medium truncate block">{task.title}</span>
      </div>

      {/* Status */}
      <div className="flex-1 min-w-0 pr-3">
        <StatusSelect taskId={task.id} currentStatus={task.status} />
      </div>

      {/* Assignee */}
      <div className="flex-1 min-w-0 pr-3">
        <Avatar user={task.assignee} size={22} showName />
      </div>

      {/* Priority */}
      <div className="flex-1 min-w-0 pr-3">
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Due date */}
      <div className="flex-1 min-w-0">
        <DueDateChip dueDate={task.dueDate} />
      </div>
    </div>
  )
})
