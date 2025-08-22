import { connectToDatabase } from '@/lib/database/connection';
import {
  getUserPremiumFeatures,
  getUserPoints,
  UserService,
} from '@/lib/services/user-service';
import clientPromise from '@/lib/database/mongodb';

export interface PurchaseResult {
  success: boolean;
  error?: string;
}

export async function purchasePremiumFeature(
  userEmail: string,
  itemId: string,
  cost: number
) {
  try {
    const { db } = await connectToDatabase();

    const userId = await UserService.getUserIdByEmail(userEmail);
    if (!userId) {
      return { success: false, error: 'User not found' };
    }

    const [premiumFeatures, userPoints] = await Promise.all([
      getUserPremiumFeatures(userEmail),
      getUserPoints(userId),
    ]);

    if (!userPoints) {
      return { success: false, error: 'User points not found' };
    }

    // Check if user has enough points
    if (userPoints.totalPoints < cost) {
      return { success: false, error: 'Insufficient points' };
    }

    // Check if user already has this feature
    if (premiumFeatures.includes(itemId)) {
      return { success: false, error: 'Feature already owned' };
    }

    // Process purchase
    const client = await clientPromise;
    const session = client.startSession();

    try {
      await session.withTransaction(async () => {
        // Deduct points
        await db.collection('userPoints').updateOne(
          { userId },
          {
            $set: {
              totalPoints: userPoints.totalPoints - cost,
              updatedAt: new Date(),
            },
          }
        );

        // Add premium feature
        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $addToSet: { premiumFeatures: itemId },
            $set: { updatedAt: new Date() },
          },
          { upsert: true }
        );

        // Log purchase
        await db.collection('purchases').insertOne({
          userEmail,
          itemId,
          cost,
          purchasedAt: new Date(),
          type: 'premium_feature',
        });

        // Handle special features
        await handleSpecialFeature(userEmail, itemId, db);
      });

      return { success: true };
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error('Error processing purchase:', error);
    return { success: false, error: 'Failed to process purchase' };
  }
}

async function handleSpecialFeature(
  userEmail: string,
  itemId: string,
  db: any
) {
  switch (itemId) {
    case 'double_points':
      // Set double points expiry (24 hours)
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            doublePointsExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        }
      );
      break;

    case 'music_upload':
      // Enable music upload capability
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            canUploadMusic: true,
            uploadLimit: 10, // 10 uploads per month
          },
        }
      );
      break;

    case 'studio_access':
      // Enable studio access
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            hasStudioAccess: true,
            studioUnlockedAt: new Date(),
          },
        }
      );
      break;

    case 'practice_mode':
      // Enable practice mode
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            hasPracticeMode: true,
            practiceModeUnlockedAt: new Date(),
          },
        }
      );
      break;

    case 'exclusive_music':
      // Grant access to exclusive music collection
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            hasExclusiveMusicAccess: true,
            exclusiveMusicUnlockedAt: new Date(),
          },
        }
      );
      break;

    case 'ad_free':
      // Grant ad-free experience
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $set: {
            hasAdFree: true,
            adFreeUnlockedAt: new Date(),
          },
        }
      );
      break;

    // Handle individual music purchases
    default:
      if (itemId.startsWith('music_')) {
        const musicId = itemId.replace('music_', '');
        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $addToSet: {
              ownedMusic: musicId,
            },
          }
        );
      }
      break;
  }
}

export async function getStorePurchases(userEmail: string) {
  try {
    const { db } = await connectToDatabase();

    const purchases = await db
      .collection('purchases')
      .find({ userEmail })
      .sort({ purchasedAt: -1 })
      .toArray();

    return purchases;
  } catch (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }
}

export async function hasActiveDoublePoints(
  userEmail: string
): Promise<boolean> {
  try {
    const { db } = await connectToDatabase();

    const user = await db.collection('users').findOne({
      email: userEmail,
      doublePointsExpiry: { $gt: new Date() },
    });

    return !!user;
  } catch (error) {
    console.error('Error checking double points:', error);
    return false;
  }
}

export async function hasPracticeMode(userEmail: string): Promise<boolean> {
  try {
    const { db } = await connectToDatabase();

    const user = await db.collection('users').findOne({
      email: userEmail,
      hasPracticeMode: true,
    });

    return !!user;
  } catch (error) {
    console.error('Error checking practice mode:', error);
    return false;
  }
}

export async function hasStudioAccess(userEmail: string): Promise<boolean> {
  try {
    const { db } = await connectToDatabase();

    const user = await db.collection('users').findOne({
      email: userEmail,
      hasStudioAccess: true,
    });

    return !!user;
  } catch (error) {
    console.error('Error checking studio access:', error);
    return false;
  }
}

export async function canUploadMusic(userEmail: string): Promise<boolean> {
  try {
    const { db } = await connectToDatabase();

    const user = await db.collection('users').findOne({
      email: userEmail,
      canUploadMusic: true,
    });

    return !!user;
  } catch (error) {
    console.error('Error checking music upload capability:', error);
    return false;
  }
}

