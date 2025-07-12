import Debt from "@/models/Debt";
import dbConnect from "@/lib/db";

// app/api/debts/route.ts
export async function GET() {
    await dbConnect();
  const debts = await Debt.find();
  return Response.json(debts);
}
