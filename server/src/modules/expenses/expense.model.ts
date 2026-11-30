import mongoose, { Schema } from 'mongoose';
import { CostBearer, DeductionStatus, ExpenseCategory, IExpenseDocument } from './expense.types';

const expenseSchema = new Schema<IExpenseDocument>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    unit: {
      type: Schema.Types.ObjectId,
      ref: 'Unit',
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: Object.values(ExpenseCategory),
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    // kobo
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    bearer: {
      type: String,
      enum: Object.values(CostBearer),
      required: true,
    },
    serviceRequest: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceRequest',
    },
    vendor: {
      type: Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    date: {
      type: Date,
      required: true,
    },
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    deductionStatus: {
      type: String,
      enum: Object.values(DeductionStatus),
      default: DeductionStatus.NOT_APPLICABLE,
    },
    payout: {
      type: Schema.Types.ObjectId,
      ref: 'Payout',
    },
  },
  { timestamps: true },
);

const Expense = mongoose.model<IExpenseDocument>('Expense', expenseSchema);

export default Expense;
