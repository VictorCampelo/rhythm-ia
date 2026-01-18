'use client';
import {
  BarChart3,
  Mic,
  Music,
  Palette,
  Repeat,
  Rocket,
  Target,
  Upload,
  Zap,
} from 'lucide-react';

export interface UserPoints {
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
  icon: React.ReactNode;
  badge?: string;
  available?: boolean;
  availableDate?: string;
  link?: string;
}
export const storeItems: StoreItem[] = [
  {
    id: 'exclusive_music_access',
    name: 'exclusiveMusicAccess',
    description: 'exclusiveMusicAccess',
    cost: 0,
    category: 'exclusive',
    icon: <Music className='w-6 h-6' />,
    badge: 'exclusive',
    link: '/store/exclusive-music',
  },
  {
    id: 'double_points',
    name: 'doublePoints',
    description: 'doublePoints',
    cost: 500,
    category: 'gameplay',
    icon: <Zap className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'practice_mode',
    name: 'practiceMode',
    description: 'practiceMode',
    cost: 500,
    category: 'gameplay',
    icon: <Target className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'replay_system',
    name: 'replaySystem',
    description: 'replaySystem',
    cost: 600, // Kept or adjusted to 500? Plan said Gameplay ~500.
    category: 'gameplay',
    icon: <Repeat className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'advanced_stats',
    name: 'advancedStats',
    description: 'advancedStats',
    cost: 800,
    category: 'gameplay',
    icon: <BarChart3 className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'custom_theme',
    name: 'customTheme',
    description: 'customTheme',
    cost: 1000,
    category: 'cosmetic',
    icon: <Palette className='w-6 h-6' />,
    badge: 'cosmetic',
  },
  {
    id: 'exclusive_music',
    name: 'exclusiveMusic',
    description: 'exclusiveMusic',
    cost: 1500,
    category: 'exclusive',
    icon: <Music className='w-6 h-6' />,
    badge: 'exclusive',
    link: '/store/exclusive-music',
  },
  {
    id: 'early_access',
    name: 'earlyAccess',
    description: 'earlyAccess',
    cost: 2000,
    category: 'early_access',
    icon: <Rocket className='w-6 h-6' />,
    badge: 'early_access',
    link: '/store/exclusive-music',
  },
  {
    id: 'music_upload',
    name: 'musicUpload',
    description: 'musicUpload',
    cost: 3000,
    category: 'creator',
    icon: <Upload className='w-6 h-6' />,
    badge: 'creator',
  },
  {
    id: 'studio_access',
    name: 'studioAccess',
    description: 'studioAccess',
    cost: 5000,
    category: 'creator',
    icon: <Mic className='w-6 h-6' />,
    badge: 'creator',
  },
];
