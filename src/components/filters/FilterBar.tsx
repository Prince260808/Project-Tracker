import { useAppStore } from '../../store/useAppStore'
import { STATUSES, STATUS_LABELS, PRIORITIES, PRIORITY_LABELS } from '../../types'
import { USERS } from '../../data/seed'

export function FilterBar() {
  const filters = useAppStore((s) => s.filters)
  const hasFilters = useAppStore((s) => s.hasFilters)
  const toggleFilterStatus = useAppStore((s) => s.toggleFilterStatus)
  const toggleFilterPriority = useAppStore((s) => s.toggleFilterPriority)
  const toggleFilterAssignee = useAppStore((s) => s.toggleFilterAssignee)
  const setDateFrom = useAppStore((s) => s.setDateFrom)
  const setDateTo = useAppStore((s) => s.setDateTo)
  const clearFilters = useAppStore((s) => s.clearFilters)

  return (
    <div
  className="
    flex items-center gap-3 px-3 sm:px-5 py-2.5 border-b border-slate-800 
    flex-shrink-0 flex-wrap sm:flex-nowrap
  "
  style={{ background: '#161b27', minHeight: 48 }}
>
  <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest w-full sm:w-auto">
    Filter
  </span>

  {/* Status chips */}
  <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto sm:overflow-visible w-full sm:w-auto">
    {STATUSES.map((s) => {
      const active = filters.status.has(s)
      return (
        <button
          key={s}
          onClick={() => toggleFilterStatus(s)}
          className={`
            text-xs px-2.5 py-1 rounded-full border transition-all duration-150 font-medium whitespace-nowrap
            ${active
              ? 'bg-blue-500 border-blue-500 text-white'
              : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'
            }
          `}
        >
          {STATUS_LABELS[s]}
        </button>
      )
    })}
  </div>

  <div className="hidden sm:block w-px h-5 bg-slate-800" />

  {/* Priority chips */}
  <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto sm:overflow-visible w-full sm:w-auto">
    {PRIORITIES.map((p) => {
      const active = filters.priority.has(p)
      return (
        <button
          key={p}
          onClick={() => toggleFilterPriority(p)}
          className={`
            text-xs px-2.5 py-1 rounded-full border transition-all duration-150 font-medium whitespace-nowrap
            ${active
              ? 'bg-blue-500 border-blue-500 text-white'
              : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300'
            }
          `}
        >
          {PRIORITY_LABELS[p]}
        </button>
      )
    })}
  </div>

  <div className="hidden sm:block w-px h-5 bg-slate-800" />

  {/* Assignee chips */}
  <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto sm:overflow-visible w-full sm:w-auto">
    {USERS.map((u) => {
      const active = filters.assignee.has(u.id)
      return (
        <button
          key={u.id}
          onClick={() => toggleFilterAssignee(u.id)}
          title={u.name}
          style={
            active
              ? { background: u.color, borderColor: u.color, color: '#fff' }
              : {}
          }
          className={`
            text-xs px-2.5 py-1 rounded-full border transition-all duration-150 font-medium whitespace-nowrap
            ${!active ? 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300' : ''}
          `}
        >
          {u.initials}
        </button>
      )
    })}
  </div>

  <div className="hidden sm:block w-px h-5 bg-slate-800" />

  {/* Date range */}
  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
    <input
      type="date"
      value={filters.dateFrom}
      onChange={(e) => setDateFrom(e.target.value)}
      className="text-xs px-2 py-1 rounded border border-slate-700 bg-slate-900 text-slate-300 outline-none focus:border-blue-500 transition-colors w-full sm:w-auto"
      placeholder="From"
    />
    <span className="text-slate-600 text-xs hidden sm:inline">→</span>
    <input
      type="date"
      value={filters.dateTo}
      onChange={(e) => setDateTo(e.target.value)}
      className="text-xs px-2 py-1 rounded border border-slate-700 bg-slate-900 text-slate-300 outline-none focus:border-blue-500 transition-colors w-full sm:w-auto"
      placeholder="To"
    />
  </div>

  {/* Clear all */}
  {hasFilters && (
    <button
      onClick={clearFilters}
      className="
        text-xs px-3 py-1 rounded-full border border-red-500/40 text-red-400 
        hover:bg-red-500 hover:text-white transition-all duration-150 font-medium
        w-full sm:w-auto sm:ml-auto
      "
    >
      Clear All
    </button>
  )}
</div>
  )
}
