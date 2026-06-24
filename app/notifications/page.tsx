'use client'
import { useEffect, useState } from 'react'
import { Bell, Plus, Trash2, Mail } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { useAuthStore } from '@/store/authStore'
import type { Notification } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-yellow-400',
  sent: 'text-emerald-400',
  failed: 'text-red-400',
}

export default function NotificationsPage() {
  const { isSuper } = useAuthStore()
  const [notifs, setNotifs] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ channel: 'email', recipient: '', subject: '', message_body: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function load() {
    setLoading(true)
    api.notifications.list().then(setNotifs).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await api.notifications.create({ channel: form.channel, recipient: form.recipient, subject: form.subject || undefined, message_body: form.message_body })
      setModal(false)
      load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Алдаа') }
    finally { setSaving(false) }
  }

  async function handleDelete(n: Notification) {
    if (!confirm('Мэдэгдлийг устгах уу?')) return
    try { await api.notifications.delete(n.id); load() }
    catch (e) { alert(e instanceof Error ? e.message : 'Алдаа') }
  }

  const columns = [
    { key: 'channel', header: 'Суваг', render: (r: Notification) => (
      <div className="flex items-center gap-2">
        <Mail size={13} className="text-[#5B8CFF]" />
        <span className="text-white/70 text-xs uppercase">{r.channel}</span>
      </div>
    )},
    { key: 'recipient', header: 'Хүлээн авагч', render: (r: Notification) => (
      <span className="text-white font-mono text-xs">{r.recipient}</span>
    )},
    { key: 'subject', header: 'Гарчиг', render: (r: Notification) => (
      <span className="text-white/70">{r.subject || '—'}</span>
    )},
    { key: 'status', header: 'Төлөв', render: (r: Notification) => (
      <span className={`text-xs font-medium ${STATUS_COLORS[r.status] || 'text-white/40'}`}>
        {{ pending: 'Хүлээгдэж буй', sent: 'Илгээсэн', failed: 'Амжилтгүй' }[r.status] || r.status}
      </span>
    )},
    { key: 'sent_at', header: 'Илгээсэн', render: (r: Notification) => (
      <span className="text-white/40 text-xs">{r.sent_at ? formatDate(r.sent_at) : '—'}</span>
    )},
    ...(isSuper() ? [{
      key: 'actions', header: '', render: (r: Notification) => (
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
          <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
            <Bell size={18} className="text-yellow-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Мэдэгдлүүд</h1>
            <p className="text-xs text-white/40">{notifs.length} мэдэгдэл</p>
          </div>
        </div>
        {isSuper() && (
          <Button onClick={() => { setForm({ channel: 'email', recipient: '', subject: '', message_body: '' }); setError(''); setModal(true) }} size="sm">
            <Plus size={14} /> Мэдэгдэл нэмэх
          </Button>
        )}
      </div>

      <div className="bg-white/4 border border-white/8 rounded-2xl overflow-hidden">
        <Table columns={columns} data={notifs} keyField="id" loading={loading} emptyMessage="Мэдэгдэл олдсонгүй" />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Мэдэгдэл үүсгэх">
        <div className="space-y-4">
          <Select
            label="Суваг"
            value={form.channel}
            onChange={(e) => setForm({ ...form, channel: e.target.value })}
            options={[{ value: 'email', label: 'И-мэйл' }, { value: 'sms', label: 'SMS' }]}
          />
          <Input label="Хүлээн авагч" value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} placeholder="user@example.com" required />
          <Input label="Гарчиг" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Зээлийн шийдвэр" />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-white/60 uppercase tracking-wider">Мессеж</label>
            <textarea
              value={form.message_body}
              onChange={(e) => setForm({ ...form, message_body: e.target.value })}
              placeholder="Таны өргөдөл батлагдлаа..."
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#1A56F0] resize-none"
              required
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModal(false)} className="flex-1 justify-center">Болих</Button>
            <Button onClick={handleSave} loading={saving} className="flex-1 justify-center">Илгээх</Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  )
}
