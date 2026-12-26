'use server';

import dbConnect from '@/lib/db'; // your DB connection util
import Debt from '@/models/Debt';
import MonthlyTotal from '@/models/Counter';
import { revalidatePath } from 'next/cache';
import { verifySession } from '@/lib/dal'

type Payment = {
    amount: number;
    description?: string;
    date: Date;
    type: 'repayment' | 'borrowing';
}

type LenderPayments = {
  lender: string;
  payment: Payment;
};

export type debt = {
  id: number;
  lender: string;
  type: 'loan' | 'private lender';
  interest: number;
  amount: number;
  dateBorrowed: Date;
  paid: number;
  nextPaymentDate: Date;
  payments: Payment[];
  createdAt?: Date;
  updatedAt?: Date;
};

// FormData expected from form submission or useTransition
export async function createDebt(formData: FormData) {

    const session = await verifySession()
    if (!session) return null

    console.log(formData);
    try {
        await dbConnect();

        const lender = formData.get('lender') as string;
        const type = formData.get('type') as 'loan' | 'private lender';
        const interest = parseFloat(formData.get('interest') as string);
        const amount = parseFloat(formData.get('amount') as string);
        const dateBorrowed = new Date(formData.get('dateBorrowed') as string);

        // Calculate nextPaymentDate: first day of next month
        const today = new Date();
        const nextPaymentDate = new Date(today.getFullYear(), today.getMonth() + 1, dateBorrowed.getDate());

        const lastDebt = await Debt.findOne().sort({ id: -1 });
        const id = lastDebt ? lastDebt.id + 1 : 1;

        const payments: Payment[] = [];

        await Debt.create({
            id,
            lender,
            type,
            interest,
            amount,
            dateBorrowed,
            paid: 0,
            nextPaymentDate,
            payments,
        });

        // Optional: Revalidate a route after insertion
        console.log("debt successfully saved")

        revalidatePath('/');

    } catch (error) {
        console.error('Failed to create debt:', error);
    }
}

export async function updateAnnualInterestRate(id: number, annualRate: number) {
    const session = await verifySession()
    if (!session) return false

    if (!Number.isInteger(id) || id <= 0 || !Number.isFinite(annualRate) || annualRate < 0) {
        return false
    }

    try {
        await dbConnect()
        const debt = await Debt.findOne({ id })
        if (!debt) return false

        debt.interest = annualRate
        await debt.save()
        revalidatePath('/')
        revalidatePath(`/manage/${id}`)
        return true
    } catch (error) {
        console.error('Failed to update annual interest rate:', error)
        return false
    }
}

export async function payDebt(formData: FormData) {
    const session = await verifySession()
    if (!session) return null
    try {
        await dbConnect();

        const debtId = parseInt(formData.get('id') as string);
        const payAmount = parseFloat(formData.get('payAmount') as string);
        const description = formData.get('description') as string; // Optional description

        if (!debtId || isNaN(payAmount) || payAmount <= 0) {
            console.log("No debtID or incorrect amount")
            return;
        }

        const debt = await Debt.findOne({ id: debtId });

        if (!debt) {
            console.log("No such debtId in database")
            return;
        }

        // Add a payment record to the payments array
        debt.payments.push({
            amount: payAmount,
            description: description || 'Payment made',
            date: new Date(),
            type: 'repayment',
        });

        // Deduct payment
        debt.amount -= payAmount;
        debt.paid += payAmount;

        // Optional: Prevent negative debt
        if (debt.amount < 0) {
            debt.paid += debt.amount; // Remove overpay from paid
            debt.amount = 0;
        }

        await debt.save();
        console.log("debt successfully paid")


        revalidatePath('/'); // Or wherever the debt list is
        revalidatePath('/payments');
    } catch (err) {
        console.error('Error paying debt:', err);
    }
}

export async function borrowMore(formData: FormData) {
    const session = await verifySession()
    if (!session) return null
    try {
        await dbConnect();

        const id = parseInt(formData.get('id') as string);
        const amount = parseFloat(formData.get('borrowAmount') as string);

        if (!id || isNaN(amount) || amount <= 0) {
            throw "invalid id or amount";
        }

        const debt = await Debt.findOne({ id: id });
        if (!debt) throw "no such debt in database";

        debt.payments.push({
            amount: -amount,
            description: 'Borrowed',
            date: new Date(),
            type: 'borrowing',
        });

        debt.amount += amount;
        debt.paid -= amount;

        await debt.save();
        console.log("money successfully borrowed")

        revalidatePath('/');
        revalidatePath('payments');
    } catch (error) {
        console.error('Borrow more error:', error);
    }
}

export async function deleteDebt(id: number) {
    const session = await verifySession()
    if (!session) return null
    try {
        await dbConnect();
        const result = await Debt.deleteOne({ id });

        if (result.deletedCount > 0) {
            console.log("Deleted successfully");
        } else {
            console.log("No debt found with the given ID");
        }
        revalidatePath('/');
        revalidatePath('/payments');
    } catch (error) {
        console.error('Borrow more error:', error);
    }

}

export async function getAllPayments() {
    await dbConnect();
    const debts = await Debt.find();
    const payments:LenderPayments[] = [];
    
    debts.forEach((debt:debt) => {
        for( const p of debt.payments){
            payments.push({lender: debt.lender, payment:p})
        }
    });
    return payments;
}

export async function getMonthlytotal(){
    try {
        await dbConnect();
        const data = await MonthlyTotal.find({}, {date:1, amount:1, _id:0}).sort({date:1}).lean();
        return data;
    } catch (error) {
        console.log("failed to get monthly total", error);
        return [];
    }
}
