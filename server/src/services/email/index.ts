import { config } from '../../config/config';
import logger from '../../utils/logger';
import { EmailProvider, IEmailMessage } from './email.types';
import { ResendProvider } from './resend.provider';

/** Register providers here; EMAIL_PROVIDER picks one. */
const providers: Record<string, () => EmailProvider> = {
  resend: () => new ResendProvider(),
};

let instance: EmailProvider | null = null;

const getEmailProvider = (): EmailProvider => {
  if (!instance) {
    const create = providers[config.email.provider];
    if (!create) {
      throw new Error(`Unknown EMAIL_PROVIDER "${config.email.provider}"`);
    }
    instance = create();
  }
  return instance;
};

/**
 * Send an email without blocking or failing the caller: notifications are a
 * side effect, so problems are logged, never thrown. Skipped (and logged) when
 * the provider isn't configured.
 */
export const sendEmail = (message: IEmailMessage): void => {
  const provider = getEmailProvider();

  if (!provider.isConfigured()) {
    logger.info(
      `Email skipped (${provider.name} not configured): "${message.subject}" to ${message.to}`,
    );
    return;
  }

  provider
    .send(message)
    .then(() =>
      logger.info(`Email sent via ${provider.name}: "${message.subject}" to ${message.to}`),
    )
    .catch((error) => logger.error(`Email failed: "${message.subject}" to ${message.to}`, error));
};

export * from './email.types';
