/**
 * Identity verification is behind this interface so the provider (Dojah today)
 * can be swapped by adding another implementation and setting IDENTITY_PROVIDER.
 */

export const IDENTITY_ID_TYPES = ['nin', 'bvn'] as const;
export type IdentityIdType = (typeof IDENTITY_ID_TYPES)[number];

export interface IIdentityCheckInput {
  idType: IdentityIdType;
  /** The full 11-digit NIN or BVN. Never stored. */
  idNumber: string;
  firstName: string;
  lastName: string;
  /** yyyy-mm-dd */
  dateOfBirth?: string;
}

export type IdentityField = 'first_name' | 'last_name' | 'date_of_birth';

export interface IIdentityFieldCheck {
  field: IdentityField;
  matched: boolean;
  /** 0–100 where the provider reports one */
  confidence?: number;
}

export type IdentityCheckStatus = 'verified' | 'mismatch' | 'not_found';

export interface IIdentityCheckResult {
  provider: string;
  status: IdentityCheckStatus;
  checks: IIdentityFieldCheck[];
}

export interface IdentityVerificationProvider {
  readonly name: string;
  verify(input: IIdentityCheckInput): Promise<IIdentityCheckResult>;
}

/** "verified" only if every compared field matched. */
export const summarizeChecks = (
  provider: string,
  checks: IIdentityFieldCheck[],
): IIdentityCheckResult => ({
  provider,
  status: checks.length > 0 && checks.every((c) => c.matched) ? 'verified' : 'mismatch',
  checks,
});
