'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  Crown,
  CreditCard,
  ArrowLeft,
  CheckCircle,
  Star,
  Sparkles,
  Zap,
  Music,
  Upload,
  Mic,
  Target,
  BarChart3,
  Palette,
  Rocket,
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { getStripe } from '@/lib/stripe';
import { useIntl } from '@/providers/IntlProvider';

interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  interval: 'monthly' | 'yearly';
  popular?: boolean;
  bestValue?: boolean;
  features: {
    name: string;
    description: string;
    icon: React.ReactNode;
  }[];
  benefits: string[];
}

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'premium_monthly',
    name: 'premiumMonthly',
    description: 'premiumMonthly',
    price: 2990,
    interval: 'monthly',
    features: [
      {
        name: 'Premium Songs',
        description: 'Access to exclusive music library',
        icon: <Music className='w-5 h-5' />,
      },
      {
        name: 'Studio Access',
        description: 'Create and submit your own music',
        icon: <Mic className='w-5 h-5' />,
      },
      {
        name: 'Advanced Stats',
        description: 'Detailed analytics and tracking',
        icon: <BarChart3 className='w-5 h-5' />,
      },
      {
        name: 'Practice Mode',
        description: 'Practice without affecting scores',
        icon: <Target className='w-5 h-5' />,
      },
      {
        name: 'Custom Themes',
        description: 'Exclusive visual customization',
        icon: <Palette className='w-5 h-5' />,
      },
      {
        name: 'Early Access',
        description: 'Play new songs first',
        icon: <Rocket className='w-5 h-5' />,
      },
    ],
    benefits: [
      'Unlock all premium features',
      'Access to exclusive content',
      'Priority support',
      'Monthly billing',
    ],
  },
  {
    id: 'premium_yearly',
    name: 'premiumYearly',
    description: 'premiumYearly',
    price: 23920,
    originalPrice: 29900,
    discount: 20,
    interval: 'yearly',
    popular: true,
    features: [
      {
        name: 'Premium Songs',
        description: 'Access to exclusive music library',
        icon: <Music className='w-5 h-5' />,
      },
      {
        name: 'Studio Access',
        description: 'Create and submit your own music',
        icon: <Mic className='w-5 h-5' />,
      },
      {
        name: 'Advanced Stats',
        description: 'Detailed analytics and tracking',
        icon: <BarChart3 className='w-5 h-5' />,
      },
      {
        name: 'Practice Mode',
        description: 'Practice without affecting scores',
        icon: <Target className='w-5 h-5' />,
      },
      {
        name: 'Custom Themes',
        description: 'Exclusive visual customization',
        icon: <Palette className='w-5 h-5' />,
      },
      {
        name: 'Early Access',
        description: 'Play new songs first',
        icon: <Rocket className='w-5 h-5' />,
      },
    ],
    benefits: [
      'Unlock all premium features',
      'Access to exclusive content',
      'Priority support',
      '20% discount',
      'Annual billing',
    ],
  },
  {
    id: 'premium_plus_monthly',
    name: 'premiumPlusMonthly',
    description: 'premiumPlusMonthly',
    price: 4990,
    interval: 'monthly',
    features: [
      {
        name: 'Premium Songs',
        description: 'Access to exclusive music library',
        icon: <Music className='w-5 h-5' />,
      },
      {
        name: 'Studio Access',
        description: 'Create and submit your own music',
        icon: <Mic className='w-5 h-5' />,
      },
      {
        name: 'Advanced Stats',
        description: 'Detailed analytics and tracking',
        icon: <BarChart3 className='w-5 h-5' />,
      },
      {
        name: 'Practice Mode',
        description: 'Practice without affecting scores',
        icon: <Target className='w-5 h-5' />,
      },
      {
        name: 'Custom Themes',
        description: 'Exclusive visual customization',
        icon: <Palette className='w-5 h-5' />,
      },
      {
        name: 'Early Access',
        description: 'Play new songs first',
        icon: <Rocket className='w-5 h-5' />,
      },
      {
        name: 'Music Upload',
        description: 'Upload 20 tracks per month',
        icon: <Upload className='w-5 h-5' />,
      },
      {
        name: 'Creator Tools',
        description: 'Advanced creation features',
        icon: <Sparkles className='w-5 h-5' />,
      },
    ],
    benefits: [
      'Everything in Premium',
      'Creator tools access',
      'Music upload (20/month)',
      'Advanced analytics',
      'Monthly billing',
    ],
  },
  {
    id: 'premium_plus_yearly',
    name: 'premiumPlusYearly',
    description: 'premiumPlusYearly',
    price: 37420,
    originalPrice: 49900,
    discount: 25,
    interval: 'yearly',
    bestValue: true,
    features: [
      {
        name: 'Premium Songs',
        description: 'Access to exclusive music library',
        icon: <Music className='w-5 h-5' />,
      },
      {
        name: 'Studio Access',
        description: 'Create and submit your own music',
        icon: <Mic className='w-5 h-5' />,
      },
      {
        name: 'Advanced Stats',
        description: 'Detailed analytics and tracking',
        icon: <BarChart3 className='w-5 h-5' />,
      },
      {
        name: 'Practice Mode',
        description: 'Practice without affecting scores',
        icon: <Target className='w-5 h-5' />,
      },
      {
        name: 'Custom Themes',
        description: 'Exclusive visual customization',
        icon: <Palette className='w-5 h-5' />,
      },
      {
        name: 'Early Access',
        description: 'Play new songs first',
        icon: <Rocket className='w-5 h-5' />,
      },
      {
        name: 'Music Upload',
        description: 'Upload 20 tracks per month',
        icon: <Upload className='w-5 h-5' />,
      },
      {
        name: 'Creator Tools',
        description: 'Advanced creation features',
        icon: <Sparkles className='w-5 h-5' />,
      },
    ],
    benefits: [
      'Everything in Premium',
      'Creator tools access',
      'Music upload (20/month)',
      'Advanced analytics',
      '25% discount',
      'Annual billing',
    ],
  },
];

