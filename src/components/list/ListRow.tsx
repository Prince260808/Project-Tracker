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
        absolute left-0 right-0 flex flex-col md:flex-row items-start md:items-center
        border-b border-slate-800/70
        hover:bg-slate-800/40 transition-colors duration-100
        px-4 py-3 md:py-0
      "
      style={{ top: index * ROW_HEIGHT, height: ROW_HEIGHT }}
    >
      {/* Title */}
      <div className="flex-[3] min-w-0 pr-0 md:pr-4 w-full md:w-auto mb-2 md:mb-0">
        <span className="text-sm text-slate-200 font-medium truncate block">{task.title}</span>
      </div>

      {/* Status */}
      <div className="flex-1 min-w-0 pr-0 md:pr-3 w-full md:w-auto mb-2 md:mb-0">
        <StatusSelect taskId={task.id} currentStatus={task.status} />
      </div>

      {/* Assignee */}
      <div className="flex-1 min-w-0 pr-0 md:pr-3 w-full md:w-auto mb-2 md:mb-0">
        <Avatar user={task.assignee} size={22} showName />
      </div>

      {/* Priority */}
      <div className="flex-1 min-w-0 pr-0 md:pr-3 w-full md:w-auto mb-2 md:mb-0">
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Due date */}
      <div className="flex-1 min-w-0 w-full md:w-auto">
        <DueDateChip dueDate={task.dueDate} />
      </div>
    </div>
  )
})