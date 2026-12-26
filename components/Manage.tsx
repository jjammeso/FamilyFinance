'use client'

import { payDebt, borrowMore } from '@/app/action/actions'
import { useRef, useTransition } from 'react'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface DebtManagerProps {
  id: string
}

export default function Manage({ id }: DebtManagerProps) {
  const payRef = useRef<HTMLFormElement>(null)
  const borrowRef = useRef<HTMLFormElement>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const pay = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!payRef.current) return
    const formData = new FormData(payRef.current)

    startTransition(async () => {
      await payDebt(formData)
      payRef.current?.reset()
      router.refresh()
    })
  }

  const borrow = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!borrowRef.current) return
    const formData = new FormData(borrowRef.current)

    startTransition(async () => {
      await borrowMore(formData)
      borrowRef.current?.reset()
      router.refresh()
    })
  }

  return (
    <section aria-label="Update debt balance" className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30 sm:p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <ArrowDownLeft aria-hidden="true" size={20} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-emerald-950 dark:text-emerald-100">Record a repayment</h2>
            <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-200/80">Add a payment toward this debt.</p>
          </div>
        </div>
        <form ref={payRef} onSubmit={pay} className="space-y-3">
          <input type="hidden" name="id" value={id} />
          <div>
            <label htmlFor="pay-amount" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-100">Amount</label>
            <input
              id="pay-amount"
              type="number"
              name="payAmount"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              required
              disabled={isPending}
              className="min-h-11 w-full rounded-lg border border-emerald-300 bg-white px-3 text-slate-950 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:opacity-60 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="pay-description" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-100">Description <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span></label>
            <textarea
              id="pay-description"
              name="description"
              rows={2}
              placeholder="Add a note about this repayment"
              disabled={isPending}
              className="w-full resize-y rounded-lg border border-emerald-300 bg-white px-3 py-2 text-slate-950 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-700 disabled:opacity-60 dark:border-emerald-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button type="submit" disabled={isPending} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-slate-950 sm:w-auto">
            {isPending ? 'Saving…' : 'Record repayment'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30 sm:p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
            <ArrowUpRight aria-hidden="true" size={20} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-sky-950 dark:text-sky-100">Borrow more</h2>
            <p className="mt-1 text-sm text-sky-900/80 dark:text-sky-200/80">Add a new borrowing amount to this debt.</p>
          </div>
        </div>
        <form ref={borrowRef} onSubmit={borrow} className="space-y-3">
          <input type="hidden" name="id" value={id} />
          <div>
            <label htmlFor="borrow-amount" className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-100">Amount</label>
            <input
              id="borrow-amount"
              type="number"
              name="borrowAmount"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              required
              disabled={isPending}
              className="min-h-11 w-full rounded-lg border border-sky-300 bg-white px-3 text-slate-950 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-700 disabled:opacity-60 dark:border-sky-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button type="submit" disabled={isPending} className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-slate-950 sm:w-auto">
            {isPending ? 'Saving…' : 'Record borrowing'}
          </button>
        </form>
      </div>
    </section>
  )
}
