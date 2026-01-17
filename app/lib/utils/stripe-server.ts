import Stripe from 'stripe';

// Server-side Stripe instance (only available on server)
// Initialize with a dummy key if not configured to prevent build errors
const stripeKey =
  process.env.STRIPE_SECRET_KEY || 'sk_test_dummy_key_for_build';

export const stripe = new Stripe(stripeKey, {
  apiVersion: '2025-07-30.basil',
});
