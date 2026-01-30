'use client';
import { POINTS_PACKAGES } from '@/lib/constants/economy';

export interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}

export type PointsPackage = (typeof POINTS_PACKAGES)[number];
export const pointsPackages = POINTS_PACKAGES;
