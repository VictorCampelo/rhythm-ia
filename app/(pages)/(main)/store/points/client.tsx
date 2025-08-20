'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  Coins,
  CreditCard,
  ArrowLeft,
  CheckCircle,
  Star,
  Zap,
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

interface PointsPackage {
  id: string;
  name: string;
  description: string;
  points: number;
  price: number;
  originalPrice?: number;
  discount?: number;
  popular?: boolean;
  bestValue?: boolean;
  features: string[];
}

const pointsPackages: PointsPackage[] = [
  {
    id: 'points100',
    name: '100 Points',
    description: 'Perfect for getting started',
    points: 100,
    price: 1000,
    features: [
      'Unlock basic premium features',
      'Perfect for new players',
      'Instant delivery',
    ],
  },
  {
    id: 'points500',
    name: '500 Points',
    description: 'Great value for regular players',
    points: 500,
    price: 4500,
    originalPrice: 5000,
    discount: 10,
    popular: true,
    features: [
      'Unlock most premium features',
      '10% discount',
      'Best seller choice',
      'Instant delivery',
    ],
  },
  {
    id: 'points1000',
    name: '1000 Points',
    description: 'Best value for power users',
    points: 1000,
    price: 8000,
    originalPrice: 10000,
    discount: 20,
    bestValue: true,
    features: [
      'Unlock all premium features',
      '20% discount',
      'Best value per point',
      'Instant delivery',
    ],
  },
  {
    id: 'points2000',
    name: '2000 Points',
    description: 'Ultimate package for creators',
    points: 2000,
    price: 15000,
    originalPrice: 20000,
    discount: 25,
    features: [
      'Unlock everything',
      '25% discount',
      'Creator tools access',
      'Priority support',
      'Instant delivery',
    ],
  },
];

