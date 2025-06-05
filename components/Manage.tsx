"use client"
import { payDebt, borrowMore } from "@/app/action/actions";
import { useRef } from 'react';

interface DebtManagerProps {
  id: string;
}

export default function Manage({ id }: DebtManagerProps) {
  const payRef = useRef<HTMLFormElement>(null);
  const borrowRef = useRef<HTMLFormElement>(null);

  const pay = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!payRef.current) return;
    const formData = new FormData(payRef.current);
    payDebt(formData);
    payRef.current.reset();
  }

  const borrow = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!borrowRef.current) return;
    const formData = new FormData(borrowRef.current);

    borrowMore(formData);
    borrowRef.current.reset();

  }



  return (
    <div className="space-y-8 mt-6">

      {/* === Pay Section === */}
      <div className="p-4 border border-green-500 rounded-md bg-green-50 dark:bg-green-900/20 space-y-4">
        <h2 className="text-lg font-semibold text-green-700 dark:text-green-300">Pay Debt</h2>
        <form ref={payRef} onSubmit={pay} className="space-y-4">
          <input type="hidden" name="id" value={id} />

          {/* Pay Amount + Description container */}
          <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
            <input
              type="number"
              name="payAmount"
              min="0"
              placeholder="amount"
              required
              className="w-32 h-10 px-4 py-2 border rounded-md dark:bg-gray-800 dark:text-white"
            />

            <textarea
              name="description"
              rows={2}
              placeholder="Enter description (optional)"
              className="w-full px-4 py-2 border rounded-md resize-none dark:bg-gray-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition cursor-pointer"
          >
            Pay
          </button>
        </form>
      </div>

      {/* === Borrow Section === */}
      <div className="p-4 border border-blue-500 rounded-md bg-blue-50 dark:bg-blue-900/20 space-y-4">
        <h2 className="text-lg font-semibold text-blue-700 dark:text-blue-300">Borrow More</h2>
        <form ref={borrowRef} onSubmit={borrow} className="space-y-4 flex gap-2 flex-row">
          <input type="hidden" name="id" value={id} />

          <input
            type="number"
            name="borrowAmount"
            min="0"
            placeholder="amount"
            required
            className="max-w-32 px-4 py-2 border rounded-md dark:bg-gray-800 dark:text-white"
          />

          <button
            type="submit"
            className="bg-blue-600 h-10 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition cursor-pointer"
          >
            Borrow
          </button>
        </form>
      </div>

    </div>
  );
}
