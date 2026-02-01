import { connectToDatabase } from '@/lib/database/connection';
import { UserPremiumFeature } from '@/lib/types/collections';
import { ObjectId } from 'mongodb';

export interface ConsumptionResult {
  success: boolean;
  message?: string;
  remainingUses?: number;
  consumed: boolean; // True if a use was deducted, false if unlimited access (e.g. subscription)
}

/**
 * Consumes a use of a premium feature.
 * If user has active subscription that covers the feature, no use is consumed.
 * Otherwise, decrements remainingUses.
 */
export async function consumeFeature(
  userEmail: string,
  featureId: string
): Promise<ConsumptionResult> {
  const { db } = await connectToDatabase();

  // 1. Check if user has active subscription (Unlimited Access)
  // We can check user's subscription status.
  const user = await db.collection('users').findOne({ email: userEmail });

  if (!user) {
    return { success: false, message: 'User not found', consumed: false };
  }

  // If user has subscription, check if it covers this feature
  // For now, let's assume any active subscription covers basic premium features.
  // Ideally, we check SUBSCRIPTION_FEATURES manually or rely on getUserPremiumFeatures logic
  // But getUserPremiumFeatures returns a flattened list.

  if (user.hasActiveSubscription) {
    // Logic: If subscription is active, we assume unlimited use for now.
    // You might want to refine this to check if the specific feature is in the plan.
    return {
      success: true,
      message: 'Unlimited access via subscription',
      consumed: false,
    };
  }

  // 2. Check for consumable uses
  const userId = user.id;
  const userFeature = await db
    .collection<UserPremiumFeature>('userPremiumFeatures')
    .findOne({
      userId,
      featureId,
    });

  if (!userFeature || (userFeature.remainingUses || 0) <= 0) {
    return {
      success: false,
      message: 'No remaining uses',
      consumed: false,
    };
  }

  // 3. Consume a use
  await db.collection('userPremiumFeatures').updateOne(
    { _id: new ObjectId(userFeature._id!) },
    {
      $inc: {
        remainingUses: -1,
        totalUsed: 1,
      },
      $set: { updatedAt: new Date() },
    }
  );

  return {
    success: true,
    message: 'Feature use consumed',
    remainingUses: (userFeature.remainingUses || 0) - 1,
    consumed: true,
  };
}

/**
 * Checks how many uses a user has of a feature.
 */
export async function getFeatureBalance(
  userId: string,
  featureId: string
): Promise<number> {
  const { db } = await connectToDatabase();
  const userFeature = await db
    .collection<UserPremiumFeature>('userPremiumFeatures')
    .findOne({
      userId,
      featureId,
    });
  return userFeature?.remainingUses || 0;
}
