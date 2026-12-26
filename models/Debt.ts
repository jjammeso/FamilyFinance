import mongoose, { Schema, model, models } from 'mongoose';

const PaymentSchema = new Schema({
    amount: { type: Number, required: true },
    description: { type: String },
    date: { type: Date, default: Date.now },
    type: {
        type: String,
        enum: ['repayment', 'borrowing'],
        required: true,
        default: function (this: { amount?: number }) {
            return this.amount !== undefined && this.amount < 0 ? 'borrowing' : 'repayment';
        },
    },
}, { _id: false });

export const DebtSchema = new Schema({
    id: { type: Number, unique: true, required:true },
    lender: { type: String, required: true },
    type: { type: String, enum: ['loan', 'private lender'], required: true },
    interest: { type: Number, required: true },
    amount: { type: Number, required: true },
    dateBorrowed: { type: Date, required: true },
    paid: { type: Number, default: 0 },
    nextPaymentDate: { type: Date, required: true },
    payments: {type:[PaymentSchema], default:[]}
}, { timestamps: true });

const Debt = models.Debt || model('Debt', DebtSchema);
export default Debt;
