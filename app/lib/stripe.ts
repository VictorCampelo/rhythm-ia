// Client-side Stripe instance (only available in browser)
export const getStripe = async () => {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    console.warn('Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY');
    return null;
  }

  const stripe = await import('@stripe/stripe-js');
  return stripe.default.loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  );
};
