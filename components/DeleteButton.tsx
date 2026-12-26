'use client'

import { deleteDebt } from '@/app/action/actions'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Trash2 } from 'lucide-react'

export default function DeleteButton({ id }: { id: number }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!confirm('Are you sure you want to delete this debt?')) return

    startTransition(async () => {
      await deleteDebt(id)
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-800 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-rose-900 dark:text-rose-200 dark:hover:bg-rose-950 dark:focus-visible:ring-offset-slate-950"
    >
      <Trash2 aria-hidden="true" size={16} />
      {isPending ? 'Deleting…' : 'Delete debt'}
    </button>
  )
}
