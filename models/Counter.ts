// models/Counter.ts
import mongoose, { Schema, model, models } from 'mongoose';

const MonthlyTotalSchema = new Schema({
  date: { type: Date, required: true, unique: true, }, // Name of the counter (e.g., "debtId")
  amount: { type: Number, default: 0 },
}, {
  timestamps: true,
});

const MonthlyTotal = models.MonthlyTotal || model('MonthlyTotal', MonthlyTotalSchema);
export default MonthlyTotal;
