import { useAppStore, selectSimUsersOnTask } from '../../store/useAppStore'
import { SimAvatar } from '../ui/Avatar'

interface CollabAvatarsProps {
  taskId: string
}

export function CollabAvatars({ taskId }: CollabAvatarsProps) {
  const users = useAppStore(selectSimUsersOnTask(taskId))

  if (users.length === 0) return null

  const visible = users.slice(0, 2)
  const overflow = users.length - 2

  return (
    <div className="absolute -top-2 -right-2 flex items-center z-10">
      {visible.map((u, i) => (
        <SimAvatar
          key={u.id}
          initials={u.initials}
          color={u.color}
          size={18}
          title={u.name}
          overlap={i > 0}
          animate
        />
      ))}
      {overflow > 0 && (
        <div
          style={{
            width: 18,
            height: 18,
            marginLeft: -6,
            border: '2px solid #161b27',
            background: '#252d42',
            fontSize: 8,
          }}
          className="rounded-full flex items-center justify-center text-slate-400 font-bold"
        >
          +{overflow}
        </div>
      )}
    </div>
  )
}
