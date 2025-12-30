'use client';
import {
  BarChart3,
  Mic,
  Music,
  Palette,
  Rocket,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react';

export interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}
export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  interval: 'monthly' | 'yearly';
  popular?: boolean;
  bestValue?: boolean;
  features: {
    name: string;
    description: string;
    icon: string;
  }[];
  benefits: string[];
  stripeProductId?: string;
  stripePriceId?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
// Icon mapping for features
export const iconMap: Record<string, React.ReactNode> = {
  Music: <Music className='w-5 h-5' />,
  Mic: <Mic className='w-5 h-5' />,
  BarChart3: <BarChart3 className='w-5 h-5' />,
  Target: <Target className='w-5 h-5' />,
  Palette: <Palette className='w-5 h-5' />,
  Rocket: <Rocket className='w-5 h-5' />,
  Upload: <Upload className='w-5 h-5' />,
  Sparkles: <Sparkles className='w-5 h-5' />,
};
