'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ChartNoAxesCombined, House, LogOut, Menu, ReceiptText, WalletCards, X } from 'lucide-react'
import { logout } from '@/app/action/auth'

const navItems = [
  { href: '/', label: 'Overview', Icon: House },
  { href: '/payments', label: 'Payments', Icon: ReceiptText },
  { href: '/chart', label: 'Trends', Icon: ChartNoAxesCombined },
]

const Navbar: React.FC<{ isAuthenticated: boolean }> = ({ isAuthenticated }) => {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleLogout = () => {
    startTransition(() => {
      logout()
    })
  }

  const linkClass = (href: string) => {
    const isActive = pathname === href
    return `flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
      isActive
        ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
    }`
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 text-slate-950 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 dark:text-white">
      <nav aria-label="Main navigation" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white">
              <WalletCards aria-hidden="true" size={20} strokeWidth={2} />
            </span>
            <span className="truncate text-base font-bold tracking-tight sm:text-lg">Family Finance</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map(({ href, label, Icon }) => (
              <Link key={href} href={href} className={linkClass(href)} aria-current={pathname === href ? 'page' : undefined}>
                <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
                {label}
              </Link>
            ))}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                className="ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950 dark:hover:text-white"
              >
                <LogOut aria-hidden="true" size={17} />
                {isPending ? 'Logging out…' : 'Log out'}
              </button>
            )}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(open => !open)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            {menuOpen ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
          </button>
        </div>

        <div id="mobile-navigation" className={`${menuOpen ? 'grid' : 'hidden'} gap-1 border-t border-slate-200 pb-3 pt-2 dark:border-slate-800 md:hidden`}>
          {navItems.map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={linkClass(href)} aria-current={pathname === href ? 'page' : undefined}>
              <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
              {label}
            </Link>
          ))}
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut aria-hidden="true" size={18} />
              {isPending ? 'Logging out…' : 'Log out'}
            </button>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
