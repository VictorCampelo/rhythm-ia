'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ACCESS_LEVELS,
  ACCESS_MESSAGES,
  FEATURE_ACCESS,
} from '@/constants/access-control';
import { useUserData } from '@/contexts/UserDataContext';
import { useAccessControl } from '@/hooks/use-access-control';
import { useIntl } from '@/providers/IntlProvider';
import { Crown, ExternalLink, Lock, Star } from 'lucide-react';
import Link from 'next/link';
import { ReactNode } from 'react';

interface AccessGateProps {
  feature: keyof typeof FEATURE_ACCESS;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradeButton?: boolean;
  className?: string;
}

export function AccessGate({
  feature,
  children,
  fallback,
  showUpgradeButton = true,
  className = '',
}: AccessGateProps) {
  const { canAccess, getUpgradeMessage, getUserAccessLevel, loading } =
    useAccessControl();
  const { isAuthenticated } = useUserData();
  const { t } = useIntl();

  const requiredLevel = FEATURE_ACCESS[feature];

  if (requiredLevel === ACCESS_LEVELS.FREE) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className='h-32 bg-muted/50 rounded-lg'></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthModal type='login' />;
  }

  if (canAccess(feature)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const userLevel = getUserAccessLevel();
  const accessMessage = ACCESS_MESSAGES[requiredLevel];

  const getUpgradeButton = () => {
    if (!showUpgradeButton) return null;

    if (
      requiredLevel === ACCESS_LEVELS.PREMIUM &&
      userLevel === ACCESS_LEVELS.FREE
    ) {
      return (
        <Link href='/store'>
          <Button className='bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white'>
            <Star className='w-4 h-4 mr-2' />
            {t('accessGate.subscribePremium', 'premium')}
          </Button>
        </Link>
      );
    }

    if (requiredLevel === ACCESS_LEVELS.PREMIUM_PLUS) {
      if (userLevel === ACCESS_LEVELS.FREE) {
        return (
          <Link href='/store'>
            <Button className='bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'>
              <Crown className='w-4 h-4 mr-2' />
              {t('accessGate.subscribePremiumPlus', 'premium')}
            </Button>
          </Link>
        );
      }
      if (userLevel === ACCESS_LEVELS.PREMIUM) {
        return (
          <Link href='/store'>
            <Button className='bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'>
              <Crown className='w-4 h-4 mr-2' />
              {t('accessGate.upgrade', 'premium')}
            </Button>
          </Link>
        );
      }
    }

    return (
      <Link href='/store'>
        <Button variant='outline'>
          <ExternalLink className='w-4 h-4 mr-2' />
          {t('accessGate.viewPlans', 'premium')}
        </Button>
      </Link>
    );
  };

  return (
    <Card className={`border-dashed border-2 ${className}`}>
      <CardHeader className='text-center pb-4'>
        <div className='mx-auto w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4'>
          {requiredLevel === ACCESS_LEVELS.PREMIUM ? (
            <Star className='w-8 h-8 text-yellow-500' />
          ) : (
            <Crown className='w-8 h-8 text-purple-500' />
          )}
        </div>
        <CardTitle className='text-lg'>{accessMessage.title}</CardTitle>
        <p className='text-sm text-muted-foreground'>
          {accessMessage.description}
        </p>
      </CardHeader>
      <CardContent className='text-center space-y-4'>
        <div className='flex justify-center'>
          <Badge variant='outline' className='text-xs'>
            {requiredLevel === ACCESS_LEVELS.PREMIUM
              ? t('accessGate.premium', 'premium')
              : t('accessGate.premiumPlus', 'premium')}
          </Badge>
        </div>

        {getUpgradeMessage(feature) && (
          <p className='text-sm text-muted-foreground px-4'>
            {getUpgradeMessage(feature)}
          </p>
        )}

        {getUpgradeButton()}
      </CardContent>
    </Card>
  );
}

export function AccessGateInline({
  feature,
  children,
  fallback,
}: AccessGateProps) {
  const { canAccess, loading } = useAccessControl();
  const { t } = useIntl();

  if (loading) {
    return <div className='animate-pulse bg-muted/50 h-4 w-20 rounded'></div>;
  }

  if (canAccess(feature)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className='inline-flex items-center gap-2 text-muted-foreground'>
      <Lock className='w-3 h-3' />
      <span className='text-xs'>
        {t('accessGate.premiumResource', 'premium')}
      </span>
    </div>
  );
}