export function PointsClient() {
  const { t } = useIntl();
  const { data: session, status } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [stripeLoading, setStripeLoading] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [session, status]);

  const fetchUserPoints = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const data = await response.json();
        setUserPoints(data);
      }
    } catch (error) {
      console.error('Error fetching user points:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchasePoints = async (package_: PointsPackage) => {
    if (!session?.user?.email) {
      toast.error('Please login to purchase points');
      return;
    }

    setStripeLoading(package_.id);
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'points',
          amount: package_.price,
          packageId: package_.id,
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
      toast.error('Error processing purchase');
    } finally {
      setStripeLoading(null);
    }
  };

  if (loading) {
    return (
      <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
        <div className='mb-6 sm:mb-8'>
          <div className='flex items-center gap-4 mb-6'>
            <div className='p-2 bg-muted/50 rounded-lg animate-pulse'>
              <div className='w-5 h-5 bg-muted rounded'></div>
            </div>
            <div>
              <div className='h-8 w-32 bg-muted/50 rounded animate-pulse mb-2'></div>
              <div className='h-4 w-64 bg-muted/50 rounded animate-pulse'></div>
            </div>
          </div>

          <Card className='mb-6'>
            <CardContent className='p-4 sm:p-6'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                <div className='flex items-center space-x-3'>
                  <div className='w-6 h-6 sm:w-8 sm:h-8 bg-muted/50 rounded animate-pulse'></div>
                  <div>
                    <div className='h-6 w-16 bg-muted/50 rounded animate-pulse mb-1'></div>
                    <div className='h-4 w-24 bg-muted/50 rounded animate-pulse'></div>
                  </div>
                </div>
                <div className='text-left sm:text-right'>
                  <div className='h-4 w-48 bg-muted/50 rounded animate-pulse mb-2'></div>
                  <div className='h-3 w-40 bg-muted/50 rounded animate-pulse'></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6'>
            {[...Array(4)].map((_, index) => (
              <Card key={index} className='relative overflow-hidden'>
                <CardHeader className='pb-3'>
                  <div className='text-center'>
                    <div className='w-16 h-16 mx-auto mb-3 bg-muted/50 rounded-full animate-pulse'></div>
                    <div className='h-6 w-24 bg-muted/50 rounded animate-pulse mx-auto mb-2'></div>
                    <div className='h-4 w-32 bg-muted/50 rounded animate-pulse mx-auto'></div>
                  </div>
                </CardHeader>
                <CardContent className='pt-0'>
                  <div className='text-center mb-4'>
                    <div className='h-8 w-20 bg-muted/50 rounded animate-pulse mx-auto mb-2'></div>
                    <div className='h-4 w-16 bg-muted/50 rounded animate-pulse mx-auto'></div>
                  </div>
                  <div className='space-y-2 mb-6'>
                    {[...Array(3)].map((_, featureIndex) => (
                      <div
                        key={featureIndex}
                        className='flex items-center gap-2'
                      >
                        <div className='w-4 h-4 bg-muted/50 rounded animate-pulse'></div>
                        <div className='h-4 flex-1 bg-muted/50 rounded animate-pulse'></div>
                      </div>
                    ))}
                  </div>
                  <div className='h-10 w-full bg-muted/50 rounded animate-pulse'></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>
            {t('points.title', 'points')}
          </h1>
          <p className='text-muted-foreground'>
            {t('points.loginRequired', 'points')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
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
              {t('points.title', 'points')}
            </h1>
            <p className='text-sm sm:text-base text-muted-foreground'>
              {t('points.usePointsDescription', 'points')}
            </p>
          </div>
        </div>

        <Card className='mb-6'>
          <CardContent className='p-4 sm:p-6'>
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
              <div className='flex items-center space-x-3'>
                <Coins className='w-6 h-6 sm:w-8 sm:h-8 text-yellow-400' />
                <div>
                  <h3 className='text-lg sm:text-xl font-bold text-yellow-400'>
                    {userPoints.points}
                  </h3>
                  <p className='text-xs sm:text-sm text-muted-foreground'>
                    {t('points.yourCurrentPoints', 'points')}
                  </p>
                </div>
              </div>
              <div className='text-left sm:text-right'>
                <p className='text-xs sm:text-sm text-muted-foreground mb-2'>
                  {t('points.usePointsDescription', 'points')}
                </p>
                <p className='text-xs text-muted-foreground'>
                  {t('points.earnPointsDescription', 'points')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6'>
          {pointsPackages.map(package_ => (
            <Card
              key={package_.id}
              className={`relative overflow-hidden ${package_.popular ? 'ring-2 ring-yellow-500/50' : ''} ${package_.bestValue ? 'ring-2 ring-green-500/50' : ''}`}
            >
              {package_.popular && (
                <div className='absolute top-4 right-4'>
                  <Badge className='bg-yellow-500/20 text-yellow-400 border-yellow-500/30'>
                    <Star className='w-3 h-3 mr-1' />
                    {t('points.badges.popular', 'points')}
                  </Badge>
                </div>
              )}
              {package_.bestValue && (
                <div className='absolute top-4 right-4'>
                  <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                    <Zap className='w-3 h-3 mr-1' />
                    {t('points.badges.bestValue', 'points')}
                  </Badge>
                </div>
              )}

              <CardHeader className='pb-3'>
                <div className='text-center'>
                  <div className='w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center'>
                    <Coins className='w-8 h-8 text-white' />
                  </div>
                  <CardTitle className='text-xl sm:text-2xl'>
                    {t(`points.packages.${package_.id}.name`, 'points')}
                  </CardTitle>
                  <p className='text-sm text-muted-foreground mt-1'>
                    {t(`points.packages.${package_.id}.description`, 'points')}
                  </p>
                </div>
              </CardHeader>

              <CardContent className='pt-0'>
                <div className='text-center mb-4'>
                  <div className='flex items-center justify-center gap-2 mb-2'>
                    <span className='text-2xl sm:text-3xl font-bold text-yellow-400'>
                      R$ {(package_.price / 100).toFixed(2)}
                    </span>
                    {package_.discount && package_.discount > 0 && (
                      <span className='text-sm text-muted-foreground line-through'>
                        R$ {(package_.originalPrice! / 100).toFixed(2)}
                      </span>
                    )}
                  </div>
                  {package_.discount && package_.discount > 0 && (
                    <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                      {t('points.badges.save', 'points').replace(
                        '{discount}',
                        package_.discount.toString()
                      )}
                    </Badge>
                  )}
                  <p className='text-sm text-muted-foreground mt-1'>
                    {package_.points} points
                  </p>
                </div>

                <div className='space-y-2 mb-6'>
                  {package_.features.map((feature, index) => (
                    <div key={index} className='flex items-center gap-2'>
                      <CheckCircle className='w-4 h-4 text-green-400 flex-shrink-0' />
                      <span className='text-sm'>{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => purchasePoints(package_)}
                  disabled={stripeLoading === package_.id}
                  className='w-full'
                  size='lg'
                >
                  {stripeLoading === package_.id ? (
                    t('points.buttons.processing', 'points')
                  ) : (
                    <>
                      <CreditCard className='w-4 h-4 mr-2' />
                      {t('points.buttons.buyNow', 'points')}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='mt-8 text-center'>
          <p className='text-sm text-muted-foreground mb-4'>
            {t('points.needHelp', 'points')}
          </p>
          <div className='flex flex-col sm:flex-row items-center justify-center gap-4'>
            <Link href='/store'>
              <Button variant='outline'>
                <ArrowLeft className='w-4 h-4 mr-2' />
                {t('points.backToStore', 'points')}
              </Button>
            </Link>
            <Link href='/store/subscription'>
              <Button variant='outline'>
                {t('points.viewSubscriptions', 'points')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
