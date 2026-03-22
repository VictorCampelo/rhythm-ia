import {
  Achievement,
  CommunityGalleryMusic,
  ContentModerationRule,
  DailyChallenge,
  GameResult,
  GameResultComment,
  GameResultLike,
  Music,
  MusicMastery,
  MusicPurchaseTransaction,
  PremiumFeature,
  PublicationRequest,
  Season,
  User,
  UserAchievement,
  UserDailyChallenge,
  UserMusicCollection,
  UserPoints,
  UserPremiumFeature,
  UserStats,
} from '../types/collections';
import { EconomySetting } from '../types/economy-settings';
import clientPromise from './mongodb';

export const getUsersCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<User>('users');
};

export const getGameResultsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<GameResult>('gameResults');
};

export const getUserStatsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserStats>('userStats');
};

export const getMusicsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<Music>('musics');
};

export const getUserMusicsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<Music>('userMusics');
};

export const getSeasonsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<Season>('seasons');
};

export const getAchievementsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<Achievement>('achievements');
};

export const getUserAchievementsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserAchievement>('userAchievements');
};

export const getUserPointsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserPoints>('userPoints');
};

export const getPremiumFeaturesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<PremiumFeature>('premiumFeatures');
};

export const getUserPremiumFeaturesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserPremiumFeature>('userPremiumFeatures');
};

export const getDailyChallengesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<DailyChallenge>('dailyChallenges');
};

export const getUserDailyChallengesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserDailyChallenge>('userDailyChallenges');
};

export const getMusicMasteryCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<MusicMastery>('musicMastery');
};

export const getGameResultLikesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<GameResultLike>('gameResultLikes');
};

export const getGameResultCommentsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<GameResultComment>('gameResultComments');
};

export const getContentModerationRulesCollection = async () => {
  const client = await clientPromise;
  return client
    .db()
    .collection<ContentModerationRule>('contentModerationRules');
};

// Audit logs collection for tracking all financial transactions
export interface AuditLog {
  _id?: string;
  userId: string;
  userEmail: string;
  action: string;
  itemId: string;
  itemType: 'premium_feature' | 'subscription' | 'music' | 'points';
  cost: number;
  previousBalance?: number;
  newBalance?: number;
  metadata?: Record<string, any>;
  timestamp: Date;
  success: boolean;
  errorMessage?: string;
}

export const getAuditLogsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<AuditLog>('audit_logs');
};

// Point transactions collection
export interface PointTransaction {
  _id?: string;
  userId: string;
  userEmail?: string;
  points: number;
  reason: string;
  timestamp: Date;
  type: 'earned' | 'spent' | 'purchase' | 'refund' | 'bonus';
  stripeSessionId?: string;
  transactionId?: string;
}

export const getPointTransactionsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<PointTransaction>('point_transactions');
};

// Purchases collection
export interface Purchase {
  _id?: string;
  userEmail: string;
  itemId: string;
  musicId?: string;
  cost: number;
  purchasedAt: Date;
  type: 'premium_feature' | 'subscription' | 'individual_music';
  subscriptionDuration?: number;
  isYearly?: boolean;
  transactionId?: string;
  stripeSubscriptionId?: string;
  stripeSessionId?: string;
}

export const getPurchasesCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<Purchase>('purchases');
};

export const getAdminUsersCollection = async () => {
  const client = await clientPromise;
  return client.db().collection('adminUsers');
};

export const getEconomySettingsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<EconomySetting>('economySettings');
};

// Community Gallery Collections

export const getCommunityGalleryMusicCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<CommunityGalleryMusic>('communityGalleryMusic');
};

export const getUserMusicCollectionCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<UserMusicCollection>('userMusicCollection');
};

export const getPublicationRequestsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<PublicationRequest>('publicationRequests');
};

export const getMusicPurchaseTransactionsCollection = async () => {
  const client = await clientPromise;
  return client
    .db()
    .collection<MusicPurchaseTransaction>('musicPurchaseTransactions');
};

export const getUserMusicUploadsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection('userMusicUploads');
};

// Conversion audits collection
export interface ConversionAudit {
  _id?: string;
  adminEmail: string;
  originalSongId: string;
  systemMusicId: string;
  conversionReason: string;
  pentestObjective?: string;
  validationResult: any;
  timestamp: Date;
}

export const getConversionAuditsCollection = async () => {
  const client = await clientPromise;
  return client.db().collection<ConversionAudit>('conversion_audits');
};
