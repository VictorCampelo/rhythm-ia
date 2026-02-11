import clientPromise from '@/lib/database/mongodb';
import {
  getCommunityGalleryMusicCollection,
  getUsersCollection,
} from '../database/collections';
import { addUserPoints } from './user-service';

const DAILY_REWARD_BASE = 100;
const STREAK_BONUS_MULTIPLIER = 0.5; // 50% bonus per streak day (up to a limit)
const MAX_STREAK_BONUS = 5; // Max 5x base reward

export const EngagementService = {
  /**
   * Checks if a user can claim their daily reward and returns details.
   */
  async checkDailyReward(userEmail: string) {
    const users = await getUsersCollection();
    const user = await users.findOne({ email: userEmail });

    if (!user) throw new Error('User not found');

    const now = new Date();
    const lastClaimed = user.lastClaimedAt
      ? new Date(user.lastClaimedAt)
      : null;

    // Check if claimed today (UTC)
    const claimedToday =
      lastClaimed &&
      lastClaimed.getUTCFullYear() === now.getUTCFullYear() &&
      lastClaimed.getUTCMonth() === now.getUTCMonth() &&
      lastClaimed.getUTCDate() === now.getUTCDate();

    if (claimedToday) {
      return { canClaim: false, lastClaimed, streak: user.loginStreak || 0 };
    }

    // Check if streak is broken (more than 48h since last claim)
    let newStreak = (user.loginStreak || 0) + 1;
    if (lastClaimed) {
      const hoursSinceLastClaim =
        (now.getTime() - lastClaimed.getTime()) / (1000 * 60 * 60);
      if (hoursSinceLastClaim > 48) {
        newStreak = 1;
      }
    }

    const multiplier = Math.min(
      MAX_STREAK_BONUS,
      1 + (newStreak - 1) * STREAK_BONUS_MULTIPLIER
    );
    const rewardAmount = Math.floor(DAILY_REWARD_BASE * multiplier);

    return {
      canClaim: true,
      streak: newStreak,
      rewardAmount,
      nextReward: DAILY_REWARD_BASE, // Preview for next day
    };
  },

  /**
   * Claims the daily reward for a user.
   */
  async claimDailyReward(userEmail: string) {
    const check = await this.checkDailyReward(userEmail);

    if (!check.canClaim) {
      return { success: false, message: 'Already claimed today' };
    }

    const { rewardAmount = 0, streak = 0 } = check;
    const client = await clientPromise;
    const session = client.startSession();

    try {
      let result: {
        success: boolean;
        message: string;
        rewardAmount?: number;
        streak?: number;
      } = {
        success: false,
        message: 'Failed to claim',
      };

      await session.withTransaction(async () => {
        const users = await getUsersCollection();
        const user = await users.findOne({ email: userEmail }, { session });
        if (!user) throw new Error('User not found');

        // Update user streak and lastClaimedAt
        await users.updateOne(
          { email: userEmail },
          {
            $set: {
              lastClaimedAt: new Date(),
              loginStreak: streak,
              updatedAt: new Date(),
            } as any,
          },
          { session }
        );

        // Add points (now supports session)
        await addUserPoints(
          user.id,
          rewardAmount,
          `Daily login reward (Streak: ${streak})`,
          session
        );

        result = {
          success: true,
          rewardAmount,
          streak,
          message: `Claimed ${rewardAmount} points!`,
        };
      });

      return result;
    } catch (error) {
      console.error('Error claiming daily reward:', error);
      return { success: false, message: 'Internal error claiming reward' };
    } finally {
      await session.endSession();
    }
  },

  /**
   * Process creator royalties after a game is played.
   * If the song is studio-created and public, the creator gets a small reward.
   */
  async processCreatorRoyalty(songId: string, playerEmail: string) {
    const client = await clientPromise;
    const session = client.startSession();

    try {
      let result: {
        success: boolean;
        amount?: number;
        reason?: string;
        error?: any;
      } = {
        success: false,
        reason: 'Unknown',
      };

      await session.withTransaction(async () => {
        const communityGallery = await getCommunityGalleryMusicCollection();
        const users = await getUsersCollection();

        // Find the song in community gallery
        const galleryItem = await communityGallery.findOne(
          {
            musicId: songId,
            status: 'published',
          },
          { session }
        );
        if (!galleryItem) {
          result = { success: false, reason: 'Not a community song' };
          return;
        }

        const creatorEmail = galleryItem.creatorEmail;

        // Don't give royalties if playing own song
        if (creatorEmail === playerEmail) {
          result = { success: false, reason: 'Player is creator' };
          return;
        }

        const creator = await users.findOne(
          { email: creatorEmail },
          { session }
        );
        if (!creator) {
          result = { success: false, reason: 'Creator not found' };
          return;
        }

        const { CREATOR_ROYALTY_POINTS } = await import(
          '@/lib/constants/economy'
        );
        const royaltyAmount = CREATOR_ROYALTY_POINTS;

        await addUserPoints(
          creator.id,
          royaltyAmount,
          `Royalty for play on "${galleryItem.title}"`,
          session
        );

        // Update total earnings in gallery
        await communityGallery.updateOne(
          { musicId: songId },
          { $inc: { totalEarnings: royaltyAmount } },
          { session }
        );

        result = { success: true, amount: royaltyAmount } as any;
      });

      return result;
    } catch (error) {
      console.error('Error processing creator royalty:', error);
      return { success: false, error };
    } finally {
      await session.endSession();
    }
  },
};
