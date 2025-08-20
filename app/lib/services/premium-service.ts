import {
  getPremiumFeaturesCollection,
  getUserPremiumFeaturesCollection,
  getUserPointsCollection,
} from '../database/collections';
import {
  PremiumFeature,
  UserPremiumFeature,
  UserPoints,
} from '../types/collections';

export class PremiumService {
  static async getAllPremiumFeatures(): Promise<PremiumFeature[]> {
    const premiumFeaturesCollection = await getPremiumFeaturesCollection();
    return premiumFeaturesCollection
      .find({ isActive: true })
      .sort({ pointsCost: 1 })
      .toArray();
  }

  static async getPremiumFeatureById(
    id: string
  ): Promise<PremiumFeature | null> {
    const premiumFeaturesCollection = await getPremiumFeaturesCollection();
    return premiumFeaturesCollection.findOne({ id });
  }

  static async getUserPremiumFeatures(
    userId: string
  ): Promise<UserPremiumFeature[]> {
    const userPremiumFeaturesCollection =
      await getUserPremiumFeaturesCollection();
    return userPremiumFeaturesCollection
      .find({
        userId,
        isActive: true,
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: { $gt: new Date() } },
        ],
      })
      .toArray();
  }

  static async purchaseFeature(
    userId: string,
    featureId: string
  ): Promise<boolean> {
    const feature = await this.getPremiumFeatureById(featureId);
    if (!feature || !feature.isActive) return false;

    const userPoints = await this.getUserPoints(userId);
    if (!userPoints || userPoints.totalPoints < feature.pointsCost)
      return false;

    const userPremiumFeaturesCollection =
      await getUserPremiumFeaturesCollection();
    const userPointsCollection = await getUserPointsCollection();

    const existingPurchase = await userPremiumFeaturesCollection.findOne({
      userId,
      featureId,
      isActive: true,
    });

    if (existingPurchase) return false;

    const expiresAt =
      feature.isLimited && feature.availableUntil
        ? feature.availableUntil
        : undefined;

    await userPremiumFeaturesCollection.insertOne({
      userId,
      featureId,
      purchasedAt: new Date(),
      expiresAt,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await userPointsCollection.updateOne(
      { userId },
      {
        $inc: { totalPoints: -feature.pointsCost },
        $push: {
          pointsHistory: {
            amount: -feature.pointsCost,
            reason: `Purchase: ${feature.name}`,
            source: 'purchase',
            createdAt: new Date(),
          },
        },
        $set: { updatedAt: new Date() },
      }
    );

    return true;
  }

  static async hasFeatureAccess(
    userId: string,
    featureId: string
  ): Promise<boolean> {
    const userPremiumFeaturesCollection =
      await getUserPremiumFeaturesCollection();
    const userFeature = await userPremiumFeaturesCollection.findOne({
      userId,
      featureId,
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } },
      ],
    });
    return !!userFeature;
  }

  static async getUserPoints(userId: string): Promise<UserPoints | null> {
    const userPointsCollection = await getUserPointsCollection();
    return userPointsCollection.findOne({ userId });
  }

  static async deactivateExpiredFeatures(): Promise<void> {
    const userPremiumFeaturesCollection =
      await getUserPremiumFeaturesCollection();
    await userPremiumFeaturesCollection.updateMany(
      {
        isActive: true,
        expiresAt: { $lt: new Date() },
      },
      {
        $set: {
          isActive: false,
          updatedAt: new Date(),
        },
      }
    );
  }
}
