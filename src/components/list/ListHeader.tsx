import { useAppStore } from '../../store/useAppStore'
import type { SortKey } from '../../types'

interface ColDef {
  key: SortKey
  label: string
  flex: string
}

const COLUMNS: ColDef[] = [
  { key: 'title',    label: 'Title',    flex: 'flex-[3]' },
  { key: 'status',   label: 'Status',   flex: 'flex-1' },
  { key: 'assignee', label: 'Assignee', flex: 'flex-1' },
  { key: 'priority', label: 'Priority', flex: 'flex-1' },
  { key: 'due',      label: 'Due Date', flex: 'flex-1' },
]

export function ListHeader() {
  const sort = useAppStore((s) => s.sort)
  const setSort = useAppStore((s) => s.setSort)

  return (
    <div
      className="
        flex items-center px-3 sm:px-5 border-b border-slate-700 
        flex-shrink-0 overflow-x-auto scrollbar-hide
      "
      style={{ background: '#161b27', height: 40 }}
    >
      <div className="flex min-w-[600px] w-full">
        {COLUMNS.map((col) => {
          const active = sort.key === col.key
          return (
            <button
              key={col.key}
              onClick={() => setSort(col.key)}
              className={`
                ${col.flex} flex items-center gap-1 text-left
                text-[10px] font-semibold uppercase tracking-widest
                transition-colors duration-150 pr-3 h-full whitespace-nowrap
                ${active ? 'text-blue-400' : 'text-slate-600 hover:text-slate-400'}
              `}
            >
              {col.label}
              {active && (
                <span className="text-blue-400 ml-0.5">
                  {sort.dir === 'asc' ? '↑' : '↓'}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}