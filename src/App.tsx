import { useEffect } from 'react'
import { useAppStore } from './store/useAppStore'
import { useCollabSimulation } from './hooks/useCollabSimulation'
import { TopBar } from './components/layout/TopBar'
import { ViewTabs } from './components/layout/ViewTabs'
import { FilterBar } from './components/filters/FilterBar'
import { KanbanView } from './components/kanban/KanbanView'
import { ListView } from './components/list/ListView'
import { GanttView } from './components/gantt/GanttView'

export default function App() {
  const currentView = useAppStore((s) => s.currentView)
  const initFromURL = useAppStore((s) => s.initFromURL)

  // Load filter/view state from URL on mount
  useEffect(() => {
    initFromURL()
  }, [initFromURL])

  // Restore filters on browser back/forward navigation
  useEffect(() => {
    const handler = () => initFromURL()
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [initFromURL])

  // Start live collaboration simulation
  useCollabSimulation()

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0d1117]">
      <TopBar />
      <FilterBar />
      <ViewTabs />

      <main className="flex-1 overflow-hidden">
        {currentView === 'kanban' && <KanbanView />}
        {currentView === 'list'   && <ListView />}
        {currentView === 'gantt'  && <GanttView />}
      </main>
    </div>
  )
}
