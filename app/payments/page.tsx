import React from 'react'
import { getAllPayments } from '../action/actions'

export default async function Edit() {
  const payments = await getAllPayments()

  payments.sort((a, b) => {
    if (a.payment.date > b.payment.date) return -1;
    if (a.payment.date < b.payment.date) return 1;
    return 0;
  })

  return (
    <div className="p-4 md:px-30">
      <h2 className="text-2xl font-semibold mb-4">Payments</h2>
      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full table-auto border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Date</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Lender</th>

              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Description</th>
              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-b">Amount</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-4 py-2 border-b text-sm text-gray-800">
                  {new Date(p.payment.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </td>
                <td className="px-4 py-2 border-b text-sm text-gray-800">{p.lender}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-800">{p.payment.description}</td>
                <td className="px-4 py-2 border-b text-sm text-gray-800">{p.payment.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
