import { config } from '../../config/config';
import ApiError from '../../utils/api-error';
import logger from '../../utils/logger';
import {
  IdentityVerificationProvider,
  IIdentityCheckInput,
  IIdentityCheckResult,
  IIdentityFieldCheck,
  summarizeChecks,
} from './identity.types';

/** GET /api/v1/kyc/nin → the person's record; we compare it ourselves. */
interface DojahNinEntity {
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
}

/** GET /api/v1/kyc/bvn (BVN Validate) → Dojah compares the fields we send. */
interface DojahBvnEntity {
  first_name?: { status: boolean; confidence_value?: number };
  last_name?: { status: boolean; confidence_value?: number };
  dob?: { status: boolean };
}

const normalizeName = (value?: string) => (value ?? '').trim().toLowerCase();
const normalizeDate = (value?: string) => (value ?? '').slice(0, 10);

const NOT_FOUND = Symbol('not-found');

/**
 * Dojah (https://docs.dojah.io). Auth: the secret key goes raw in
 * `Authorization` (no "Bearer") plus the `AppId` header.
 */
export class DojahProvider implements IdentityVerificationProvider {
  readonly name = 'dojah';

  async verify(input: IIdentityCheckInput): Promise<IIdentityCheckResult> {
    return input.idType === 'nin' ? this.verifyNin(input) : this.verifyBvn(input);
  }

  private async verifyNin(input: IIdentityCheckInput): Promise<IIdentityCheckResult> {
    const entity = await this.get<DojahNinEntity>('/api/v1/kyc/nin', { nin: input.idNumber });
    if (entity === NOT_FOUND) return { provider: this.name, status: 'not_found', checks: [] };

    const checks: IIdentityFieldCheck[] = [
      {
        field: 'first_name',
        matched: normalizeName(entity.first_name) === normalizeName(input.firstName),
      },
      {
        field: 'last_name',
        matched: normalizeName(entity.last_name) === normalizeName(input.lastName),
      },
    ];
    if (input.dateOfBirth) {
      checks.push({
        field: 'date_of_birth',
        matched: normalizeDate(entity.date_of_birth) === normalizeDate(input.dateOfBirth),
      });
    }

    return summarizeChecks(this.name, checks);
  }

  private async verifyBvn(input: IIdentityCheckInput): Promise<IIdentityCheckResult> {
    const entity = await this.get<DojahBvnEntity>('/api/v1/kyc/bvn', {
      bvn: input.idNumber,
      first_name: input.firstName,
      last_name: input.lastName,
      ...(input.dateOfBirth ? { dob: normalizeDate(input.dateOfBirth) } : {}),
    });
    if (entity === NOT_FOUND) return { provider: this.name, status: 'not_found', checks: [] };

    const checks: IIdentityFieldCheck[] = [
      {
        field: 'first_name',
        matched: entity.first_name?.status === true,
        confidence: entity.first_name?.confidence_value,
      },
      {
        field: 'last_name',
        matched: entity.last_name?.status === true,
        confidence: entity.last_name?.confidence_value,
      },
    ];
    // Dojah's docs don't show a dob result, so only count it when one comes back
    if (input.dateOfBirth && entity.dob) {
      checks.push({ field: 'date_of_birth', matched: entity.dob.status === true });
    }

    return summarizeChecks(this.name, checks);
  }

  private async get<T>(path: string, query: Record<string, string>): Promise<T | typeof NOT_FOUND> {
    if (!config.dojah.appId || !config.dojah.secretKey) {
      throw ApiError.internal('Identity checks are not configured');
    }

    const url = `${config.dojah.baseUrl}${path}?${new URLSearchParams(query)}`;
    const response = await fetch(url, {
      headers: { Authorization: config.dojah.secretKey, AppId: config.dojah.appId },
    });
    const body = await response.json().catch(() => ({}));

    if (response.ok && body.entity) {
      return body.entity as T;
    }

    // No record for this NIN/BVN (Dojah uses 404, or 400 "… not found")
    const message = String(body.error ?? body.message ?? '');
    if (response.status === 404 || (response.status === 400 && /not found/i.test(message))) {
      return NOT_FOUND;
    }

    logger.error(`Dojah ${path} failed`, { status: response.status, message });
    throw new ApiError(502, `Identity check failed${message ? `: ${message}` : ''}`);
  }
}
