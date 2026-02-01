'use client';
import { STORE_ITEMS } from '@/lib/constants/economy';
import {
  BarChart3,
  Music,
  Palette,
  Repeat,
  Target,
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
  subcategory?: string;
  icon: React.ReactNode;
  badge?: string;
  available?: boolean;
  availableDate?: string;
  link?: string;
  isConsumable?: boolean;
  isComingSoon?: boolean;
}

const STORE_ITEM_NAME_BY_ID: Record<string, string> = {
  theme_dark_neon: 'themeDarkNeon',
  theme_light_minimal: 'themeLightMinimal',
  theme_cyberpunk: 'themeCyberpunk',
  theme_retro_wave: 'themeRetroWave',
  bg_galaxy: 'bgGalaxy',
  bg_abstract: 'bgAbstract',
  bg_nature: 'bgNature',
  bg_city: 'bgCity',
  color_rainbow: 'colorRainbow',
  color_fire: 'colorFire',
  color_ocean: 'colorOcean',
  color_sunset: 'colorSunset',
  note_hearts: 'noteHearts',
  note_stars: 'noteStars',
  note_gems: 'noteGems',
  note_musical: 'noteMusical',
  effect_particles: 'effectParticles',
  effect_explosions: 'effectExplosions',
  effect_lightning: 'effectLightning',
  effect_sparkles: 'effectSparkles',
  trail_neon: 'trailNeon',
  trail_fire: 'trailFire',
  trail_rainbow: 'trailRainbow',
  trail_smoke: 'trailSmoke',
  sound_synth: 'soundSynth',
  sound_piano: 'soundPiano',
  sound_drums: 'soundDrums',
  sound_8bit: 'sound8bit',
  visualizer_bars: 'visualizerBars',
  visualizer_wave: 'visualizerWave',
  visualizer_circle: 'visualizerCircle',
  visualizer_spectrum: 'visualizerSpectrum',
};

const STORE_ITEM_ICON_BY_ID: Record<string, React.ReactNode> = {
  theme_dark_neon: <Palette className='w-6 h-6' />,
  theme_light_minimal: <Palette className='w-6 h-6' />,
  theme_cyberpunk: <Palette className='w-6 h-6' />,
  theme_retro_wave: <Palette className='w-6 h-6' />,
  bg_galaxy: <Wand2 className='w-6 h-6' />,
  bg_abstract: <Wand2 className='w-6 h-6' />,
  bg_nature: <Wand2 className='w-6 h-6' />,
  bg_city: <Wand2 className='w-6 h-6' />,
  color_rainbow: <Palette className='w-6 h-6' />,
  color_fire: <Palette className='w-6 h-6' />,
  color_ocean: <Palette className='w-6 h-6' />,
  color_sunset: <Palette className='w-6 h-6' />,
  note_hearts: <Target className='w-6 h-6' />,
  note_stars: <Target className='w-6 h-6' />,
  note_gems: <Target className='w-6 h-6' />,
  note_musical: <Target className='w-6 h-6' />,
  effect_particles: <Zap className='w-6 h-6' />,
  effect_explosions: <Zap className='w-6 h-6' />,
  effect_lightning: <Zap className='w-6 h-6' />,
  effect_sparkles: <Zap className='w-6 h-6' />,
  trail_neon: <Repeat className='w-6 h-6' />,
  trail_fire: <Repeat className='w-6 h-6' />,
  trail_rainbow: <Repeat className='w-6 h-6' />,
  trail_smoke: <Repeat className='w-6 h-6' />,
  sound_synth: <Music className='w-6 h-6' />,
  sound_piano: <Music className='w-6 h-6' />,
  sound_drums: <Music className='w-6 h-6' />,
  sound_8bit: <Music className='w-6 h-6' />,
  visualizer_bars: <BarChart3 className='w-6 h-6' />,
  visualizer_wave: <BarChart3 className='w-6 h-6' />,
  visualizer_circle: <BarChart3 className='w-6 h-6' />,
  visualizer_spectrum: <BarChart3 className='w-6 h-6' />,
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
  subcategory: item.subcategory,
  icon: STORE_ITEM_ICON_BY_ID[item.id] ?? <Music className='w-6 h-6' />,
  badge: item.category,
  link: item.link,
  isConsumable: item.isConsumable,
  isComingSoon: item.isComingSoon,
}));
