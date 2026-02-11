import { SUBSCRIPTION_FEATURES } from '../constants/auth';
import {
  getPointTransactionsCollection,
  getUserPointsCollection,
  getUserPremiumFeaturesCollection,
  getUserStatsCollection,
  getUsersCollection,
} from '../database/collections';
import { UserPoints, UserStats } from '../types/collections';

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
      const users = await getUsersCollection();
      const user = await users.findOne({ email: userEmail });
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
    const userStatsCollection = await getUserStatsCollection();
    const stats = await userStatsCollection.findOne({ userEmail });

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
    const userPointsCollection = await getUserPointsCollection();
    const points = await userPointsCollection.findOne({ userId });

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
    const userStatsCollection = await getUserStatsCollection();

    await userStatsCollection.updateOne(
      { userEmail },
      {
        $set: {
          ...updates,
          updatedAt: new Date(),
        } as any,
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
    const usersCollection = await getUsersCollection();
    const user = await usersCollection.findOne({ email: userEmail });

    const userFeatures = user?.premiumFeatures || [];

    if (user?.hasActiveSubscription) {
      const subscriptionFeatures =
        SUBSCRIPTION_FEATURES[user?.subscriptionType || ''] || [];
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
  reason?: string,
  session?: any
) {
  try {
    const userPointsCollection = await getUserPointsCollection();
    const pointTransactionsCollection = await getPointTransactionsCollection();

    // Use $inc for atomic update to avoid race conditions
    await userPointsCollection.updateOne(
      { userId },
      {
        $inc: { totalPoints: points },
        $set: { updatedAt: new Date() },
        $push: {
          pointsHistory: {
            $each: [
              {
                amount: points,
                reason: reason || 'Game completion',
                source: 'game_completion' as const,
                createdAt: new Date(),
              },
            ],
            $slice: -100, // Keep last 100 entries for performance
          },
        } as any,
      },
      { upsert: true, session }
    );

    // Log points transaction in separate collection for audit
    await pointTransactionsCollection.insertOne(
      {
        userId,
        points,
        reason: reason || 'Game completion',
        timestamp: new Date(),
        type: 'earned',
      },
      { session }
    );
  } catch (error) {
    console.error('Error adding user points:', error);
    throw error;
  }
}

export async function getUserConsumableBalances(
  userId: string
): Promise<Record<string, number>> {
  try {
    const userPremiumFeaturesCollection =
      await getUserPremiumFeaturesCollection();
    const userFeatures = await userPremiumFeaturesCollection
      .find({
        userId,
        remainingUses: { $gt: 0 },
      })
      .toArray();

    const balances: Record<string, number> = {};
    userFeatures.forEach(feat => {
      balances[feat.featureId] = feat.remainingUses || 0;
    });

    return balances;
  } catch (error) {
    console.error('Error fetching user consumable balances:', error);
    return {};
  }
}
