'use client';

import { getStripe } from '@/lib/utils/stripe';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ActiveUserSubscriptionCard } from './components/ActiveUserSubscriptionCard';
import { ContentNavigationCard } from './components/ContentNavigationCard';
import { LoadingPlans } from './components/LoadingPlans';
import { PlansListCards } from './components/PlansListCards';
import { UserNotFound } from './components/UserNotFound';
import { SubscriptionPlan, UserPoints } from './components/UserPoints';

export function SubscriptionClient() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [subscriptionPlans, setSubscriptionPlans] = useState<
    SubscriptionPlan[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [plansLoading, setPlansLoading] = useState(true);
  const [stripeLoading, setStripeLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscriptionPlans();
  }, []);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints();
    }
  }, [session]);

  const fetchSubscriptionPlans = async () => {
    setPlansLoading(true);
    try {
      const response = await fetch('/api/subscription-plans');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setSubscriptionPlans(data.plans);
        }
      }
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      toast.error('Failed to load subscription plans');
    } finally {
      setPlansLoading(false);
    }
  };

  const fetchUserPoints = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          setUserPoints(data);
        }
      }
    } catch (error) {
      console.error('Error fetching user points:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToPlan = async (plan: SubscriptionPlan) => {
    if (!session?.user?.email) {
      toast.error('Please login to subscribe');
      return;
    }

    if (userPoints.hasActiveSubscription) {
      toast.error('You already have an active subscription');
      return;
    }

    setStripeLoading(plan.id);
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'subscription',
          amount: plan.price,
          planId: plan.id,
          stripePriceId: plan.stripePriceId,
          interval: plan.interval,
        }),
      });

      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) {
          const { sessionId } = data;
          const stripe = await getStripe();

          if (stripe) {
            const { error } = await stripe.redirectToCheckout({ sessionId });
            if (error) {
              toast.error(error.message);
            }
          }
        }
      } else {
        const errorData = await response.json();
        toast.error(
          errorData.error?.message ||
            errorData.error ||
            'Error creating checkout session'
        );
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error processing subscription');
    } finally {
      setStripeLoading(null);
    }
  };

  if (!session?.user) {
    return <UserNotFound t={t} />;
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-7xl'>
      <div className='mb-6 sm:mb-8'>
        <ContentNavigationCard t={t} />

        {userPoints.hasActiveSubscription && (
          <ActiveUserSubscriptionCard t={t} userPoints={userPoints} />
        )}

        {plansLoading ? (
          <LoadingPlans t={t} />
        ) : (
          <PlansListCards
            t={t}
            userPoints={userPoints}
            subscriptionPlans={subscriptionPlans}
            isLoading={isLoading}
            stripeLoading={stripeLoading}
            subscribeToPlan={subscribeToPlan}
          />
        )}
      </div>
    </div>
  );
}
