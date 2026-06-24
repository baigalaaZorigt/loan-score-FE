'use client'
import { useEffect, useState } from 'react'
import { Plus, Search, FileText, Pencil, Trash2, Zap } from 'lucide-react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { StatusBadge } from '@/components/ui/Badge'
import { api } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { LoanApplication, Client } from '@/types'

export default function LoanApplicationsPage() {
  const { isSuper } = useAuthStore()
  const [loans, setLoans] = useState<LoanApplication[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<LoanApplication | null>(null)
  const [form, setForm] = useState({ client_id: '', requested_amount: '', status: 'pending' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    Promise.all([api.loans.list(), api.clients.list()])
      .then(([l, c]) => { setLoans(l); setClients(c) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]))

  const filtered = loans.filter((l) => {
    const client = clientMap[l.client_id]
    return (
      l.id.includes(search) ||
      l.status.includes(search.toLowerCase()) ||
      (client?.fullname || '').toLowerCase().includes(search.toLowerCase())
    )
  })

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.loans.create({
          client_id: form.client_id,
          requested_amount: Number(form.requested_amount),
        })
      } else if (selected) {
        await api.loans.update(selected.id, {
          status: form.status,
          requested_amount: Number(form.requested_amount),
        })
      }
      setModal(null)
      load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Алдаа гарлаа')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(loan: LoanApplication) {
    if (!confirm('Өргөдлийг устгах уу?')) return
    try {
      await api.loans.delete(loan.id)
      load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Устгаж чадсангүй')
    }
  }

  const columns = [
    { key: 'id', header: 'Дугаар', render: (r: LoanApplication) => (
      <Link href={`/loan-applications/${r.id}`} className="font-mono text-[#5B8CFF] hover:underline text-xs">
        {r.id.slice(0, 8)}...
      </Link>
    )},
    { key: 'client', header: 'Клиент', render: (r: LoanApplication) => (
      <span className="font-medium text-white">{clientMap[r.client_id]?.fullname || '—'}</span>
    )},
    { key: 'requested_amount', header: 'Хүссэн дүн', render: (r: LoanApplication) => (
      <span className="text-white font-semibold">{formatCurrency(r.requested_amount)}</span>
    )},
    { key: 'status', header: 'Төлөв', render: (r: LoanApplication) => <StatusBadge status={r.status} /> },
    { key: 'created_at', header: 'Огноо', render: (r: LoanApplication) => (
      <span className="text-white/40 text-xs">{formatDate(r.created_at)}</span>
    )},
    ...(isSuper() ? [{
      key: 'actions', header: '', render: (r: LoanApplication) => (
        <div className="flex items-center gap-1.5 justify-end">
          <Link href={`/loan-applications/${r.id}`}>
            <button className="p-1.5 rounded-lg hover:bg-[#1A56F0]/20 text-white/40 hover:text-[#5B8CFF] transition-colors">
              <Zap size={13} />
            </button>
          </Link>
          <button onClick={(e) => {
            e.stopPropagation()
            setSelected(r)
            setForm({ client_id: r.client_id, requested_amount: String(r.requested_amount), status: r.status })
            setError('')
            setModal('edit')
          }} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
            <Pencil size={13} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete(r) }}
            className="p-1.5 rounded-lg hover:bg-red-500/15 text-white/40 hover:text-red-400 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      ),
    }] : []),
  ]

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#5B8CFF]/20 flex items-center justify-center">
            <FileText size={18} className="text-[#5B8CFF]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Зээлийн өргөдлүүд</h1>
            <p className="text-xs text-white/40">{loans.length} өргөдөл</p>
          </div>
        </div>
        {isSuper() && (
          <Button onClick={() => { setForm({ client_id: '', requested_amount: '', status: 'pending' }); setError(''); setModal('create') }} size="sm">
            <Plus size={14} /> Өргөдөл нэмэх
          </Button>
        )}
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
        <Table columns={columns} data={filtered} keyField="id" loading={loading} emptyMessage="Өргөдөл олдсонгүй" />
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Өргөдөл нэмэх' : 'Өргөдөл засах'}>
        <div className="space-y-4">
          {modal === 'create' && (
            <Select
              label="Клиент"
              value={form.client_id}
              onChange={(e) => setForm({ ...form, client_id: e.target.value })}
              options={[
                { value: '', label: '— Клиент сонгох —' },
                ...clients.map((c) => ({ value: c.id, label: `${c.fullname} (${c.national_id})` })),
              ]}
            />
          )}
          <Input
            label="Хүссэн дүн (₮)"
            type="number"
            value={form.requested_amount}
            onChange={(e) => setForm({ ...form, requested_amount: e.target.value })}
            placeholder="10000000"
            required
          />
          {modal === 'edit' && (
            <Select
              label="Төлөв"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'pending', label: 'Хүлээгдэж буй' },
                { value: 'approved', label: 'Баталсан' },
                { value: 'rejected', label: 'Татгалзсан' },
                { value: 'cancelled', label: 'Цуцалсан' },
              ]}
            />
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModal(null)} className="flex-1 justify-center">Болих</Button>
            <Button onClick={handleSave} loading={saving} className="flex-1 justify-center">Хадгалах</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
