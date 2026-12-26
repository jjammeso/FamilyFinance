export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import { revalidatePath } from 'next/cache';

export async function GET(req:Request) {

     if (req.headers.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
      
  try {
    await dbConnect();

    const debts = await Debt.find({ nextPaymentDate: { $lte: new Date() } });

    for (const debt of debts) {
      const annualRate = debt.interest / 100;
      const monthlyRate = annualRate / 12;
      const interestForTheMonth = debt.amount * monthlyRate;
      debt.amount += interestForTheMonth;

      // Move to next month's same day
      debt.nextPaymentDate = new Date(
        new Date(debt.nextPaymentDate).setMonth(new Date().getMonth() + 1)
      );

      await debt.save();
      revalidatePath('/');
    }

    console.log(`Updated debts at ${new Date().toISOString()}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating debts:', error);
    return NextResponse.json({ error: 'Failed to update debts' }, { status: 500 });
  }
}
