'use client';

import { ReactNode, useEffect, useState } from 'react';
import { AccessGate } from './AccessGate';
import { useAccessControl } from '@/hooks/use-access-control';

interface AccessGateWrapperProps {
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradeButton?: boolean;
  className?: string;
}

export function AccessGateWrapper({
  feature,
  children,
  fallback,
  showUpgradeButton = true,
  className = '',
}: AccessGateWrapperProps) {
  const { loading: accessControlLoading } = useAccessControl();
  const [delayedLoading, setDelayedLoading] = useState(true);

  useEffect(() => {
    if (!accessControlLoading) {
      // Add a small delay to ensure validation is truly complete
      const timer = setTimeout(() => {
        setDelayedLoading(false);
      }, 300); // 300ms delay to ensure validation is complete

      return () => clearTimeout(timer);
    } else {
      setDelayedLoading(true);
    }
  }, [accessControlLoading]);

  // Show loading state while access control is loading or during the delay
  if (delayedLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className='h-32 bg-muted/50 rounded-lg'></div>
      </div>
    );
  }

  // Render the actual AccessGate after ensuring validation is complete
  return (
    <AccessGate
      feature={feature as any}
      fallback={fallback}
      showUpgradeButton={showUpgradeButton}
      className={className}
    >
      {children}
    </AccessGate>
  );
}
