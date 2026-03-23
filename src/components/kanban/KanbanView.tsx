import { STATUSES } from '../../types'
import { KanbanColumn } from './KanbanColumn'

export function KanbanView() {
  return (
    <div className="flex gap-3 h-full overflow-x-auto overflow-y-hidden p-4">
      {STATUSES.map((status) => (
        <KanbanColumn key={status} status={status} />
      ))}
    </div>
  )
}
