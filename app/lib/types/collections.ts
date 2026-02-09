import { ObjectId } from 'mongodb';
import { UserPreferences } from './game-theme';

export interface User {
  id: string;
  email: string;
  name: string;
  image?: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
  // Subscription fields
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
  subscriptionId?: string;
  subscriptionExpiresAt?: Date;
  // Multiplier fields
  pointsMultiplier?: number;
  multiplierExpiresAt?: Date;
  // Account status
  isAdmin?: boolean;
  isBanned?: boolean;
  premiumFeatures?: string[];
  createdMusicCount?: number;
  lastMusicCreatedAt?: Date;
  // Daily rewards
  lastClaimedAt?: Date;
  loginStreak?: number;
  // Game preferences
  preferences?: UserPreferences;
}

export interface Season {
  _id?: string | ObjectId;
  id: string;
  name: string;
  theme: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  totalSongs: number;
  rewards: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GameResultDevice {
  isMobile: boolean;
  platform: string;
  deviceType: string;
  screenResolution: string;
  viewportSize: string;
  userAgent: string;
}

export interface GameResult {
  id: string;
  userId: string;
  songId: string;
  songName: string;
  score: number;
  accuracy: number;
  notes: {
    total: number;
    perfect: number;
    good: number;
    miss: number;
    ok: number;
    early: number;
  };
  maxCombo: number;
  playedAt: Date;
  difficulty: string;
  duration: number;
  seasonId?: string;
  deviceInfo?: GameResultDevice;
  clicks?: number[]; // Added for backend verification [time, x, y, ...]
  createdAt: Date;
}

export interface GameResultWithUser extends GameResult {
  user?: User;
  likes?: number;
  comments?: number;
  isLiked?: boolean;
  totalGames?: number;
}

export interface GameResultLike {
  id: string;
  resultId: string;
  userId: string;
  createdAt: Date;
}

export interface GameResultComment {
  id: string;
  resultId: string;
  userId: string;
  content: string;
  isModerated: boolean;
  moderationReason?: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}

export interface ContentModerationRule {
  id: string;
  type: 'profanity' | 'spam' | 'inappropriate';
  pattern: string;
  severity: 'low' | 'medium' | 'high';
  action: 'flag' | 'block' | 'auto_delete';
  isActive: boolean;
  createdAt: Date;
}

export interface UserStats {
  userId: string;
  totalGamesPlayed: number;
  totalScore: number;
  bestScore: number;
  avgAccuracy: number;
  totalAccuracy: number;
  maxCombo: number;
  mobileGames: number;
  webGames: number;
  favoriteDevice: string;
  createdAt: Date;
  updatedAt: Date;
  totalPlayTimeInSeconds: number;
}

export interface Achievement {
  _id?: string | ObjectId;
  id: string;
  name: string;
  description: string;
  icon: string;
  category:
    | 'score'
    | 'accuracy'
    | 'combo'
    | 'games'
    | 'time'
    | 'seasonal'
    | 'special'
    | 'music_specific'
    | 'daily_challenge'
    | 'season_challenge';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  pointsReward: number;
  requirements: {
    type:
      | 'score'
      | 'accuracy'
      | 'combo'
      | 'games_played'
      | 'play_time'
      | 'perfect_songs'
      | 'season_completion'
      | 'rank_achievement'
      | 'consecutive_wins'
      | 'music_mastery'
      | 'daily_goal'
      | 'season_goal'
      | 'perfect_song'
      | 'song_combo'
      | 'song_accuracy'
      | 'song_rank';
    value: number;
    difficulty?: string;
    timeFrame?: 'daily' | 'weekly' | 'monthly' | 'all_time';
    songId?: string;
    seasonId?: string;
    challengeDate?: Date;
  };
  isActive: boolean;
  isSeasonal?: boolean;
  isDaily?: boolean;
  isMusicSpecific?: boolean;
  seasonId?: string;
  songId?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserAchievement {
  _id?: string | ObjectId;
  userId: string;
  achievementId: string;
  achievement?: Achievement;
  unlockedAt: Date;
  progress: number;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPoints {
  _id?: string | ObjectId;
  userId: string;
  totalPoints: number;
  pointsHistory: {
    amount: number;
    reason: string;
    source:
      | 'achievement'
      | 'game_completion'
      | 'season_reward'
      | 'purchase'
      | 'bonus'
      | 'daily_challenge'
      | 'music_mastery';
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyChallenge {
  _id?: string | ObjectId;
  id: string;
  date: Date;
  title: string;
  description: string;
  type:
    | 'score'
    | 'accuracy'
    | 'combo'
    | 'perfect_songs'
    | 'play_time'
    | 'rank_achievement';
  target: number;
  difficulty?: string;
  songId?: string;
  pointsReward: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserDailyChallenge {
  _id?: string | ObjectId;
  userId: string;
  challengeId: string;
  challenge?: DailyChallenge;
  progress: number;
  isCompleted: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MusicMastery {
  _id?: string | ObjectId;
  userId: string;
  songId: string;
  songName: string;
  totalPlays: number;
  bestScore: number;
  bestAccuracy: number;
  bestCombo: number;
  perfectPlays: number;
  totalScore: number;
  averageAccuracy: number;
  masteryLevel: number;
  lastPlayed: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PremiumFeature {
  _id?: string | ObjectId;
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'cosmetic' | 'gameplay' | 'exclusive' | 'early_access';
  pointsCost: number;
  isActive: boolean;
  isLimited?: boolean;
  availableUntil?: Date;
  // New fields for consumption and blocked features
  isConsumable?: boolean;
  usageLimit?: number; // How many uses providing one time purchase (usually 1)
  isComingSoon?: boolean; // If true, cannot be purchased, just display
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPremiumFeature {
  _id?: string | ObjectId;
  userId: string;
  featureId: string;
  feature?: PremiumFeature;
  purchasedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
  // Consumption fields
  remainingUses?: number;
  totalUsed?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Music {
  _id?: string | ObjectId;
  songId: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: string | number;
  musicUrl: string;
  imageUrl: string;
  jsonUrl: string;
  bpm?: number;
  duration?: number;
  coverArt?: string;

  // Notes data
  notes?: {
    easy: any[];
    medium: any[];
    hard: any[];
  };

  // Stats
  playCount?: number;
  averageScore?: number;

  // Tags and metadata
  tags?: string[];
  releaseDate?: Date;
  seasonId?: string;
  season?: Season;
  lastPlayed?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  isFeatured?: boolean;

  // Premium fields
  isPremium?: boolean;
  premiumLevel?: 'basic' | 'premium' | 'premium_plus';
  requiresSubscription?: boolean;
  premiumFeatures?: string[];
  price?: number;
  requiredFeature?: string;

  // Access control
  accessLevel?: 'free' | 'premium' | 'premium_plus';
  isExclusive?: boolean;
  exclusiveUntil?: Date;

  // Processing status
  isProcessed?: boolean;

  // Studio created fields
  isStudioCreated?: boolean;
  creatorEmail?: string;
  isPublic?: boolean;
  status?: string;

  // Conversion fields (for user music converted to system music)
  originalCreatorId?: string;
  originalCreatorEmail?: string;
  convertedFromUserMusic?: boolean;
  conversionDate?: Date;
  conversionReason?: string;
  originalSongId?: string;
  creatorAttribution?: string;

  // Community Gallery fields
  communityGalleryId?: string;
  isInCommunityGallery?: boolean;
  pointPrice?: number;
}

export interface UserMusic extends Music {
  userId: string;
}

export interface AuthSession {
  user: User;
  expires: string;
}

export interface SubscriptionPlan {
  _id?: string | ObjectId;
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

export type GameMode = 'easy' | 'normal' | 'hard' | 'custom';

// Community Gallery Types

export interface CommunityGalleryMusic {
  _id?: string | ObjectId;
  musicId: string;
  title: string;
  artist: string;
  creatorEmail: string;
  pointPrice: number;
  publishedAt: Date;
  publishedBy: string;
  totalPurchases: number;
  totalEarnings: number;
  status: 'published' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserMusicCollection {
  _id?: string | ObjectId;
  userId: string;
  musicId: string;
  addedAt: Date;
  source: 'free' | 'purchased';
  createdAt: Date;
}

export interface PublicationRequest {
  _id?: string | ObjectId;
  userId: string;
  userEmail: string;
  musicId: string;
  title: string;
  artist: string;
  description: string;
  additionalInfo: string;
  requestedPointPrice: number;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  approvedBy?: string;
  approvedPointPrice?: number;
  requestedAt: Date;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MusicPurchaseTransaction {
  _id?: string | ObjectId;
  buyerId: string;
  buyerEmail: string;
  musicId: string;
  creatorEmail: string;
  pointsAmount: number;
  transactionType: 'purchase';
  purchasedAt: Date;
  createdAt: Date;
}
