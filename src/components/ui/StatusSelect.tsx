import type { Status } from '../../types'
import { STATUSES, STATUS_LABELS, STATUS_COLORS } from '../../types'
import { useAppStore } from '../../store/useAppStore'

interface StatusSelectProps {
  taskId: string
  currentStatus: Status
}

export function StatusSelect({ taskId, currentStatus }: StatusSelectProps) {
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus)

  return (
    <div className="relative w-full md:w-auto">
      <select
        value={currentStatus}
        onChange={(e) => updateTaskStatus(taskId, e.target.value as Status)}
        onClick={(e) => e.stopPropagation()}
        style={{
          color: STATUS_COLORS[currentStatus],
          backgroundColor: `${STATUS_COLORS[currentStatus]}15`,
          border: `1px solid ${STATUS_COLORS[currentStatus]}30`,
          paddingRight: '26px', // extra space for arrow
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236b7280' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 6px center',
        }}
        className="w-full md:w-auto text-xs font-medium rounded px-2 py-2 truncate cursor-pointer outline-none hover:opacity-80 transition-opacity"
      >
        {STATUSES.map((s) => (
          <option
            key={s}
            value={s}
            style={{ color: STATUS_COLORS[s], background: '#1e2535' }}
          >
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    </div>
  )
}