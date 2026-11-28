import { Document, Types } from 'mongoose';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export interface IResidentialAddress {
  country: string;
  state: string;
  lga: string;
}

export interface IEmergencyContact {
  firstName: string;
  lastName: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface IGuarantor {
  firstName: string;
  lastName: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface ITenantProfile {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: Gender;
  nationality: string;
  email: string;
  phone: string;
  residentialAddress: IResidentialAddress;
  emergencyContact: IEmergencyContact;
  guarantor?: IGuarantor;
}

export interface ITenant extends ITenantProfile {
  property: Types.ObjectId;
  unit: Types.ObjectId;
  leaseStartDate: Date;
  leaseEndDate: Date;
  moveInDate: Date;
  owner: Types.ObjectId;
  user?: Types.ObjectId;
}

export interface ITenantDocument extends ITenant, Document {}
