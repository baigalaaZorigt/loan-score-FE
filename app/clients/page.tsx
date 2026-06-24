'use client'
import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, UserCheck } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { formatCurrency, formatDateShort } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { Client } from '@/types'

const EMPTY: Partial<Client> & { password?: string } = {
  national_id: '', fullname: '', income: undefined, phone: '',
}

export default function ClientsPage() {
  const { isSuper } = useAuthStore()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Client | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    api.clients.list().then(setClients).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const filtered = clients.filter(
    (c) =>
      c.fullname.toLowerCase().includes(search.toLowerCase()) ||
      c.national_id.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || '').includes(search)
  )

  function openCreate() {
    setForm(EMPTY)
    setError('')
    setModal('create')
  }

  function openEdit(client: Client) {
    setSelected(client)
    setForm({ national_id: client.national_id, fullname: client.fullname, income: client.income || undefined, phone: client.phone || '' })
    setError('')
    setModal('edit')
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.clients.create({
          national_id: form.national_id!,
          fullname: form.fullname!,
          income: form.income ? Number(form.income) : undefined,
          phone: form.phone || undefined,
        })
      } else if (selected) {
        await api.clients.update(selected.id, {
          fullname: form.fullname,
          income: form.income ? Number(form.income) : undefined,
          phone: form.phone || undefined,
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

  async function handleDelete(client: Client) {
    if (!confirm(`"${client.fullname}" клиентийг устгах уу?`)) return
    try {
      await api.clients.delete(client.id)
      load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Устгаж чадсангүй')
    }
  }

  const columns = [
    { key: 'national_id', header: 'Регистрийн дугаар', render: (r: Client) => (
      <span className="font-mono text-[#5B8CFF]">{r.national_id}</span>
    )},
    { key: 'fullname', header: 'Нэр', render: (r: Client) => (
      <span className="font-medium text-white">{r.fullname}</span>
    )},
    { key: 'income', header: 'Орлого', render: (r: Client) => (
      <span className="text-white/70">{r.income ? formatCurrency(r.income) : '—'}</span>
    )},
    { key: 'phone', header: 'Утас', render: (r: Client) => (
      <span className="text-white/70">{r.phone || '—'}</span>
    )},
    { key: 'created_at', header: 'Огноо', render: (r: Client) => (
      <span className="text-white/40 text-xs">{formatDateShort(r.created_at)}</span>
    )},
    ...(isSuper() ? [{
      key: 'actions', header: '', render: (r: Client) => (
        <div className="flex items-center gap-1.5 justify-end">
          <button onClick={(e) => { e.stopPropagation(); openEdit(r) }}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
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
          <div className="w-10 h-10 rounded-xl bg-[#1A56F0]/20 flex items-center justify-center">
            <UserCheck size={18} className="text-[#5B8CFF]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Клиентүүд</h1>
            <p className="text-xs text-white/40">{clients.length} клиент</p>
          </div>
        </div>
        {isSuper() && (
          <Button onClick={openCreate} size="sm">
            <Plus size={14} /> Клиент нэмэх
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
        <Table
          columns={columns}
          data={filtered}
          keyField="id"
          loading={loading}
          emptyMessage="Клиент олдсонгүй"
        />
      </div>

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal === 'create' ? 'Клиент нэмэх' : 'Клиент засах'}
      >
        <div className="space-y-4">
          <Input
            label="Регистрийн дугаар"
            value={form.national_id}
            onChange={(e) => setForm({ ...form, national_id: e.target.value })}
            placeholder="ББ12345678"
            disabled={modal === 'edit'}
            required
          />
          <Input
            label="Бүтэн нэр"
            value={form.fullname}
            onChange={(e) => setForm({ ...form, fullname: e.target.value })}
            placeholder="Батбаяр Дорж"
            required
          />
          <Input
            label="Сарын орлого (₮)"
            type="number"
            value={form.income || ''}
            onChange={(e) => setForm({ ...form, income: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="2500000"
          />
          <Input
            label="Утасны дугаар"
            value={form.phone || ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+97699001122"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModal(null)} className="flex-1 justify-center">
              Болих
            </Button>
            <Button onClick={handleSave} loading={saving} className="flex-1 justify-center">
              Хадгалах
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
