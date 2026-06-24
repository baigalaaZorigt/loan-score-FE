'use client'
import { useEffect, useState } from 'react'
import { Users, UserCheck, FileText, BarChart3, TrendingUp, Clock } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { StatCard } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { api } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { LoanApplication, ScoreHistory } from '@/types'
import { useAuthStore } from '@/store/authStore'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [loans, setLoans] = useState<LoanApplication[]>([])
  const [scores, setScores] = useState<ScoreHistory[]>([])
  const [userCount, setUserCount] = useState(0)
  const [clientCount, setClientCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.loans.list(),
      api.scoreHistory.list(),
      api.users.list(),
      api.clients.list(),
    ]).then(([l, s, u, c]) => {
      setLoans(l)
      setScores(s)
      setUserCount(u.length)
      setClientCount(c.length)
    }).finally(() => setLoading(false))
  }, [])

  const pending = loans.filter((l) => l.status === 'pending').length
  const approved = loans.filter((l) => l.status === 'approved').length
  const avgScore = scores.length
    ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length)
    : 0

  const recent = loans.slice(0, 8)

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          Сайн байна уу, {user?.fullname?.split(' ')[0]} 👋
        </h1>
        <p className="text-white/40 text-sm mt-1">Scoring System-ийн хянах самбар</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Клиентүүд"
          value={loading ? '—' : clientCount}
          icon={<UserCheck size={20} />}
          color="#1A56F0"
        />
        <StatCard
          label="Өргөдлүүд"
          value={loading ? '—' : loans.length}
          sub={`${pending} хүлээгдэж буй`}
          icon={<FileText size={20} />}
          color="#5B8CFF"
        />
        <StatCard
          label="Дундаж оноо"
          value={loading ? '—' : avgScore || '—'}
          sub={`${scores.length} скор`}
          icon={<BarChart3 size={20} />}
          color="#FF7A45"
        />
        <StatCard
          label="Хэрэглэгчид"
          value={loading ? '—' : userCount}
          sub={`${approved} баталсан`}
          icon={<Users size={20} />}
          color="#10b981"
        />
      </div>

      {/* Score distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="lg:col-span-1 bg-white/4 border border-white/8 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-4">
            Өргөдлийн төлөв
          </h2>
          <div className="space-y-3">
            {[
              { key: 'pending', label: 'Хүлээгдэж буй', color: '#eab308' },
              { key: 'approved', label: 'Баталсан', color: '#10b981' },
              { key: 'rejected', label: 'Татгалзсан', color: '#ef4444' },
              { key: 'cancelled', label: 'Цуцалсан', color: '#6b7280' },
            ].map(({ key, label, color }) => {
              const count = loans.filter((l) => l.status === key).length
              const pct = loans.length ? Math.round((count / loans.length) * 100) : 0
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/60">{label}</span>
                    <span className="text-white font-medium">{count}</span>
                  </div>
                  <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white/4 border border-white/8 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
              Сүүлийн өргөдлүүд
            </h2>
            <Clock size={14} className="text-white/30" />
          </div>
          <div className="space-y-2">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-10 shimmer rounded-xl" />
                ))
              : recent.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#1A56F0]/20 flex items-center justify-center">
                        <TrendingUp size={13} className="text-[#5B8CFF]" />
                      </div>
                      <div>
                        <p className="text-sm text-white font-medium font-mono">
                          {loan.id.slice(0, 8)}...
                        </p>
                        <p className="text-xs text-white/40">{formatDate(loan.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-white/60">
                        {formatCurrency(loan.requested_amount)}
                      </span>
                      <StatusBadge status={loan.status} />
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

