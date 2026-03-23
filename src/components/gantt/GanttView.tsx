import { useMemo, useRef } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { PRIORITY_COLORS } from '../../types'
import { parseLocalDate, getDaysInMonth } from '../../utils/date'

const DAY_WIDTH = 38    // px per day column
const ROW_H = 46        // px per task row
const LABEL_W = 240     // px for the task name column

function GanttEmpty() {
  return (
    <div className="flex items-center justify-center flex-1 text-slate-600 text-sm">
      No tasks to display for the current filters
    </div>
  )
}

export function GanttView() {
  const filteredTasks = useAppStore((s) => s.filteredTasks)
  const headerRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const year = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const todayDay = today.getDate()  // 1-based

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const totalTrackWidth = daysInMonth * DAY_WIDTH

  // Sync horizontal scroll between header and body
  const onBodyScroll = () => {
    if (headerRef.current && bodyRef.current) {
      headerRef.current.scrollLeft = bodyRef.current.scrollLeft
    }
  }

  const tasks = filteredTasks.slice(0, 300) // limit to 300 for performance

  if (tasks.length === 0) return <GanttEmpty />

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sticky header row */}
      <div
        className="flex flex-shrink-0 border-b border-slate-800"
        style={{ background: '#161b27' }}
      >
        {/* Task label column header */}
        <div
          className="flex-shrink-0 border-r border-slate-800 flex items-center px-4"
          style={{ width: LABEL_W, minWidth: LABEL_W, height: 40 }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">
            Task
          </span>
        </div>

        {/* Day headers — horizontally scrollable, synced with body */}
        <div
          ref={headerRef}
          className="flex overflow-hidden flex-1"
          style={{ scrollbarWidth: 'none' }}
        >
          <div className="flex" style={{ width: totalTrackWidth, flexShrink: 0 }}>
            {days.map((d) => (
              <div
                key={d}
                style={{ width: DAY_WIDTH, minWidth: DAY_WIDTH }}
                className={`
                  flex items-center justify-center h-10 border-r border-slate-800/50
                  text-[10px] font-mono flex-shrink-0
                  ${d === todayDay ? 'text-blue-400 font-bold' : 'text-slate-600'}
                `}
              >
                {d}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Body: fixed label + scrollable track */}
      <div className="flex flex-1 overflow-hidden">
        {/* Fixed task labels */}
        <div
          className="flex-shrink-0 overflow-y-auto border-r border-slate-800"
          style={{ width: LABEL_W, overflowX: 'hidden' }}
        >
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center px-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
              style={{ height: ROW_H }}
            >
              <span className="text-xs text-slate-300 truncate" title={task.title}>
                {task.title}
              </span>
            </div>
          ))}
        </div>

        {/* Scrollable gantt tracks */}
        <div
          ref={bodyRef}
          onScroll={onBodyScroll}
          className="flex-1 overflow-auto"
        >
          <div style={{ width: totalTrackWidth, position: 'relative' }}>
            {/* Grid lines & today marker — background layer */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ height: tasks.length * ROW_H }}
            >
              {/* Day grid lines */}
              {days.map((d) => (
                <div
                  key={d}
                  className="absolute top-0 bottom-0"
                  style={{
                    left: (d - 1) * DAY_WIDTH,
                    width: 1,
                    background: d === todayDay
                      ? 'rgba(79,126,248,0.5)'
                      : 'rgba(42,53,80,0.5)',
                    zIndex: d === todayDay ? 5 : 1,
                  }}
                />
              ))}

              {/* Today label */}
              <div
                className="absolute top-0 text-[9px] font-bold text-blue-400 px-1"
                style={{ left: (todayDay - 1) * DAY_WIDTH + 2, zIndex: 6 }}
              >
                TODAY
              </div>
            </div>

            {/* Task rows */}
            {tasks.map((task) => {
              const color = PRIORITY_COLORS[task.priority]

              // Compute bar position within current month
              let barLeft = 0
              let barWidth = DAY_WIDTH  // default: single day marker

              if (task.startDate && task.dueDate) {
                const start = parseLocalDate(task.startDate)
                const due = parseLocalDate(task.dueDate)

                // Clamp to current month
                const monthStart = new Date(year, month, 1)
                const monthEnd = new Date(year, month, daysInMonth)

                const effectiveStart = start < monthStart ? monthStart : start
                const effectiveEnd = due > monthEnd ? monthEnd : due

                // Check if bar falls within this month at all
                if (due >= monthStart && start <= monthEnd) {
                  const startDay = effectiveStart.getDate()
                  const endDay = effectiveEnd.getDate()
                  barLeft = (startDay - 1) * DAY_WIDTH
                  barWidth = Math.max(DAY_WIDTH, (endDay - startDay + 1) * DAY_WIDTH)
                }
              } else if (task.dueDate) {
                // No start date — single day marker on due date
                const due = parseLocalDate(task.dueDate)
                if (due.getMonth() === month && due.getFullYear() === year) {
                  barLeft = (due.getDate() - 1) * DAY_WIDTH + DAY_WIDTH / 2 - 6
                  barWidth = 0  // marker only
                }
              }

              const isMarkerOnly = !task.startDate

              return (
                <div
                  key={task.id}
                  className="relative border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                  style={{ height: ROW_H }}
                >
                  {isMarkerOnly ? (
                    // Single-day diamond marker
                    <div
                      title={`${task.title} — due ${task.dueDate}`}
                      style={{
                        position: 'absolute',
                        left: barLeft,
                        top: '50%',
                        transform: 'translate(-50%, -50%) rotate(45deg)',
                        width: 10,
                        height: 10,
                        background: color,
                        zIndex: 3,
                      }}
                    />
                  ) : (
                    // Full bar
                    <div
                      title={`${task.title}: ${task.startDate} → ${task.dueDate}`}
                      style={{
                        position: 'absolute',
                        left: barLeft,
                        width: barWidth,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        height: 22,
                        background: `${color}cc`,
                        borderRadius: 4,
                        border: `1px solid ${color}80`,
                        zIndex: 3,
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: 6,
                        overflow: 'hidden',
                      }}
                    >
                      {barWidth > 60 && (
                        <span
                          style={{ fontSize: 9, color: '#fff', fontWeight: 600, whiteSpace: 'nowrap', opacity: 0.9 }}
                        >
                          {task.title}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        className="flex items-center px-5 py-1.5 border-t border-slate-800 flex-shrink-0 gap-4"
        style={{ background: '#161b27' }}
      >
        <span className="text-[11px] text-slate-600">
          Showing {tasks.length} of {filteredTasks.length} tasks
        </span>
        <div className="flex items-center gap-3 ml-auto">
          {(['critical', 'high', 'medium', 'low'] as const).map((p) => (
            <div key={p} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-sm"
                style={{ background: PRIORITY_COLORS[p] }}
              />
              <span className="text-[10px] text-slate-600 capitalize">{p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
