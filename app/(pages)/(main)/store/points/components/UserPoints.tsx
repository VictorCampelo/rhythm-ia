'use client';
export interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}
export interface PointsPackage {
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
export const pointsPackages: PointsPackage[] = [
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