// Subscription Management
export async function purchaseSubscription(
  userEmail: string,
  planId: string,
  cost: number,
  isYearly: boolean = false,
  duration: number = 30
): Promise<PurchaseResult> {
  try {
    const { db } = await connectToDatabase();

    // Get current user points
    const userId = await UserService.getUserIdByEmail(userEmail);
    if (!userId) {
      return { success: false, error: 'User not found' };
    }

    const userPoints = await getUserPoints(userId);

    if (!userPoints) {
      return { success: false, error: 'User points not found' };
    }

    // Check if user has enough points
    if (userPoints.totalPoints < cost) {
      return { success: false, error: 'Insufficient points' };
    }

    // Check for existing active subscription
    const existingSubscription = await db.collection('users').findOne({
      email: userEmail,
      subscriptionExpiry: { $gt: new Date() },
    });

    if (existingSubscription) {
      return {
        success: false,
        error: 'You already have an active subscription',
      };
    }

    // Process subscription purchase
    const client = await clientPromise;
    const session = client.startSession();

    try {
      await session.withTransaction(async () => {
        // Deduct points
        await db.collection('userPoints').updateOne(
          { userId },
          {
            $set: {
              totalPoints: userPoints.totalPoints - cost,
              updatedAt: new Date(),
            },
          }
        );

        // Set subscription details
        const subscriptionExpiry = new Date();
        subscriptionExpiry.setDate(subscriptionExpiry.getDate() + duration);

        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $set: {
              hasActiveSubscription: true,
              subscriptionType: planId,
              subscriptionExpiry,
              subscriptionPurchasedAt: new Date(),
              isYearlySubscription: isYearly,
              updatedAt: new Date(),
            },
            $addToSet: {
              premiumFeatures: 'exclusive_music_access',
            },
          },
          { upsert: true }
        );

        // Log subscription purchase
        await db.collection('purchases').insertOne({
          userEmail,
          itemId: planId,
          cost,
          purchasedAt: new Date(),
          type: 'subscription',
          subscriptionDuration: duration,
          isYearly,
        });

        // Handle subscription-specific features
        await handleSubscriptionFeatures(userEmail, planId, db);
      });

      return { success: true };
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error('Error processing subscription:', error);
    return { success: false, error: 'Failed to process subscription' };
  }
}

async function handleSubscriptionFeatures(
  userEmail: string,
  planId: string,
  db: any
) {
  const baseFeatures = [
    'exclusive_music_access',
    'practice_mode',
    'custom_theme',
    'double_points',
    'early_access',
    'ad_free',
  ];

  const plusFeatures = [
    ...baseFeatures,
    'music_upload',
    'studio_access',
    'verified_creator_badge',
    'advanced_analytics',
  ];

  const features = planId.includes('plus') ? plusFeatures : baseFeatures;

  await db.collection('users').updateOne(
    { email: userEmail },
    {
      $addToSet: {
        premiumFeatures: { $each: features },
      },
      $set: {
        canUploadMusic: planId.includes('plus'),
        hasStudioAccess: planId.includes('plus'),
        uploadLimit: planId.includes('plus') ? 50 : 10,
        hasPracticeMode: true,
        hasExclusiveMusicAccess: true,
        hasAdFree: true,
      },
    }
  );
}

// Individual Music Purchase
export async function purchaseMusic(
  userEmail: string,
  musicId: string,
  cost: number
): Promise<PurchaseResult> {
  try {
    const { db } = await connectToDatabase();

    // Get current user points
    const userId = await UserService.getUserIdByEmail(userEmail);
    if (!userId) {
      return { success: false, error: 'User not found' };
    }

    const userPoints = await getUserPoints(userId);

    if (!userPoints) {
      return { success: false, error: 'User points not found' };
    }

    // Check if user has enough points
    if (userPoints.totalPoints < cost) {
      return { success: false, error: 'Insufficient points' };
    }

    // Check if user already owns this music
    const user = await db.collection('users').findOne({
      email: userEmail,
      $or: [
        { ownedMusic: musicId },
        {
          hasActiveSubscription: true,
          subscriptionExpiry: { $gt: new Date() },
        },
        { premiumFeatures: 'exclusive_music_access' },
      ],
    });

    if (user) {
      return {
        success: false,
        error: 'Music already owned or accessible via subscription',
      };
    }

    // Process music purchase
    const client = await clientPromise;
    const session = client.startSession();

    try {
      await session.withTransaction(async () => {
        // Deduct points
        await db.collection('userPoints').updateOne(
          { userId },
          {
            $set: {
              totalPoints: userPoints.totalPoints - cost,
              updatedAt: new Date(),
            },
          }
        );

        // Add music to owned list
        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $addToSet: { ownedMusic: musicId },
            $set: { updatedAt: new Date() },
          },
          { upsert: true }
        );

        // Log music purchase
        await db.collection('purchases').insertOne({
          userEmail,
          itemId: `music_${musicId}`,
          musicId,
          cost,
          purchasedAt: new Date(),
          type: 'individual_music',
        });
      });

      return { success: true };
    } finally {
      await session.endSession();
    }
  } catch (error) {
    console.error('Error processing music purchase:', error);
    return { success: false, error: 'Failed to process music purchase' };
  }
}

// Check subscription status
export async function getSubscriptionStatus(userEmail: string) {
  try {
    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection('users').findOne({ email: userEmail });

    if (!user) {
      return {
        hasActiveSubscription: false,
        subscriptionType: null,
        subscriptionStatus: null,
        isYearlySubscription: false,
        subscriptionPurchasedAt: null,
      };
    }

    return {
      hasActiveSubscription: user.hasActiveSubscription || false,
      subscriptionType: user.subscriptionType || null,
      subscriptionStatus: user.subscriptionStatus || null,
      isYearlySubscription: user.isYearlySubscription || false,
      subscriptionPurchasedAt: user.subscriptionPurchasedAt || null,
    };
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    return {
      hasActiveSubscription: false,
      subscriptionType: null,
      subscriptionStatus: null,
      isYearlySubscription: false,
      subscriptionPurchasedAt: null,
    };
  }
}

// Get owned music list
export async function getOwnedMusic(userEmail: string) {
  try {
    const { db } = await connectToDatabase();

    const user = await db.collection('users').findOne({ email: userEmail });

    return user?.ownedMusic || [];
  } catch (error) {
    console.error('Error fetching owned music:', error);
    return [];
  }
}
