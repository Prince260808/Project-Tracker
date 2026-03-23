import { memo } from 'react'
import type { Status } from '../../types'
import { STATUS_LABELS, STATUS_COLORS } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { TaskCard } from './TaskCard'
import { useDragAndDrop } from '../../hooks/useDragAndDrop'

interface KanbanColumnProps {
  status: Status
}

function EmptyColumn() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 px-4 text-center flex-1">
      <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center">
        <span className="text-slate-600 text-lg">○</span>
      </div>
      <p className="text-xs font-medium text-slate-600">No tasks here</p>
      <p className="text-[11px] text-slate-700">Drag a card to get started</p>
    </div>
  )
}

export const KanbanColumn = memo(function KanbanColumn({ status }: KanbanColumnProps) {
  const tasks = useAppStore((s) => s.filteredTasks.filter((t) => t.status === status))
  const { onDragOver, onDragLeave, onDrop } = useDragAndDrop()
  const color = STATUS_COLORS[status]

  return (
    <div
      data-droppable-col={status}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, status)}
      className="
        flex flex-col rounded-xl border border-slate-800 bg-slate-900/60
        w-72 min-w-[288px] flex-shrink-0
        transition-colors duration-150
        [&.drag-over-active]:bg-blue-950/30
        [&.drag-over-active]:border-blue-500/50
      "
      style={{ maxHeight: '100%' }}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: color }}
          />
          <span className="text-sm font-semibold text-slate-200">
            {STATUS_LABELS[status]}
          </span>
        </div>
        <span
          className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ color, background: `${color}18` }}
        >
          {tasks.length}
        </span>
      </div>

      {/* Divider */}
      <div className="h-px mx-4 mb-2" style={{ background: `${color}25` }} />

      {/* Cards */}
      <div
        className="flex flex-col gap-2 p-3 overflow-y-auto flex-1"
        style={{ minHeight: 80 }}
      >
        {tasks.length === 0 ? (
          <EmptyColumn />
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </div>
  )
})
