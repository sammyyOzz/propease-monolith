import dotenv from 'dotenv';
import path from 'path';

dotenv.config({
  path: path.join(__dirname, '../../.env'),
});

export const env = process.env.NODE_ENV || 'development';
export const port = process.env.PORT || '5000';
export const host = process.env.HOST || 'localhost';

export const config = {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
  },
  mongodb: {
    url: process.env.MONGODB_URL || '',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    accessExpiration: process.env.JWT_ACCESS_EXPIRATION || '30m',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  paystack: {
    secretKey: process.env.PAYSTACK_SECRET_KEY || '',
    baseUrl: 'https://api.paystack.co',
    /** Client page Paystack redirects to after checkout */
    callbackUrl: process.env.PAYSTACK_CALLBACK_URL || 'http://localhost:3000/payments/callback',
  },
  payments: {
    installmentInterestPercent: parseFloat(process.env.INSTALLMENT_INTEREST_PERCENT || '0'),
  },
  identity: {
    /** Which identity-verification provider to use (see services/identity) */
    provider: process.env.IDENTITY_PROVIDER || 'dojah',
  },
  email: {
    /** Which email provider to use (see services/email) */
    provider: process.env.EMAIL_PROVIDER || 'resend',
    /** e.g. "PropEase <notifications@yourdomain.com>" (must be a verified domain) */
    from: process.env.EMAIL_FROM || '',
    /** Where "new message from a user" emails for the PropEase team go */
    adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY || '',
    baseUrl: process.env.RESEND_BASE_URL || 'https://api.resend.com',
  },
  /** The web app's address, used for links in emails */
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  dojah: {
    appId: process.env.DOJAH_APP_ID || '',
    secretKey: process.env.DOJAH_SECRET_KEY || '',
    /** https://sandbox.dojah.io for testing, https://api.dojah.io for live checks */
    baseUrl: process.env.DOJAH_BASE_URL || 'https://sandbox.dojah.io',
  },
} as const;

if (!config.jwt.secret) {
  throw new Error('JWT_SECRET must be defined in environment variables');
}

if (!config.mongodb.url) {
  throw new Error('MONGODB_URL must be defined in environment variables');
}
