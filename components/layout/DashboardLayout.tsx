'use client'
import { ReactNode, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '@/store/authStore'

interface DashboardLayoutProps {
  children: ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter()
  const { token, _hasHydrated } = useAuthStore()

  useEffect(() => {
    if (_hasHydrated && !token) {
      router.replace('/login')
    }
  }, [token, _hasHydrated, router])

  // Hydration дуусаагүй байхад юу ч харуулахгүй
  if (!_hasHydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0B1B33]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#1A56F0] flex items-center justify-center text-white font-bold animate-pulse">
            ai
          </div>
          <div className="w-5 h-5 border-2 border-[#1A56F0] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!token) return null

  return (
    <div className="flex h-screen overflow-hidden constellation-bg">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 fade-in">
          {children}
        </div>
      </main>
    </div>
  )
}
