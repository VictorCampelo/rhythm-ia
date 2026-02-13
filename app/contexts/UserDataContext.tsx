'use client';

import { UserPointsData, useUserPoints } from '@/hooks/use-user-points';
import { createContext, ReactNode, useContext } from 'react';

interface UserDataContextType {
  data: UserPointsData | null;
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription: boolean;
  subscriptionType?: string;
  isYearlySubscription?: boolean;
  subscriptionStatus?: string;
  loading: boolean;
  isAuthenticated: boolean;
  refreshData: () => Promise<void>;
}

const UserDataContext = createContext<UserDataContextType | undefined>(
  undefined
);

export function UserDataProvider({ children }: { children: ReactNode }) {
  const userData = useUserPoints();

  return (
    <UserDataContext.Provider value={userData}>
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const context = useContext(UserDataContext);
  if (context === undefined) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
}
