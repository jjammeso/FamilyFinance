'use client'

import Link from 'next/link'
import { logout } from '@/app/action/auth'  // adjust path if needed
import { useTransition } from 'react'

const Navbar: React.FC = () => {
  const [isPending, startTransition] = useTransition()


  const handleLogout = () => {
    startTransition(() => {
      logout()
    })
  }

  return (
    <nav className="bg-indigo-600 text-white p-4 shadow-md">
      <div className="mx-auto sm:px-8 md:px-14 flex items-center justify-between gap-4">
        <Link href="/" className="hover:text-indigo-300 text-lg">
          Home
        </Link>
        <Link href="/payments" className="hover:text-indigo-300 text-lg">
          Payments
        </Link>
        <Link href="/chart" className="hover:text-indigo-300 text-lg">
          Chart
        </Link>
        <button
          onClick={handleLogout}
          disabled={isPending}
          className="bg-white text-indigo-600 px-3 py-1 rounded hover:bg-indigo-100 transition"
        >
          {isPending ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </nav>
  )
}

export default Navbar
