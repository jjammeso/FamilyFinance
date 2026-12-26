'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'

export type PaymentRecord = {
  lender: string
  payment: {
    amount: number
    description?: string
    date: string
    type: 'repayment' | 'borrowing'
  }
}

type PaymentsViewProps = {
  payments: PaymentRecord[]
}

type SortColumn = 'date' | 'amount'
type SortDirection = 'ascending' | 'descending'
type RowsPerPage = 25 | 50 | 100

function localDateValue(dateString: string) {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function displayDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function displayAmount(amount: number) {
  return amount.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

export default function PaymentsView({ payments }: PaymentsViewProps) {
  const [lender, setLender] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [amountFrom, setAmountFrom] = useState('')
  const [amountTo, setAmountTo] = useState('')
  const [sortColumn, setSortColumn] = useState<SortColumn>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('descending')
  const [rowsPerPage, setRowsPerPage] = useState<RowsPerPage>(25)
  const [currentPage, setCurrentPage] = useState(1)

  const lenders = useMemo(
    () => [...new Set(payments.map(item => item.lender))].sort((a, b) => a.localeCompare(b)),
    [payments],
  )

  const filteredPayments = useMemo(() => payments.filter(({ lender: itemLender, payment }) => {
    if (lender && itemLender !== lender) return false

    const paymentDate = localDateValue(payment.date)
    if (dateFrom && paymentDate < dateFrom) return false
    if (dateTo && paymentDate > dateTo) return false

    if (amountFrom !== '' && payment.amount < Number(amountFrom)) return false
    if (amountTo !== '' && payment.amount > Number(amountTo)) return false

    return true
  }), [payments, lender, dateFrom, dateTo, amountFrom, amountTo])

  const sortedPayments = useMemo(() => [...filteredPayments].sort((a, b) => {
    const difference = sortColumn === 'date'
      ? new Date(a.payment.date).getTime() - new Date(b.payment.date).getTime()
      : a.payment.amount - b.payment.amount
    return sortDirection === 'ascending' ? difference : -difference
  }), [filteredPayments, sortColumn, sortDirection])

  const changeSort = (column: SortColumn) => {
    setCurrentPage(1)
    if (sortColumn === column) {
      setSortDirection(direction => direction === 'ascending' ? 'descending' : 'ascending')
    } else {
      setSortColumn(column)
      setSortDirection('ascending')
    }
  }

  const pageCount = Math.max(1, Math.ceil(sortedPayments.length / rowsPerPage))
  const pageStart = (currentPage - 1) * rowsPerPage
  const pageEnd = Math.min(pageStart + rowsPerPage, sortedPayments.length)
  const pagePayments = sortedPayments.slice(pageStart, pageEnd)

  const changeRowsPerPage = (value: RowsPerPage) => {
    setRowsPerPage(value)
    setCurrentPage(1)
  }

  const sortIcon = (column: SortColumn) => {
    if (sortColumn !== column) return <ArrowUpDown aria-hidden="true" size={15} />
    return sortDirection === 'ascending'
      ? <ArrowUp aria-hidden="true" size={15} />
      : <ArrowDown aria-hidden="true" size={15} />
  }

  const hasFilters = Boolean(lender || dateFrom || dateTo || amountFrom !== '' || amountTo !== '')
  const clearFilters = () => {
    setLender('')
    setDateFrom('')
    setDateTo('')
    setAmountFrom('')
    setAmountTo('')
    setCurrentPage(1)
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">Activity</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">Payments</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Review payments and borrowing activity across your debts.</p>
      </header>

      <section aria-labelledby="payment-filters-heading" className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="payment-filters-heading" className="text-base font-semibold text-slate-950 dark:text-white">Filter payments</h2>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="min-h-10 rounded-lg px-3 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-indigo-200 dark:hover:bg-indigo-950">
              Clear filters
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="lender-filter" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Lender</label>
            <select
              id="lender-filter"
              value={lender}
              onChange={event => { setLender(event.target.value); setCurrentPage(1) }}
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            >
              <option value="">All lenders</option>
              {lenders.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="date-from" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Date from</label>
            <input id="date-from" type="date" value={dateFrom} onChange={event => { setDateFrom(event.target.value); setCurrentPage(1) }} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
          <div>
            <label htmlFor="date-to" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Date to</label>
            <input id="date-to" type="date" value={dateTo} onChange={event => { setDateTo(event.target.value); setCurrentPage(1) }} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
          <div>
            <label htmlFor="amount-from" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Amount from</label>
            <input id="amount-from" type="number" step="any" value={amountFrom} onChange={event => { setAmountFrom(event.target.value); setCurrentPage(1) }} placeholder="Any" className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
          <div>
            <label htmlFor="amount-to" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Amount to</label>
            <input id="amount-to" type="number" step="any" value={amountTo} onChange={event => { setAmountTo(event.target.value); setCurrentPage(1) }} placeholder="Any" className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white" />
          </div>
        </div>
      </section>

      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
          {sortedPayments.length > 0 ? <>Showing <span className="font-semibold text-slate-950 dark:text-white">{pageStart + 1}–{pageEnd}</span> of {sortedPayments.length} matching {sortedPayments.length === 1 ? 'entry' : 'entries'}</> : <>Showing 0 matching entries</>}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="rows-per-page" className="shrink-0 text-sm font-medium text-slate-700 dark:text-slate-200">Rows per page</label>
          <select id="rows-per-page" value={rowsPerPage} onChange={event => changeRowsPerPage(Number(event.target.value) as RowsPerPage)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white">
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {filteredPayments.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">{payments.length === 0 ? 'No payment activity yet' : 'No matching payments'}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
            {payments.length === 0 ? 'Payments and additional borrowing will appear here.' : 'Try adjusting your filters or clear them to see all entries.'}
          </p>
        </section>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th scope="col" aria-sort={sortColumn === 'date' ? sortDirection : 'none'} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      <button type="button" onClick={() => changeSort('date')} className="inline-flex min-h-9 items-center gap-1.5 rounded px-1 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:hover:text-indigo-200" aria-label={`Sort by date ${sortColumn === 'date' && sortDirection === 'ascending' ? 'descending' : 'ascending'}`}>
                        Date {sortIcon('date')}
                      </button>
                    </th>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Lender</th>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Type</th>
                    <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Description</th>
                    <th scope="col" aria-sort={sortColumn === 'amount' ? sortDirection : 'none'} className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      <button type="button" onClick={() => changeSort('amount')} className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded px-1 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:hover:text-indigo-200" aria-label={`Sort by amount ${sortColumn === 'amount' && sortDirection === 'ascending' ? 'descending' : 'ascending'}`}>
                        Amount {sortIcon('amount')}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {pagePayments.map((item, index) => (
                    <tr key={`${item.lender}-${item.payment.date}-${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                      <td className="whitespace-nowrap px-5 py-3.5 text-sm text-slate-700 dark:text-slate-200">{displayDate(item.payment.date)}</td>
                      <td className="px-5 py-3.5 text-sm font-medium text-slate-950 dark:text-white">{item.lender}</td>
                      <td className="px-5 py-3.5 text-sm">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.payment.type === 'borrowing' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'}`}>
                          {item.payment.type === 'borrowing' ? 'Borrowing' : 'Repayment'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-700 dark:text-slate-200">{item.payment.description || 'Payment made'}</td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right text-sm font-semibold text-slate-950 dark:text-white">{displayAmount(item.payment.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ul className="space-y-3 md:hidden">
            {pagePayments.map((item, index) => (
              <li key={`${item.lender}-${item.payment.date}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words font-semibold text-slate-950 dark:text-white">{item.lender}</h2>
                    <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.payment.type === 'borrowing' ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'}`}>
                      {item.payment.type === 'borrowing' ? 'Borrowing' : 'Repayment'}
                    </span>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.payment.description || 'Payment made'}</p>
                  </div>
                  <p className="shrink-0 text-right font-semibold text-slate-950 dark:text-white">{displayAmount(item.payment.amount)}</p>
                </div>
                <p className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">{displayDate(item.payment.date)}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {sortedPayments.length > 0 && (
        <nav aria-label="Payment pages" className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <p className="text-center text-sm text-slate-600 dark:text-slate-300">Page {currentPage} of {pageCount}</p>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button type="button" onClick={() => setCurrentPage(page => Math.max(1, page - 1))} disabled={currentPage === 1} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              <ChevronLeft aria-hidden="true" size={17} /> Previous
            </button>
            <button type="button" onClick={() => setCurrentPage(page => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              Next <ChevronRight aria-hidden="true" size={17} />
            </button>
          </div>
        </nav>
      )}
    </main>
  )
}
