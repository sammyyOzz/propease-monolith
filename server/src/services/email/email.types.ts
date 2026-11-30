/**
 * Email sending is behind this interface so the provider (Resend today) can
 * be swapped by adding another implementation and setting EMAIL_PROVIDER.
 */
export interface IEmailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailProvider {
  readonly name: string;
  /** Whether the provider has the keys it needs */
  isConfigured(): boolean;
  send(message: IEmailMessage): Promise<void>;
}
