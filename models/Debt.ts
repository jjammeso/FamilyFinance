import mongoose, { Schema, model, models } from 'mongoose';

const DebtSchema = new Schema({
    id: { type: Number, unique: true, required:true },
    lender: { type: String, required: true },
    type: { type: String, enum: ['loan', 'private lender'], required: true },
    interest: { type: Number, required: true },
    amount: { type: Number, required: true },
    dateBorrowed: { type: Date, required: true },
    paid: { type: Number, default: 0 },
    nextPaymentDate: { type: Date, required: true },
}, { timestamps: true });

const Debt = models.Debt || model('Debt', DebtSchema);
export default Debt;
