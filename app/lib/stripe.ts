// Client-side Stripe instance (only available in browser)
export const getStripe = () => {
  if (typeof window === 'undefined') {
    return null
  }
  
  if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    console.warn('Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY')
    return null
  }
  
  return new (require('@stripe/stripe-js')).loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  )
}
