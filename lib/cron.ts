// lib/cron.ts
import cron from 'node-cron';
import Debt from '@/models/Debt';
import dbConnect from '@/lib/db';

// This function will be triggered by the cron job
const updateDebts = async () => {
    console.log("cron job just ran");
  try {
    await dbConnect();

    const debts = await Debt.find({ nextPaymentDate: { $lte: new Date() } });

    // Iterate through debts and update them
    for (const debt of debts) {
      const interestForTheMonth = debt.amount * (debt.interest / 100);
      debt.amount += interestForTheMonth;
      debt.nextPaymentDate = new Date(new Date(debt.nextPaymentDate).setMonth(debt.nextPaymentDate.getMonth() + 1)); // Update to next month

      await debt.save();
    }

    console.log(`Updated debts at ${new Date().toISOString()}`);
  } catch (error) {
    console.error('Error updating debts:', error);
  }
};

// Schedule the cron job to run every day at midnight
cron.schedule('0 0 * * *', updateDebts); // '0 0 * * *' means midnight every day

console.log('Cron job set up to update debts');
