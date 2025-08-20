# Stripe Integration Setup

This document explains how to set up Stripe integration for the Rhyffy store.

## Environment Variables

Add the following environment variables to your `.env.local` file:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_... # Your Stripe secret key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_... # Your Stripe publishable key
STRIPE_WEBHOOK_SECRET=whsec_... # Your Stripe webhook secret

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000 # Your app URL
NEXTAUTH_SECRET=your-secret-here # Your NextAuth secret
```

## File Structure

The Stripe integration is split into two files to prevent server-side code from being bundled on the client:

- **`app/lib/stripe.ts`**: Client-side Stripe configuration (getStripe function)
- **`app/lib/stripe-server.ts`**: Server-side Stripe configuration (stripe instance)

## Stripe Dashboard Setup

1. **Create a Stripe Account**: Sign up at [stripe.com](https://stripe.com)

2. **Get API Keys**:
   - Go to Developers > API keys
   - Copy your publishable key and secret key

3. **Set Up Webhooks**:
   - Go to Developers > Webhooks
   - Add endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `invoice.payment_succeeded`, `customer.subscription.deleted`
   - Copy the webhook signing secret

## Features Added

### 1. Points Purchase

- **100 Points**: R$ 10,00
- **500 Points**: R$ 45,00 (10% discount from R$ 50,00)
- **1000 Points**: R$ 80,00 (20% discount from R$ 100,00)

### 2. Subscription Plans

- **Premium Monthly**: R$ 29,90/month
- **Premium Yearly**: R$ 239,20/year (20% discount from R$ 299,00)
- **Premium Plus Monthly**: R$ 49,90/month
- **Premium Plus Yearly**: R$ 374,20/year (25% discount from R$ 499,00)

### 3. Store Integration

- New "Buy Points" tab
- New "Subscriptions" tab
- Stripe checkout integration
- Automatic points addition after purchase
- Subscription management

## Testing

1. **Test Mode**: Use Stripe test cards for development
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`

2. **Webhook Testing**: Use Stripe CLI for local testing

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

3. **Environment Check**: Test if your environment variables are loaded:
   ```bash
   curl http://localhost:3000/api/test-env
   ```

## Troubleshooting

### Common Issues

1. **"Neither apiKey nor config.authenticator provided"**
   - Ensure `STRIPE_SECRET_KEY` is set in your `.env.local` file
   - Restart your development server after adding environment variables
   - Check that the environment variable name is exactly `STRIPE_SECRET_KEY`

2. **"Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"**
   - Ensure `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is set
   - The `NEXT_PUBLIC_` prefix is required for client-side access

3. **Webhook Signature Verification Failed**
   - Ensure `STRIPE_WEBHOOK_SECRET` is set correctly
   - Use the webhook signing secret from your Stripe dashboard

### Environment Variable Debugging

If you're having issues with environment variables:

1. **Check the test endpoint**: `/api/test-env`
2. **Verify file location**: `.env.local` should be in your project root
3. **Restart the server**: Environment variables require a server restart
4. **Check for typos**: Ensure exact variable names

## Security Notes

- Never expose `STRIPE_SECRET_KEY` in client-side code
- Always verify webhook signatures
- Use environment variables for sensitive data
- Test thoroughly before going live

## Support

For Stripe-related issues, refer to the [Stripe documentation](https://stripe.com/docs).
