'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { signOut } from '@/lib/auth'

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/'

  useEffect(() => {
    if (!loading && !user && !isLoginPage) {
      router.replace('/admin/login')
    }
  }, [user, loading, isLoginPage, router])

  if (isLoginPage) return <>{children}</>
  if (loading) return null
  if (!user) return null

  return (
    <div className="min-h-screen bg-paper">
      <nav className="bg-white border-b border-[rgba(17,41,107,0.12)] px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="font-sans font-black text-imperial-blue uppercase tracking-[4px] text-xs">
            IMMAGINARE Admin
          </span>
          <Link href="/admin" className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors">
            Articoli
          </Link>
          <Link href="/admin/commenti" className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors">
            Commenti
          </Link>
          <Link href="/admin/config" className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.5)] hover:text-imperial-blue transition-colors">
            Config
          </Link>
        </div>
        <button
          onClick={async () => { await signOut(); router.replace('/admin/login') }}
          className="font-sans text-[10px] uppercase tracking-[3px] text-[rgba(17,41,107,0.4)] hover:text-imperial-blue transition-colors"
        >
          Esci
        </button>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
