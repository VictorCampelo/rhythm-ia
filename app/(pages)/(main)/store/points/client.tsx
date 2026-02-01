'use client';

import { useStripeCheckout } from '@/hooks/use-stripe-checkout';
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
  const { createCheckoutSession, isLoading: stripeLoading } =
    useStripeCheckout();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [currentPurchasing, setCurrentPurchasing] = useState<string | null>(
    null
  );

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

    setCurrentPurchasing(package_.id);

    try {
      await createCheckoutSession({
        type: 'points',
        amount: package_.price,
        packageId: package_.id,
      });
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setCurrentPurchasing(null);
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
          stripeLoading={currentPurchasing}
          purchasePoints={purchasePoints}
        />
      </div>
    </div>
  );
}
