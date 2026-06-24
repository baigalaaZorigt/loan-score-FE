export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('mn-MN', {
    style: 'currency',
    currency: 'MNT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso))
}

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Хүлээгдэж буй',
  approved: 'Баталсан',
  rejected: 'Татгалзсан',
  cancelled: 'Цуцалсан',
  manual_review: 'Гараар шалгах',
}

export const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  approved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/30',
  cancelled: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  manual_review: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
}

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Админ',
  super_user: 'Супер хэрэглэгч',
}

export function scoreColor(score: number): string {
  if (score >= 750) return '#10b981'
  if (score >= 600) return '#1A56F0'
  if (score >= 450) return '#FF7A45'
  return '#ef4444'
}

export function scoreLabel(score: number): string {
  if (score >= 750) return 'Маш сайн'
  if (score >= 600) return 'Сайн'
  if (score >= 450) return 'Дундаж'
  return 'Муу'
}
