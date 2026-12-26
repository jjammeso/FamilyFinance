"use client"
import { createDebt } from '@/app/action/actions';
import { useRef } from 'react';

export default function AddDebtPage() {
  const formRef = useRef<HTMLFormElement>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    console.log('this is it')
    e.preventDefault();

    if (!formRef.current) return;
    const formData = new FormData(formRef.current);

    createDebt(formData);
    formRef.current.reset();
  }

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
      <h1 className="text-2xl font-semibold mb-6 text-center">Add a New Debt</h1>

      <form ref={formRef} onSubmit={submit} className="space-y-4 flex flex-col gap-3">
        <input name="lender" required placeholder="Lender" className="input p-2 border-1 rounded-md" />
        <select name="type" required className="input p-2 rounded-md border-1">
          <option value="">Select Type</option>
          <option value="loan">Loan</option>
          <option value="private lender">Private Lender</option>
        </select>
        <div>
          <label htmlFor="annual-interest" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Annual interest rate (%)</label>
          <input id="annual-interest" type="number" name="interest" step="0.01" required placeholder="e.g. 12" className="input w-full p-2 border-1 rounded-md" />
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">Interest is added monthly at one twelfth of this rate.</p>
        </div>
        <input type="number" name="amount" required placeholder="Amount" className="input p-2 border-1 rounded-md" />
        <label className="block text-xl m-0 font-medium text-gray-700">Enter Date below</label>
        <input type="date" name="dateBorrowed" required className="input p-2 border-1 rounded-md text-black dark:text-white" />
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
          Add Debt
        </button>
      </form>
    </div>
  );
}
