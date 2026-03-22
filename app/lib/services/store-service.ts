import { connectToDatabase } from '@/lib/database/connection';
import clientPromise from '@/lib/database/mongodb';
import {
  getUserPoints,
  getUserPremiumFeatures,
  UserService,
} from '@/lib/services/user-service';
import { Db } from 'mongodb';
import {
  applySubscriptionFeatures,
  getFeatureHandler,
} from './feature-handlers';

// Error codes for better error handling
export const PURCHASE_ERROR_CODES = {
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  POINTS_NOT_FOUND: 'POINTS_NOT_FOUND',
  INSUFFICIENT_POINTS: 'INSUFFICIENT_POINTS',
  FEATURE_ALREADY_OWNED: 'FEATURE_ALREADY_OWNED',
  ACTIVE_SUBSCRIPTION_EXISTS: 'ACTIVE_SUBSCRIPTION_EXISTS',
  MUSIC_ALREADY_OWNED: 'MUSIC_ALREADY_OWNED',
  INVALID_FEATURE: 'INVALID_FEATURE',
  TRANSACTION_FAILED: 'TRANSACTION_FAILED',
  FEATURE_COMING_SOON: 'FEATURE_COMING_SOON',
} as const;

export type PurchaseErrorCode = keyof typeof PURCHASE_ERROR_CODES;

export interface PurchaseResult {
  success: boolean;
  error?: string;
  errorCode?: PurchaseErrorCode;
  transactionId?: string;
}

export interface AuditLogEntry {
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

// Consolidated user validation
async function validateUser(userEmail: string): Promise<{
  valid: boolean;
  userId?: string;
  error?: string;
  errorCode?: PurchaseErrorCode;
}> {
  const userId = await UserService.getUserIdByEmail(userEmail);
  if (!userId) {
    return {
      valid: false,
      error: 'User not found',
      errorCode: 'USER_NOT_FOUND',
    };
  }
  return { valid: true, userId };
}

// Consolidated points validation
async function validateUserPoints(
  userId: string,
  requiredPoints: number
): Promise<{
  valid: boolean;
  userPoints?: { points: number };
  error?: string;
  errorCode?: PurchaseErrorCode;
}> {
  const userPoints = await getUserPoints(userId);

  if (!userPoints) {
    return {
      valid: false,
      error: 'User points not found',
      errorCode: 'POINTS_NOT_FOUND',
    };
  }

  if ((userPoints.totalPoints || 0) < requiredPoints) {
    return {
      valid: false,
      error: 'Insufficient points',
      errorCode: 'INSUFFICIENT_POINTS',
    };
  }

  return { valid: true, userPoints: { points: userPoints.totalPoints || 0 } };
}

// Audit logging function
async function logAuditEntry(db: Db, entry: AuditLogEntry): Promise<void> {
  try {
    await db.collection('audit_logs').insertOne(entry);
  } catch (error) {
    console.error('Failed to log audit entry:', error);
  }
}

async function deductPoints(
  db: Db,
  userId: string,
  cost: number,
  session?: any
): Promise<void> {
  await db.collection('userPoints').updateOne(
    { userId },
    {
      $inc: {
        totalPoints: -cost,
        totalSpent: cost,
      },
      $set: { updatedAt: new Date() },
    },
    { session }
  );
}

export async function purchasePremiumFeature(
  userEmail: string,
  itemId: string,
  _clientCost: number
): Promise<PurchaseResult> {
  const { db } = await connectToDatabase();

  // Consolidated validation
  const userValidation = await validateUser(userEmail);
  if (!userValidation.valid) {
    return {
      success: false,
      error: userValidation.error,
      errorCode: userValidation.errorCode,
    };
  }
  const userId = userValidation.userId!;

  // 1. Fetch authoritative price from database (Pricing Injection Fix)
  const featureMetadata = await db
    .collection('premiumFeatures')
    .findOne({ id: itemId });

  if (!featureMetadata) {
    return {
      success: false,
      error: 'Feature not found',
      errorCode: 'INVALID_FEATURE',
    };
  }

  if (featureMetadata.isComingSoon) {
    return {
      success: false,
      error: 'This feature is coming soon',
      errorCode: 'FEATURE_COMING_SOON',
    };
  }

  const cost = featureMetadata.price ?? 0;

  const pointsValidation = await validateUserPoints(userId, cost);
  if (!pointsValidation.valid) {
    return {
      success: false,
      error: pointsValidation.error,
      errorCode: pointsValidation.errorCode,
    };
  }
  const previousBalance = pointsValidation.userPoints!.points;

  // Check if user already has this feature (only if NOT consumable)
  // Consumable features can be purchased multiple times
  const isConsumable = featureMetadata?.isConsumable || false;

  if (!isConsumable) {
    const premiumFeatures = await getUserPremiumFeatures(userEmail);
    if (premiumFeatures.includes(itemId)) {
      return {
        success: false,
        error: 'Feature already owned',
        errorCode: 'FEATURE_ALREADY_OWNED',
      };
    }
  }

  // Validate feature exists using feature handler
  const featureHandler = getFeatureHandler(itemId);
  if (featureHandler) {
    const featureValidation = await featureHandler.validate(userEmail, db);
    if (!featureValidation.valid) {
      return {
        success: false,
        error: featureValidation.error,
        errorCode: 'INVALID_FEATURE',
      };
    }
  }

  // Process purchase with transaction
  const client = await clientPromise;
  const session = client.startSession();
  const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  try {
    await session.withTransaction(async () => {
      // Re-validate points INSIDE transaction (Double Spending Fix)
      const pointsTransactionValidation = await validateUserPoints(
        userId,
        cost
      );
      if (!pointsTransactionValidation.valid) {
        throw new Error(
          pointsTransactionValidation.error || 'Insufficient points'
        );
      }

      // Deduct points using consolidated function
      await deductPoints(db, userId, cost, session);

      if (featureMetadata?.isConsumable) {
        // Increment usage count for consumable features in userPremiumFeatures collection
        await db.collection('userPremiumFeatures').updateOne(
          { userId, featureId: itemId },
          {
            $inc: { remainingUses: 1 },
            $set: {
              isActive: true,
              purchasedAt: new Date(),
              updatedAt: new Date(),
            },
            $setOnInsert: {
              createdAt: new Date(),
              totalUsed: 0,
            },
          },
          { upsert: true, session }
        );

        // Also ensure it's in the users.premiumFeatures array for backward compatibility checks
        // though consumption logic should primarily check userPremiumFeatures
        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $addToSet: { premiumFeatures: itemId },
            $set: { updatedAt: new Date() },
          },
          { upsert: true, session }
        );
      } else {
        // Standard permanent unlock
        await db.collection('users').updateOne(
          { email: userEmail },
          {
            $addToSet: { premiumFeatures: itemId },
            $set: { updatedAt: new Date() },
          },
          { upsert: true, session }
        );
      }

      // Log purchase
      await db.collection('purchases').insertOne(
        {
          userEmail,
          itemId,
          cost,
          purchasedAt: new Date(),
          type: 'premium_feature',
          transactionId,
          isConsumable: !!featureMetadata?.isConsumable,
        },
        { session }
      );

      // Apply feature using handler if available (non-consumable only or immediate effect)
      if (featureHandler && !featureMetadata?.isConsumable) {
        await featureHandler.apply(userEmail, db);
      } else if (!featureMetadata?.isConsumable) {
        // Fallback to legacy handler for backward compatibility
        await handleSpecialFeature(userEmail, itemId, db);
      }

      // Log audit entry
      await logAuditEntry(db, {
        userId,
        userEmail,
        action: 'purchase_premium_feature',
        itemId,
        itemType: 'premium_feature',
        cost,
        previousBalance,
        newBalance: previousBalance - cost,
        timestamp: new Date(),
        success: true,
        metadata: {
          transactionId,
          isConsumable: !!featureMetadata?.isConsumable,
        },
      });
    });

