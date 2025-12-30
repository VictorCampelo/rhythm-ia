'use client';

import { getStripe } from '@/lib/utils/stripe';
import { useIntl } from '@/providers/IntlProvider';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ContentNavigation } from './components/ContentNavigation';
import { LoadingPoints } from './components/LoadingPoints';
import { PointBuyListCard } from './components/PointBuyListCard';
import { UserNotFound } from './components/UserNotFound';
import { UserPointDetailsCard } from './components/UserPointDetailsCard';
import { PointsPackage, UserPoints } from './components/UserPoints';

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
        const { success, data } = await response.json();
        if (success && data) {
          setUserPoints(data);
        }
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
      toast.error('Error processing purchase');
    } finally {
      setStripeLoading(null);
    }
  };

  if (loading) {
    return <LoadingPoints />;
  }

  if (!session?.user) {
    return <UserNotFound t={t} />;
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
      <div className='mb-6 sm:mb-8'>
        <ContentNavigation t={t} />

        <UserPointDetailsCard t={t} points={userPoints.points} />

        <PointBuyListCard
          t={t}
          stripeLoading={stripeLoading}
          purchasePoints={purchasePoints}
        ></PointBuyListCard>
      </div>
    </div>
  );
}
