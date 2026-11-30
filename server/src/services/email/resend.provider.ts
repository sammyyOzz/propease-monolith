import { config } from '../../config/config';
import { EmailProvider, IEmailMessage } from './email.types';

/** Resend (https://resend.com/docs/api-reference/emails/send-email). */
export class ResendProvider implements EmailProvider {
  readonly name = 'resend';

  isConfigured() {
    return Boolean(config.resend.apiKey && config.email.from);
  }

  async send({ to, subject, text, html }: IEmailMessage) {
    const response = await fetch(`${config.resend.baseUrl}/emails`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resend.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: config.email.from, to: [to], subject, text, html }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(`Resend ${response.status}: ${body.message ?? body.name ?? 'send failed'}`);
    }
  }
}
