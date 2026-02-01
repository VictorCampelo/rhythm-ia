/**
 * Central economy constants for points, store items, and packages.
 * Single source of truth: game-results, store UI/API, seeds, and Stripe use these values.
 *
 * Balance goal: cheapest store item ≈ ~20 S+ games (so earning feels meaningful and purchase is attractive).
 * With POINTS_PER_SCORE and RANK_BONUS below, one S+ game ≈ 25 pts → 500 pts ≈ 20 games.
 */

// ---- Game completion (points earned per match) ----
/** Score divisor: base points = floor(score / POINTS_PER_SCORE). With 100k max score, max base = 5. */
export const POINTS_PER_SCORE = 20000;

/** Bonus points by rank (S+, S, A). Other ranks get 0. */
export const RANK_BONUS_POINTS = {
  'S+': 20,
  S: 10,
  A: 5,
} as const;

// ---- Creator royalty ----
/** Points awarded to song creator when someone else plays their published community song. */
export const CREATOR_ROYALTY_POINTS = 5;

// ---- Exclusive music ----
/** Default price in points for a single exclusive music track when not set on the music document. */
export const DEFAULT_EXCLUSIVE_MUSIC_PRICE = 150;

// ---- Store items (id, cost in points, category) ----
export type StoreItemCategory =
  | 'gameplay'
  | 'cosmetic'
  | 'exclusive'
  | 'early_access'
  | 'creator';

export interface EconomyStoreItem {
  id: string;
  cost: number;
  category: StoreItemCategory;
  /** Optional link (e.g. /store/exclusive-music). */
  link?: string;
  isConsumable?: boolean;
  isComingSoon?: boolean;
}

export const STORE_ITEMS: EconomyStoreItem[] = [
  {
    id: 'exclusive_music_access',
    cost: 0,
    category: 'exclusive',
    link: '/store/exclusive-music',
  },
  { id: 'practice_mode', cost: 500, category: 'gameplay' },
  { id: 'replay_system', cost: 600, category: 'gameplay' },
  { id: 'advanced_stats', cost: 800, category: 'gameplay' },
  { id: 'custom_theme', cost: 1000, category: 'cosmetic' },
  {
    id: 'exclusive_music',
    cost: 1500,
    category: 'exclusive',
    link: '/store/exclusive-music',
  },
  {
    id: 'early_access',
    cost: 2000,
    category: 'early_access',
    link: '/store/exclusive-music',
  },
  { id: 'music_upload', cost: 3000, category: 'creator', isConsumable: true },
  { id: 'studio_access', cost: 5000, category: 'creator', isConsumable: true },
  // Blocked / Coming Soon features
  { id: 'multiplayer_beta', cost: 0, category: 'gameplay', isComingSoon: true },
  { id: 'tournaments', cost: 0, category: 'gameplay', isComingSoon: true },
  { id: 'clan_system', cost: 0, category: 'gameplay', isComingSoon: true },
  {
    id: 'visualizer_editor',
    cost: 0,
    category: 'cosmetic',
    isComingSoon: true,
  },
  { id: 'ad_free', cost: 500, category: 'gameplay' },
];

/** Lookup by id for API/seed use. */
export const STORE_ITEM_COST_BY_ID: Record<string, number> = Object.fromEntries(
  STORE_ITEMS.filter(item => item.cost > 0).map(item => [item.id, item.cost])
);

// ---- Points packages (real money) ----
export interface EconomyPointsPackage {
  id: string;
  name: string;
  description: string;
  points: number;
  price: number; // cents (BRL)
  originalPrice?: number;
  discount?: number;
  popular?: boolean;
  bestValue?: boolean;
  features: string[];
}

export const POINTS_PACKAGES: EconomyPointsPackage[] = [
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

export const POINTS_PACKAGE_BY_ID: Record<string, EconomyPointsPackage> =
  Object.fromEntries(POINTS_PACKAGES.map(p => [p.id, p]));

// ---- Daily challenge rewards (scale aligned with economy; used by daily-challenges constant or service) ----
export const DAILY_CHALLENGE_REWARD_TIERS = {
  SCORE: [40, 50, 75, 100],
  ACCURACY: [50, 75, 100, 150],
  COMBO: [45, 60, 90, 125],
  PERFECT_SONGS: [75, 125, 200, 300],
  PLAY_TIME: [35, 50, 75, 125],
} as const;
