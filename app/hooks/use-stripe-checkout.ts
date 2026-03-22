'use client';

import { getStripe } from '@/lib/utils/stripe';
import { useIntl } from '@/providers/IntlProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface CheckoutSessionData {
  sessionId: string;
  url?: string;
}

interface UseStripeCheckoutReturn {
  isLoading: boolean;
  createCheckoutSession: (data: any) => Promise<void>;
  handlePaymentResult: () => void;
}

export function useStripeCheckout(): UseStripeCheckoutReturn {
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useIntl();
  const router = useRouter();
  const searchParams = useSearchParams();

  const createCheckoutSession = useCallback(async (data: any) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message ||
            t('checkout.errors.sessionFailed', 'subscription')
        );
      }

      const { success, data: sessionData } = await response.json();

      if (!success || !sessionData?.sessionId) {
        throw new Error(t('checkout.errors.invalidResponse', 'subscription'));
      }

      const { sessionId, url } = sessionData as CheckoutSessionData;

      // Use the URL returned by Stripe directly if available (preferred method)
      if (url) {
        window.location.href = url;
        return;
      }

      // Fallback to Stripe.js redirect method
      const stripe = await getStripe();

      if (stripe) {
        const { error } = await stripe.redirectToCheckout({ sessionId });
        if (error) {
          throw new Error(error.message);
        }
      } else {
        // Final fallback to constructed URL
        window.location.href = `https://checkout.stripe.com/c/pay/${sessionId}`;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(
        error instanceof Error
          ? error.message
          : t('checkout.errors.processingFailed', 'subscription')
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePaymentResult = useCallback(() => {
    const success = searchParams.get('success');
    const canceled = searchParams.get('canceled');
    const type = searchParams.get('type');
    const amount = searchParams.get('amount');
    const plan = searchParams.get('plan');

    if (success === 'true') {
      if (type === 'points' && amount) {
        toast.success(t('checkout.success.points', 'subscription', { amount }));
      } else if (type === 'subscription' && plan) {
        toast.success(t('checkout.success.subscription', 'subscription'));
        // Trigger subscription activation endpoint
        activateSubscription();
      } else {
        toast.success(t('checkout.success.generic', 'subscription'));
      }

      // Clean up URL parameters
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('success');
      newUrl.searchParams.delete('canceled');
      newUrl.searchParams.delete('type');
      newUrl.searchParams.delete('amount');
      newUrl.searchParams.delete('plan');

      router.replace(newUrl.pathname + newUrl.search);
    } else if (canceled === 'true') {
      toast.error(t('checkout.canceled', 'subscription'));

      // Clean up URL parameters
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('success');
      newUrl.searchParams.delete('canceled');

      router.replace(newUrl.pathname + newUrl.search);
    }
  }, [searchParams, router]);

  const activateSubscription = useCallback(async () => {
    try {
      console.log('🔄 Attempting to activate subscription...');
      const response = await fetch('/api/stripe/activate-subscription', {
        method: 'POST',
      });

      if (response.ok) {
        const { success, data } = await response.json();
        if (success) {
          console.log('✅ Subscription activated:', data);
        }
      } else {
        console.log('⚠️ Subscription activation response:', response.status);
      }
    } catch (error) {
      console.error('⚠️ Error activating subscription:', error);
      // Don't show error to user, webhook might still process it
    }
  }, []);

  // Handle payment result on component mount
  useEffect(() => {
    handlePaymentResult();
  }, [handlePaymentResult]);

  return {
    isLoading,
    createCheckoutSession,
    handlePaymentResult,
  };
}
