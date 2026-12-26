import { getAllPayments } from '../action/actions'
import PaymentsView, { type PaymentRecord } from '@/components/PaymentsView'

export default async function PaymentsPage() {
  const payments = await getAllPayments()

  payments.sort((a, b) => new Date(b.payment.date).getTime() - new Date(a.payment.date).getTime())

  const paymentRows: PaymentRecord[] = payments.map(item => ({
    lender: item.lender,
    payment: {
      amount: Number(item.payment.amount),
      description: item.payment.description,
      date: new Date(item.payment.date).toISOString(),
      type: item.payment.type ?? (Number(item.payment.amount) < 0 ? 'borrowing' : 'repayment'),
    },
  }))

  return <PaymentsView payments={paymentRows} />
}
