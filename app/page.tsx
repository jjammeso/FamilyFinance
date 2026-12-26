'use client'

import Link from "next/link";
import type { Payment } from "./manage/[id]/page";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Pencil } from "lucide-react";

export interface DebtType {
  id: number;
  lender: string;
  type: 'loan' | 'private lender';
  interest: number;
  amount: number;
  dateBorrowed: Date;
  paid?: number;
  nextPaymentDate: Date;
  payments?: Payment[];
  createdAt?: Date;
  updatedAt?: Date;
}

type SortCriteria = 'interest' | 'amount' | 'dateBorrowed';

export default function Home() {
  const [debts, setDebts] = useState<DebtType[]>([]);
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>("interest");
  const [showPaidOff, setShowPaidOff] = useState(false);
  const [expandedDebts, setExpandedDebts] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    fetch('/api/debts')
      .then(res => {
        if (!res.ok) throw new Error('Could not load debts');
        return res.json();
      })
      .then(data => {
        if (!active) return;
        setDebts(data);
        setLoadError(false);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const openDebtCount = debts.filter(debt => debt.amount !== 0).length;
  const visibleDebts = debts.filter(debt => showPaidOff || debt.amount !== 0);
  const sortedDebts = [...visibleDebts].sort((a, b) => {
    if (sortCriteria === "amount") return b.amount - a.amount;
    if (sortCriteria === "dateBorrowed") {
      return new Date(a.dateBorrowed).getTime() - new Date(b.dateBorrowed).getTime();
    }
    return b.interest - a.interest;
  });

  const totalDebt = debts.reduce((acc, debt) => acc + debt.amount, 0);

  if(sortedDebts.length < 1){
    return (
      <div>Loading...</div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-7 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">Family overview</p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">Aum Dechen Family</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Keep track of balances and payment activity.</p>
        </div>
        <Link
          href="/add"
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 sm:self-auto"
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          Add debt
        </Link>
      </header>

      <section aria-label="Debt summary" className="mb-7 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-indigo-950/50 sm:p-6">
          <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">Total outstanding</p>
          <p className="mt-2 break-words text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {loading ? <span className="inline-block h-9 w-36 animate-pulse rounded bg-indigo-200 dark:bg-indigo-800" aria-label="Loading total" /> : loadError ? '—' : totalDebt.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
          <p className="mt-2 text-sm text-indigo-900/80 dark:text-indigo-200/80">Combined current balance</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-6">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Open debts</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {loading ? <span className="inline-block h-9 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" aria-label="Loading debt count" /> : loadError ? '—' : openDebtCount}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{loadError ? 'Unable to load records' : openDebtCount === 1 ? 'Open debt' : 'Open debts'}</p>
        </div>
      </section>

      <section aria-labelledby="debts-heading" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 id="debts-heading" className="text-lg font-semibold text-slate-950 dark:text-white">Your debts</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Balances and lender details</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={showPaidOff}
                onChange={(event) => setShowPaidOff(event.target.checked)}
                className="h-4 w-4 rounded border-slate-400 accent-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:focus-visible:ring-offset-slate-900"
              />
              Show paid off debts
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="sorter" className="shrink-0 text-sm font-medium text-slate-700 dark:text-slate-200">Sort by</label>
              <select
                id="sorter"
                className="min-h-10 min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                onChange={(e) => setSortCriteria(e.target.value as SortCriteria)}
                value={sortCriteria}
              >
                <option value="interest">Annual interest</option>
                <option value="amount">Amount</option>
                <option value="dateBorrowed">Date borrowed</option>
              </select>
            </div>
          </div>
        </div>

        {loading && (
          <div className="space-y-3 p-4 sm:p-6" role="status" aria-live="polite">
            <span className="sr-only">Loading debts</span>
            {[1, 2, 3].map(item => <div key={item} className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />)}
          </div>
        )}

        {!loading && loadError && (
          <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-5 text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100 sm:m-6" role="alert">
            <h3 className="font-semibold">We couldn’t load your debts</h3>
            <p className="mt-1 text-sm">Please refresh the page to try again.</p>
          </div>
        )}

        {!loading && !loadError && visibleDebts.length === 0 && debts.length > 0 && (
          <div className="px-5 py-12 text-center sm:px-8">
            <div aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">✓</div>
            <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">All debts are paid off</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">Turn on “Show paid off debts” to view your completed debt records.</p>
          </div>
        )}

        {!loading && !loadError && debts.length === 0 && (
          <div className="px-5 py-12 text-center sm:px-8">
            <div aria-hidden="true" className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-2xl text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">＋</div>
            <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">No debts added yet</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">Add a debt to start tracking its balance and payments here.</p>
            <Link href="/add" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900">Add your first debt</Link>
          </div>
        )}

        {!loading && !loadError && visibleDebts.length > 0 && (
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {sortedDebts.map(debt => (
              <li key={debt.id} className="px-4 py-3 sm:px-6 sm:py-5">
                <article className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                        <h3 className="max-w-full break-words text-lg font-semibold text-slate-950 dark:text-white">{debt.lender}</h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">{debt.type}</span>
                        {debt.amount === 0 && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Paid off</span>}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-expanded={Boolean(expandedDebts[debt.id])}
                          aria-controls={`debt-details-${debt.id}`}
                          aria-label={`${expandedDebts[debt.id] ? 'Hide' : 'Show'} ${debt.lender} interest and date borrowed`}
                          onClick={() => setExpandedDebts(current => ({ ...current, [debt.id]: !current[debt.id] }))}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus-visible:ring-offset-slate-900 sm:hidden"
                        >
                          {expandedDebts[debt.id] ? <ChevronUp aria-hidden="true" size={20} /> : <ChevronDown aria-hidden="true" size={20} />}
                        </button>
                        <Link
                          href={`/manage/${debt.id}`}
                          aria-label={`Manage ${debt.lender} debt`}
                          title="Manage debt"
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-200 text-indigo-800 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-indigo-900 dark:text-indigo-200 dark:hover:bg-indigo-950 dark:focus-visible:ring-offset-slate-900"
                        >
                          <Pencil aria-hidden="true" size={18} strokeWidth={1.9} />
                        </Link>
                      </div>
                    </div>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:mt-3 sm:grid-cols-3">
                      <div className="col-span-2 sm:col-span-1">
                        <dt className="text-slate-500 dark:text-slate-400">Current balance</dt>
                        <dd className={`mt-0.5 text-lg font-bold ${debt.amount === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-950 dark:text-white'}`}>
                          {debt.amount === 0 ? 'All paid' : debt.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </dd>
                      </div>
                      <div id={`debt-details-${debt.id}`} className={`${expandedDebts[debt.id] ? 'grid' : 'hidden'} col-span-2 mt-3 grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-200 pt-3 dark:border-slate-700 sm:contents`}>
                        <div>
                          <dt className="text-slate-500 dark:text-slate-400">Annual interest</dt>
                          <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{debt.interest}%</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 dark:text-slate-400">Date borrowed</dt>
                          <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">{new Date(debt.dateBorrowed).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</dd>
                        </div>
                      </div>
                    </dl>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
