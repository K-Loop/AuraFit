import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || '',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Aura Fit Admin',
  databasePath: process.env.DATABASE_PATH || './server/data/aurafit.db',
  paymentProvider: process.env.PAYMENT_PROVIDER || 'razorpay',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  shippingConfigured: process.env.SHIPPING_CONFIGURED === 'true',
  shippingFlatRate: Number(process.env.SHIPPING_FLAT_RATE_INR) || 0,
  freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD_INR) || 0,
};

export function isPaymentConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

if (!env.jwtSecret) {
  throw new Error('FATAL: JWT_SECRET environment variable is required.');
}
