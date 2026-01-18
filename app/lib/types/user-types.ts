import { ReactNode } from 'react';

export interface UserPointsDTO {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'gameplay' | 'cosmetic' | 'exclusive' | 'early_access' | 'creator';
  icon?: ReactNode; // Optional in DTO/Service layer if not needed there
  badge?: string;
  available?: boolean;
  availableDate?: string;
  link?: string;
}
