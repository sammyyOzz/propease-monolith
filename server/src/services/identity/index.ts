import { config } from '../../config/config';
import { DojahProvider } from './dojah.provider';
import { IdentityVerificationProvider } from './identity.types';

/** Register providers here; IDENTITY_PROVIDER picks one. */
const providers: Record<string, () => IdentityVerificationProvider> = {
  dojah: () => new DojahProvider(),
};

let instance: IdentityVerificationProvider | null = null;

export const getIdentityProvider = (): IdentityVerificationProvider => {
  if (!instance) {
    const create = providers[config.identity.provider];
    if (!create) {
      throw new Error(`Unknown IDENTITY_PROVIDER "${config.identity.provider}"`);
    }
    instance = create();
  }
  return instance;
};

export * from './identity.types';
