'use client'

import { updateAnnualInterestRate } from '@/app/action/actions'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Pencil, X } from 'lucide-react'

type AnnualInterestEditorProps = {
  debtId: number
  annualRate: number
}

export default function AnnualInterestEditor({ debtId, annualRate }: AnnualInterestEditorProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(annualRate))
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const cancel = () => {
    setValue(String(annualRate))
    setError('')
    setEditing(false)
  }

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextRate = Number(value)
    if (value.trim() === '' || !Number.isFinite(nextRate) || nextRate < 0) {
      setError('Enter an annual rate of zero or more.')
      return
    }

    setError('')
    startTransition(async () => {
      const saved = await updateAnnualInterestRate(debtId, nextRate)
      if (!saved) {
        setError('The annual rate could not be saved. Please try again.')
        return
      }
      setValue(String(nextRate))
      setEditing(false)
      router.refresh()
    })
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-2">
        <span>{annualRate}% / year</span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label="Edit annual interest rate"
          title="Edit annual interest rate"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-indigo-200 dark:hover:bg-indigo-950"
        >
          <Pencil aria-hidden="true" size={16} />
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={save} className="mt-1 space-y-2">
      <label htmlFor="annual-rate-edit" className="sr-only">Annual interest rate in percent</label>
      <div className="flex items-center gap-2">
        <input
          id="annual-rate-edit"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={value}
          onChange={event => setValue(event.target.value)}
          required
          disabled={isPending}
          className="min-h-10 w-28 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
        />
        <span className="text-sm text-slate-600 dark:text-slate-300">% / year</span>
      </div>
      {error && <p role="alert" className="max-w-xs text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={isPending} className="inline-flex min-h-9 items-center rounded-lg bg-indigo-700 px-3 text-sm font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-60">
          {isPending ? 'Saving…' : 'Save rate'}
        </button>
        <button type="button" onClick={cancel} disabled={isPending} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-60 dark:text-slate-300 dark:hover:bg-slate-800">
          <X aria-hidden="true" size={15} /> Cancel
        </button>
      </div>
    </form>
  )
}
