import type { ChartData } from 'chart.js'
import { CalendarDays, ChartNoAxesCombined, TrendingDown, TrendingUp } from 'lucide-react'
import { getMonthlytotal } from '../action/actions'
import MonthlyChart from '@/components/MonthlyChart'

function formatAmount(amount: number) {
  return amount.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

export default async function TrendsPage() {
  const monthlyTotal = await getMonthlytotal()

  if (monthlyTotal.length === 0) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <header className="mb-7">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">History</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">Trends</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">See how your combined debt balance changes over time.</p>
        </header>
        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:px-8">
          <div aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
            <ChartNoAxesCombined size={23} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">No trend data yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">Monthly debt snapshots will appear here as they are recorded.</p>
        </section>
      </main>
    )
  }

  const latest = monthlyTotal[monthlyTotal.length - 1]
  const previous = monthlyTotal.length > 1 ? monthlyTotal[monthlyTotal.length - 2] : undefined
  const change = previous ? latest.amount - previous.amount : undefined
  const percentChange = previous && previous.amount !== 0 && change !== undefined
    ? (change / Math.abs(previous.amount)) * 100
    : undefined

  const labels = monthlyTotal.map(item =>
    new Date(item.date).toLocaleDateString('en-CA', { month: 'short', year: 'numeric' })
  )
  const chartData: ChartData<'line'> = {
    labels,
    datasets: [{
      label: 'Total debt',
      data: monthlyTotal.map(item => item.amount),
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.12)',
      pointBackgroundColor: '#4f46e5',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: monthlyTotal.length > 18 ? 2 : 4,
      pointHoverRadius: 6,
      borderWidth: 3,
      tension: 0.3,
      fill: true,
    }],
  }

  const chartSummary = `Total debt over time, from ${labels[0]} at ${formatAmount(monthlyTotal[0].amount)} to ${labels[labels.length - 1]} at ${formatAmount(latest.amount)}.`
  const changeTone = change === undefined || change === 0
    ? 'text-slate-700 dark:text-slate-200'
    : change > 0
      ? 'text-rose-700 dark:text-rose-300'
      : 'text-emerald-700 dark:text-emerald-300'

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-7">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">History</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">Trends</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">See how your combined debt balance changes over time.</p>
      </header>

      <section aria-label="Debt trend summary" className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-indigo-950/50">
          <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">Latest total</p>
          <p className="mt-2 break-words text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{formatAmount(latest.amount)}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-indigo-900/80 dark:text-indigo-200/80">
            <CalendarDays aria-hidden="true" size={15} />
            {new Date(latest.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Change from previous snapshot</p>
          {change === undefined ? (
            <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">Not available</p>
          ) : (
            <p className={`mt-2 flex flex-wrap items-center gap-1.5 text-2xl font-bold tracking-tight ${changeTone}`}>
              {change > 0 ? <TrendingUp aria-hidden="true" size={21} /> : change < 0 ? <TrendingDown aria-hidden="true" size={21} /> : null}
              {change > 0 ? '+' : ''}{formatAmount(change)}
              {percentChange !== undefined && <span className="text-base font-semibold">({percentChange > 0 ? '+' : ''}{percentChange.toLocaleString(undefined, { maximumFractionDigits: 1 })}%)</span>}
            </p>
          )}
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{previous ? `Compared with ${new Date(previous.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}` : 'A second snapshot is needed to compare.'}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:col-span-2 lg:col-span-1">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Snapshots recorded</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{monthlyTotal.length}</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Monthly balance history</p>
        </div>
      </section>

      <section aria-labelledby="trend-chart-heading" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-6">
        <div className="mb-5">
          <h2 id="trend-chart-heading" className="text-lg font-semibold text-slate-950 dark:text-white">Total debt over time</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Each point represents a recorded monthly balance.</p>
        </div>
        <MonthlyChart data={chartData} accessibilitySummary={chartSummary} />
      </section>
    </main>
  )
}
