import clientPromise from './mongodb';
import {
  GameResult,
  Music,
  Season,
  User,
  UserStats,
  Achievement,
  UserAchievement,
  UserPoints,
  PremiumFeature,
  UserPremiumFeature,
  DailyChallenge,
  UserDailyChallenge,
  MusicMastery,
  GameResultLike,
  GameResultComment,
  ContentModerationRule,
} from '../types/collections';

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
