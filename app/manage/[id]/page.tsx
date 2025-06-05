import dbConnect from "@/lib/db";
import Debt from "@/models/Debt";
import Manage from "@/components/Manage";
import DeleteButton from "@/components/DeleteButton";

export interface Payment {
  amount: number;
  description?: string;
  date: Date;
}


export default async function DebtDetail({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await dbConnect();
  const { id } = await params;
  const debt = await Debt.findOne({ id: id });

  if (!debt) {
    return <div className="text-center mt-10 text-red-600">Debt not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md space-y-6">
      <h1 className="text-3xl font-bold text-center mb-6">Debt Detail</h1>

      <div className="space-y-2 text-xl dark:text-gray-100 flex flex-col md:flex-row justify-between md:items-center gap-2">
        <div>
          <p className="flex"><strong className="w-28">Lender:</strong> {debt.lender}</p>
          <p className="flex"><strong className="w-28">Type:</strong> {debt.type}</p>
          <p className="flex"><strong className="w-28">Interest:</strong> {debt.interest}%</p>
          <p className="flex"><strong className="w-28">Amount:</strong> {debt.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
        </div>
        <div>
          <DeleteButton id={debt.id} />
        </div>
      </div>

      <Manage id={debt.id.toString()} />
      <div>
        <h1 className="text-2xl font-bold mb-4">Payments</h1>

        {/* Header Row */}
        <div className="grid grid-cols-3 font-semibold border-b pb-2 mb-2">
          <h3>Amount</h3>
          <h3>Description</h3>
          <h3>Date</h3>
        </div>

        {/* Payment Rows */}
        {
          debt.payments.map((pay: Payment, index: number) => (
            <div key={index} className="grid grid-cols-3 border-b py-2">
              <p className="text-lg">{pay.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
              <p>{pay.description}</p>
              <p>{pay.date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}</p>
            </div>
          ))
        }

      </div>
    </div>
  );
}