export function SubscriptionClient() {
  const { t } = useIntl();
  const { data: session } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [stripeLoading, setStripeLoading] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints();
    }
  }, [session]);

  const fetchUserPoints = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const data = await response.json();
        setUserPoints(data);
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
        }),
      });

      if (response.ok) {
        const { sessionId } = await response.json();
        const stripe = await getStripe();

        if (stripe) {
          const { error } = await stripe.redirectToCheckout({ sessionId });
          if (error) {
            toast.error(error.message);
          }
        }
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Error creating checkout session');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error processing subscription');
    } finally {
      setStripeLoading(null);
    }
  };

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>
            {t('subscription.title', 'subscription')}
          </h1>
          <p className='text-muted-foreground'>
            {t('subscription.loginRequired', 'subscription')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-7xl'>
      <div className='mb-6 sm:mb-8'>
        <div className='flex items-center gap-4 mb-6'>
          <Link
            href='/store'
            className='p-2 hover:bg-muted/50 rounded-lg transition-colors'
          >
            <ArrowLeft className='w-5 h-5' />
          </Link>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold'>
              {t('subscription.title', 'subscription')}
            </h1>
            <p className='text-sm sm:text-base text-muted-foreground'>
              Choose the perfect plan for your rhythm gaming experience
            </p>
          </div>
        </div>

        {userPoints.hasActiveSubscription && (
          <Card className='mb-6 border-green-500/30 bg-green-500/5'>
            <CardContent className='p-4 sm:p-6'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                <div className='flex items-center space-x-3'>
                  <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center'>
                    <Crown className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                  </div>
                  <div>
                    <h3 className='text-base sm:text-lg font-bold text-green-400'>
                      {userPoints.subscriptionType?.includes('plus')
                        ? t('subscription.premiumPlusActive', 'subscription')
                        : t('subscription.premiumActive', 'subscription')}
                    </h3>
                    <p className='text-xs sm:text-sm text-muted-foreground'>
                      {userPoints.subscriptionType?.includes('yearly')
                        ? t('subscription.annualPlan', 'subscription')
                        : t('subscription.monthlyPlan', 'subscription')}
                    </p>
                  </div>
                </div>
                <div className='text-left sm:text-right'>
                  <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                    <CheckCircle className='w-3 h-3 mr-1' />
                    {t('subscription.allFeaturesUnlocked', 'subscription')}
                  </Badge>
                  <p className='text-xs text-muted-foreground mt-1'>
                    {t('subscription.enjoyUnlimitedAccess', 'subscription')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8'>
          {subscriptionPlans.map(plan => (
            <Card
              key={plan.id}
              className={`relative overflow-hidden ${plan.popular ? 'ring-2 ring-yellow-500/50' : ''} ${plan.bestValue ? 'ring-2 ring-green-500/50' : ''}`}
            >
              {plan.popular && (
                <div className='absolute top-4 right-4'>
                  <Badge className='bg-yellow-500/20 text-yellow-400 border-yellow-500/30'>
                    <Star className='w-3 h-3 mr-1' />
                    Popular
                  </Badge>
                </div>
              )}
              {plan.bestValue && (
                <div className='absolute top-4 right-4'>
                  <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                    <Zap className='w-3 h-3 mr-1' />
                    Best Value
                  </Badge>
                </div>
              )}

              <CardHeader className='pb-4'>
                <div className='text-center'>
                  <div className='w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                    <Crown className='w-8 h-8 text-white' />
                  </div>
                  <CardTitle className='text-xl sm:text-2xl'>
                    {t(`subscription.plans.${plan.name}.name`, 'subscription')}
                  </CardTitle>
                  <p className='text-sm text-muted-foreground mt-1'>
                    {t(
                      `subscription.plans.${plan.name}.description`,
                      'subscription'
                    )}
                  </p>
                </div>
              </CardHeader>

              <CardContent className='pt-0'>
                <div className='text-center mb-6'>
                  <div className='flex items-center justify-center gap-2 mb-2'>
                    <span className='text-2xl sm:text-3xl font-bold text-purple-400'>
                      R$ {(plan.price / 100).toFixed(2)}
                    </span>
                    {plan.discount && plan.discount > 0 && (
                      <span className='text-sm text-muted-foreground line-through'>
                        R$ {(plan.originalPrice! / 100).toFixed(2)}
                      </span>
                    )}
                  </div>
                  {plan.discount && plan.discount > 0 && (
                    <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                      {t('subscription.badges.save', 'subscription').replace(
                        '{discount}',
                        plan.discount.toString()
                      )}
                    </Badge>
                  )}
                  <p className='text-sm text-muted-foreground mt-1'>
                    per{' '}
                    {plan.interval === 'monthly'
                      ? t('subscription.monthly', 'subscription')
                      : t('subscription.yearly', 'subscription')}
                  </p>
                </div>

                <div className='space-y-3 mb-6'>
                  {plan.features.map((feature, index) => (
                    <div key={index} className='flex items-start gap-3'>
                      <div className='p-1 bg-purple-500/20 rounded text-purple-400 flex-shrink-0 mt-0.5'>
                        {feature.icon}
                      </div>
                      <div>
                        <p className='font-medium text-sm'>{feature.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className='space-y-2 mb-6'>
                  {plan.benefits.map((benefit, index) => (
                    <div key={index} className='flex items-center gap-2'>
                      <CheckCircle className='w-4 h-4 text-green-400 flex-shrink-0' />
                      <span className='text-sm'>{benefit}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => subscribeToPlan(plan)}
                  disabled={
                    stripeLoading === plan.id ||
                    userPoints.hasActiveSubscription ||
                    isLoading
                  }
                  className='w-full'
                  size='lg'
                >
                  {stripeLoading === plan.id ? (
                    t('subscription.buttons.processing', 'subscription')
                  ) : userPoints.hasActiveSubscription ? (
                    t('subscription.alreadySubscribed', 'subscription')
                  ) : isLoading ? (
                    t('subscription.loading', 'subscription')
                  ) : (
                    <>
                      <CreditCard className='w-4 h-4 mr-2' />
                      {t('subscription.buttons.subscribeNow', 'subscription')}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='mt-8 text-center'>
          <p className='text-sm text-muted-foreground mb-4'>
            {t('subscription.needHelp', 'subscription')}
          </p>
          <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
            <Link href='/store'>
              <Button variant='outline'>
                <ArrowLeft className='w-4 h-4 mr-2' />
                {t('subscription.backToStore', 'subscription')}
              </Button>
            </Link>
            <Link href='/store/points'>
              <Button variant='outline'>
                {t('subscription.buyPointsInstead', 'subscription')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