    return { success: true, transactionId };
  } catch (error) {
    console.error('Error processing purchase:', error);

    // Log failed audit entry
    await logAuditEntry(db, {
      userId,
      userEmail,
      action: 'purchase_premium_feature',
      itemId,
      itemType: 'premium_feature',
      cost,
      previousBalance,
      timestamp: new Date(),
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return {
      success: false,
      error: 'Failed to process purchase',
      errorCode: 'TRANSACTION_FAILED',
    };
  } finally {
    await session.endSession();
  }
}

async function handleSpecialFeature(
  userEmail: string,
  itemId: string,
  db: any
) {
  switch (itemId) {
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
  _clientCost: number,
  isYearly: boolean = false,
  duration: number = 30
): Promise<PurchaseResult> {
  const { db } = await connectToDatabase();

  // Consolidated validation
  const userValidation = await validateUser(userEmail);
  if (!userValidation.valid) {
    return {
      success: false,
      error: userValidation.error,
      errorCode: userValidation.errorCode,
    };
  }
  const userId = userValidation.userId!;

  // 1. Fetch authoritative price from database (Pricing Injection Fix)
  const subscriptionPlan = await db
    .collection('subscriptionPlans')
    .findOne({ id: planId });

  if (!subscriptionPlan) {
    return {
      success: false,
      error: 'Subscription plan not found',
      errorCode: 'INVALID_FEATURE',
    };
  }

  const cost = isYearly 
    ? (subscriptionPlan.yearlyPrice ?? 0) 
    : (subscriptionPlan.monthlyPrice ?? 0);

  const pointsValidation = await validateUserPoints(userId, cost);
  if (!pointsValidation.valid) {
    return {
      success: false,
      error: pointsValidation.error,
      errorCode: pointsValidation.errorCode,
    };
  }
  const previousBalance = pointsValidation.userPoints!.points;

  // Check for existing active subscription
  const existingSubscription = await db.collection('users').findOne({
    email: userEmail,
    subscriptionExpiry: { $gt: new Date() },
  });

  if (existingSubscription) {
    return {
      success: false,
      error: 'You already have an active subscription',
      errorCode: 'ACTIVE_SUBSCRIPTION_EXISTS',
    };
  }

  // Process subscription purchase
  const client = await clientPromise;
  const session = client.startSession();
  const transactionId = `sub_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  try {
    await session.withTransaction(async () => {
      // Re-validate points INSIDE transaction (Double Spending Fix)
      const pointsTransactionValidation = await validateUserPoints(
        userId,
        cost
      );
      if (!pointsTransactionValidation.valid) {
        throw new Error(
          pointsTransactionValidation.error || 'Insufficient points'
        );
      }

      // Deduct points using consolidated function
      await deductPoints(db, userId, cost, session);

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
        },
        { upsert: true, session }
      );

      // Log subscription purchase
      await db.collection('purchases').insertOne(
        {
          userEmail,
          itemId: planId,
          cost,
          purchasedAt: new Date(),
          type: 'subscription',
          subscriptionDuration: duration,
          isYearly,
          transactionId,
        },
        { session }
      );

      // Apply subscription features using feature handlers
      await applySubscriptionFeatures(userEmail, planId, db);

      // Log audit entry
      await logAuditEntry(db, {
        userId,
        userEmail,
        action: 'purchase_subscription',
        itemId: planId,
        itemType: 'subscription',
        cost,
        previousBalance,
        newBalance: previousBalance - cost,
        timestamp: new Date(),
        success: true,
        metadata: { transactionId, duration, isYearly },
      });
    });

    return { success: true, transactionId };
  } catch (error) {
    console.error('Error processing subscription:', error);

    await logAuditEntry(db, {
      userId,
      userEmail,
      action: 'purchase_subscription',
      itemId: planId,
      itemType: 'subscription',
      cost,
      previousBalance,
      timestamp: new Date(),
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return {
      success: false,
      error: 'Failed to process subscription',
      errorCode: 'TRANSACTION_FAILED',
    };
  } finally {
    await session.endSession();
  }
}

export async function purchaseMusic(
  userEmail: string,
  musicId: string
): Promise<PurchaseResult> {
  const { db } = await connectToDatabase();

  // 1. Fetch authoritative price from database (Pricing Injection Fix)
  const musicMetadata = await db
    .collection('musics')
    .findOne({ songId: musicId });
  if (!musicMetadata) {
    // Check userMusics if not in main collection
    const userMusicMetadata = await db
      .collection('userMusics')
      .findOne({ songId: musicId });
    if (!userMusicMetadata) {
      return {
        success: false,
        error: 'Music not found',
        errorCode: 'INVALID_FEATURE',
      };
    }
  }

  const cost = musicMetadata?.price ?? 100; // Default or fetched price

  // Consolidated validation
  const userValidation = await validateUser(userEmail);
  if (!userValidation.valid) {
    return {
      success: false,
      error: userValidation.error,
      errorCode: userValidation.errorCode,
    };
  }
  const userId = userValidation.userId!;

  const pointsValidation = await validateUserPoints(userId, cost);
  if (!pointsValidation.valid) {
    return {
      success: false,
      error: pointsValidation.error,
      errorCode: pointsValidation.errorCode,
    };
  }
  const previousBalance = pointsValidation.userPoints!.points;

  // Check if user already owns this music or has subscription access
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
      errorCode: 'MUSIC_ALREADY_OWNED',
    };
  }

  // Process music purchase
  const client = await clientPromise;
  const session = client.startSession();
  const transactionId = `mus_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    await session.withTransaction(async () => {
      // Re-validate points INSIDE transaction (Double Spending Fix)
      const pointsTransactionValidation = await validateUserPoints(
        userId,
        cost
      );
      if (!pointsTransactionValidation.valid) {
        throw new Error(
          pointsTransactionValidation.error || 'Insufficient points'
        );
      }

      // Deduct points using consolidated function
      await deductPoints(db, userId, cost, session);

      // Add music to owned list
      await db.collection('users').updateOne(
        { email: userEmail },
        {
          $addToSet: { ownedMusic: musicId },
          $set: { updatedAt: new Date() },
        },
        { upsert: true, session }
      );

      // Log music purchase
      await db.collection('purchases').insertOne(
        {
          userEmail,
          itemId: `music_${musicId}`,
          musicId,
          cost,
          purchasedAt: new Date(),
          type: 'individual_music',
          transactionId,
        },
        { session }
      );

      // Log audit entry
      await logAuditEntry(db, {
        userId,
        userEmail,
        action: 'purchase_music',
        itemId: musicId,
        itemType: 'music',
        cost,
        previousBalance,
        newBalance: previousBalance - cost,
        timestamp: new Date(),
        success: true,
        metadata: { transactionId },
      });
    });

    return { success: true, transactionId };
  } catch (error) {
    console.error('Error processing music purchase:', error);

    await logAuditEntry(db, {
      userId,
      userEmail,
      action: 'purchase_music',
      itemId: musicId,
      itemType: 'music',
      cost,
      previousBalance,
      timestamp: new Date(),
      success: false,
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return {
      success: false,
      error: 'Failed to process music purchase',
      errorCode: 'TRANSACTION_FAILED',
    };
  } finally {
    await session.endSession();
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
