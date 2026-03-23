import { useAppStore, selectActiveSimUsers } from '../../store/useAppStore'
import { SimAvatar } from '../ui/Avatar'

export function TopBar() {
  const activeUsers = useAppStore(selectActiveSimUsers)

  return (
    <header
      className="
        flex items-center gap-3 sm:gap-4 
        px-3 sm:px-5 h-auto sm:h-14 py-2 sm:py-0
        flex-shrink-0 border-b border-slate-800 
        flex-wrap sm:flex-nowrap
      "
      style={{ background: '#161b27' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 select-none min-w-0">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
          <rect width="24" height="24" rx="6" fill="#4f7ef8" />
          <rect x="6" y="6" width="4" height="12" rx="1.5" fill="white" opacity="0.9" />
          <rect x="12" y="9" width="4" height="9" rx="1.5" fill="white" opacity="0.6" />
          <rect x="18" y="12" width="0" height="0" rx="1" fill="white" opacity="0.4" />
        </svg>

        <span className="text-sm font-semibold tracking-tight truncate">
          <span className="text-white">Velozity</span>
          <span className="text-slate-500 font-medium"> / </span>
          <span className="text-slate-300 hidden sm:inline">
            Project Tracker
          </span>
        </span>
      </div>

      <div className="flex-1 hidden sm:block" />

      {/* Presence bar */}
      <div className="flex items-center gap-2 sm:gap-3 ml-auto sm:ml-0 flex-wrap sm:flex-nowrap">
        {activeUsers.length > 0 && (
          <>
            {/* Avatars */}
            <div className="flex items-center">
              {activeUsers.map((u, i) => (
                <SimAvatar
                  key={u.id}
                  initials={u.initials}
                  color={u.color}
                  size={24} // slightly smaller on mobile feel (still safe)
                  title={u.name}
                  overlap={i > 0}
                  animate
                />
              ))}
            </div>

            {/* Text */}
            <span className="text-[11px] sm:text-xs text-slate-500 whitespace-nowrap">
              <span className="text-slate-300 font-medium">
                {activeUsers.length}
              </span>{' '}
              {activeUsers.length === 1 ? 'person' : 'people'}
              <span className="hidden sm:inline"> viewing</span>
            </span>

            {/* Status dot */}
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
          </>
        )}
      </div>
    </header>
  )
}
