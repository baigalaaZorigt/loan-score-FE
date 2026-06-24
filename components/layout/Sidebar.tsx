'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, UserCheck, FileText,
  BarChart3, Bell, ClipboardList, LogOut, ChevronRight
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Хянах самбар' },
  { href: '/clients', icon: UserCheck, label: 'Клиентүүд' },
  { href: '/loan-applications', icon: FileText, label: 'Зээлийн өргөдөл' },
  { href: '/score-history', icon: BarChart3, label: 'Онооны түүх' },
  { href: '/notifications', icon: Bell, label: 'Мэдэгдэл' },
  { href: '/audit-logs', icon: ClipboardList, label: 'Аудит лог' },
  { href: '/users', icon: Users, label: 'Хэрэглэгчид' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()

  function handleLogout() {
    logout()
    router.push('/login')
  }

  return (
    <aside className="w-64 flex-shrink-0 h-screen flex flex-col bg-[#07111F] border-r border-white/6">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1A56F0] flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-[#1A56F0]/30">
            ai
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">AI Academy</p>
            <p className="text-xs text-[#1A56F0] font-semibold mt-0.5">Asia<span className="text-[#FF7A45]">.</span></p>
          </div>
        </div>
        <p className="text-xs text-white/30 mt-3 font-medium">Scoring System</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group
                ${active
                  ? 'bg-[#1A56F0]/15 text-white font-semibold'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
                }
              `}
            >
              <Icon
                size={17}
                className={`flex-shrink-0 ${active ? 'text-[#5B8CFF]' : 'text-current'}`}
              />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight size={13} className="text-[#5B8CFF]" />}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-white/6">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/4 mb-2">
          <div className="w-8 h-8 rounded-full bg-[#1A56F0]/30 flex items-center justify-center text-[#5B8CFF] text-sm font-bold flex-shrink-0">
            {user?.fullname?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{user?.fullname}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
        >
          <LogOut size={15} />
          <span>Гарах</span>
        </button>
      </div>
    </aside>
  )
}
