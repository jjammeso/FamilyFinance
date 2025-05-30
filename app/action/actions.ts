'use server';

import dbConnect from '@/lib/db'; // your DB connection util
import Debt from '@/models/Debt';
import { revalidatePath } from 'next/cache';
import Counter from '@/models/Counter';
import { error } from 'console';

// FormData expected from form submission or useTransition
export async function createDebt(formData: FormData) {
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
        const nextPaymentDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);

        const counter = await Counter.findByIdAndUpdate(
            { _id: 'debtId' },
            { $inc: { seq: 1 } },
            { upsert: true, new: true }
        );
        console.log("here is counter", counter);

        const id = counter.seq;


        const newDebt = await Debt.create({
            id,
            lender,
            type,
            interest,
            amount,
            dateBorrowed,
            paid: 0,
            nextPaymentDate,
        });

        // Optional: Revalidate a route after insertion
        console.log("debt successfully saved")

        revalidatePath('/');

    } catch (error) {
        console.error('Failed to create debt:', error);
    }
}

export async function payDebt(formData: FormData) {
    try {
        await dbConnect();

        const debtId = parseInt(formData.get('id') as string);
        const payAmount = parseFloat(formData.get('payAmount') as string);

        if (!debtId || isNaN(payAmount) || payAmount <= 0) {
            console.log("No debtID or incorrect amount")
        }

        const debt = await Debt.findOne({id:debtId});

        if (!debt) {
            console.log("No such debtId in database")
        }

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

    } catch (err) {
        console.error('Error paying debt:', err);
    }
}

export async function borrowMore(formData: FormData) {
    try {
        await dbConnect();

        const id = parseInt(formData.get('id') as string);
        const amount = parseFloat(formData.get('borrowAmount') as string);

        if (!id || isNaN(amount) || amount <= 0) {
            throw "invalid id or amount";
        }

        const debt = await Debt.findOne({id:id});
        if (!debt) throw "no such debt in database";

        debt.amount += amount;
        await debt.save();
        console.log("money successfully borrowed")

        revalidatePath('/');
    } catch (error) {
        console.error('Borrow more error:', error);
    }
}