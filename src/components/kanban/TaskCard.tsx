import { memo } from 'react'
import type { Task } from '../../types'
import { Avatar } from '../ui/Avatar'
import { PriorityBadge } from '../ui/PriorityBadge'
import { DueDateChip } from '../ui/DueDateChip'
import { CollabAvatars } from './CollabAvatars'
import { useDragAndDrop } from '../../hooks/useDragAndDrop'

interface TaskCardProps {
  task: Task
}

export const TaskCard = memo(function TaskCard({ task }: TaskCardProps) {
  const {
    onDragStart,
    onDragEnd,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useDragAndDrop()

  return (
    <div
      data-task-id={task.id}
      draggable
      onDragStart={(e) => onDragStart(e, task.id, task.status)}
      onDragEnd={onDragEnd}
      onPointerDown={(e) => onPointerDown(e, task.id, task.status)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className="
        relative group
        bg-slate-800/60 border border-slate-700/60 rounded-lg p-3
        cursor-grab active:cursor-grabbing
        hover:border-slate-600 hover:bg-slate-800
        transition-all duration-150 select-none
        animate-fade-in
      "
      style={{ touchAction: 'none' }}
    >
      <CollabAvatars taskId={task.id} />

      {/* Header: title + priority */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="text-sm font-medium text-slate-200 leading-snug">{task.title}</p>
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Footer: assignee + due date */}
      <div className="flex items-center justify-between gap-2">
        <Avatar user={task.assignee} size={22} showName />
        <DueDateChip dueDate={task.dueDate} />
      </div>
    </div>
  )
})
