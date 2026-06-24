'use client'
import { useEffect, useState } from 'react'
import { BarChart3, CheckCircle, XCircle, AlertCircle, Trash2 } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { api } from '@/lib/api'
import { formatDate, scoreColor, scoreLabel } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { ScoreHistory } from '@/types'

const DECISION_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  approved: { icon: CheckCircle, color: '#10b981' },
  rejected: { icon: XCircle, color: '#ef4444' },
  manual_review: { icon: AlertCircle, color: '#FF7A45' },
}

export default function ScoreHistoryPage() {
  const { isSuper } = useAuthStore()
  const [history, setHistory] = useState<ScoreHistory[]>([])
  const [loading, setLoading] = useState(true)

  function load() {
    setLoading(true)
    api.scoreHistory.list().then(setHistory).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  async function handleDelete(h: ScoreHistory) {
    if (!confirm('Оноог устгах уу?')) return
    try { await api.scoreHistory.delete(h.id); load() }
    catch (e) { alert(e instanceof Error ? e.message : 'Алдаа') }
  }

  const avg = history.length ? Math.round(history.reduce((a, h) => a + h.score, 0) / history.length) : 0

  const columns = [
    { key: 'score', header: 'Оноо', render: (r: ScoreHistory) => {
      const color = scoreColor(r.score)
      return (
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
            <span className="text-sm font-bold" style={{ color }}>{Math.round(r.score)}</span>
          </div>
          <span className="text-xs" style={{ color }}>{scoreLabel(r.score)}</span>
        </div>
      )
    }},
    { key: 'decision', header: 'Шийдвэр', render: (r: ScoreHistory) => {
      const dc = DECISION_CONFIG[r.decision]
      return dc ? (
        <div className="flex items-center gap-1.5">
          <dc.icon size={13} style={{ color: dc.color }} />
          <span className="text-sm" style={{ color: dc.color }}>
            {{ approved: 'Батлагдсан', rejected: 'Татгалзсан', manual_review: 'Гараар шалгах' }[r.decision]}
          </span>
        </div>
      ) : null
    }},
    { key: 'application_id', header: 'Өргөдөл', render: (r: ScoreHistory) => (
      <span className="font-mono text-[#5B8CFF] text-xs">{r.application_id.slice(0, 8)}...</span>
    )},
    { key: 'model_version', header: 'Загвар', render: (r: ScoreHistory) => (
      <span className="font-mono text-white/40 text-xs">{r.model_version}</span>
    )},
    { key: 'created_at', header: 'Огноо', render: (r: ScoreHistory) => (
      <span className="text-white/40 text-xs">{formatDate(r.created_at)}</span>
    )},
    ...(isSuper() ? [{
      key: 'actions', header: '', render: (r: ScoreHistory) => (
        <button onClick={() => handleDelete(r)}
          className="p-1.5 rounded-lg hover:bg-red-500/15 text-white/40 hover:text-red-400 transition-colors">
          <Trash2 size={13} />
        </button>
      ),
    }] : []),
  ]

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF7A45]/20 flex items-center justify-center">
            <BarChart3 size={18} className="text-[#FF7A45]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Онооны түүх</h1>
            <p className="text-xs text-white/40">{history.length} оноо • дундаж {avg}</p>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Батлагдсан', key: 'approved', color: '#10b981' },
          { label: 'Татгалзсан', key: 'rejected', color: '#ef4444' },
          { label: 'Гараар шалгах', key: 'manual_review', color: '#FF7A45' },
        ].map(({ label, key, color }) => {
          const count = history.filter((h) => h.decision === key).length
          const pct = history.length ? Math.round((count / history.length) * 100) : 0
          return (
            <div key={key} className="bg-white/4 border border-white/8 rounded-2xl p-4">
              <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
              <p className="text-2xl font-bold mt-1" style={{ color }}>{count}</p>
              <p className="text-xs mt-1" style={{ color: `${color}99` }}>{pct}%</p>
            </div>
          )
        })}
      </div>

      <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <Table columns={columns} data={history} keyField="id" loading={loading} emptyMessage="Онооны түүх олдсонгүй" />
      </div>
    </DashboardLayout>
  )
}
