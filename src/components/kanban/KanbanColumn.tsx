import { useMemo, useRef } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { PRIORITY_COLORS } from '../../types'
import { parseLocalDate, getDaysInMonth } from '../../utils/date'

const DAY_WIDTH = 38
const ROW_H = 46
const LABEL_W = 240

function GanttEmpty() {
  return (
    <div className="flex items-center justify-center flex-1 text-slate-600 text-sm text-center px-4">
      No tasks to display for the current filters
    </div>
  )
}

export function KanbanColumn() {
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
  const todayDay = today.getDate()

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const totalTrackWidth = daysInMonth * DAY_WIDTH

  const onBodyScroll = () => {
    if (headerRef.current && bodyRef.current) {
      headerRef.current.scrollLeft = bodyRef.current.scrollLeft
    }
  }

  const tasks = filteredTasks.slice(0, 300)

  if (tasks.length === 0) return <GanttEmpty />

  return (
    <div className="flex flex-col h-full overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-shrink-0 border-b border-slate-800 bg-[#161b27]">
        
        {/* Task column */}
        <div
          className="flex-shrink-0 border-r border-slate-800 flex items-center px-3 sm:px-4"
          style={{ width: LABEL_W, minWidth: LABEL_W, height: 40 }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">
            Task
          </span>
        </div>

        {/* Days */}
        <div
          ref={headerRef}
          className="flex flex-1 overflow-x-auto scrollbar-hide"
        >
          <div
            className="flex"
            style={{ width: totalTrackWidth, flexShrink: 0 }}
          >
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

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Labels */}
        <div
          className="flex-shrink-0 overflow-y-auto border-r border-slate-800"
          style={{ width: LABEL_W, overflowX: 'hidden' }}
        >
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center px-3 sm:px-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
              style={{ height: ROW_H }}
            >
              <span
                className="text-xs text-slate-300 truncate"
                title={task.title}
              >
                {task.title}
              </span>
            </div>
          ))}
        </div>

        {/* Tracks */}
        <div
          ref={bodyRef}
          onScroll={onBodyScroll}
          className="flex-1 overflow-auto"
        >
          <div
            style={{ width: totalTrackWidth, position: 'relative' }}
          >
            {/* Grid */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ height: tasks.length * ROW_H }}
            >
              {days.map((d) => (
                <div
                  key={d}
                  className="absolute top-0 bottom-0"
                  style={{
                    left: (d - 1) * DAY_WIDTH,
                    width: 1,
                    background:
                      d === todayDay
                        ? 'rgba(79,126,248,0.5)'
                        : 'rgba(42,53,80,0.5)',
                    zIndex: d === todayDay ? 5 : 1,
                  }}
                />
              ))}

              <div
                className="absolute top-0 text-[9px] font-bold text-blue-400 px-1"
                style={{ left: (todayDay - 1) * DAY_WIDTH + 2, zIndex: 6 }}
              >
                TODAY
              </div>
            </div>

            {/* Tasks */}
            {tasks.map((task) => {
              const color = PRIORITY_COLORS[task.priority]

              let barLeft = 0
              let barWidth = DAY_WIDTH

              if (task.startDate && task.dueDate) {
                const start = parseLocalDate(task.startDate)
                const due = parseLocalDate(task.dueDate)

                const monthStart = new Date(year, month, 1)
                const monthEnd = new Date(year, month, daysInMonth)

                const effectiveStart = start < monthStart ? monthStart : start
                const effectiveEnd = due > monthEnd ? monthEnd : due

                if (due >= monthStart && start <= monthEnd) {
                  const startDay = effectiveStart.getDate()
                  const endDay = effectiveEnd.getDate()
                  barLeft = (startDay - 1) * DAY_WIDTH
                  barWidth = Math.max(DAY_WIDTH, (endDay - startDay + 1) * DAY_WIDTH)
                }
              } else if (task.dueDate) {
                const due = parseLocalDate(task.dueDate)
                if (due.getMonth() === month && due.getFullYear() === year) {
                  barLeft = (due.getDate() - 1) * DAY_WIDTH + DAY_WIDTH / 2 - 6
                  barWidth = 0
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
                        <span className="text-[9px] text-white font-semibold whitespace-nowrap opacity-90">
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center px-3 sm:px-5 py-2 border-t border-slate-800 gap-2 sm:gap-4 bg-[#161b27]">
        <span className="text-[11px] text-slate-600">
          Showing {tasks.length} of {filteredTasks.length} tasks
        </span>

        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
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