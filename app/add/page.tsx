// No "use client" here

import { createDebt } from '@/app/action/actions';

export default function AddDebtPage() {
  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
      <h1 className="text-2xl font-semibold mb-6 text-center">Add a New Debt</h1>

      <form action={createDebt} className="space-y-4">
        <input name="lender" required placeholder="Lender" className="input" />
        <select name="type" required className="input">
          <option value="">Select Type</option>
          <option value="loan">Loan</option>
          <option value="private lender">Private Lender</option>
        </select>
        <input type="number" name="interest" required placeholder="Interest (%)" className="input" />
        <input type="number" name="amount" required placeholder="Amount" className="input" />
        <input type="date" name="dateBorrowed" required className="input" />
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
          Add Debt
        </button>
      </form>
    </div>
  );
}
