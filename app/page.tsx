import Image from "next/image";
import Debt from "@/models/Debt";
import dbConnect from "@/lib/db";
import { payDebt, borrowMore } from "./action/actions";
import Link from "next/link";

export default async function Home() {

  await dbConnect();
  const debts = await Debt.find().lean();

  const totalDebt = debts.reduce((acc, debt) => acc + debt.amount, 0);
  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md">
      <h1 className="text-3xl font-semibold mb-6 text-center">Aum Dechen Family</h1>
      <div className="text-2xl font-bold text-center mb-4">
          <div className="inline-block p-4 rounded-xl border-4 border-violet-700">
        Total :<span className="text-3xl"> ${totalDebt.toFixed(2)}</span>
        </div>
      </div>

      <div className="space-y-6">
        {debts.map((debt: any) => (
          <div
            key={debt._id}
            className="p-4 bg-gray-100 dark:bg-gray-800 rounded shadow-sm"
          >
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <p><strong>Lender:</strong> {debt.lender}</p>
                <p><strong>Type:</strong> {debt.type}</p>
                <p><strong>Interest:</strong> {debt.interest}%</p>
                <p><strong>Amount:</strong> ${debt.amount.toFixed(2)}</p>
              </div>
              <div className="flex flex-col gap-2">
                <form action={payDebt} className="flex flex-col sm:flex-row gap-2 items-end">
                  <input
                    type="hidden"
                    name="id"
                    value={debt.id}
                  />
                  <input
                    type="number"
                    name="payAmount"
                    min="0"
                    placeholder="Pay amount"
                    required
                    className="input w-32"
                  />
                  <button type="submit" className="w-20 bg-green-600 text-white py-1 px-3 rounded text-sm sm:text-base">
                    Pay
                  </button>
                </form>

                <form action={borrowMore} className="flex flex-col sm:flex-row gap-2 items-end">
                  <input
                    type="hidden"
                    name="id"
                    value={debt.id}
                  />
                  <input
                    type="number"
                    name="borrowAmount"
                    min="0"
                    placeholder="Borrow more"
                    required
                    className="input w-32"
                  />
                  <button type="submit" className="w-20 bg-blue-600 text-white py-1 px-3 rounded text-sm sm:text-base">
                    Borrow
                  </button>
                </form>

              </div>

            </div>
            <div className="fixed bottom-8 right-8">
        <Link href="/add">
          <button className="bg-indigo-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-lg">
            +
          </button>
        </Link>
      </div>
          </div>
        ))}
      </div>
    </div>
  );
}
