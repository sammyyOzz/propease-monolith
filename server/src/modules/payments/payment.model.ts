import mongoose, { Schema } from 'mongoose';
import { IPaymentDocument, PaymentStatus } from './payment.types';

const paymentSchema = new Schema<IPaymentDocument>(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
    },
    invoice: {
      type: Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      index: true,
    },
    installment: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    payer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // kobo
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.INITIALIZED,
    },
    channel: {
      type: String,
    },
    paidAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const Payment = mongoose.model<IPaymentDocument>('Payment', paymentSchema);

export default Payment;
