import { useAppStore } from '../../store/useAppStore'
import { useVirtualScroll } from '../../hooks/useVirtualScroll'
import { ListHeader } from './ListHeader'
import { ListRow } from './ListRow'

function EmptyList({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 h-full px-4">
      <div className="w-14 h-14 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center">
        <span className="text-2xl opacity-30">📋</span>
      </div>
      <div className="text-center">
        <p className="text-slate-300 font-medium text-sm">No tasks match your filters</p>
        <p className="text-slate-600 text-xs mt-1">Try adjusting or clearing your filters</p>
      </div>
      <button
        onClick={onClear}
        className="mt-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
      >
        Clear Filters
      </button>
    </div>
  )
}

export function ListView() {
  const sortedTasks = useAppStore((s) => s.sortedTasks)
  const clearFilters = useAppStore((s) => s.clearFilters)
  const { containerRef, onScroll, range, totalHeight } = useVirtualScroll(sortedTasks.length)

  if (sortedTasks.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <ListHeader />
        <EmptyList onClear={clearFilters} />
      </div>
    )
  }

  const { startIndex, endIndex } = range
  const visibleTasks = sortedTasks.slice(startIndex, endIndex + 1)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <ListHeader />

      {/* Virtual scroll container */}
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden relative"
      >
        {/* Spacer that creates correct scrollbar height */}
        <div style={{ height: totalHeight, position: 'relative' }}>
          {visibleTasks.map((task, i) => (
            <ListRow
              key={task.id}
              task={task}
              index={startIndex + i}
            />
          ))}
        </div>
      </div>

      {/* Footer with row count */}
      <div
        className="flex flex-col md:flex-row items-start md:items-center justify-between px-4 py-2 border-t border-slate-800 flex-shrink-0 gap-1 md:gap-0"
        style={{ background: '#161b27' }}
      >
        <span className="text-[11px] text-slate-600">
          {sortedTasks.length} tasks
        </span>
        <span className="text-[11px] text-slate-700">
          Showing rows {startIndex + 1}–{Math.min(endIndex + 1, sortedTasks.length)}
        </span>
      </div>
    </div>
  )
}