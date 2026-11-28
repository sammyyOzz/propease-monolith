import crypto from 'crypto';
import { config } from '../config/config';
import ApiError from '../utils/api-error';
import logger from '../utils/logger';

export interface IPaystackTransaction {
  status: 'success' | 'failed' | 'abandoned' | 'reversed' | 'pending' | string;
  reference: string;
  /** kobo */
  amount: number;
  currency: string;
  channel?: string;
  paid_at?: string;
  customer?: { email: string };
}

class PaystackService {
  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!config.paystack.secretKey) {
      throw ApiError.internal('Online payments are not configured');
    }

    const response = await fetch(`${config.paystack.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${config.paystack.secretKey}`,
        'Content-Type': 'application/json',
      },
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok || !body.status) {
      logger.error(`Paystack ${path} failed`, { status: response.status, message: body.message });
      throw new ApiError(502, body.message || 'Payment provider error');
    }

    return body.data as T;
  }

  /** Start a checkout. Returns the URL to send the payer to. */
  async initializeTransaction(params: {
    email: string;
    amount: number;
    reference: string;
    metadata?: Record<string, unknown>;
  }) {
    return this.request<{ authorization_url: string; reference: string }>(
      '/transaction/initialize',
      {
        method: 'POST',
        body: JSON.stringify({
          ...params,
          currency: 'NGN',
          callback_url: config.paystack.callbackUrl,
        }),
      },
    );
  }

  async verifyTransaction(reference: string) {
    return this.request<IPaystackTransaction>(
      `/transaction/verify/${encodeURIComponent(reference)}`,
    );
  }

  /** Paystack signs webhooks with HMAC-SHA512 of the raw body using the secret key. */
  isValidWebhookSignature(rawBody: Buffer | undefined, signature: string | undefined): boolean {
    if (!rawBody || !signature || !config.paystack.secretKey) return false;

    const expected = crypto
      .createHmac('sha512', config.paystack.secretKey)
      .update(rawBody)
      .digest('hex');

    return (
      expected.length === signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
    );
  }
}

export const paystackService = new PaystackService();
export default paystackService;
