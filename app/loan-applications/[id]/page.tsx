'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Zap, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { StatusBadge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { api } from '@/lib/api'
import { formatCurrency, formatDate, scoreColor, scoreLabel } from '@/lib/utils'
import type { LoanApplication, Client, ScoreResult, ScoreHistory } from '@/types'

const EMPLOYMENT_TYPES = [
  { value: 'Employed', label: 'Ажилтай (Employed)' },
  { value: 'Self-Employed', label: 'Өөрийн бизнестэй (Self-Employed)' },
  { value: 'Unemployed', label: 'Ажилгүй (Unemployed)' },
]

const DECISION_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  approved: { icon: CheckCircle, color: '#10b981', bg: '#10b98115', label: 'Батлагдсан' },
  rejected: { icon: XCircle, color: '#ef4444', bg: '#ef444415', label: 'Татгалзсан' },
  manual_review: { icon: AlertCircle, color: '#FF7A45', bg: '#FF7A4515', label: 'Гараар шалгах' },
}

function ScoreGauge({ score, min = 200, max = 950 }: { score: number; min?: number; max?: number }) {
  const pct = (score - min) / (max - min)
  const radius = 70
  const circumference = Math.PI * radius
  const offset = circumference * (1 - pct)
  const color = scoreColor(score)

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-44 h-24">
        <svg width="176" height="96" viewBox="0 0 176 96">
          <path
            d="M 16 88 A 72 72 0 0 1 160 88"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 16 88 A 72 72 0 0 1 160 88"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.2s ease-out' }}
          />
          <circle cx={16 + (144 * pct)} cy={88 - Math.sin(Math.PI * pct) * 72} r="6" fill={color} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <p className="text-3xl font-bold" style={{ color }}>{score}</p>
          <p className="text-xs font-medium" style={{ color }}>{scoreLabel(score)}</p>
        </div>
      </div>
      <div className="flex justify-between w-full mt-1 px-4 text-xs text-white/30">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}

function ProbBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-white/60">{label}</span>
        <span className="font-semibold" style={{ color }}>{(value * 100).toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-white/8 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value * 100}%`, background: color }}
        />
      </div>
    </div>
  )
}

export default function LoanDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [loan, setLoan] = useState<LoanApplication | null>(null)
  const [client, setClient] = useState<Client | null>(null)
  const [history, setHistory] = useState<ScoreHistory[]>([])
  const [result, setResult] = useState<ScoreResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [scoring, setScoring] = useState(false)
  const [scoreError, setScoreError] = useState('')
  const [form, setForm] = useState({
    monthly_income: '',
    employment_years: '',
    employment_type: 'Employed',
  })

  useEffect(() => {
    Promise.all([api.loans.get(id), api.scoreHistory.list()])
      .then(async ([l, all]) => {
        setLoan(l)
        setHistory(all.filter((s) => s.application_id === id))
        const c = await api.clients.get(l.client_id)
        setClient(c)
        if (c.income) setForm((f) => ({ ...f, monthly_income: String(c.income) }))
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleScore() {
    if (!loan) return
    setScoring(true)
    setScoreError('')
    try {
      const r = await api.predict({
        application_id: loan.id,
        monthly_income: Number(form.monthly_income),
        employment_years: Number(form.employment_years),
        requested_amount: loan.requested_amount,
        employment_type: form.employment_type,
      })
      setResult(r)
      const all = await api.scoreHistory.list()
      setHistory(all.filter((s) => s.application_id === id))
    } catch (e) {
      setScoreError(e instanceof Error ? e.message : 'Алдаа гарлаа')
    } finally {
      setScoring(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 shimmer rounded-2xl" />)}
        </div>
      </DashboardLayout>
    )
  }

  if (!loan) return <DashboardLayout><p className="text-white/40">Өргөдөл олдсонгүй</p></DashboardLayout>

  const decisionConf = result ? DECISION_CONFIG[result.decision] : null

  return (
    <DashboardLayout>
      <div className="flex items-center gap-3 mb-8">
        <Link href="/loan-applications">
          <button className="p-2 rounded-xl hover:bg-white/8 text-white/40 hover:text-white transition-colors">
            <ArrowLeft size={17} />
          </button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">Зээлийн өргөдөл</h1>
          <p className="text-xs font-mono text-white/40">{loan.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: info + form */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-5">
            <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">Өргөдлийн мэдээлэл</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-white/50">Клиент</span>
                <span className="font-semibold text-white">{client?.fullname || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Регистр</span>
                <span className="font-mono text-[#5B8CFF]">{client?.national_id || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Хүссэн дүн</span>
                <span className="font-bold text-white">{formatCurrency(loan.requested_amount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/50">Төлөв</span>
                <StatusBadge status={loan.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Огноо</span>
                <span className="text-white/70 text-xs">{formatDate(loan.created_at)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={15} className="text-[#FF7A45]" />
              <h2 className="text-xs font-semibold text-white/60 uppercase tracking-wider">ML Оноо тооцоолох</h2>
            </div>
            <div className="space-y-3">
              <Input
                label="Сарын орлого (₮)"
                type="number"
                value={form.monthly_income}
                onChange={(e) => setForm({ ...form, monthly_income: e.target.value })}
                placeholder="2500000"
              />
              <Input
                label="Ажлын туршлага (жил)"
                type="number"
                step="0.5"
                value={form.employment_years}
                onChange={(e) => setForm({ ...form, employment_years: e.target.value })}
                placeholder="3.5"
              />
              <Select
                label="Хөдөлмөр эрхлэлт"
                value={form.employment_type}
                onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
                options={EMPLOYMENT_TYPES}
              />
              {scoreError && <p className="text-xs text-red-400">{scoreError}</p>}
              <Button onClick={handleScore} loading={scoring} className="w-full justify-center" size="lg">
                <Zap size={15} /> Оноо тооцоолох
              </Button>
            </div>
          </Card>
        </div>

        {/* Right: result + history */}
        <div className="lg:col-span-2 space-y-4">
          {result ? (
            <Card glow className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: decisionConf?.bg }}>
                  {decisionConf && <decisionConf.icon size={16} style={{ color: decisionConf.color }} />}
                </div>
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-wider">ML Шийдвэр</p>
                  <p className="text-lg font-bold" style={{ color: decisionConf?.color }}>
                    {decisionConf?.label}
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs text-white/40">{result.model_name}</p>
                  <p className="text-xs font-mono text-white/30">{result.model_version}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-3 text-center">Зээлийн оноо</p>
                  <ScoreGauge score={result.credit_score} min={result.score_range.min} max={result.score_range.max} />
                </div>
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Магадлалууд</p>
                  <div className="space-y-4">
                    <ProbBar label="Батлах" value={result.probabilities.approved} color="#10b981" />
                    <ProbBar label="Татгалзах" value={result.probabilities.rejected} color="#ef4444" />
                    <ProbBar label="Гараар шалгах" value={result.probabilities.manual_review} color="#FF7A45" />
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-8 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#1A56F0]/10 flex items-center justify-center mb-4">
                <TrendingUp size={28} className="text-[#1A56F0]/50" />
              </div>
              <p className="text-white/40 text-sm">Зүүн талаас мэдээлэл оруулаад оноо тооцооллоорой</p>
            </Card>
          )}

          {/* History */}
          <Card className="p-5">
            <h2 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-4">
              Онооны түүх ({history.length})
            </h2>
            {history.length === 0 ? (
              <p className="text-white/30 text-sm text-center py-6">Оноо тооцоологдоогүй байна</p>
            ) : (
              <div className="space-y-2">
                {history.map((h) => {
                  const dc = DECISION_CONFIG[h.decision]
                  return (
                    <div key={h.id} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: dc?.bg }}>
                          {dc && <dc.icon size={14} style={{ color: dc.color }} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold" style={{ color: scoreColor(h.score) }}>{Math.round(h.score)}</p>
                          <p className="text-xs text-white/40">{formatDate(h.created_at)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs" style={{ color: dc?.color }}>{dc?.label}</p>
                        <p className="text-xs font-mono text-white/30">{h.model_version}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
