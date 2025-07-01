export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Debt from '@/models/Debt';
import MonthlyTotal from '@/models/Counter';
import { revalidatePath } from 'next/cache';

export async function GET(req: Request) {

  if (req.headers.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const debts = await Debt.find();
    const totalDebt = debts.reduce((acc, debt) => acc + debt.amount, 0);
    await MonthlyTotal.create({ date: Date.now(), amount: totalDebt });
    console.log('Monthly total saved successfully for' + Date.now());
    revalidatePath('/chart');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving monthly total:', error);
    return NextResponse.json({ error: 'Failed to save total' }, { status: 500 });
  }
}
