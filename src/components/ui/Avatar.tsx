import type { User } from '../../types'

interface AvatarProps {
  user: User
  size?: number
  className?: string
  showName?: boolean
}

export function Avatar({ user, size = 28, className = '', showName = false }: AvatarProps) {
  const fontSize = Math.max(9, Math.floor(size * 0.38))

  return (
    <div className={`flex items-center gap-2 min-w-0 ${className}`}>
      <div
        title={user.name}
        style={{
          width: size,
          height: size,
          background: user.avatarBg,
          color: user.color,
          fontSize,
          border: `1px solid ${user.color}40`,
        }}
        className="rounded-full flex items-center justify-center font-bold flex-shrink-0 select-none"
      >
        {user.initials}
      </div>
      {showName && (
        <span className="text-xs text-slate-400 truncate max-w-[100px] sm:max-w-[150px] md:max-w-full">
          {user.name}
        </span>
      )}
    </div>
  )
}

interface SimAvatarProps {
  initials: string
  color: string
  size?: number
  title?: string
  overlap?: boolean
  animate?: boolean
}

export function SimAvatar({
  initials,
  color,
  size = 22,
  title,
  overlap = false,
  animate = false,
}: SimAvatarProps) {
  return (
    <div
      title={title}
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: Math.floor(size * 0.38),
        marginLeft: overlap ? -6 : 0,
        border: '2px solid #161b27',
        boxShadow: animate ? `0 0 0 2px ${color}60` : 'none',
      }}
      className={`rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 select-none transition-all duration-300 ${
        animate ? 'animate-pulse-dot' : ''
      }`}
    >
      {initials}
    </div>
  )
}