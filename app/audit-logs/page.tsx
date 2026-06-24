'use client'
import { useEffect, useState } from 'react'
import { ClipboardList, Search } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { AuditLog } from '@/types'

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-emerald-500/15 text-emerald-400',
  UPDATE: 'bg-blue-500/15 text-blue-400',
  DELETE: 'bg-red-500/15 text-red-400',
  READ: 'bg-white/10 text-white/50',
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.auditLogs.list().then(setLogs).finally(() => setLoading(false))
  }, [])

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.entity_type.toLowerCase().includes(search.toLowerCase()) ||
      (l.entity_id || '').includes(search)
  )

  const columns = [
    { key: 'action', header: 'Үйлдэл', render: (r: AuditLog) => (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold ${ACTION_COLORS[r.action] || 'text-white/50'}`}>
        {r.action}
      </span>
    )},
    { key: 'entity_type', header: 'Объект', render: (r: AuditLog) => (
      <span className="text-white font-medium">{r.entity_type}</span>
    )},
    { key: 'entity_id', header: 'Объект ID', render: (r: AuditLog) => (
      <span className="font-mono text-[#5B8CFF] text-xs">{r.entity_id ? `${r.entity_id.slice(0, 8)}...` : '—'}</span>
    )},
    { key: 'user_id', header: 'Хэрэглэгч', render: (r: AuditLog) => (
      <span className="font-mono text-white/40 text-xs">{r.user_id ? `${r.user_id.slice(0, 8)}...` : '—'}</span>
    )},
    { key: 'created_at', header: 'Огноо', render: (r: AuditLog) => (
      <span className="text-white/40 text-xs">{formatDate(r.created_at)}</span>
    )},
  ]

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <ClipboardList size={18} className="text-purple-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Аудит лог</h1>
            <p className="text-xs text-white/40">{logs.length} үйлдэл бүртгэгдсэн</p>
          </div>
        </div>
      </div>

      <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6">
          <div className="relative max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Хайх..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#1A56F0]"
            />
          </div>
        </div>
        <Table columns={columns} data={filtered} keyField="id" loading={loading} emptyMessage="Лог олдсонгүй" />
      </div>
    </DashboardLayout>
  )
}
