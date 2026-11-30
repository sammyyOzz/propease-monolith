import { Types } from 'mongoose';

/** The ObjectId of a reference field, whether or not it has been populated. */
export const idOf = (ref: unknown) => ((ref as { _id?: unknown })?._id ?? ref) as Types.ObjectId;
