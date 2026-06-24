'use client'
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { RoleBadge } from '@/components/ui/Badge'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types'

const EMPTY = { email: '', password: '', fullname: '', role: 'admin' }

export default function UsersPage() {
  const { isSuper, user: me } = useAuthStore()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<User | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    api.users.list().then(setUsers).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      if (modal === 'create') {
        await api.users.create({ email: form.email, password: form.password, fullname: form.fullname, role: form.role })
      } else if (selected) {
        await api.users.update(selected.id, {
          fullname: form.fullname,
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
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

  async function handleDelete(u: User) {
    if (u.id === me?.id) return alert('Өөрийгөө устгаж болохгүй')
    if (!confirm(`"${u.fullname}" хэрэглэгчийг устгах уу?`)) return
    try {
      await api.users.delete(u.id)
      load()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Устгаж чадсангүй')
    }
  }

  const columns = [
    { key: 'fullname', header: 'Нэр', render: (r: User) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[#1A56F0]/20 flex items-center justify-center text-[#5B8CFF] text-sm font-bold">
          {r.fullname.charAt(0)}
        </div>
        <span className="font-medium text-white">{r.fullname}</span>
      </div>
    )},
    { key: 'email', header: 'И-мэйл', render: (r: User) => (
      <span className="text-white/60 font-mono text-xs">{r.email}</span>
    )},
    { key: 'role', header: 'Эрх', render: (r: User) => <RoleBadge role={r.role} /> },
    { key: 'last_login', header: 'Сүүлийн нэвтрэлт', render: (r: User) => (
      <span className="text-white/40 text-xs">{r.last_login ? formatDate(r.last_login) : '—'}</span>
    )},
    ...(isSuper() ? [{
      key: 'actions', header: '', render: (r: User) => (
        <div className="flex items-center gap-1.5 justify-end">
          <button onClick={() => {
            setSelected(r)
            setForm({ email: r.email, password: '', fullname: r.fullname, role: r.role })
            setError('')
            setModal('edit')
          }} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
            <Pencil size={13} />
          </button>
          <button onClick={() => handleDelete(r)}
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
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <Users size={18} className="text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Хэрэглэгчид</h1>
            <p className="text-xs text-white/40">{users.length} хэрэглэгч</p>
          </div>
        </div>
        {isSuper() && (
          <Button onClick={() => { setForm(EMPTY); setError(''); setModal('create') }} size="sm">
            <Plus size={14} /> Хэрэглэгч нэмэх
          </Button>
        )}
      </div>

      <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <Table columns={columns} data={users} keyField="id" loading={loading} emptyMessage="Хэрэглэгч олдсонгүй" />
      </div>

      <Modal open={modal !== null} onClose={() => setModal(null)} title={modal === 'create' ? 'Хэрэглэгч нэмэх' : 'Хэрэглэгч засах'}>
        <div className="space-y-4">
          <Input label="Бүтэн нэр" value={form.fullname} onChange={(e) => setForm({ ...form, fullname: e.target.value })} placeholder="Батбаяр Дорж" required />
          {modal === 'create' && (
            <Input label="И-мэйл" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@scoring.mn" required />
          )}
          <Input
            label={modal === 'edit' ? 'Нууц үг (хоосон = өөрчлөхгүй)' : 'Нууц үг'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password123!"
            required={modal === 'create'}
          />
          <Select
            label="Эрх"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[
              { value: 'admin', label: 'Админ' },
              { value: 'super_user', label: 'Супер хэрэглэгч' },
            ]}
          />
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
