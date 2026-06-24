import { STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'

interface BadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className = '' }: BadgeProps) {
  const color = STATUS_COLORS[status] || 'bg-gray-500/15 text-gray-400 border-gray-500/30'
  const label = STATUS_LABELS[status] || status
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color} ${className}`}>
      {label}
    </span>
  )
}

export function RoleBadge({ role }: { role: string }) {
  const isSuper = role === 'super_user'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
      isSuper
        ? 'bg-[#FF7A45]/15 text-[#FF7A45] border-[#FF7A45]/30'
        : 'bg-[#1A56F0]/15 text-[#5B8CFF] border-[#1A56F0]/30'
    }`}>
      {isSuper ? 'Супер хэрэглэгч' : 'Админ'}
    </span>
  )
}
