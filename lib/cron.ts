// lib/cron.ts
import cron from 'node-cron';
import Debt from '@/models/Debt';
import MonthlyTotal from '@/models/Counter';
import dbConnect from '@/lib/db';
import { revalidatePath } from 'next/cache';

// This function will be triggered by the cron job
const updateDebts = async () => {
  try {
    await dbConnect();

    const debts = await Debt.find({ nextPaymentDate: { $lte: new Date() } });

    // Iterate through debts and update them
    for (const debt of debts) {
      const interestForTheMonth = debt.amount * (debt.interest / 100);
      debt.amount += interestForTheMonth;

      debt.nextPaymentDate = new Date(new Date(debt.nextPaymentDate).setMonth(new Date().getMonth() + 1)); // Update to next month

      await debt.save();
    }

    console.log(`Updated debts at ${new Date().toISOString()}`);
  } catch (error) {
    console.error('Error updating debts:', error);
  }
};

const addMonthlyTotal = async () => {
  try {
    await dbConnect();
    const debts = await Debt.find();
    const totalDebt = debts.reduce((acc, debt) => acc + debt.amount, 0);

    await MonthlyTotal.create({ date: Date.now(), amount: totalDebt })
    console.log('Monthly total saved successfully for' + Date.now());
    revalidatePath('/chart');
  } catch (error) {
    console.error('Error saving monthly total:', error);
  }
}

// Schedule the cron job to run every day at midnight
cron.schedule('0 0 * * *', updateDebts); // '0 0 * * *' means midnight every day
cron.schedule('0 0 1 * *', addMonthlyTotal);
console.log('Cron job set up to update debts');
