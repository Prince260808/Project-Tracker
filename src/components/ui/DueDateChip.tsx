import { getDueDateDisplay } from '../../utils/date'

interface DueDateChipProps {
  dueDate: string
  className?: string
}

const VARIANT_STYLES = {
  normal:           'bg-slate-800 text-slate-400',
  today:            'bg-amber-900/30 text-amber-400 border border-amber-500/30',
  overdue:          'bg-red-900/20 text-red-400 border border-red-500/20',
  'overdue-severe': 'bg-red-900/30 text-red-400 border border-red-500/40 font-semibold',
}

export function DueDateChip({ dueDate, className = '' }: DueDateChipProps) {
  const { label, variant } = getDueDateDisplay(dueDate)

  return (
    <span
      className={`
        text-[10px] px-1.5 py-0.5 rounded font-mono truncate
        ${VARIANT_STYLES[variant]}
        ${className}
      `}
      style={{ maxWidth: '100%' }}
      title={label} // shows full date on hover
    >
      {label}
    </span>
  )
}