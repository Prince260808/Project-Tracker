import { useAppStore } from '../../store/useAppStore'
import type { ViewType } from '../../types'

const TABS: { key: ViewType; label: string; icon: string }[] = [
  { key: 'kanban', label: 'Board', icon: '▦' },
  { key: 'list',   label: 'List',  icon: '≡' },
  { key: 'gantt',  label: 'Timeline', icon: '▬' },
]

export function ViewTabs() {
  const currentView = useAppStore((s) => s.currentView)
  const setView = useAppStore((s) => s.setView)

  return (
    <div
      className="flex items-end gap-1 px-5 border-b border-slate-800 flex-shrink-0"
      style={{ background: '#161b27' }}
    >
      {TABS.map((tab) => {
        const active = currentView === tab.key
        return (
          <button
            key={tab.key}
            onClick={() => setView(tab.key)}
            className={`
              flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-150
              ${active
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-300'
              }
            `}
          >
            <span className="text-xs opacity-70">{tab.icon}</span>
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
