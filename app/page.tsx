'use client'
import Link from "next/link";
import { Payment } from "./manage/[id]/page";
import { useEffect, useState } from "react";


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

export default function Home() {
  const [debts, setDebts] = useState<DebtType[]>([])
  const [sortCriteria, setSortCriteria] = useState<string>("interest");

  // client component
  useEffect(() => {
    fetch('/api/debts')
      .then(res => res.json())
      .then(setDebts);
  }, []);

  const handleSortChange = (criteria: string) => {
    setSortCriteria(criteria);
  };

  const sortedDebts = [...debts].sort((a, b) => {
    if (sortCriteria === "amount") {
      return b.amount - a.amount;
    } else if (sortCriteria === "dateBorrowed") {
      return new Date(a.dateBorrowed).getTime() - new Date(b.dateBorrowed).getTime();
    } else if (sortCriteria === "interest") {
      return b.interest - a.interest;
    }
    return 0; // Default to no sorting
  });

  let totalDebt: number = 0;
  if (debts.length > 0) {
    totalDebt = debts.reduce((acc, debt) => acc + debt.amount, 0);
  }

  if(sortedDebts.length < 1){
    return (
      <div>Loading...</div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
      <h1 className="text-3xl font-semibold mb-6 text-center">Aum Dechen Family</h1>
      <div className="text-2xl font-bold text-center mb-4">
        <div className="inline-block p-4 rounded-xl border-4 border-violet-700">
          Total :<span className="text-3xl"> {totalDebt.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Dropdown for sorting */}
      <div className="flex justify-center mb-4">
        <label htmlFor="sorter" className="mr-2">Sort By:</label>
        <select
          id="sorter"
          className="bg-gray-200 dark:bg-gray-800 text-black dark:text-white text-center p-2 px-1 rounded"
          onChange={(e) => handleSortChange(e.target.value)}
          value={sortCriteria}
        >
          <option value="amount">Amount</option>
          <option value="dateBorrowed">Date Borrowed</option>
          <option value="interest">Interest</option>
        </select>
      </div>

      <div className="space-y-6">
        {
          sortedDebts.map((debt: DebtType, index) => (
            <div
              key={index}
              className="p-4 bg-gray-100 dark:bg-gray-800 rounded shadow-sm"
            >
              <div className="flex justify-between items-center flex-wrap gap-2">
                <table className="table-auto border-collapse">
                  <tbody>
                    <tr>
                      <td className="pr-4 font-semibold">Lender:</td>
                      <td className="text-2xl">{debt.lender}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 font-semibold">Type:</td>
                      <td>{debt.type}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 font-semibold">Interest:</td>
                      <td>{debt.interest}%</td>
                    </tr>
                    <tr>
                      <td className="pr-4 font-semibold">Date:</td>
                      <td>{new Date(debt.dateBorrowed).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}</td>
                    </tr>
                    <tr>
                      <td className="pr-4 font-semibold">Amount:</td>
                      {debt.amount == 0 ? (<td className="text-2xl text-green-600">All Paid</td>) : (<td className="text-2xl">{debt.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>)}
                    </tr>
                  </tbody>
                </table>
                <div className="flex md:flex-col gap-2">
                  <Link href={`/manage/${debt.id}`}>
                    <button className="bg-purple-700 text-white px-4 py-2 rounded cursor-pointer">
                      Manage
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
      </div>
      <div className="fixed bottom-8 right-8">
        <Link href="/add">
          <button className="bg-indigo-600 cursor-pointer text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-lg">
            +
          </button>
        </Link>
      </div>
    </div>
  );
}
