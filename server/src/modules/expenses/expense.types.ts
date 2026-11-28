import { Document, Types } from 'mongoose';

export enum ExpenseCategory {
  MAINTENANCE = 'maintenance',
  FACILITY = 'facility',
  OTHER = 'other',
}

/** Who pays for a cost. The admin picks this when completing a service request. */
export enum CostBearer {
  /** Taken off the landlord's next pending payout for the property */
  LANDLORD = 'landlord',
  /** Billed to the tenant as a one-off charge */
  TENANT = 'tenant',
  PROPEASE = 'propease',
}

export enum DeductionStatus {
  NOT_APPLICABLE = 'not_applicable',
  /** Waiting for a pending payout with enough room */
  PENDING = 'pending',
  DEDUCTED = 'deducted',
}

export interface IExpense {
  property: Types.ObjectId;
  unit?: Types.ObjectId;
  landlord: Types.ObjectId;
  category: ExpenseCategory;
  description: string;
  /** kobo */
  amount: number;
  bearer: CostBearer;
  serviceRequest?: Types.ObjectId;
  vendor?: Types.ObjectId;
  date: Date;
  recordedBy: Types.ObjectId;
  deductionStatus: DeductionStatus;
  payout?: Types.ObjectId;
}

export interface IExpenseDocument extends IExpense, Document {}

export interface IExpenseFilters {
  propertyId?: string;
  bearer?: CostBearer;
}
