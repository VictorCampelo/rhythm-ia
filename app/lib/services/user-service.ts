import { UserPoints } from '../../(pages)/(main)/store/components/types';
import { getUsersCollection } from '../database/collections';
import clientPromise from '../database/mongodb';
import { UserStats } from '../types/collections';

export const UserService = {
  async getUserById(userId: string) {
    const users = await getUsersCollection();
    const user = await users.findOne({ id: userId });
    if (user) {
      return {
        id: user.id,
        name: user.name,
        image: user.image,
      };
    }
    return null;
  },

  async getUserIdByEmail(userEmail: string): Promise<string | null> {
    try {
      const client = await clientPromise;
      const db = client.db();

      const user = await db.collection('users').findOne({ email: userEmail });
      return user?.id || null;
    } catch (error) {
      console.error('Error fetching user ID by email:', error);
      return null;
    }
  },
};

export async function getUserStats(
  userEmail: string
): Promise<UserStats | null> {
  try {
    const client = await clientPromise;
    const db = client.db();

    const stats = (await db
      .collection('userStats')
      .findOne({ userEmail })) as UserStats | null;

    return stats;
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return null;
  }
}

export async function getUserPoints(
  userId: string
): Promise<UserPoints | null> {
  try {
    const client = await clientPromise;
    const db = client.db();

    const points = (await db
      .collection('userPoints')
      .findOne({ userId })) as UserPoints | null;

    return points;
  } catch (error) {
    console.error('Error fetching user points:', error);
    return null;
  }
}

export async function updateUserStats(
  userEmail: string,
  updates: Partial<UserStats>
) {
  try {
    const client = await clientPromise;
    const db = client.db();

    await db.collection('userStats').updateOne(
      { userEmail },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
  } catch (error) {
    console.error('Error updating user stats:', error);
    throw error;
  }
}

export async function getUserPremiumFeatures(
  userEmail: string
): Promise<string[]> {
  try {
    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne({ email: userEmail });

    const userFeatures = user?.premiumFeatures || [];

    if (user?.hasActiveSubscription) {
      const SUBSCRIPTION_FEATURES: Record<string, string[]> = {
        premium_monthly: [
          'studio_access',
          'practice_mode',
          'replay_system',
          'advanced_stats',
          'custom_theme',
          'early_access',
          'double_points',
        ],
        premium_yearly: [
          'studio_access',
          'practice_mode',
          'replay_system',
          'advanced_stats',
          'custom_theme',
          'early_access',
          'double_points',
        ],
        premium_plus_monthly: [
          'studio_access',
          'music_upload',
          'practice_mode',
          'replay_system',
          'advanced_stats',
          'custom_theme',
          'exclusive_music',
          'early_access',
          'double_points',
        ],
        premium_plus_yearly: [
          'studio_access',
          'music_upload',
          'practice_mode',
          'replay_system',
          'advanced_stats',
          'custom_theme',
          'exclusive_music',
          'early_access',
          'double_points',
        ],
      };

      const subscriptionFeatures =
        SUBSCRIPTION_FEATURES[user?.subscriptionType] || [];
      return [...new Set([...userFeatures, ...subscriptionFeatures])];
    }

    return userFeatures;
  } catch (error) {
    console.error('Error fetching user premium features:', error);
    return [];
  }
}

export async function addUserPoints(
  userId: string,
  points: number,
  reason?: string
) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const userPoints = await getUserPoints(userId);

    const newTotal = (userPoints?.points || 0) + points;

    if (userPoints) {
      await db.collection('userPoints').updateOne(
        { userId },
        {
          $set: {
            totalPoints: newTotal,
            updatedAt: new Date(),
          },
        }
      );
    } else {
      await db.collection('userPoints').insertOne({
        userId,
        totalPoints: newTotal,
        pointsHistory: [
          {
            amount: points,
            reason: reason || 'Game completion',
            source: 'game_completion' as const,
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Log points transaction
    await db.collection('point_transactions').insertOne({
      userId,
      points,
      reason: reason || 'Game completion',
      timestamp: new Date(),
      type: 'earned',
    });
  } catch (error) {
    console.error('Error adding user points:', error);
    throw error;
  }
}
