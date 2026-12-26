import Link from 'next/link'
import dbConnect from '@/lib/db'
import Debt from '@/models/Debt'
import Manage from '@/components/Manage'
import DeleteButton from '@/components/DeleteButton'
import AnnualInterestEditor from '@/components/AnnualInterestEditor'

export interface Payment {
  amount: number
  description?: string
  date: Date
  type?: 'repayment' | 'borrowing'
}

function formatAmount(amount: number) {
  return amount.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default async function DebtDetail({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await dbConnect()
  const { id } = await params
  const debt = await Debt.findOne({ id })

  if (!debt) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">Debt not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">It may have been removed or the link may be out of date.</p>
        <Link href="/" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950">Back to overview</Link>
      </main>
    )
  }

  const paymentHistory: Payment[] = [...(debt.payments ?? [])].reverse()

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-indigo-200 dark:hover:bg-indigo-950">
          <span aria-hidden="true" className="mr-2">←</span> Overview
        </Link>
        <DeleteButton id={debt.id} />
      </div>

      <section aria-labelledby="debt-name" className="mb-5 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900 dark:bg-slate-900 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300">Debt details</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 id="debt-name" className="break-words text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">{debt.lender}</h1>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">{debt.type}</span>
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50 px-4 py-3 dark:bg-indigo-950/60 sm:min-w-52 sm:text-right">
            <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">Current balance</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{formatAmount(debt.amount)}</p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-slate-200 pt-5 dark:border-slate-700 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Annual interest rate</dt>
            <dd className="mt-1 font-semibold text-slate-950 dark:text-white">
              <AnnualInterestEditor debtId={debt.id} annualRate={debt.interest} />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500 dark:text-slate-400">Date borrowed</dt>
            <dd className="mt-1 font-semibold text-slate-950 dark:text-white">{formatDate(debt.dateBorrowed)}</dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-sm text-slate-500 dark:text-slate-400">Next interest date</dt>
            <dd className="mt-1 font-semibold text-slate-950 dark:text-white">{formatDate(debt.nextPaymentDate)}</dd>
          </div>
        </dl>
      </section>

      <Manage id={debt.id.toString()} />

      <section aria-labelledby="payment-history-heading" className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 px-4 py-4 dark:border-slate-700 sm:px-5">
          <div>
            <h2 id="payment-history-heading" className="text-lg font-semibold text-slate-950 dark:text-white">Transaction history</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Repayments and additional borrowing</p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{paymentHistory.length} {paymentHistory.length === 1 ? 'entry' : 'entries'}</p>
        </div>

        {paymentHistory.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <h3 className="font-semibold text-slate-950 dark:text-white">No transactions yet</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Any repayments or additional borrowing will appear here.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full table-auto">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Date</th>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Type</th>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Description</th>
                    <th scope="col" className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {paymentHistory.map((payment, index) => {
                    const isBorrowing = payment.type === 'borrowing' || (!payment.type && payment.amount < 0)
                    return (
                      <tr key={`${payment.date}-${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                        <td className="whitespace-nowrap px-5 py-3.5 text-sm text-slate-700 dark:text-slate-200">{formatDate(payment.date)}</td>
                        <td className="px-5 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isBorrowing ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'}`}>{isBorrowing ? 'Borrowing' : 'Repayment'}</span></td>
                        <td className="px-5 py-3.5 text-sm text-slate-700 dark:text-slate-200">{payment.description || 'Payment made'}</td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right text-sm font-semibold text-slate-950 dark:text-white">{formatAmount(payment.amount)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-slate-200 dark:divide-slate-700 md:hidden">
              {paymentHistory.map((payment, index) => {
                const isBorrowing = payment.type === 'borrowing' || (!payment.type && payment.amount < 0)
                return (
                  <li key={`${payment.date}-${index}`} className="px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${isBorrowing ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'}`}>{isBorrowing ? 'Borrowing' : 'Repayment'}</span>
                        <p className="mt-2 break-words text-sm text-slate-700 dark:text-slate-200">{payment.description || 'Payment made'}</p>
                      </div>
                      <p className="shrink-0 text-right font-semibold text-slate-950 dark:text-white">{formatAmount(payment.amount)}</p>
                    </div>
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{formatDate(payment.date)}</p>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </section>
    </main>
  )
}
