'use client';
import { STORE_ITEMS } from '@/lib/constants/economy';
import {
  BarChart3,
  Mic,
  Music,
  Palette,
  Repeat,
  Rocket,
  Shield,
  Target,
  Trophy,
  Upload,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';

export interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
  consumableBalances?: Record<string, number>;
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
  isConsumable?: boolean;
  isComingSoon?: boolean;
}

const STORE_ITEM_NAME_BY_ID: Record<string, string> = {
  exclusive_music_access: 'exclusiveMusicAccess',

  practice_mode: 'practiceMode',
  replay_system: 'replaySystem',
  advanced_stats: 'advancedStats',
  custom_theme: 'customTheme',
  exclusive_music: 'exclusiveMusic',
  early_access: 'earlyAccess',
  music_upload: 'musicUpload',
  studio_access: 'studioAccess',
  ad_free: 'adFree',
  multiplayer_beta: 'multiplayerBeta',
  tournaments: 'tournaments',
  clan_system: 'clanSystem',
  visualizer_editor: 'visualizerEditor',
};

const STORE_ITEM_ICON_BY_ID: Record<string, React.ReactNode> = {
  exclusive_music_access: <Music className='w-6 h-6' />,

  practice_mode: <Target className='w-6 h-6' />,
  replay_system: <Repeat className='w-6 h-6' />,
  advanced_stats: <BarChart3 className='w-6 h-6' />,
  custom_theme: <Palette className='w-6 h-6' />,
  exclusive_music: <Music className='w-6 h-6' />,
  early_access: <Rocket className='w-6 h-6' />,
  music_upload: <Upload className='w-6 h-6' />,
  studio_access: <Mic className='w-6 h-6' />,
  ad_free: <Zap className='w-6 h-6' />,
  multiplayer_beta: <Users className='w-6 h-6' />,
  tournaments: <Trophy className='w-6 h-6' />,
  clan_system: <Shield className='w-6 h-6' />,
  visualizer_editor: <Wand2 className='w-6 h-6' />,
};

/** Store items for main store grid (excludes ad_free, which is purchased via dedicated flow). */
export const storeItems: StoreItem[] = STORE_ITEMS.filter(
  item => item.id !== 'ad_free'
).map(item => ({
  id: item.id,
  name: STORE_ITEM_NAME_BY_ID[item.id] ?? item.id,
  description: STORE_ITEM_NAME_BY_ID[item.id] ?? item.id,
  cost: item.cost,
  category: item.category,
  icon: STORE_ITEM_ICON_BY_ID[item.id] ?? <Music className='w-6 h-6' />,
  badge: item.category,
  link: item.link,
  isConsumable: item.isConsumable,
  isComingSoon: item.isComingSoon,
}));
