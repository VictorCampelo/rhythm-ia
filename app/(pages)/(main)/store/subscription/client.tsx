'use client';

import { Button } from '@/components/ui/button';
import { getStripe } from '@/lib/utils/stripe';
import { useIntl } from '@/providers/IntlProvider';
import { motion } from 'framer-motion';
import { Check, Crown, Loader2, Sparkles, Star, Zap } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { SubscriptionPlan, UserPoints, iconMap } from './components/UserPoints';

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
    if (session?.user?.email) fetchUserPoints();
  }, [session]);

  const fetchSubscriptionPlans = async () => {
    setPlansLoading(true);
    try {
      const response = await fetch('/api/subscription-plans');
      if (response.ok) {
        const { success, data } = await response.json();
        if (success && data) setSubscriptionPlans(data.plans);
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
        if (success && data) setUserPoints(data);
      }
    } catch {
      // quiet fail
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToPlan = async (plan: SubscriptionPlan) => {
    if (!session?.user?.email) return toast.error('Please login to subscribe');
    if (userPoints.hasActiveSubscription)
      return toast.error('You already have an active subscription');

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
        console.log('Checkout session response:', { success, data });
        if (success && data) {
          const stripe = await getStripe();
          console.log('Stripe instance:', stripe);
          if (stripe) {
            console.log(
              'Redirecting to checkout with sessionId:',
              data.sessionId
            );
            const { error } = await stripe.redirectToCheckout({
              sessionId: data.sessionId,
            });
            if (error) {
              console.error('Stripe redirect error:', error);
              toast.error(error.message);
            }
          } else {
            console.error('Stripe instance is null');
            toast.error('Failed to initialize Stripe');
          }
        }
      } else {
        const errorData = await response.json();
        console.error('Checkout session error:', errorData);
        toast.error('Error creating checkout session');
      }
    } catch {
      toast.error('Error processing subscription');
    } finally {
      setStripeLoading(null);
    }
  };

  if (plansLoading || isLoading) {
    return (
      <div className='flex h-[50vh] w-full items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-primary' />
      </div>
    );
  }

  return (
    <div className='relative min-h-screen w-full overflow-hidden p-4 md:p-8'>
      {/* Background Ambience */}
      <div className='absolute inset-0 pointer-events-none'>
        <div className='absolute -left-[10%] -top-[10%] h-[50vw] w-[50vw] rounded-full bg-primary/10 blur-[100px] animate-pulse-slow'></div>
        <div className='absolute -right-[10%] top-[40%] h-[40vw] w-[40vw] rounded-full bg-accent/10 blur-[100px] animate-pulse-slow animation-delay-2000'></div>
      </div>

      <div className='relative z-10 mx-auto max-w-[1800px] space-y-12'>
        <div className='text-center space-y-4'>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-primary backdrop-blur-md'
          >
            <Crown className='mr-2 h-4 w-4' />
            <span className='font-medium'>{t('subtitle', 'subscription')}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className='text-4xl font-bold tracking-tight md:text-6xl'
          >
            {t('title', 'subscription')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='mx-auto max-w-2xl text-lg text-muted-foreground'
          >
            {t('enjoyUnlimitedAccess', 'subscription')}
          </motion.p>
        </div>

        <div className='grid gap-8 md:grid-cols-2 lg:grid-cols-4'>
          {subscriptionPlans.map((plan, index) => {
            const isPopular =
              plan.name.toLowerCase().includes('annual') ||
              plan.name.toLowerCase().includes('plus');
            // const isCurrent = userPoints.subscriptionType === plan.id; // Correct check if we had subscriptionType mapped correctly
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * (index + 1) }}
                className={`group relative flex flex-col rounded-3xl border p-8 backdrop-blur-xl transition-all hover:-translate-y-2
                  ${
                    isPopular
                      ? 'bg-gradient-to-b from-primary/10 to-background border-primary/50 shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)]'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
              >
                {isPopular && (
                  <div className='absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-accent px-4 py-1 text-xs font-bold text-white shadow-lg'>
                    {t('badges.popular', 'subscription')}
                  </div>
                )}

                <div className='mb-6 space-y-2'>
                  <div className='flex items-center justify-between'>
                    <h3 className='text-xl font-bold uppercase tracking-wide'>
                      {t(`plans.${plan.id}.name`, 'subscription')}
                    </h3>
                    {isPopular ? (
                      <Crown className='h-6 w-6 text-accent' />
                    ) : (
                      <Star className='h-6 w-6 text-muted-foreground' />
                    )}
                  </div>
                  <div className='flex items-baseline gap-1'>
                    <span className='text-4xl font-bold'>
                      R$ {plan.price / 100}
                    </span>
                    <span className='text-muted-foreground'>
                      /
                      {t(
                        plan.interval === 'yearly' ? 'yearly' : 'monthly',
                        'subscription'
                      )}
                    </span>
                  </div>
                </div>

                <div className='mb-8 flex-1 space-y-4'>
                  {plan.features?.map((feature, i) => {
                    // Try to generate a key from the English name (e.g. "Premium Songs" -> "premiumSongs")
                    // The seed has names like 'Premium Songs', 'Studio Access'
                    // We can map these or assume the key is the camelCase version.
                    // For now, let's use a helper or simple conversion if possible, or fallback.
                    const featureKey = feature.name
                      .replace(/\s+/g, '')
                      .replace(/^\w/, c => c.toLowerCase());
                    return (
                      <div key={i} className='flex items-start gap-3'>
                        <div
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${isPopular ? 'bg-primary/20 text-primary' : 'bg-white/10 text-muted-foreground'}`}
                        >
                          {iconMap[feature.icon] || (
                            <Check className='h-3 w-3' />
                          )}
                        </div>
                        <div className='flex flex-col'>
                          <span className='text-sm font-semibold text-gray-200'>
                            {t(`features.${featureKey}.name`, 'subscription')}
                          </span>
                          <span className='text-xs text-gray-400'>
                            {t(
                              `features.${featureKey}.description`,
                              'subscription'
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button
                  onClick={() => subscribeToPlan(plan)}
                  disabled={!!stripeLoading}
                  className={`h-12 w-full rounded-xl text-lg font-bold transition-all
                    ${
                      isPopular
                        ? 'bg-gradient-to-r from-primary to-accent hover:shadow-[0_0_20px_rgba(168,85,247,0.5)] text-white'
                        : 'bg-white text-black hover:bg-gray-200'
                    }`}
                >
                  {stripeLoading === plan.id ? (
                    <Loader2 className='mr-2 h-5 w-5 animate-spin' />
                  ) : (
                    <>
                      {isPopular && <Sparkles className='mr-2 h-4 w-4' />}
                      {t('buttons.subscribeNow', 'subscription')}
                    </>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>

        {/* Trust/Guarantee Section */}
        <div className='grid gap-6 md:grid-cols-3 text-center'>
          {[
            {
              icon: Zap,
              title: 'trust.instantAccess.title',
              text: 'trust.instantAccess.text',
            },
            {
              icon: Crown,
              title: 'trust.keepProgress.title',
              text: 'trust.keepProgress.text',
            },
            {
              icon: Star,
              title: 'trust.cancelAnytime.title',
              text: 'trust.cancelAnytime.text',
            },
          ].map((item, i) => (
            <div
              key={i}
              className='rounded-2xl bg-white/5 p-6 backdrop-blur-sm'
            >
              <item.icon className='mx-auto mb-4 h-8 w-8 text-muted-foreground' />
              <h4 className='mb-2 font-bold'>
                {t(item.title, 'subscription')}
              </h4>
              <p className='text-sm text-muted-foreground'>
                {t(item.text, 'subscription')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
