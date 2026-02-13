'use client';

import { AuthModal } from '@/components/auth/AuthModal';
import { useUserData } from '@/contexts/UserDataContext';
import { RouteSecurity, getRouteSecurity } from '@/lib/config/routes';
import { Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function SubscriptionGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, hasActiveSubscription, loading } = useUserData();
  const pathname = usePathname();
  const securityLevel = getRouteSecurity(pathname);

  if (securityLevel === RouteSecurity.PUBLIC) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className='flex h-full min-h-[50vh] w-full items-center justify-center'>
        <div className='flex flex-col items-center gap-4'>
          <div className='relative flex h-16 w-16 items-center justify-center'>
            <div className='absolute inset-0 animate-spin-slow rounded-full border-b-2 border-t-2 border-primary opacity-20'></div>
            <div className='absolute inset-2 animate-spin-slow rounded-full border-b-2 border-t-2 border-accent opacity-40 direction-reverse'></div>
            <Loader2 className='h-8 w-8 animate-spin text-primary' />
          </div>
        </div>
      </div>
    );
  }

  if (
    !isAuthenticated &&
    (securityLevel === RouteSecurity.AUTHENTICATED ||
      securityLevel === RouteSecurity.PREMIUM)
  ) {
    return <AuthModal type='login' />;
  }

  if (securityLevel === RouteSecurity.PREMIUM && !hasActiveSubscription) {
    return <AuthModal type='premium' />;
  }

  return <>{children}</>;
}
