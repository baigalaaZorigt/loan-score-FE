'use client'
import { useState, useEffect, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Lock, Zap } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const router = useRouter()
  const { setAuth, token, _hasHydrated } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (_hasHydrated && token) {
      router.replace('/dashboard')
    }
  }, [_hasHydrated, token, router])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { access_token, user } = await api.auth.login(email, password)
      setAuth(user, access_token)
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Нэвтрэхэд алдаа гарлаа')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B1B33] flex items-center justify-center constellation-bg">
      {/* Background nodes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg className="absolute top-0 right-0 w-96 h-96 opacity-10" viewBox="0 0 400 400">
          <circle cx="320" cy="60" r="2" fill="#1A56F0" />
          <circle cx="380" cy="140" r="1.5" fill="#5B8CFF" />
          <circle cx="300" cy="200" r="2" fill="#1A56F0" />
          <circle cx="360" cy="300" r="1.5" fill="#5B8CFF" />
          <line x1="320" y1="60" x2="380" y2="140" stroke="#1A56F0" strokeWidth="0.5" />
          <line x1="380" y1="140" x2="300" y2="200" stroke="#1A56F0" strokeWidth="0.5" />
          <line x1="300" y1="200" x2="360" y2="300" stroke="#1A56F0" strokeWidth="0.5" />
        </svg>
        <svg className="absolute bottom-0 left-0 w-96 h-96 opacity-10" viewBox="0 0 400 400">
          <circle cx="80" cy="300" r="2" fill="#1A56F0" />
          <circle cx="40" cy="200" r="1.5" fill="#5B8CFF" />
          <circle cx="120" cy="150" r="2" fill="#FF7A45" />
          <line x1="80" y1="300" x2="40" y2="200" stroke="#1A56F0" strokeWidth="0.5" />
          <line x1="40" y1="200" x2="120" y2="150" stroke="#1A56F0" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="relative w-full max-w-md px-6">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-11 h-11 rounded-2xl bg-[#1A56F0] flex items-center justify-center text-white font-bold shadow-xl shadow-[#1A56F0]/40">
            ai
          </div>
          <div>
            <p className="text-lg font-bold text-white leading-none">AI Academy</p>
            <p className="text-sm font-semibold text-[#1A56F0]">
              Asia<span className="text-[#FF7A45]">.</span>
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white/4 border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-[#1A56F0]/20 flex items-center justify-center">
              <Zap size={15} className="text-[#5B8CFF]" />
            </div>
            <h1 className="text-xl font-bold text-white">Нэвтрэх</h1>
          </div>
          <p className="text-sm text-white/40 mb-8">Scoring System-д тавтай морил</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="И-мэйл"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@scoring.mn"
              icon={<Mail size={15} />}
              required
            />
            <Input
              label="Нууц үг"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              icon={<Lock size={15} />}
              required
            />

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <Button
              type="submit"
              loading={loading}
              size="lg"
              className="w-full justify-center mt-2"
            >
              Нэвтрэх
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/8">
            <p className="text-xs text-white/30 text-center mb-2">Туршилтын бүртгэл</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white/5 rounded-lg px-3 py-2">
                <p className="text-white/60 font-mono">admin@scoring.mn</p>
                <p className="text-[#5B8CFF] font-medium mt-0.5">Админ</p>
              </div>
              <div className="bg-white/5 rounded-lg px-3 py-2">
                <p className="text-white/60 font-mono">superuser@scoring.mn</p>
                <p className="text-[#FF7A45] font-medium mt-0.5">Супер</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
