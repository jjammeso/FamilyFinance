import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';

export async function GET() {
  try {
    await dbConnect();

    const debts = await Debt.find({ nextPaymentDate: { $lte: new Date() } });

    for (const debt of debts) {
      const interestForTheMonth = debt.amount * (debt.interest / 100);
      debt.amount += interestForTheMonth;

      // Move to next month's same day
      debt.nextPaymentDate = new Date(
        new Date(debt.nextPaymentDate).setMonth(new Date().getMonth() + 1)
      );

      await debt.save();
    }

    console.log(`Updated debts at ${new Date().toISOString()}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating debts:', error);
    return NextResponse.json({ error: 'Failed to update debts' }, { status: 500 });
  }
}
